"""
Reads the 70 A2 Listening Exam OpenVox scripts (IATC English, Weeks 1-14, Lessons 1-5) and lines each one up with the
A2 course data, which already knows who says each line (name + sex, e.g. ["Hamad", "M", ...]).

    python -I scripts/a2_listening_parse.py        → scripts/out/a2-listening/exams.json  (+ a report of anything odd)

Each exam becomes a list of steps in script order (replays included):
    {"who": "host" | "a2m:hamad", "say": text the voice reads, "key": app audio key or null, "pause": seconds, "part": "a2-u1-d1-listen-p1"}
The script's own tags ([Man], [Guest], ...) are only used to check the sex; the same tag is often two people in a row.
"""
import json
import os
import re
import sys
import unicodedata

sys.stdout.reconfigure(encoding="utf-8")
APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEEKS = os.path.join(os.path.dirname(os.path.dirname(APP)), "IATC English", "Resources", "A2", "A2 Weekly Materials")
CONTENT = os.path.join(APP, "src", "data", "generated", "a2-content.json")
OUT = os.path.join(APP, "scripts", "out", "a2-listening")

TAG_SEX = {"Man": "M", "Guest": "F", "Woman": "F"}


def script_path(w, n):
    d = os.path.join(WEEKS, f"Week {w}", f"Week_{w}_A2_Listening_Exam", "OpenVox Scripts")
    for name in (f"W{w}_L{n}_A2_Listening_Exam_OpenVox_Script.txt", f"W{w}_L{n}_A2_Listening_Exam_NEW_OpenVox_Script.txt"):
        if os.path.exists(os.path.join(d, name)):
            return os.path.join(d, name)
    raise FileNotFoundError(f"no script for Week {w} Lesson {n}")


def norm_text(s):
    """= normText() in src/lib/audioKey.ts (markup stripped, … as a space, spaces squeezed)."""
    s = s.replace("**", "").replace("[[", "").replace("]]", "").replace("{", "").replace("}", "")
    return " ".join(s.replace("…", " ").split())


def loose(s):
    """For matching script text to app text: no punctuation differences."""
    s = unicodedata.normalize("NFKC", s).replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')
    s = re.sub(r"\[[^\]]*\]", " ", s)
    return re.sub(r"[^a-z0-9']+", " ", s.lower()).strip()


def spoken(text):
    """What the voice reads: no teacher notes, no doubled full stops."""
    t = re.sub(r"\s*\[[^\]]*\]\s*", " ", text)
    t = re.sub(r"\.\.+(?!\.)", ".", t.replace("...", "…"))
    t = t.replace(" … ", ", ").replace("…", ",")
    return " ".join(t.split())


def voice_of(name, sex):  # = voiceOf() in src/data/a2/index.ts
    return f"a2{sex.lower()}:{name.lower()}"


def read_script(path):
    out = []
    for raw in open(path, encoding="utf-8"):
        raw = raw.strip()
        if not raw:
            continue
        m = re.match(r"^\[(\w+)\]:\s*(.*?)\s*(?:<(\d+(?:\.\d+)?)s>)?$", raw)
        if not m:
            raise ValueError(f"{os.path.basename(path)}: cannot read line: {raw}")
        tag, text, pause = m.groups()
        out.append({"tag": tag, "text": text, "pause": float(pause or 0)})
    return out


def app_segments(lesson_id, L):
    """The recordings of one lesson in exam order: (part id, [(name, sex, text)])."""
    segs = [(f"{lesson_id}-listen-p1", L["ex"]["lines"])]
    segs += [(f"{lesson_id}-listen-p1", q["lines"]) for q in L["p1"]]
    segs += [(f"{lesson_id}-listen-p{p}", L[f"p{p}"]["lines"]) for p in (2, 3, 4, 5)]
    return segs


