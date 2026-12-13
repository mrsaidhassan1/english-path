"""
Records the 70 A2 Listening Exams (Weeks 1-14, Lessons 1-5) with OpenVox Chatterbox / OmniVoice (offline, CPU).

    python -I scripts/a2_listening_parse.py               (scripts → scripts/out/a2-listening/exams.json)
    python scripts/build_a2_listening_voices.py           (records; safe to stop and run again)
    options: WEEKS=1  or  WEEKS=2-14 · CAST_ONLY=1 (print the casting and stop) · WORKERS=2 THREADS=6

Settings (engine per role, tempo, gaps, voice shortlists): scripts/a2_listening_voices.json.
Casting: one announcer per week (British in odd weeks, American in even weeks); each character gets a voice of the
right sex and age, accents mixed in every exam, no two people in one exam share a voice when it can be avoided.

Writes
  public/audio/a2-listening/<part>-<hash>.mp3 + src/data/generated/a2-listening-audio.json   (the app: A2 lesson Listening
      and A2 Conversations; same keys as a2-audio.json, which it overrides)
  IATC English/.../Week N/Week_N_A2_Listening_Exam/Week_N_Lesson_M_A2_Listening_Exam_Audio.mp3   (the full exam, with the
      script's pauses and both plays of every recording)
"""
import hashlib
import json
import os
import re
import shutil
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor, as_completed

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.stdout.reconfigure(encoding="utf-8")
import a2_voice_engine as E  # noqa: E402
import a2_listening_parse as P  # noqa: E402

CFG = json.load(open(os.path.join(E.APP, "scripts", "a2_listening_voices.json"), encoding="utf-8"))
TEMPO, TURN_GAP = CFG["tempo"], CFG["turn_gap"]
APP_DIR = os.path.join(E.APP, "public", "audio", "a2-listening")
MANIFEST = os.path.join(E.APP, "src", "data", "generated", "a2-listening-audio.json")
CAST_FILE = os.path.join(E.WORK, "cast.json")
CHUNK = 20

# ------------------------------------------------------------------ casting
OLD = {"grandad", "grandpa", "grandfather", "grandma", "granny", "grandmother"}
YOUNG = {"boy", "girl", "son", "daughter", "student", "friend", "classmate", "brother", "sister", "child"}
ROLES = {"assistant", "aunt", "uncle", "coach", "customer", "dad", "driver", "examiner", "forecaster", "guard", "guest", "guide",
         "host", "instructor", "leader", "librarian", "man", "woman", "manager", "mum", "nurse", "officer", "receptionist",
         "repair man", "seller", "teacher", "visitor", "waiter", "doctor", "father", "mother", "reporter", "presenter"}


def age_of(name):
    n = name.lower()
    if n in OLD:
        return "O"
    if n in YOUNG:
        return "Y"
    if n in ROLES or re.match(r"^(mr|mrs|ms|miss|dr)\b", n):
        return "M"
    return "Y"  # a first name: the students and their friends


def week_range():
    w = os.environ.get("WEEKS", "1-14")
    a, _, b = w.partition("-")
    return set(range(int(a), int(b or a) + 1))


