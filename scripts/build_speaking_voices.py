"""
Records the Speaking page (Units 1-14, Lessons 1-5) with Chatterbox Multilingual from OpenVox (offline, on this PC).

    python -I scripts/import_speaking.py            (makes src/data/generated/speaking.json)
    python scripts/build_speaking_voices.py         (records it; safe to stop and run again)

Chatterbox clones a reference voice; the references are OpenVox's own designed British and American narrator
voices (see VOICES in import_speaking.py). It runs OpenVox's audio.cpp engine (Chatterbox Q8_0 = "Medium" in the
OpenVox app) on the CPU: about 25 seconds per line with two engines side by side, so the whole page (~1,340 lines)
takes about 9 hours. Finished lines are kept, so a second run only records what is missing.

Reads   src/data/generated/speaking.json
Writes  public/audio/speaking/<id>.mp3               (one clip per line)
        src/data/generated/speaking-audio.json       (line key → clip, merged into the player in lib/speech.ts)
"""
import hashlib
import re
import json
import os
import subprocess
import sys
import threading
import time
import wave
from concurrent.futures import ThreadPoolExecutor

sys.stdout.reconfigure(encoding="utf-8")
APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OV = os.path.join(os.environ["LOCALAPPDATA"], "OpenVox - Local Voice AI")
OV_APP = r"C:\Program Files\OpenVox - Local Voice AI"
CLI = os.path.join(OV, "runtime", "native", "packages", "cpu-5a53c45d13a5", "audiocpp_cli.exe")
MODEL = os.path.join(OV, "models", "hub", "models--audio-cpp--audio.cpp-gguf", "snapshots",
                     "ef1ab2598f6d4d101486e4c5b9e605c687f20642", "Chatterbox-GGUF", "chatterbox-q8_0.gguf")
LIBRARY = os.path.join(OV_APP, "_up_", "backend", "openvox_backend", "resources", "voices", "English")
FFMPEG = os.path.join(OV_APP, "resources", "ffmpeg", "ffmpeg.exe")

DATA = os.path.join(APP, "src", "data", "generated", "speaking.json")
MANIFEST = os.path.join(APP, "src", "data", "generated", "speaking-audio.json")
OUT_DIR = os.path.join(APP, "public", "audio", "speaking")
WORK = os.path.join(APP, "scripts", "out", "chatterbox")
REFS = os.path.join(WORK, "refs")
CACHE = os.path.join(WORK, "cache")

# two engines with 6 threads each: twice the speed of one with 12 (WORKERS=1 THREADS=12 when memory is short)
WORKERS, THREADS = int(os.environ.get("WORKERS", "2")), int(os.environ.get("THREADS", "6"))
CHUNK = 20                        # lines per engine run (the manifest is saved after each run)
SEED = 7
TEMPO = 0.87                      # slower than natural speech, for A1 learners (pitch unchanged)
# The recorded take (cache/<id>.wav) depends only on the engine settings, voice and text; the tempo is applied
# afterwards, so changing TEMPO re-makes the mp3 files from the cache without recording again.
# (The "tempo0.92" in this string is only part of the take's name, kept so earlier takes stay valid.)
TAKE = f"cb-q8|seed{SEED}|ref4s|tempo0.92"

# Reference voices: OpenVox voice library file for each name (all designed, fictional voices).
FILES = {
    "Felicity": "Female/Felicity (M,S).mp3", "Fallon": "Female/Fallon (M,S).mp3",
    "Edmund": "Male/Edmund (M,S).mp3", "Gareth": "Male/Gareth (M,S).mp3", "Laurence": "Male/Laurence (Y,S).mp3",
    "Dominic": "Male/Dominic (Y,S).mp3", "Alistair": "Male/Alistair (M,S).mp3", "Fraser": "Male/Fraser (M,S).mp3",
    "Everett": "Male/Everett (M,S).mp3", "Hudson": "Male/Hudson (M,S).mp3", "Landon": "Male/Landon (Y,S).mp3",
    "Dawson": "Male/Dawson (Y,S).mp3", "Ashton": "Male/Ashton (M,S).mp3", "Finnegan": "Male/Finnegan (M,S).mp3",
}

# What the voice reads. Chatterbox says IATC, FND 68, Mr and spelled names (A-H-M-E-D) correctly as written
# (checked with Whisper, 25 Nov 2026), so the text is kept as it is; only phone numbers are read digit by digit.
DIGIT = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"]


def digits(s):
    return " ".join(DIGIT[int(c)] for c in s)


def spoken(text):
    # phone numbers "055 321 7489" and ID numbers "123456": digit by digit
    t = re.sub(r"\b0\d{2}(?:[ -]\d{3,4}){1,3}\b", lambda m: ", ".join(digits(g) for g in re.split(r"[ -]", m.group(0))), text)
    return re.sub(r"\b\d{6,}\b", lambda m: digits(m.group(0)), t)


