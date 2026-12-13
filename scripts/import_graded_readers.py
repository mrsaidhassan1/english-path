# Imports the Graded Readers (Weeks 1-15) for the Reading page.
#   python scripts/import_graded_readers.py [path-to-A1_Graded_Readers_Stories_1-15.md]   → src/data/generated/graded-readers.json
#   python scripts/import_graded_readers.py --level a2 [path]                             → src/data/generated/a2-graded-readers.json
# A2: check the stories first with  python scripts/check_a2_readers.py  (level, focus words, grammar by week).
# Student version only: Teacher Notes are dropped. The teacher's own name never appears in the app,
# so the class teacher in the stories becomes "Mr Adel" (same rule as import_iatc_content.py).
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
RES = os.path.join(HERE, "..", "..", "..", "IATC English", "Resources")
DEFAULT_SRC = os.path.join(RES, "A1", "A1 Graded_Readers", "A1_Graded_Readers_Stories_1-15.md")
OUT = os.path.join(HERE, "..", "src", "data", "generated", "graded-readers.json")
A2_SRC = os.path.join(RES, "A2", "A2 Graded_Readers", "A2_Graded_Readers_Stories_1-15.md")
A2_OUT = os.path.join(HERE, "..", "src", "data", "generated", "a2-graded-readers.json")

SETTINGS = {1: "A first English class", 2: "Tourists at a famous tower in Riyadh", 3: "A charity walk in Abha",
            4: "A football match at the stadium", 5: "A restaurant in Jeddah", 6: "A busy week and a desert trip",
            7: "A train journey to Hail", 8: "A new flat and lost car keys", 9: "Eid with Grandfather",
            10: "A weekend in AlUla", 11: "A video call to Canada", 12: "Healthy shopping",
            13: "Volunteers at a winter shelter", 14: "Studying abroad", 15: "The English club play"}
A2_SETTINGS = {1: "A job interview at a Riyadh hotel", 2: "A video call from snowy Toronto", 3: "A Sunday morning at the office",
               4: "A padel court and a hospital in Riyadh", 5: "Camping in the Empty Quarter", 6: "A cooking course in Jeddah",
               7: "A talent night at Riyadh Season", 8: "A new family house in Riyadh", 9: "Two old friends and Grandma's advice",
               10: "The old streets of Al-Balad, Jeddah", 11: "A sale at the mall", 12: "A fiftieth birthday at an old school",
               13: "A busy mall before Eid", 14: "The Riyadh Marathon", 15: "Spring camping in the desert"}


def clean(t: str) -> str:
    t = re.sub(r"(\*\*Mr\*\*|Mr) (Hassan|Said)\b", r"\1 Adel", t)  # also "**Mr** Hassan" (only "Mr" bold)
    return t.replace("’", "'").strip()


def items(body: str, pattern: str):
    return [m.groups() for m in (re.match(pattern, l) for l in body.split("\n")) if m]


def main(src: str, level: str = "a1"):
    a2 = level == "a2"
    md = open(src, encoding="utf-8").read()
    readers = []
    for chunk in re.split(r"\n(?=# Week \d+:)", md):
        m = re.match(r"# Week (\d+): (.+)", chunk)
        if not m:
            continue
        week = int(m.group(1))
        sec = {}
        for part in re.split(r"\n## ", chunk)[1:]:
            name, _, body = part.partition("\n")
            sec[name.strip()] = body.replace("\n---", "").strip("\n")
        focus = re.search(r"\*\*Vocabulary focus:\*\* (.+)", chunk).group(1)
        story = []
        for line in sec["Story"].split("\n"):
            line = clean(line)
            if not line:
                continue
            d = re.match(r"^\*\*([^*]+):\*\*\s*(.*)$", line)  # "**Saad:** Hello!" (Weeks 1-5 script style)
            story.append({"speaker": d.group(1), "text": d.group(2)} if d else {"text": line})
        vocab = []
        for l in sec["Vocabulary Check"].split("\n"):
            cells = [clean(c) for c in l.strip().strip("|").split("|")]
            if len(cells) == 4 and cells[0] != "Word or phrase" and not set(cells[0]) <= set("-: "):
                vocab.append({"word": cells[0], "ar": cells[1], "meaning": cells[2], "example": cells[3]})
        reader = {
            "week": week,
            "title": clean(m.group(2)),
            "setting": (A2_SETTINGS if a2 else SETTINGS)[week],
            "focus": [clean(x) for x in re.split(r",\s(?![^()]*\))", focus)],
            "story": story,
            "check": [clean(q) for (q,) in items(sec["Check Your Understanding"], r"^\d+\.\s(.+)$")],
            "talk": [clean(q) for (q,) in items(sec["Talk About It"], r"^\d+\.\s(.+)$")],
            "vocab": vocab,
            "more": [{"word": clean(w), "meaning": clean(x)} for w, x in items(sec["More Words from This Week"], r"^- \*\*(.+?)\*\* – (.+)$")],
        }
        if a2:  # the Open World unit and the grammar of the week, shown above the story
            reader["level"] = "a2"
            reader["unit"] = clean(re.search(r"\*\*Open World:\*\* (.+)", chunk).group(1))
            reader["grammar"] = clean(re.search(r"\*\*Grammar:\*\* (.+)", chunk).group(1))
        readers.append(reader)
    assert len(readers) == 15, len(readers)
    out = A2_OUT if a2 else OUT
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        json.dump(readers, f, ensure_ascii=False, indent=1)
    print(f"wrote {out}: {len(readers)} readers")


if __name__ == "__main__":
    args = sys.argv[1:]
    level = "a1"
    if args[:2] and args[0] == "--level":
        level, args = args[1], args[2:]
    main(args[0] if args else (A2_SRC if level == "a2" else DEFAULT_SRC), level)
