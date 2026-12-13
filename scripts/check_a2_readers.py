# -*- coding: utf-8 -*-
"""Checks the A2 Graded Readers before they are imported.

  python scripts/check_a2_readers.py [weeks...]        e.g. python scripts/check_a2_readers.py 1 2 3

For each story: word count, words that are not A1/A2 (Oxford 3000 A1+A2, IATC A1 and A2 vocab), focus words that are
missing or not in bold, how many of that week's A2 words it uses, and grammar that comes before the week that teaches it.
It also writes the word lists it uses to scripts/data/ (oxford_a1_a2.txt, a2_vocab_weeks.tsv) so they can be checked.
Source: IATC English/Resources/A2/A2 Graded_Readers/A2_Graded_Readers_Stories_1-15.md
"""
import json, re, sys
from pathlib import Path

import pymupdf

sys.stdout.reconfigure(encoding="utf-8")
APP = Path(__file__).resolve().parents[1]
IATC = APP.parents[1] / "IATC English"
SRC = IATC / "Resources" / "A2" / "A2 Graded_Readers" / "A2_Graded_Readers_Stories_1-15.md"
OXFORD = IATC / "Resources" / "A1" / "A1 Vocabulay" / "The_Oxford_3000_by_CEFR_level.pdf"
VOCAB_PDF = IATC / "Resources" / "A2" / "A2 Vocabulary" / "A2_Vocabulary_Weeks_1-15_Student_Copy.pdf"
GEN = APP / "src" / "data" / "generated"
DATA = APP / "scripts" / "data"

# Names, places and other words a reader needs that no list has (kept short on purpose).
EXTRA = """
saad fahad majed hamad turki khalid omar nasser imran yousef bandar sami hassan adel faisal ali hamza grandma grandpa
riyadh jeddah abha hail alula tabuk dammam makkah madinah toronto canada canadian kenya kenyan britain british london
saudi arabia arabic english al hilal ittihad balad boulevard empty quarter red sea kabsa thobe abaya shemagh dates
eid ramadan mosque salam ok mr mrs ms riyals riyal sr km kg cm am pm tv dj cv padel marathon season
niagara usa ken marco ha hmm aaah oh wow popcorn sandstorm taylor faris nabil sultan daniel insha'allah
""".split()

IRREG = {
    "was": "be", "were": "be", "been": "be", "is": "be", "are": "be", "am": "be", "being": "be",
    "had": "have", "has": "have", "did": "do", "does": "do", "done": "do", "went": "go", "gone": "go", "goes": "go",
    "made": "make", "said": "say", "saw": "see", "seen": "see", "took": "take", "taken": "take", "came": "come",
    "got": "get", "gotten": "get", "gave": "give", "given": "give", "found": "find", "thought": "think", "told": "tell",
    "became": "become", "left": "leave", "felt": "feel", "brought": "bring", "began": "begin", "begun": "begin",
    "kept": "keep", "held": "hold", "wrote": "write", "written": "write", "stood": "stand", "heard": "hear",
    "meant": "mean", "met": "meet", "ran": "run", "paid": "pay", "sat": "sit", "spoke": "speak", "spoken": "speak",
    "lay": "lie", "led": "lead", "read": "read", "grew": "grow", "grown": "grow", "lost": "lose", "fell": "fall",
    "fallen": "fall", "sent": "send", "built": "build", "understood": "understand", "drew": "draw", "drawn": "draw",
    "broke": "break", "broken": "break", "spent": "spend", "cut": "cut", "rose": "rise", "drove": "drive",
    "driven": "drive", "bought": "buy", "wore": "wear", "worn": "wear", "chose": "choose", "chosen": "choose",
    "ate": "eat", "eaten": "eat", "drank": "drink", "drunk": "drink", "slept": "sleep", "woke": "wake",
    "woken": "wake", "won": "win", "sold": "sell", "taught": "teach", "caught": "catch", "flew": "fly", "flown": "fly",
    "forgot": "forget", "forgotten": "forget", "knew": "know", "known": "know", "swam": "swim", "sang": "sing",
    "sung": "sing", "rang": "ring", "hid": "hide", "hidden": "hide", "hurt": "hurt", "put": "put", "set": "set",
    "shut": "shut", "let": "let", "hit": "hit", "threw": "throw", "thrown": "throw", "blew": "blow", "blown": "blow",
    "stole": "steal", "stolen": "steal", "shook": "shake", "fed": "feed", "fought": "fight", "dug": "dig",
    "lit": "light", "shone": "shine", "froze": "freeze", "frozen": "freeze", "rode": "ride", "ridden": "ride",
    "sank": "sink", "bit": "bite", "hung": "hang", "lent": "lend", "bent": "bend", "struck": "strike",
    "children": "child", "men": "man", "women": "woman", "people": "person", "feet": "foot", "teeth": "tooth",
    "mice": "mouse", "better": "good", "best": "good", "worse": "bad", "worst": "bad", "further": "far",
    "farther": "far", "me": "i", "him": "he", "her": "she", "us": "we", "them": "they", "its": "it", "my": "i",
    "mine": "i", "an": "a", "those": "that", "these": "this", "ca": "can", "wo": "will", "sha": "shall", "n't": "not", "lives": "life", "wives": "wife",
    "knives": "knife", "leaves": "leaf", "shelves": "shelf", "halves": "half", "loaves": "loaf",
}
CONTRACT = re.compile(r"(?i)(n't|'s|'re|'ve|'ll|'d|'m)$")