def script_segments(lines):
    """Split the script into recordings: the first play of each (lines after the question/part intro, up to the replay)."""
    segs, cur, playing = [], None, False
    for i, l in enumerate(lines):
        if l["tag"] == "Host":
            t = l["text"]
            if re.match(r"^(Example\.|Question \d+\.|Part [2-5]\.)", t):
                cur = []
                segs.append(cur)
                playing = True
            elif re.match(r"^(Now )?[Ll]isten again", t):
                playing = False
            continue
        if playing and cur is not None:
            cur.append(i)
    return segs


def build():
    data = json.load(open(CONTENT, encoding="utf-8"))
    exams, problems = [], []
    for u in data["units"]:
        w = u["n"]
        for les in u["lessons"]:
            n = les["n"]
            lesson_id = f"a2-u{w}-d{n}"
            path = script_path(w, n)
            lines = read_script(path)
            app = app_segments(lesson_id, les["listening"])
            segs = script_segments(lines)
            if len(segs) != len(app):
                problems.append(f"W{w} L{n}: script has {len(segs)} recordings, app {len(app)}")
            # who says each script line, by text: first from the matched first play, then replays by text
            who = {}
            for (part, app_lines), idx in zip(app, segs):
                if len(app_lines) != len(idx):
                    problems.append(f"W{w} L{n} {part}: script {len(idx)} lines, app {len(app_lines)}")
                for (name, sex, text), i in zip(app_lines, idx):
                    s = lines[i]
                    if loose(s["text"]) != loose(text):
                        problems.append(f"W{w} L{n} {part}: text differs\n    script: {s['text']}\n    app:    {text}")
                    if TAG_SEX.get(s["tag"], sex) != sex:
                        problems.append(f"W{w} L{n} {part}: [{s['tag']}] but app says {name} ({sex}): {text[:50]}")
                    who[(part, loose(s["text"]))] = (voice_of(name, sex), f"{voice_of(name, sex)}|{norm_text(text).lower()}", name, sex)
            steps, part = [], None
            for i, l in enumerate(lines):
                if l["tag"] == "Host":
                    m = re.match(r"^(?:Example\.|Question \d+\.)", l["text"])
                    p = re.match(r"^Part (\d)\.", l["text"])
                    if p:
                        part = f"{lesson_id}-listen-p{p.group(1)}"
                    elif m and part is None:
                        part = f"{lesson_id}-listen-p1"
                    steps.append({"who": "host", "say": spoken(l["text"]), "key": None, "pause": l["pause"], "part": part, "tag": "Host"})
                    continue
                hit = who.get((part, loose(l["text"])))
                if not hit:
                    problems.append(f"W{w} L{n}: no speaker for [{l['tag']}] {l['text'][:60]}")
                    hit = (f"script:{l['tag'].lower()}", None, l["tag"], TAG_SEX.get(l["tag"], "M"))
                steps.append({"who": hit[0], "say": spoken(l["text"]), "key": hit[1], "pause": l["pause"], "part": part,
                              "name": hit[2], "sex": hit[3], "tag": l["tag"]})
            exams.append({"week": w, "lesson": n, "id": lesson_id, "script": os.path.relpath(path, WEEKS),
                          "theme": les["listening"].get("theme", ""),
                          "intros": {p: les["listening"][p].get("intro", "") for p in ("p2", "p3", "p4", "p5")},
                          "steps": steps})
    os.makedirs(OUT, exist_ok=True)
    json.dump(exams, open(os.path.join(OUT, "exams.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    steps = [s for e in exams for s in e["steps"]]
    uniq = {(s["who"], s["say"]) for s in steps}
    print(f"{len(exams)} exams · {len(steps)} script lines · {len(uniq)} different (voice, text) · {len(problems)} problems")
    for p in problems:
        print("  " + p)
    left = [s["say"] for s in steps if "[" in s["say"] or "]" in s["say"]]
    if left:
        print("brackets left in spoken text:", left[:5])
    return exams, problems


if __name__ == "__main__":
    build()
