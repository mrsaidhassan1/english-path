"""
OpenVox voices for the A2 Listening Exams: Chatterbox and OmniVoice, both run offline with OpenVox's audio.cpp engine
on the CPU (same set-up as build_speaking_voices.py). Used by a2_listening_pilot.py and build_a2_listening_voices.py.

Reference voices are OpenVox's own designed (fictional) British and American voices; each has a transcript next to it
(<voice>.mp3.qwen.txt), which OmniVoice needs for cloning.
"""
import hashlib
import json
import os
import re
import subprocess
import wave

OV = os.path.join(os.environ["LOCALAPPDATA"], "OpenVox - Local Voice AI")
OV_APP = r"C:\Program Files\OpenVox - Local Voice AI"
CLI = os.path.join(OV, "runtime", "native", "packages", "cpu-5a53c45d13a5", "audiocpp_cli.exe")
SNAP = os.path.join(OV, "models", "hub", "models--audio-cpp--audio.cpp-gguf", "snapshots")
MODELS = {
    "chatterbox": os.path.join(SNAP, "ef1ab2598f6d4d101486e4c5b9e605c687f20642", "Chatterbox-GGUF", "chatterbox-q8_0.gguf"),
    "omnivoice": os.path.join(SNAP, "69492fe6b3f35ec13e49e5d2ed388bc9c24473d4", "OmniVoice-GGUF", "omnivoice-q8_0.gguf"),
}
RES = os.path.join(OV_APP, "_up_", "backend", "openvox_backend", "resources", "voices")
LIBRARY = os.path.join(RES, "English")
FFMPEG = os.path.join(OV_APP, "resources", "ffmpeg", "ffmpeg.exe")
FFPROBE = os.path.join(OV_APP, "resources", "ffmpeg", "ffprobe.exe")

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORK = os.path.join(APP, "scripts", "out", "a2-listening")
REFS = os.path.join(WORK, "refs")
CACHE = os.path.join(WORK, "cache")      # raw takes: <clip id>.wav
CLEAN = os.path.join(WORK, "clean")      # trimmed, tempo, loudness: <clip id>-<tempo>.wav
DESIGNED = os.path.join(WORK, "designed")  # extra voices made with Qwen3 VoiceDesign (a2_design_voices.py)
DESIGNED_JSON = os.path.join(APP, "scripts", "a2_designed_voices.json")

SEED = 7
OMNI_STEPS = 16                          # OpenVox's own limit for OmniVoice on the CPU


def library():
    """Every British/American designed voice: name → {file, sex, accent, age, style}."""
    out = {}
    for line in open(os.path.join(RES, "fish_voice_design_manifest.jsonl"), encoding="utf-8"):
        d = json.loads(line)
        acc = (d.get("accent") or "").lower()
        if d.get("language") != "English" or acc not in ("british", "american"):
            continue
        age = re.search(r"\((\w),", d["speaker_name"]).group(1)  # Y young adult, M middle, O older
        out[d["name"]] = dict(file=d["audio_path"].split("English/", 1)[1], sex=d["gender"][0], accent=acc[0].upper(),
                              age=age, style=d.get("character", ""))
    for name, v in json.load(open(DESIGNED_JSON, encoding="utf-8"))["voices"].items():
        if os.path.exists(os.path.join(DESIGNED, name + ".wav")):  # only once designed
            out[name] = dict(file=None, sex=v["sex"], accent=v["accent"], age=v["age"], style="designed", text=v["text"])
    return out


VOICES = library()


def ref(voice):
    """Reference clip (24 kHz mono wav) and its transcript."""
    os.makedirs(REFS, exist_ok=True)
    path = os.path.join(REFS, voice + ".wav")
    if VOICES[voice]["file"] is None:  # a designed voice: its clip is already 24 kHz mono
        return os.path.join(DESIGNED, voice + ".wav"), VOICES[voice]["text"]
    src = os.path.join(LIBRARY, VOICES[voice]["file"])
    if not os.path.exists(path):
        subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", src, "-ar", "24000", "-ac", "1", path], check=True)
    text = open(src + ".qwen.txt", encoding="utf-8").read().strip()
    return path, text


def clip_id(engine, voice, say):
    return hashlib.sha1(f"{engine}|q8|seed{SEED}|{voice}|{say}".encode("utf-8")).hexdigest()[:16]


def duration(path):
    with wave.open(path) as w:
        return w.getnframes() / w.getframerate()


def looks_wrong(path, say):
    """Run-on babble after the sentence, or stopped early: judged by length."""
    words = len(say.split())
    d = duration(path)
    return d > 2.2 + words * 0.75 or d < 0.25 + words * 0.17


def command(engine, voice, seed, threads, txt, out_dir):
    path, text = ref(voice)
    cmd = [CLI, "--task", "clon", "--family", engine, "--model", MODELS[engine], "--backend", "cpu",
           "--threads", str(threads), "--language", "en", "--voice-ref", path, "--seed", str(seed)]
    if engine == "chatterbox":
        cmd += ["--session-option", "decoder_condition_samples=96000"]
    else:
        cmd += ["--reference-text", text, "--num-inference-steps", str(OMNI_STEPS)]
    return cmd + ["--batch-text-file", txt, "--out-dir", out_dir]


