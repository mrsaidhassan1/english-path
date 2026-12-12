"""
Builds src/data/generated/speaking.json: the A1 Speaking sheets, Units 1-14, Lessons 1-5 (70 lessons).
    python -I scripts/import_speaking.py

Source: the data the "Week N Speaking A1" PDFs are made from (IATC English/tools/skills-pack/content/wN.json,
days[].speak: p1 = Part 1 Questions About You, p2 = Part 2 Ask and Answer role cards). Every question, model
answer, prompt and card line is checked against the PDF text, so the app shows exactly what is on the sheets.
The weekly mock exam pages are not included (Lessons 1-5 only). The word "Week" is never written to the output.
The teacher's name on the sheets, "Mr Said", is written "Mr Saeed" (Said asked for that on 25 Nov 2026).
"""
import json
import os
import re
import sys
import unicodedata

import pymupdf

sys.stdout.reconfigure(encoding="utf-8")
APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IATC = os.path.normpath(os.path.join(APP, "..", "..", "IATC English"))
SRC = os.path.join(IATC, "tools", "skills-pack", "content")
PDFS = os.path.join(IATC, "Resources", "A1", "A1 Weekly Materials")
OUT = os.path.join(APP, "src", "data", "generated", "speaking.json")


def flat(s):
    """Text for comparing with the PDF: no markup, ligatures undone, plain quotes, single spaces."""
    s = unicodedata.normalize("NFKC", s.replace("**", ""))
    s = s.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')
    return re.sub(r"\s+", " ", s).strip()


def pdf_lessons(unit):
    """PDF text of each lesson (both pages), keyed by lesson number."""
    doc = pymupdf.open(os.path.join(PDFS, f"Week {unit}", f"Week_{unit}_Speaking_A1.pdf"))
    out = {}
    for page in doc:
        text = page.get_text()
        m = re.search(r"Lesson ([1-5])\s*(✂)?\s*$", text.strip())
        if m:
            out.setdefault(int(m.group(1)), []).append(flat(text))
    return {k: " ".join(v) for k, v in out.items()}


# ------------------------------------------------------------------ voices
# Chatterbox Multilingual (OpenVox) clones a short reference recording. The references are OpenVox's own
# library of designed (fictional) British and American narrator voices; none of them is used anywhere else in
# the app (Kokoro voices read the Reading, Conversations and lessons). One accent per lesson, taking turns.
# examiner = asks the Part 1 questions; student = says the Part 1 model answers; partner = asks the Part 2 questions.
VOICES = {
    "British": {"examiner": ["Felicity", "Edmund", "Gareth"], "student": ["Laurence", "Dominic", "Alistair", "Fraser"]},
    "American": {"examiner": ["Fallon", "Everett", "Hudson"], "student": ["Landon", "Dawson", "Ashton", "Finnegan"]},
}


def cast(i):
    accent = "British" if i % 2 == 0 else "American"
    k = i // 2
    pool = VOICES[accent]
    st = pool["student"]
    return {"accent": accent, "voices": {"examiner": pool["examiner"][k % 3], "student": st[k % 4], "partner": st[(k + 2) % 4]}}


def main():
    lessons, problems = [], []
    for unit in range(1, 15):
        week = json.load(open(os.path.join(SRC, f"w{unit}.json"), encoding="utf-8-sig"))
        pdf = pdf_lessons(unit)
        assert len(week["days"]) == 5 and sorted(pdf) == [1, 2, 3, 4, 5], unit
        for n, day in enumerate(week["days"], 1):
            sp = day["speak"]
            text = pdf[n]
            check = lambda s, what: flat(s) in text or problems.append(f"Unit {unit} Lesson {n} {what}: {flat(s)}")
            check(day["theme"], "title")
            p1 = []
            for q, ar, a in sp["p1"]:
                check(q, "Part 1 question"); check(a, "Part 1 answer")
                p1.append({"q": q, "ar": ar, "a": a})
            p2 = []
            for card in sp["p2"]:
                assert len(card["prompts"]) == len(card["answers"]) == len(card["models"]) == 5, (unit, n)
                check(card["topic"], "card topic"); check(card["title"], "card name")
                for x in card["prompts"] + card["answers"] + card["models"]:
                    check(x, "card line")
                p2.append({k: card[k] for k in ("topic", "title", "prompts", "answers", "models")})
            i = len(lessons)
            lessons.append({"unit": unit, "lesson": n, "title": day["theme"], **cast(i), "p1": p1, "p2": p2})
    out = re.sub(r"\bMr\.? Said\b", "Mr Saeed", json.dumps(lessons, ensure_ascii=False, indent=1))
    for problem in problems:
        print("NOT IN PDF:", problem)
    open(OUT, "w", encoding="utf-8").write(out)
    words = re.findall(r"\b[Ww]eek\b[^\"]{0,30}", out)
    print(f"{len(lessons)} lessons → {OUT}  ·  {len(problems)} lines not found in the PDFs  ·  'week' inside text: {words}")


if __name__ == "__main__":
    main()