def words_of(text):
    return re.findall(r"[A-Za-z]+(?:['’][A-Za-z]+)*", text.replace("’", "'"))


def candidates(w):
    w = w.lower().replace("’", "'")
    if w.endswith("n't"):
        w = {"won't": "will", "can't": "can", "shan't": "shall"}.get(w, w[:-3])
    w = CONTRACT.sub("", w)
    out = {w, IRREG.get(w, w)}
    for suf, rep in (("ies", "y"), ("ied", "y"), ("ier", "y"), ("iest", "y"), ("ily", "y"), ("es", ""), ("s", ""),
                     ("ed", ""), ("ed", "e"), ("d", ""), ("ing", ""), ("ing", "e"), ("er", ""), ("er", "e"),
                     ("est", ""), ("est", "e"), ("ly", ""), ("ly", "le"), ("ness", ""), ("ful", ""), ("ment", "")):
        if w.endswith(suf) and len(w) - len(suf) >= 2:
            b = w[: -len(suf)] + rep
            out.add(b)
            if len(b) > 2 and b[-1] == b[-2] and b[-1] not in "lsez":  # stopped, running, bigger
                out.add(b[:-1])
            out.add(IRREG.get(b, b))
    return out


def lemma(w):
    lw = w.lower().replace("’", "'")
    if lw in IRREG:
        return IRREG[lw]
    c = set(candidates(w))
    for x in list(c):
        c |= candidates(x)
    for x in sorted(c, key=lambda s: (len(s), s)):
        if x in ALLOWED:
            return x
    return min(c, key=len)


def oxford_words():
    text = "".join(p.get_text() for p in pymupdf.open(OXFORD))
    a2 = text.index("\nA2\n")
    b1 = text.index("\nB1\n")
    out = []
    for line in text[:b1].splitlines():
        line = line.replace("\xa0", " ").strip()
        m = re.match(r"^([A-Za-z][A-Za-z' ,/.\-]*?)\s+(?:(?:n|v|adj|adv|prep|pron|det|conj|exclam|number|modal|auxiliary|indefinite|definite|infinitive|ordinal)\b)", line)
        if m:
            for part in re.split(r"[,/]", m.group(1)):
                part = re.sub(r"\d+$", "", part.strip())
                if part:
                    out.append(part.lower())
    return out


def a2_week_words():
    """{week: [(word, ar, meaning, lesson)]} for Weeks 1-14 (app data) and Week 15 (vocab PDF)."""
    known = {}  # Arabic and meanings the app already has (Weeks 1-14)
    content = json.loads((GEN / "a2-content.json").read_text(encoding="utf-8"))
    for u in content["units"]:
        for l in u["lessons"]:
            for w in l["words"]:
                known[(u["n"], w["word"].lower())] = (w.get("ar", ""), w.get("meaning", ""))
    weeks = {}
    week = lesson = 0
    for page in pymupdf.open(VOCAB_PDF):
        lines = [l.replace("ﬁ", "fi").replace("ﬂ", "fl").replace("ﬃ", "ffi").replace("ﬀ", "ff").strip() for l in page.get_text().splitlines()]
        for i, line in enumerate(lines):
            m = re.match(r"^Week (\d+)$", line)
            if m and i < 2:
                week = int(m.group(1))
            m = re.match(r"^Lesson (\d) —", line)
            if m:
                lesson = int(m.group(1))
            if re.fullmatch(r"\d+", line) and i + 1 < len(lines) and week and lesson:
                m = re.match(r"^([A-Za-z][A-Za-z' ()/.,\-…?]*?)\s*(?:[؀-ۿ()ﭐ-﻿]|$)", lines[i + 1])
                if m and m.group(1):
                    w = m.group(1).strip()
                    ar, mean = known.get((week, w.lower()), ("", ""))
                    rows = weeks.setdefault(week, [])
                    if not any(r[0] == w and r[3] == lesson for r in rows):
                        rows.append((w, ar, mean, lesson))
    return weeks