def run_engine(engine, voice, says, seed, tag, threads):
    """Record a list of texts in one engine run; returns their wav paths (missing if the engine failed)."""
    d = os.path.join(WORK, "run", f"{tag}-{engine}-{voice}-{seed}")
    os.makedirs(d, exist_ok=True)
    txt = os.path.join(d, "lines.txt")
    open(txt, "w", encoding="utf-8").write("\n".join(says) + "\n")
    for attempt in range(3):  # the engine stops now and then (memory); finished lines are kept
        left = [(i, s) for i, s in enumerate(says, 1) if not os.path.exists(os.path.join(d, f"line_{i}.wav"))]
        if not left:
            break
        sub = d if len(left) == len(says) else os.path.join(d, f"retry{attempt}")
        os.makedirs(sub, exist_ok=True)
        lt = os.path.join(sub, "lines.txt")
        open(lt, "w", encoding="utf-8").write("\n".join(s for _, s in left) + "\n")
        subprocess.run(command(engine, voice, seed, threads, lt, sub), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if sub != d:
            for j, (i, _) in enumerate(left, 1):
                got = os.path.join(sub, f"line_{j}.wav")
                if os.path.exists(got):
                    os.replace(got, os.path.join(d, f"line_{i}.wav"))
    return [os.path.join(d, f"line_{i}.wav") for i in range(1, len(says) + 1)]


def record(engine, voice, says, tag, threads=6):
    """Record texts (cached), retrying bad takes once with another seed. Returns {say: cached wav}."""
    os.makedirs(CACHE, exist_ok=True)
    out, todo = {}, []
    for s in dict.fromkeys(says):
        c = os.path.join(CACHE, clip_id(engine, voice, s) + ".wav")
        (out.__setitem__(s, c) if os.path.exists(c) else todo.append(s))
    if not todo:
        return out
    wavs = run_engine(engine, voice, todo, SEED, tag, threads)
    redo = [s for s, w in zip(todo, wavs) if not os.path.exists(w) or looks_wrong(w, s)]
    got = dict(zip(todo, wavs))
    if redo:
        again = run_engine(engine, voice, redo, SEED + 1, tag + "r", threads)
        for s, w in zip(redo, again):
            if os.path.exists(w) and (not os.path.exists(got[s]) or not looks_wrong(w, s)):
                got[s] = w
    for s, w in got.items():
        if os.path.exists(w):
            c = os.path.join(CACHE, clip_id(engine, voice, s) + ".wav")
            os.replace(w, c)
            out[s] = c
    return out


def cleaned(wav, tempo):
    """Trim the silence at both ends, slow slightly for A2 learners (pitch unchanged), even loudness. 24 kHz mono wav."""
    os.makedirs(CLEAN, exist_ok=True)
    out = os.path.join(CLEAN, f"{os.path.basename(wav)[:-4]}-{tempo}.wav")
    if not os.path.exists(out):
        flt = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,"
               "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,"
               f"atempo={tempo},loudnorm=I=-18:TP=-1.5:LRA=11")
        subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", wav, "-af", flt, "-ar", "24000", "-ac", "1", out], check=True)
    return out


def silence(seconds, rate=24000):
    return b"\x00\x00" * int(round(seconds * rate))


def pcm(path):
    with wave.open(path) as w:
        assert w.getframerate() == 24000 and w.getnchannels() == 1 and w.getsampwidth() == 2, path
        return w.readframes(w.getnframes())


def write_mp3(pieces, mp3, bitrate="64k"):
    """pieces: list of wav paths or float seconds of silence. Returns [(start, end)] of each wav piece, in seconds."""
    os.makedirs(os.path.dirname(mp3), exist_ok=True)
    tmp = mp3 + ".tmp.wav"
    spans, data = [], bytearray()
    for p in pieces:
        if isinstance(p, (int, float)):
            data += silence(p)
        else:
            a = len(data) / 2 / 24000
            data += pcm(p)
            spans.append((a, len(data) / 2 / 24000))
    with wave.open(tmp, "wb") as w:
        w.setnchannels(1), w.setsampwidth(2), w.setframerate(24000)
        w.writeframes(bytes(data))
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", tmp, "-codec:a", "libmp3lame", "-b:a", bitrate, mp3], check=True)
    os.remove(tmp)
    return spans


def split_long(say, max_words=28):
    """Long messages are recorded sentence by sentence (the engines drift on long text); short lines stay whole."""
    if len(say.split()) <= max_words:
        return [say]
    parts, cur = [], ""
    for s in re.split(r"(?<=[.!?])\s+", say):
        if cur and len((cur + " " + s).split()) > max_words:
            parts.append(cur)
            cur = s
        else:
            cur = (cur + " " + s).strip()
    return parts + ([cur] if cur else [])