def strip_markup(s):
    return s.replace("**", "").replace("[[", "").replace("]]", "").replace("{", "").replace("}", "")


def norm(s):  # = normText in src/lib/audioKey.ts
    return " ".join(strip_markup(s).replace("…", " ").split())


def speaker(voice):  # = speakingSpeaker() in src/data/speaking.ts
    return f"sp-{voice.lower()}"


def lines():
    """Every line to record, in lesson order: (key, voice, text)."""
    out, seen = [], set()
    for l in json.load(open(DATA, encoding="utf-8")):
        v = l["voices"]
        todo = [(v["examiner"], x["q"]) for x in l["p1"]] + [(v["student"], x["a"]) for x in l["p1"]]
        todo += [(v["partner"], q) for c in l["p2"] for q in c["models"]]
        for voice, text in todo:
            key = f"{speaker(voice)}|{norm(text).lower()}"
            if key not in seen:
                seen.add(key)
                out.append((key, voice, norm(text)))
    return out


def ref(voice):
    path = os.path.join(REFS, voice + ".wav")
    if not os.path.exists(path):
        subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", os.path.join(LIBRARY, FILES[voice]), "-ar", "24000", "-ac", "1", path], check=True)
    return path


def clip_id(voice, say):
    """Name of the recorded take (the wav in the cache)."""
    return hashlib.sha1(f"{TAKE}|{voice}|{say}".encode("utf-8")).hexdigest()[:16]


def mp3_name(cid):
    """Name of the finished clip: the take at this tempo."""
    return hashlib.sha1(f"{cid}|tempo{TEMPO}".encode("utf-8")).hexdigest()[:16] + ".mp3"


def duration(path):
    with wave.open(path) as w:
        return w.getnframes() / w.getframerate()


def looks_wrong(path, say):
    """Chatterbox sometimes runs on (babble after the sentence) or stops early: check the length."""
    words = len(say.split())
    d = duration(path)
    return d > 2.2 + words * 0.75 or d < 0.25 + words * 0.17


def run_engine(voice, items, seed, tag):
    """Record items [(cid, say)] in one engine run; returns {cid: wav path}."""
    d = os.path.join(WORK, "run", f"{tag}-{voice}-{seed}")
    os.makedirs(d, exist_ok=True)
    txt = os.path.join(d, "lines.txt")
    open(txt, "w", encoding="utf-8").write("\n".join(say for _, say in items) + "\n")
    cmd = [CLI, "--task", "clon", "--family", "chatterbox", "--model", MODEL, "--backend", "cpu",
           "--threads", str(THREADS), "--language", "en", "--voice-ref", ref(voice), "--seed", str(seed),
           "--session-option", "decoder_condition_samples=96000", "--batch-text-file", txt, "--out-dir", d]
    for attempt in range(3):  # the engine crashes now and then (memory); finished lines are skipped on a retry
        left = [(i, say) for i, (_, say) in enumerate(items, 1) if not os.path.exists(os.path.join(d, f"line_{i}.wav"))]
        if not left:
            break
        if attempt:
            print(f"  engine stopped ({voice}); trying again", flush=True)
        if len(left) == len(items):
            r = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        else:  # record only the missing lines, then give them their place in the chunk
            sub = os.path.join(d, f"retry{attempt}")
            os.makedirs(sub, exist_ok=True)
            open(os.path.join(sub, "lines.txt"), "w", encoding="utf-8").write("\n".join(say for _, say in left) + "\n")
            r = subprocess.run(cmd[:-4] + ["--batch-text-file", os.path.join(sub, "lines.txt"), "--out-dir", sub],
                               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            for j, (i, _) in enumerate(left, 1):
                got = os.path.join(sub, f"line_{j}.wav")
                if os.path.exists(got):
                    os.replace(got, os.path.join(d, f"line_{i}.wav"))
    return {cid: os.path.join(d, f"line_{i}.wav") for i, (cid, _) in enumerate(items, 1)}


def to_mp3(wav, mp3):
    # trim the silence at both ends, slow slightly (A1 pace), even loudness
    flt = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,"
           "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,"
           f"atempo={TEMPO},loudnorm=I=-18:TP=-1.5:LRA=11,adelay=80,apad=pad_dur=0.12")
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", wav, "-af", flt, "-ar", "24000", "-ac", "1",
                    "-codec:a", "libmp3lame", "-b:a", "48k", mp3], check=True)


lock = threading.Lock()
manifest = {}
stats = {"done": 0, "retried": 0, "start": time.time()}