def build_allowed():
    allowed = set(EXTRA)
    ox = oxford_words()
    allowed |= {t for w in ox for t in words_of(w.lower())}
    a1 = json.loads((GEN / "iatc-content.json").read_text(encoding="utf-8"))
    for v in a1["vocab"]:
        allowed |= {t.lower() for t in words_of(v["word"])}
    for r in json.loads((GEN / "graded-readers.json").read_text(encoding="utf-8")):
        for v in r["vocab"] + r["more"]:
            allowed |= {t.lower() for t in words_of(v["word"])}
    weeks = a2_week_words()
    for rows in weeks.values():
        for w, *_ in rows:
            allowed |= {t.lower() for t in words_of(w)}
    DATA.mkdir(exist_ok=True)
    (DATA / "oxford_a1_a2.txt").write_text("\n".join(sorted(set(ox))) + "\n", encoding="utf-8")
    with open(DATA / "a2_vocab_weeks.tsv", "w", encoding="utf-8") as f:
        f.write("week\tlesson\tword\tarabic\tmeaning\n")
        for wk in sorted(weeks):
            for w, ar, mean, les in weeks[wk]:
                f.write(f"{wk}\t{les}\t{w}\t{ar}\t{mean}\n")
    return allowed, weeks


ALLOWED, WEEKS = build_allowed()


def phrase_alts(entry):
    """Each alternative is a list of segments; "more … than" gives [[more], [than]] (up to 3 words between)."""
    e = re.sub(r"\(.*?\)|\?|!", " ", entry.lower()).replace("...", "…")
    alts = []
    for a in re.split(r"\s*/\s*", e):
        segs = [[lemma(t) for t in words_of(s)] for s in a.split("…")]
        segs = [s for s in segs if s]
        if segs:
            alts.append(segs)
    return alts


def contains(seq, segs, gap=3):
    def at(start, k, first):
        s = segs[k]
        n = len(s)
        rng = range(start, len(seq) - n + 1) if first else range(start, min(start + gap + 1, len(seq) - n + 1))
        for i in rng:
            if seq[i:i + n] == s and (k + 1 == len(segs) or at(i + n, k + 1, False)):
                return True
        return False
    return at(0, 0, True)


GRAMMAR = [  # (first week it is taught, name, pattern)
    (7, "present perfect", r"\b(have|has|haven't|hasn't|I've|you've|we've|they've)\s+(never\s+|ever\s+|just\s+|already\s+|not\s+)?(been|done|seen|gone|made|had|met|eaten|written|taken|given|won|lost|lived|tried|visited|finished|\w+ed)\b"),
    (8, "for/since with present perfect", r"\bsince\b"),
    (10, "will / might", r"\b(will|won't|might|\w+'ll)\b"),
    (11, "going to", r"\b(am|is|are|'m|'s|'re)\s+(not\s+)?going\s+to\s+(?!the\b|a\b|an\b|my\b|his\b|her\b|their\b|our\b|your\b|school\b|work\b|bed\b)"),
    (12, "passive", r"\b(is|are|was|were)\s+(built|made|stolen|invented|written|taken|given|opened|found|painted|designed|sold|used|called)\b(?!\s+(?:to)\b)"),
    (12, "conditional", r"(?:^|[.!?\"]\s*)(If|Unless)\b(?! I were you)"),
]