def cast_exam(e):
    w, n = e["week"], e["lesson"]
    host_acc = "B" if w % 2 else "A"
    ann = CFG["announcers"][host_acc]
    host = ann[(w // 2) % len(ann)]
    out = {"host": host}
    used = {host}
    order = list(dict.fromkeys(s["who"] for s in e["steps"] if s["who"] != "host"))
    info = {s["who"]: (s["name"], s["sex"]) for s in e["steps"] if s["who"] != "host"}
    partners = {}  # who speaks in the same recording (must not share a voice)
    for part in {s["part"] for s in e["steps"]}:
        ws = {s["who"] for s in e["steps"] if s["part"] == part and s["who"] != "host"}
        for x in ws:
            partners.setdefault(x, set()).update(ws - {x})
    rot = w * 5 + n
    for i, who in enumerate(order):
        name, sex = info[who]
        age = age_of(name)
        acc = ("A" if host_acc == "B" else "B") if i % 2 == 0 else host_acc
        def cands(a, ac):
            pool = [v for v in CFG["pool"][sex][a] if v in E.VOICES and E.VOICES[v]["accent"] == ac]
            k = rot % len(pool) if pool else 0
            return pool[k:] + pool[:k]
        other = "A" if acc == "B" else "B"
        ages = [age] + [x for x in ("Y", "M", "O") if x != age]
        tries = [v for a in ages for ac in (acc, other) for v in cands(a, ac)]
        taken_by_partner = {out[p] for p in partners.get(who, ()) if p in out} | {host}
        pick = next((v for v in tries if v not in used), None) or next(v for v in tries if v not in taken_by_partner)
        out[who] = pick
        used.add(pick)
    return out


def engine_for(who):
    return CFG["engine"]["host" if who == "host" else "character"]


# ------------------------------------------------------------------ recording
lock = threading.Lock()
stats = {"done": 0, "start": time.time()}


def line_wav(engine, voice, say):
    """The finished (cleaned) wav of one line, joining long messages recorded in pieces. None if not recorded yet."""
    parts = E.split_long(say)
    cl = []
    for p in parts:
        raw = os.path.join(E.CACHE, E.clip_id(engine, voice, p) + ".wav")
        if not os.path.exists(raw):
            return None
        cl.append(E.cleaned(raw, TEMPO))
    if len(cl) == 1:
        return cl[0]
    out = os.path.join(E.CLEAN, hashlib.sha1("|".join(cl).encode()).hexdigest()[:16] + "-joined.wav")
    if not os.path.exists(out):
        import wave
        data = bytearray()
        for k, c in enumerate(cl):
            data += E.pcm(c) + (E.silence(0.3) if k < len(cl) - 1 else b"")
        with wave.open(out, "wb") as f:
            f.setnchannels(1), f.setsampwidth(2), f.setframerate(24000)
            f.writeframes(bytes(data))
    return out


def job(engine, voice, says, total, n):
    E.record(engine, voice, says, f"c{n:04d}", int(os.environ.get("THREADS", "6")))
    with lock:
        stats["done"] += len(says)
        mins = (time.time() - stats["start"]) / 60
        left = (total - stats["done"]) * mins / max(1, stats["done"])
        print(f"  {stats['done']}/{total} lines · {engine} {voice} · {mins:.0f} min so far, about {left / 60:.1f} h left", flush=True)


# ------------------------------------------------------------------ output
def exam_mp3(e, cast):
    w, n = e["week"], e["lesson"]
    folder = os.path.join(P.WEEKS, f"Week {w}", f"Week_{w}_A2_Listening_Exam")
    mp3 = os.path.join(folder, f"Week_{w}_Lesson_{n}_A2_Listening_Exam_Audio.mp3")
    marker = os.path.join(E.WORK, "done", f"w{w}l{n}.json")
    pieces, st = [1.0], e["steps"]
    for i, s in enumerate(st):
        wav = line_wav(engine_for(s["who"]), cast[s["who"]], s["say"])
        if wav is None:
            return False
        pieces.append(wav)
        nxt = st[i + 1] if i + 1 < len(st) else None
        talk = s["who"] != "host" and nxt is not None and nxt["who"] != "host" and nxt["part"] == s["part"]
        pieces.append(min(s["pause"], TURN_GAP) if talk and s["pause"] <= 1 else max(s["pause"], 0.8))
    sig = hashlib.sha1(json.dumps([p if isinstance(p, float) else os.path.basename(p) for p in pieces]).encode()).hexdigest()
    if os.path.exists(marker) and os.path.exists(mp3) and json.load(open(marker))["sig"] == sig:
        return True
    if os.path.exists(mp3) and not os.path.exists(marker):  # an older recording (e.g. Week 1 Lesson 4): keep it aside
        old = os.path.join(folder, "Old audio")
        os.makedirs(old, exist_ok=True)
        shutil.move(mp3, os.path.join(old, os.path.basename(mp3)))
    E.write_mp3(pieces, mp3, "64k")
    os.makedirs(os.path.dirname(marker), exist_ok=True)
    secs = sum(p if isinstance(p, float) else E.duration(p) for p in pieces)
    json.dump({"sig": sig, "seconds": round(secs, 1), "cast": cast}, open(marker, "w"))
    print(f"  ✓ Week {w} Lesson {n}: {secs / 60:.1f} min → {os.path.relpath(mp3, P.WEEKS)}", flush=True)
    return True


def app_bundles(e, cast, manifest):
    """One mp3 per part for the app, each line at "#start-end" (same layout as a2-audio.json)."""
    parts = {}
    for s in e["steps"]:
        if s["key"]:
            parts.setdefault(s["part"], {}).setdefault(s["key"], s)
    for part, lines in parts.items():
        wavs = [line_wav(engine_for(s["who"]), cast[s["who"]], s["say"]) for s in lines.values()]
        if None in wavs:
            return False
        name = f"{part}-{hashlib.sha1('|'.join(os.path.basename(x) for x in wavs).encode()).hexdigest()[:10]}.mp3"
        path = os.path.join(APP_DIR, name)
        pieces = [0.25]
        for x in wavs:
            pieces += [x, 0.6]
        spans = E.write_mp3(pieces, path, "48k") if not os.path.exists(path) else spans_of(pieces)
        for key, (a, b) in zip(lines, spans):
            manifest[key] = f"a2-listening/{name}#{a:.3f}-{b:.3f}"
    return True


def spans_of(pieces):
    t, out = 0.0, []
    for p in pieces:
        if isinstance(p, float):
            t += p
        else:
            d = E.duration(p)
            out.append((t, t + d))
            t += d
    return out


def save_manifest(manifest):
    tmp = MANIFEST + ".tmp"
    json.dump(dict(sorted(manifest.items())), open(tmp, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    os.replace(tmp, MANIFEST)


# ------------------------------------------------------------------ main
def main():
    P.build()
    exams = [e for e in json.load(open(os.path.join(E.WORK, "exams.json"), encoding="utf-8")) if e["week"] in week_range()]
    casts = {e["id"]: cast_exam(e) for e in exams}
    allc = json.load(open(CAST_FILE, encoding="utf-8")) if os.path.exists(CAST_FILE) else {}
    allc.update(casts)
    json.dump(allc, open(CAST_FILE, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for e in exams:
        c = casts[e["id"]]
        people = ", ".join(f"{who.split(':', 1)[1].title()} {v}({E.VOICES[v]['accent']})" for who, v in c.items() if who != "host")
        print(f"W{e['week']} L{e['lesson']}: announcer {c['host']}({E.VOICES[c['host']]['accent']}) · {people}")
    if os.environ.get("CAST_ONLY"):
        return
    # what to record, exam by exam (Week 1 first), grouped by engine + voice
    todo, seen = [], set()
    for e in exams:
        for s in e["steps"]:
            eng, v = engine_for(s["who"]), casts[e["id"]][s["who"]]
            for p in E.split_long(s["say"]):
                k = (eng, v, p)
                if k not in seen and not os.path.exists(os.path.join(E.CACHE, E.clip_id(eng, v, p) + ".wav")):
                    seen.add(k)
                    todo.append(k)
    print(f"{len(exams)} exams · {len(todo)} lines to record", flush=True)
    groups, order = {}, []
    for eng, v, p in todo:
        g = groups.setdefault((eng, v), [])
        if not g or len(g[-1]) >= CHUNK:
            g.append([])
            order.append(((eng, v), len(g) - 1))
        g[-1].append(p)
    os.makedirs(APP_DIR, exist_ok=True)
    manifest = json.load(open(MANIFEST, encoding="utf-8")) if os.path.exists(MANIFEST) else {}
    finished = set()

    def assemble():
        for e in exams:
            if e["id"] in finished:
                continue
            if exam_mp3(e, casts[e["id"]]) and app_bundles(e, casts[e["id"]], manifest):
                finished.add(e["id"])
                save_manifest(manifest)

    assemble()
    with ThreadPoolExecutor(int(os.environ.get("WORKERS", "2"))) as pool:
        futs = [pool.submit(job, eng, v, groups[(eng, v)][i], len(todo), k) for k, ((eng, v), i) in enumerate(order)]
        for f in as_completed(futs):
            f.result()
            assemble()
    assemble()
    # drop app bundles no longer used
    keep = {v.split("/")[1].split("#")[0] for v in manifest.values()}
    if week_range() == set(range(1, 15)):
        for f in os.listdir(APP_DIR):
            if f.endswith(".mp3") and f not in keep:
                os.remove(os.path.join(APP_DIR, f))
    save_manifest(manifest)
    print(f"done: {len(finished)}/{len(exams)} exams · {len(manifest)} app lines")


if __name__ == "__main__":
    main()