def save_manifest():
    tmp = MANIFEST + ".tmp"
    json.dump(dict(sorted(manifest.items())), open(tmp, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    os.replace(tmp, MANIFEST)


def job(n, voice, chunk, total):
    items = [(clip_id(voice, spoken(text)), spoken(text)) for _, _, text in chunk]
    wavs = run_engine(voice, items, SEED, f"c{n:03d}")
    redo = [(cid, say) for cid, say in items if not os.path.exists(wavs[cid]) or looks_wrong(wavs[cid], say)]
    if redo:  # one more try with another seed, keep the better (shorter-than-limit) take
        again = run_engine(voice, redo, SEED + 1, f"c{n:03d}r")
        for cid, say in redo:
            if os.path.exists(again[cid]) and (not os.path.exists(wavs[cid]) or not looks_wrong(again[cid], say)):
                wavs[cid] = again[cid]
    with lock:
        stats["retried"] += len(redo)
    for (key, _, _), (cid, say) in zip(chunk, items):
        if not os.path.exists(wavs[cid]):  # the engine failed on this line: left for the next run
            print(f"  not recorded ({voice}): {say}", flush=True)
            continue
        to_mp3(wavs[cid], os.path.join(OUT_DIR, mp3_name(cid)))
        os.replace(wavs[cid], os.path.join(CACHE, cid + ".wav"))
        with lock:
            manifest[key] = f"speaking/{mp3_name(cid)}"
    with lock:
        stats["done"] += len(chunk)
        save_manifest()
        mins = (time.time() - stats["start"]) / 60
        left = (total - stats["done"]) * mins / max(1, stats["done"])
        print(f"  {stats['done']}/{total} lines · {voice} · {mins:.0f} min so far, about {left:.0f} min left", flush=True)


def salvage():
    """Keep the lines an earlier, stopped run already recorded (run/<chunk>-<voice>-<seed>/line_N.wav)."""
    base = os.path.join(WORK, "run")
    kept = 0
    for d in os.listdir(base) if os.path.isdir(base) else []:
        voice = d.split("-")[1]
        txt = os.path.join(base, d, "lines.txt")
        if voice not in FILES or not os.path.exists(txt):
            continue
        for i, say in enumerate(open(txt, encoding="utf-8").read().splitlines(), 1):
            wav = os.path.join(base, d, f"line_{i}.wav")
            dest = os.path.join(CACHE, clip_id(voice, say) + ".wav")
            if os.path.exists(wav) and not os.path.exists(dest) and not looks_wrong(wav, say):
                os.replace(wav, dest)
                kept += 1
    return kept


def main():
    for d in (OUT_DIR, REFS, CACHE):
        os.makedirs(d, exist_ok=True)
    print(f"{salvage()} lines kept from a stopped run", flush=True)
    all_lines = lines()
    old = json.load(open(MANIFEST, encoding="utf-8")) if os.path.exists(MANIFEST) else {}
    todo = []
    for key, voice, text in all_lines:
        cid = clip_id(voice, spoken(text))
        mp3 = os.path.join(OUT_DIR, mp3_name(cid))
        if os.path.exists(mp3):
            manifest[key] = f"speaking/{mp3_name(cid)}"
        elif os.path.exists(os.path.join(CACHE, cid + ".wav")):
            to_mp3(os.path.join(CACHE, cid + ".wav"), mp3)
            manifest[key] = f"speaking/{mp3_name(cid)}"
        else:
            todo.append((key, voice, text))
    save_manifest()
    print(f"{len(all_lines)} lines · {len(all_lines) - len(todo)} already recorded · {len(todo)} to record", flush=True)
    if os.environ.get("SPEAKING_LIMIT"):  # quick test: record only the first few
        todo = todo[: int(os.environ["SPEAKING_LIMIT"])]
    # chunks of one voice, in lesson order (so Unit 1 is finished first)
    chunks = {}
    order = []
    for line in todo:
        v = line[1]
        if v not in chunks or len(chunks[v][-1]) >= CHUNK:
            chunks.setdefault(v, []).append([])
            order.append((v, len(chunks[v]) - 1))
        chunks[v][-1].append(line)
    with ThreadPoolExecutor(WORKERS) as pool:
        futs = [pool.submit(job, n, v, chunks[v][i], len(todo)) for n, (v, i) in enumerate(order)]
        for f in futs:
            f.result()
    # remove clips no longer used
    keep = {v.split("/")[-1] for v in manifest.values()}
    for f in os.listdir(OUT_DIR):
        if f.endswith(".mp3") and f not in keep:
            os.remove(os.path.join(OUT_DIR, f))
    save_manifest()
    size = sum(os.path.getsize(os.path.join(OUT_DIR, f)) for f in keep) / 1e6
    print(f"done: {len(manifest)} lines · {stats['retried']} re-recorded · {size:.1f} MB · {old and 'updated' or 'new'} manifest")


if __name__ == "__main__":
    main()