def check(week, title, chunk):
    sec = {}
    for part in re.split(r"\n## ", chunk)[1:]:
        name, _, body = part.partition("\n")
        sec[name.strip()] = body.replace("\n---", "").strip("\n")
    problems, notes = [], []
    for need in ("Story", "Check Your Understanding", "Talk About It", "Vocabulary Check", "More Words from This Week", "Teacher Notes"):
        if need not in sec:
            problems.append(f"missing section: {need}")
    for need in ("Open World", "Grammar", "Vocabulary focus"):
        if not re.search(rf"\*\*{need}:\*\*", chunk):
            problems.append(f"missing line: **{need}:**")
    if problems:
        return problems, notes
    story = sec["Story"]
    plain = story.replace("**", "")
    toks = words_of(plain)
    count = len(toks)
    target = 550 if week <= 5 else 650 if week <= 10 else 750
    if not (target - 80 <= count <= target + 150):
        problems.append(f"length {count} words (aim about {target})")
    else:
        notes.append(f"{count} words")
    glossed = set()
    vrows = []
    for l in sec["Vocabulary Check"].split("\n"):
        cells = [c.strip() for c in l.strip().strip("|").split("|")]
        if len(cells) == 4 and cells[0] != "Word or phrase" and not set(cells[0]) <= set("-: "):
            vrows.append(cells)
            glossed |= {t.lower() for t in words_of(cells[0])}
    if not 12 <= len(vrows) <= 15:
        problems.append(f"Vocabulary Check has {len(vrows)} rows (want 12-15)")
    for cells in vrows:
        if not re.search(r"[؀-ۿ]", cells[1]):
            problems.append(f"no Arabic for '{cells[0]}'")
        ex = cells[3].replace("**", "")
        if ex.rstrip(".!?\"") not in plain:
            problems.append(f"example for '{cells[0]}' is not from the story: {ex}")
    for name, n in (("Check Your Understanding", 3), ("Talk About It", 2)):
        k = len(re.findall(r"^\d+\.\s", sec[name], re.M))
        if k != n:
            problems.append(f"{name}: {k} items (want {n})")
    # level
    off = sorted({t for t in toks if not any(c in ALLOWED or c in glossed for c in candidates(t)) and not t[0].isdigit()}, key=str.lower)
    off = [t for t in off if t.lower() not in ALLOWED]
    if off:
        problems.append("not A1/A2: " + ", ".join(off))
    # focus words in bold
    focus = re.search(r"\*\*Vocabulary focus:\*\* (.+)", chunk).group(1)
    bold = " ".join(re.findall(r"\*\*(.+?)\*\*", story))
    bold_lem = [lemma(t) for t in words_of(bold)]
    story_lem = [lemma(t) for t in toks]
    for item in [x.strip() for x in re.split(r",\s(?![^()]*\))", focus)]:
        alts = phrase_alts(item)
        if not alts:
            continue
        if not any(contains(story_lem, a) for a in alts):
            problems.append(f"focus word not in story: {item}")
        elif not any(contains(bold_lem, a) for a in alts):
            problems.append(f"focus word not bold: {item}")
    # coverage of the week's words
    used, per_lesson = [], {}
    for w, _ar, _m, les in WEEKS.get(week, []):
        if any(contains(story_lem, a) for a in phrase_alts(w)):
            used.append(w)
            per_lesson[les] = per_lesson.get(les, 0) + 1
    total = len(WEEKS.get(week, []))
    lessons = sorted({les for *_x, les in WEEKS.get(week, [])})
    notes.append(f"uses {len(used)}/{total} week words; by lesson " + " ".join(f"L{l}:{per_lesson.get(l, 0)}" for l in lessons))
    if len(used) < 35:
        problems.append(f"uses only {len(used)} of the week's words (want 35+)")
    for l in lessons:
        if per_lesson.get(l, 0) < 3:
            problems.append(f"Lesson {l} words used: {per_lesson.get(l, 0)} (want 3+)")
    # grammar too early
    for wk, name, pat in GRAMMAR:
        if week < wk:
            hits = {m.group(0).strip() for m in re.finditer(pat, plain, re.M)}
            if hits:
                problems.append(f"{name} before Week {wk}: " + "; ".join(sorted(hits)))
    return problems, notes


def main(only):
    md = SRC.read_text(encoding="utf-8")
    seen, bad = [], 0
    for chunk in re.split(r"\n(?=# Week \d+:)", md):
        m = re.match(r"# Week (\d+): (.+)", chunk)
        if not m:
            continue
        week = int(m.group(1))
        seen.append(week)
        if only and week not in only:
            continue
        problems, notes = check(week, m.group(2), chunk)
        print(f"Week {week}: {m.group(2)}  ({'; '.join(notes)})")
        for p in problems:
            print("   !", p)
        bad += len(problems)
    print(f"\nweeks found: {seen}\n{bad} problem(s)")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main({int(a) for a in sys.argv[1:]}))
