# -*- coding: utf-8 -*-
"""Import the A2 weekly materials (Weeks 1-14) into src/data/generated/a2-content.json.

Sources (read only):
  IATC English/tools/a2-week-papers/          content_wN.py (Reading & Writing papers), listen_wN.py / wk_dataN.py (listening)
  IATC English/Resources/A2/A2 Weekly Materials/Week N/
      WN_01_Vocabulary_Practice.docx          word bank, Task A, Task B
      WN_04_Speaking_Practice.docx            Part 1 questions, Part 2 cards
      WN_05_Teacher_Guide_and_Answer_Key.docx Task A / Task B answers
      WeekN_Teacher_Reading_Writing_Lesson_K.pdf, Week_N_A2_Listening_Exam/*Teacher_Version.pdf   answer keys (checked)
      Week_1_A2_Listening_Exam/OpenVox Scripts  (Week 1 has no listen module)
  IATC English/Resources/A2/A2 Vocabulary/    topic and KET word lists (Arabic), A2_Vocabulary_Weeks_1-15.pdf (Week 1 words)
  scripts/a2_arabic_extra.tsv                 Arabic read from PDF images / written for the app

Every answer letter is checked against the teacher PDFs; the script stops on any difference.
Run:  python scripts/import_a2.py
"""
import copy, importlib, json, re, shutil, sys
from pathlib import Path

import docx
import pymupdf
from docx.oxml.ns import qn

sys.stdout.reconfigure(encoding="utf-8")
APP = Path(__file__).resolve().parents[1]
IATC = APP.parents[1] / "IATC English"
TOOL = IATC / "tools" / "a2-week-papers"
WEEKS = IATC / "Resources" / "A2" / "A2 Weekly Materials"
VOC = IATC / "Resources" / "A2" / "A2 Vocabulary"
OUT = APP / "src" / "data" / "generated" / "a2-content.json"
IMG_OUT = APP / "public" / "a2" / "img"
sys.path.insert(0, str(TOOL))
L3 = "ABC"
PROBLEMS = []


def problem(msg):
    PROBLEMS.append(msg)


def clean(s):
    """House rules: no 'Mr Said' (privacy test rule), straight text."""
    if s is None:
        return s
    s = s.replace("Mr Said", "Mr Adel").replace("’", "'").replace("‘", "'")
    return s


# ------------------------------------------------------------------ docx helpers
def docx_rows(path):
    d = docx.Document(str(path))
    out = []
    for el in d.element.body.iterchildren():
        if el.tag == qn("w:p"):
            out.append(("P", ["".join(x.text or "" for x in el.iter(qn("w:t")))]))
        elif el.tag == qn("w:tbl"):
            for r in el.iterchildren(qn("w:tr")):
                out.append(("R", ["".join(x.text or "" for x in c.iter(qn("w:t"))) for c in r.iterchildren(qn("w:tc"))]))
    return out


def pdf_text(path):
    d = pymupdf.open(str(path))
    # some papers use a font whose "ti" ligature has no text value (it comes out as U+FFFD)
    return "\n".join(p.get_text("text", flags=0) for p in d).replace("�", "ti")


# ------------------------------------------------------------------ Arabic and word details
def word_sources():
    src = {}

    def put(word, **kw):
        k = word.strip().lower()
        cur = src.setdefault(k, {})
        for a, b in kw.items():
            if b and b.strip() and not cur.get(a):
                cur[a] = b.strip()

    for k, c in docx_rows(VOC / "A2 Vocabulary Topics" / "A2_Vocabulary_Topics_Words.docx"):
        if k == "R" and len(c) >= 6 and c[0].strip().isdigit():
            put(c[1], ar=c[2], pos=c[3], meaning=c[4], example=c[5])
    for w in range(9, 15):
        m = importlib.import_module(f"wk_data{w}")
        for grp in m.VOCAB:
            for t in grp:
                put(t[0], ar=t[1], example=t[2] if len(t) > 2 else "")
    for k, c in docx_rows(VOC / "A2 Vocabulary Topics" / "KET_Tests_1-14_Vocabulary_List.docx"):
        if k == "R" and len(c) >= 5 and c[0].strip().isdigit():
            put(c[1], ar=c[2], pos=c[3])
    a1 = json.loads((APP / "src" / "data" / "generated" / "iatc-content.json").read_text(encoding="utf-8"))
    for v in a1["vocab"]:
        put(v["word"], ar=v.get("ar", ""), pos=v.get("pos", ""), meaning=v.get("meaning", ""), example=v.get("example", ""))
    extra = {}
    for line in (APP / "scripts" / "a2_arabic_extra.tsv").read_text(encoding="utf-8").splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        parts = line.split("\t")
        extra[(int(parts[0]), parts[1].strip().lower())] = (parts[2].strip(), len(parts) > 3 and parts[3].strip() == "check")
    return src, extra


def week1_details():
    """Week 1 words: pos, meaning, example from the vocabulary PDF (columns by x position)."""
    d = pymupdf.open(str(VOC / "A2_Vocabulary_Weeks_1-15.pdf"))
    out = {}
    cols = [("n", 0, 70), ("word", 70, 147), ("ar", 147, 239), ("pos", 239, 295), ("meaning", 295, 403), ("example", 403, 530)]
    for pno in range(5):
        words = d[pno].get_text("words", flags=0)
        starts = sorted({round(w[1]) for w in words if w[0] < 70 and w[4].isdigit() and 150 < w[1] < 800})
        starts = sorted(set(starts))
        # section headers and the dictation box end a row too
        stops = sorted({round(w[1]) for w in words if w[0] < 75 and w[4] in ("MORE", "OPEN", "Dictation", "Words:")})
        for i, y in enumerate(starts):
            y2 = min([starts[i + 1] if i + 1 < len(starts) else 790] + [z for z in stops if z > y + 2])
            row = {}
            for name, x0, x1 in cols:
                tok = [w for w in words if x0 <= (w[0] + w[2]) / 2 < x1 and y - 2 <= w[1] < y2 - 2 and w[1] < 790]
                tok.sort(key=lambda w: (round(w[1] / 4), w[0]))
                row[name] = " ".join(t[4] for t in tok)
            # section headers ("MORE WORDS ON THE TOPIC") sit between rows: cut them out of the example column
            for name in ("meaning", "example", "pos", "word"):
                row[name] = re.split(r"\s(?:MORE WORDS|OPEN WORLD|Dictation)", row[name])[0].strip()
            if row["word"]:
                out[row["word"].lower()] = row
    return out


# ------------------------------------------------------------------ vocabulary practice docx
def vocab_week(w, guide_rows):
    rows = docx_rows(WEEKS / f"Week {w}" / f"W{w}_01_Vocabulary_Practice.docx")
    lessons = {}
    cur = None
    mode = None
    bank_mode = False
    for k, c in rows:
        t = " ".join(c).strip()
        if "Word Bank" in t:
            bank_mode = True
            cur = None
            continue
        m = re.match(r"^Lesson (\d)\s*[–-]\s*(.+)$", t)
        if m and (k == "R" or bank_mode):
            cur = lessons.setdefault(int(m.group(1)), dict(title=m.group(2).strip(), bank=[], a_words=[], a_means=[], box=[], b_items=[]))
            mode = None
            continue
        if cur is None:
            continue
        if bank_mode:
            if k == "R":
                cur["bank"] += [x.replace("☐", "").strip() for x in c if x.replace("☐", "").strip()]
            continue
        if t.startswith("Task A"):
            mode = "A"
            continue
        if t.startswith("Task B"):
            mode = "B"
            continue
        if re.match(r"^(Review|Task [C-E])", t):
            mode = None
            cur = None
            continue
        if mode == "A" and k == "R" and len(c) >= 4 and re.match(r"^\d+\.", c[0].strip()):
            cur["a_words"].append(re.sub(r"^\d+\.\s*", "", c[0]).strip())
            cur["a_means"].append((c[2].strip(), c[3].strip()))
        elif mode == "B" and k == "R" and "·" in t:
            cur["box"] = [x.strip() for x in t.split("·") if x.strip()]
        elif mode == "B" and k == "P" and re.match(r"^\d+\.", t):
            cur["b_items"].append(re.sub(r"^\d+\.\s*", "", t).strip())
    # answers from the teacher guide
    keys = {}
    on = False
    for k, c in guide_rows:
        t = " ".join(c)
        if "Answer key – Vocabulary Practice" in t:
            on = True
            continue
        if on and k == "R" and re.match(r"^L\d$", c[0].strip()):
            keys[int(c[0].strip()[1])] = (c[1], c[2])
        elif on and keys and "Answer key" in t:
            break
    out = {}
    for n, l in sorted(lessons.items()):
        ka, kb = keys.get(n, ("", ""))
        task_a = None
        pairs = re.findall(r"(\d)\s*-\s*([A-F])", ka)
        if pairs and len(pairs) == len(l["a_words"]):
            means = dict(l["a_means"])
            task_a = [[l["a_words"][int(i) - 1], means[letter]] for i, letter in pairs]
        elif l["a_words"]:
            problem(f"Week {w} Lesson {n}: Task A answers not found ({ka!r})")
        bans = [x.strip() for x in re.split(r"\d+\.\s*", kb) if x.strip().strip(",").strip()]
        bans = [x.strip().rstrip(",").strip() for x in bans]
        task_b = None
        if l["b_items"] and len(bans) == len(l["b_items"]):
            task_b = dict(box=l["box"], items=[dict(text=clean(s.replace("________", "___")), answer=a) for s, a in zip(l["b_items"], bans)])
            for it in task_b["items"]:
                if "___" not in it["text"]:
                    problem(f"Week {w} Lesson {n}: Task B sentence without a gap: {it['text']}")
        elif l["b_items"]:
            problem(f"Week {w} Lesson {n}: Task B answers do not match ({kb!r})")
        out[n] = dict(title=l["title"], bank=l["bank"], taskA=task_a, taskB=task_b)
    return out


# ------------------------------------------------------------------ speaking docx
# ------------------------------------------------------------------ grammar (the "Grammar Spot" slide of each lesson)
def grammar_week(w):
    """Rules, examples and the 3-question check of each lesson; the answers are in the slide notes."""
    from pptx import Presentation
    out = {}
    for s in Presentation(str(WEEKS / f"Week {w}" / f"Week_{w}_A2_Lesson_Slides.pptx")).slides:
        texts = [sh.text_frame.text for sh in s.shapes if sh.has_text_frame and sh.text_frame.text.strip()]
        title = next((t for t in texts if t.startswith("Grammar Spot:")), None)
        if not title:
            continue
        n = int(next(t for t in texts if re.fullmatch(r"LESSON \d", t.strip())).split()[1])
        rules = next(t for t in texts if t.lstrip().startswith("•"))
        examples = next(t for t in texts if t.lstrip().startswith("✓"))
        turn = next(t for t in texts if re.match(r"\s*1\.", t))
        notes = s.notes_slide.notes_text_frame.text if s.has_notes_slide else ""
        answers = re.findall(r"\d\)\s*(.+?)(?=\s+\d\)|$)", notes.replace("ANSWERS", "").strip())
        check = []
        for k, line in enumerate(x for x in turn.splitlines() if x.strip()):
            # "2.  I ___ the explanation. (understood / understand) yesterday." -> words after the options join the question
            m = re.match(r"\s*\d\.\s+(.*?)\s*\(([^()]*/[^()]*)\)\s*(.*?)\s*$", line)
            if not m or k >= len(answers):
                problem(f"W{w} L{n} grammar check line not understood: {line!r}")
                continue
            opts = [clean(o.strip()) for o in m.group(2).split("/")]
            ans = clean(answers[k].strip())
            if ans not in opts:
                problem(f"W{w} L{n} grammar answer {ans!r} not in {opts}")
                continue
            q = m.group(1)
            if m.group(3):
                q = re.sub(r"[.?!]$", "", q) + " " + m.group(3)
            check.append(dict(q=clean(q), options=opts, answer=opts.index(ans)))
        out[n] = dict(title=clean(title.split(":", 1)[1].strip()),
                      rules=[clean(re.sub(r"^\s*•\s*", "", x)) for x in rules.splitlines() if x.strip()],
                      examples=[clean(re.sub(r"^\s*✓\s*", "", x)) for x in examples.splitlines() if x.strip()],
                      check=check)
    for n in range(1, 6):
        if n not in out:
            problem(f"W{w} L{n}: no Grammar Spot slide")
    return out


def speaking_week(w):
    rows = docx_rows(WEEKS / f"Week {w}" / f"W{w}_04_Speaking_Practice.docx")
    groups, frames, cards, follow = [], [], [], []
    part = 0
    phase2 = False
    for k, c in rows:
        t = " ".join(c).strip()
        if t.startswith("Part 1"):
            part = 1
            continue
        if t.startswith("Part 2"):
            part = 2
            continue
        if t.startswith("Pair-work") or t.startswith("Class activity"):
            part = 3
            continue
        if part == 1:
            if k == "P" and t and t != "Answer frames":
                groups.append(dict(title=t, qs={}))
            elif k == "R" and groups and re.match(r"^\d+\.", c[0].strip()):
                for cell in c:
                    m = re.match(r"^(\d+)\.\s*(.+)$", cell.strip())
                    if m:
                        groups[-1]["qs"][int(m.group(1))] = clean(m.group(2).strip())
            elif k == "R" and "…" in t:
                body = c[0].split("Add one more idea")[0]
                frames = [clean(x.strip()) for x in re.split(r"(?<=\.)(?=[A-Z])", body) if x.strip()]
        elif part == 2:
            if t.startswith("Phase 2"):
                phase2 = True
                continue
            m = re.match(r"^Card \d+\s*[–-]\s*([^:]+):\s*(.+)$", t)
            if m:
                cards.append(dict(title=clean(m.group(1).strip()), question=clean(m.group(2).strip()), prompts=[]))
            elif k == "R" and cards and not phase2 and len(c) >= 3:
                cards[-1]["prompts"] = [clean(x.strip()) for x in c if x.strip()]
            elif phase2 and k == "R" and "•" in t:
                follow = [clean(x.strip()) for x in t.split("•") if x.strip()]
    p1 = [q for g in groups for _, q in sorted(g["qs"].items())]
    if not p1 or not cards:
        problem(f"Week {w}: speaking sheet not read ({len(p1)} questions, {len(cards)} cards)")
    # five lessons: Part 1 questions shared out in order; cards 1-4 for Lessons 1-4, Lesson 5 = the examiner's Phase 2 questions
    per = [p1[round(i * len(p1) / 5): round((i + 1) * len(p1) / 5)] for i in range(5)]
    out = {}
    for n in range(1, 6):
        card = cards[n - 1] if n - 1 < len(cards) else None
        out[n] = dict(p1=per[n - 1], frames=frames, card=card, followUp=follow if n == 5 or card is None else [])
    return out


# ------------------------------------------------------------------ reading and writing papers
def teacher_key(path):
    t = pdf_text(path)
    keys = {}
    part = None
    lines = [x.strip() for x in t.splitlines()]
    for i, x in enumerate(lines):
        m = re.match(r"^Part ([1-5])$", x)
        if m:
            part = int(m.group(1))
            continue
        if part and part <= 4 and re.match(r"^\d{1,2}$", x) and i + 1 < len(lines) and re.match(r"^[A-C]$", lines[i + 1]):
            keys[int(x)] = lines[i + 1]
        if part == 5 and re.match(r"^(2[5-9]|30)$", x) and i + 1 < len(lines):
            keys.setdefault(int(x), lines[i + 1])
        if x.startswith("Parts 1"):
            part = None
    return keys


def reading_week(w):
    mod = importlib.import_module(f"content_w{w}")
    import build_papers
    out = {}
    for raw in mod.LESSONS:
        l = copy.deepcopy(raw)
        if hasattr(mod, "TARGETS"):
            build_papers.rebalance(l, mod.TARGETS[l["n"]])
        n = l["n"]
        idx = lambda a: L3.index(a)
        p1 = [dict(sign=clean(x["sign"]), q=clean(x.get("q")), opts=[clean(o) for o in x["opts"]], ans=idx(x["ans"]), why=clean(x["why"])) for x in l["p1"]]
        p2 = dict(title=clean(l["p2"]["title"]), people=[[clean(a), clean(b)] for a, b in l["p2"]["people"]],
                  qs=[dict(q=clean(q), ans=idx(a), why=clean(why)) for q, a, why in l["p2"]["qs"]])
        p3 = dict(title=clean(l["p3"]["title"]), paras=[clean(p) for p in l["p3"]["paras"]],
                  qs=[dict(q=clean(x["q"]), opts=[clean(o) for o in x["opts"]], ans=idx(x["ans"]), why=clean(x["why"])) for x in l["p3"]["qs"]])
        p4 = dict(title=clean(l["p4"]["title"]), text=clean(l["p4"]["text"]),
                  qs=[dict(n=qn_, opts=[clean(o) for o in opts], ans=idx(a), why=clean(why)) for qn_, opts, a, why in l["p4"]["qs"]])
        p5 = dict(frm=clean(l["p5"]["frm"]), to=clean(l["p5"].get("to", "Sam")), text=clean(l["p5"]["text"]),
                  qs=[dict(n=qn_, answers=[a.strip() for a in re.split(r"\s*/\s*", ans)], why=clean(why)) for qn_, ans, why in l["p5"]["qs"]])
        p6 = l["p6"]
        p7 = l["p7"]
        writing = dict(
            p6=dict(intro=clean(p6["intro"]), bullets=[clean(b) for b in p6["bullets"]], to=p6.get("to", "Sam"), words=p6.get("words", 25), sample=clean(p6["sample"])),
            p7=dict(title=clean(p7.get("title", "")), images=list(p7["images"]), words=p7.get("words", 35), pics=[clean(x) for x in p7.get("pics", [])], sample=clean(p7["sample"])),
        )
        # check every answer against the teacher paper
        key = teacher_key(WEEKS / f"Week {w}" / f"Week{w}_Teacher_Reading_Writing_Lesson_{n}.pdf")
        mine = {}
        for i, x in enumerate(p1, 1):
            mine[i] = L3[x["ans"]]
        for i, x in enumerate(p2["qs"], 7):
            mine[i] = "ABC"[x["ans"]]
        for i, x in enumerate(p3["qs"], 14):
            mine[i] = L3[x["ans"]]
        for x in p4["qs"]:
            mine[x["n"]] = L3[x["ans"]]
        for q, a in mine.items():
            if key.get(q) != a:
                problem(f"Week {w} Lesson {n} Q{q}: data {a}, teacher paper {key.get(q)}")
        for x in p5["qs"]:
            k5 = key.get(x["n"], "")
            if x["answers"][0].lower() not in k5.lower():
                problem(f"Week {w} Lesson {n} Q{x['n']}: data {x['answers']}, teacher paper {k5!r}")
        out[n] = dict(title=clean(l["title"]), topic=clean(l.get("topic", "")), reading=dict(p1=p1, p2=p2, p3=p3, p4=p4, p5=p5), writing=writing)
    return out


# ------------------------------------------------------------------ listening
def lines_of(talk):
    return [[clean(n), s, clean(t)] for n, s, t in talk]


def listening_from_module(w):
    import build_listening
    mod = importlib.import_module(f"listen_w{w}")
    out = {}
    for raw in mod.LESSONS:
        l = build_listening.prepare(raw)
        n = l["n"]
        p1 = [dict(q=clean(it[0]), opts=[clean(o) for o in it[1]], ans=L3.index(it[2]), lines=lines_of(it[4])) for it in l["p1"]]
        p2 = l["p2"]
        rows = [dict(label=clean(a), pre=clean(b), post=clean(c), answer=clean(d)) for a, b, c, d in p2["rows"]]
        p3 = [dict(q=clean(it[0]), opts=[clean(o) for o in it[1]], ans=L3.index(it[2])) for it in l["p3q"]]
        p4 = [dict(q=clean(it[0]), opts=[clean(o) for o in it[1]], ans=L3.index(it[2])) for it in l["p4q"]]
        p5 = l["p5"]
        out[n] = dict(
            theme=clean(l["theme"]),
            ex=dict(q=clean(l["ex"][0]), opts=[clean(o) for o in l["ex"][1]], lines=lines_of(l["ex"][2])),
            p1=p1,
            p2=dict(intro=clean(p2["intro"]), title=clean(p2["title"]), rows=rows, lines=lines_of(p2["talk"])),
            p3=dict(intro=clean(l["p3intro"]), qs=p3, lines=lines_of(l["p3talk"])),
            p4=dict(intro=clean(l["p4intro"]), qs=p4, lines=lines_of(l["p4talk"])),
            p5=dict(intro=clean(p5["intro"]), left=p5["left"], example=[clean(p5["example"][0]), "ABCDEFGH".index(p5["example"][1])],
                    items=[dict(name=clean(nm), ans="ABCDEFGH".index(a)) for nm, a in p5["items"]], options=[clean(o) for o in p5["options"]],
                    lines=lines_of(p5["talk"])),
        )
    return out


def listening_key(path):
    """Answer key of a teacher listening paper: {question: 'B - Spanish' or 'Daniel'}."""
    t = pdf_text(path)
    t = t[t.find("Answer Key"):]
    t = t[: t.find("1 mark each")]
    keys = {}
    for line in t.splitlines()[1:]:
        # a line can hold two entries in the three-column key: "2 B – Hamad's twin sister 11 B – a Canadian man"
        for part in re.split(r"\s(?=\d{1,2}\s+[A-H]\s+[–-]\s)", line.strip()):
            m = re.match(r"^(\d{1,2})\s+(.+)$", part.strip())
            if m and 1 <= int(m.group(1)) <= 25:
                keys.setdefault(int(m.group(1)), m.group(2).strip())
    return keys


def check_listening(w, n, l):
    key = listening_key(WEEKS / f"Week {w}" / f"Week_{w}_A2_Listening_Exam" / f"Week_{w}_Lesson_{n}_A2_Listening_Exam_Teacher_Version.pdf")
    mine = {}
    for i, x in enumerate(l["p1"], 1):
        mine[i] = L3[x["ans"]]
    for i, r in enumerate(l["p2"]["rows"], 6):
        mine[i] = r["answer"]
    for i, x in enumerate(l["p3"]["qs"], 11):
        mine[i] = L3[x["ans"]]
    for i, x in enumerate(l["p4"]["qs"], 16):
        mine[i] = L3[x["ans"]]
    for i, x in enumerate(l["p5"]["items"], 21):
        mine[i] = "ABCDEFGH"[x["ans"]]
    for q, a in mine.items():
        k = key.get(q, "")
        if not (k == a or k.startswith(a + " ") or k.startswith(a + "–") or k.lower().startswith(a.lower())):
            problem(f"Week {w} Lesson {n} listening Q{q}: data {a!r}, teacher paper {k!r}")


VOICE_SEX = {"Man": "M", "Guest": "F", "Host": "F", "Woman": "F"}
# Week 1 scripts sometimes read a woman's lines with the [Man] voice: her name decides.
FEMALE_NAMES = {"Dina", "Nora", "Sara", "Lina", "Reem", "Hana", "Salma", "Mona", "Dana", "Huda", "Rana", "Yara", "Aunt", "Ms Dana", "Woman", "Reporter"}


def listening_week1():
    """Week 1 has no listen module: questions and answers from the teacher papers, recordings from the OpenVox scripts."""
    base = WEEKS / "Week 1" / "Week_1_A2_Listening_Exam"
    out = {}
    for n in range(1, 6):
        t = pdf_text(base / f"Week_1_Lesson_{n}_A2_Listening_Exam_Teacher_Version.pdf")
        lines = [x.strip() for x in t.splitlines() if x.strip()]
        key = listening_key(base / f"Week_1_Lesson_{n}_A2_Listening_Exam_Teacher_Version.pdf")
        sp = base / "OpenVox Scripts" / f"W1_L{n}_A2_Listening_Exam_OpenVox_Script.txt"
        if not sp.exists():  # Lesson 4 was rewritten on 9 Dec 2026 (new PDFs + W1_L4_..._NEW_OpenVox_Script.txt)
            sp = base / "OpenVox Scripts" / f"W1_L{n}_A2_Listening_Exam_NEW_OpenVox_Script.txt"
        script = sp.read_text(encoding="utf-8").splitlines()
        sc = []
        for s in script:
            m = re.match(r"^\[(\w+)\]:\s*(.*?)\s*(?:<[\d.]+s>)?$", s.strip())
            if m:
                sc.append((m.group(1), clean(m.group(2))))
        # audioscript names: "Name: text" lines after the "Audioscript" heading
        aud = t[t.find("Audioscript"):]
        names = {}
        for x in aud.splitlines():
            m = re.match(r"^([A-Z][A-Za-z ]{1,20}):\s+(.+)$", x.strip())
            if m:
                names[clean(m.group(2)).strip()] = m.group(1).strip()

        def name_of(text):
            if text in names:
                return names[text]
            # a long line wraps in the PDF: its audioscript entry holds only the first part
            hit = [nm for t0, nm in names.items() if len(t0) >= 15 and text.startswith(t0)]
            return hit[0] if len(set(hit)) == 1 else None

        def mk(voice, text):
            return [name_of(text) or ("Woman" if VOICE_SEX.get(voice, "F") == "F" else "Man"), VOICE_SEX.get(voice, "F"), text, voice]

        def settle(res):
            """In one conversation a voice tag is one person: lines still without a name get that person's name."""
            by_voice = {}
            for nm, _, x, v in res:
                if name_of(x):
                    by_voice.setdefault(v, set()).add(nm)
            out = [[(next(iter(by_voice[v])) if nm in ("Woman", "Man") and len(by_voice.get(v, ())) == 1 else nm), sx, x] for nm, sx, x, v in res]
            return [[nm, "F" if nm in FEMALE_NAMES else sx, x] for nm, sx, x in out]

        def grab(start_pred, stop_words):
            """Speaker lines (not Host) from the first block after start_pred until a Host line in stop_words."""
            res, on = [], False
            for v, x in sc:
                if not on:
                    if v == "Host" and start_pred(x):
                        on = True
                    continue
                if v == "Host":
                    if any(x.startswith(sw) for sw in stop_words):
                        break
                    continue
                res.append(mk(v, x))
            return settle(res)

        def opts_after(qtext):
            i = next(k for k, x in enumerate(lines) if x.endswith(qtext) or x == qtext)
            j = i + 1
            row = re.sub(r"[☐☑]\s*", "", " ".join(lines[j:j + 3]))
            m = re.match(r"^A\s+(.+?)\s+B\s+(.+?)\s+C\s+(.+?)(?=\s+\d+\.|\s+Listening|$)", row)
            if not m:
                raise ValueError(f"options not found after {qtext!r}: {row!r}")
            return [clean(m.group(1)), clean(m.group(2)), clean(m.group(3))]

        def qlist(first, count):
            qs = []
            for q in range(first, first + count):
                i = next(k for k, x in enumerate(lines) if re.match(rf"^{q}\.\s", x))
                qtext = re.sub(rf"^{q}\.\s*", "", lines[i])
                opts = opts_after(lines[i])
                ans = key[q][0]
                qs.append(dict(q=clean(qtext), opts=opts, ans=L3.index(ans)))
            return qs

        p1 = qlist(1, 5)
        for i, q in enumerate(p1, 1):
            q["lines"] = grab(lambda x, i=i: x.startswith(f"Question {i}."), ["Listen again"])
        exq = next(x for x in lines if x.startswith("Example:"))
        ex = dict(q=clean(exq.replace("Example:", "").strip()), opts=opts_after(exq), lines=grab(lambda x: x.startswith("Example."), ["Listen again"]))
        # Part 2 notes: "Label: (6) answer"
        p2i = next(k for k, x in enumerate(lines) if x.startswith("Listening Part 2"))
        intro2 = lines[p2i + 1].split(" Write the correct answer")[0]
        title2 = next(x for x in lines[p2i:] if "notes" in x.lower() or "--" in x)
        rows = []
        for q in range(6, 11):
            li = next(k for k in range(p2i, len(lines)) if f"({q})" in lines[k])
            ln = lines[li]
            # "Visitor's name: (6) Daniel" or "Day and date:" on one line and "Friday (7) 15th" on the next
            label, rest = ln.split(":", 1) if ":" in ln.split(f"({q})")[0] else (lines[li - 1].rstrip(":"), ln)
            pre, post = rest.split(f"({q})")
            ans = key[q]
            post = post.strip()
            if post.lower().startswith(ans.lower()):
                post = post[len(ans):].strip()
            rows.append(dict(label=clean(label.strip() + ":"), pre=clean(pre.strip()), post=clean(post), answer=clean(ans)))

        def part_lines(p):
            return grab(lambda x, p=p: x.startswith(f"Part {p}."), ["Now listen again"])

        def intro_of(p):
            i = next(k for k, x in enumerate(lines) if x.startswith(f"Listening Part {p}"))
            return clean(re.split(r" For each question| Choose FIVE", lines[i + 1])[0])

        # Part 5
        p5i = next(k for k, x in enumerate(lines) if x.startswith("Listening Part 5"))
        block = lines[p5i:p5i + 25]
        # "Example Khalid F A Canadian", "21 Daniel A", "B Mexican" ... "H Turkish"
        exm = re.match(r"^Example (.+?) ([A-H]) A (.+)$", next(x for x in block if x.startswith("Example")))
        exname, exletter = exm.group(1), exm.group(2)
        opts5 = [exm.group(3).strip()]
        for L in "BCDEFGH":
            m = next((re.match(rf"^{L} (.+)$", x) for x in block if re.match(rf"^{L} \S", x)), None)
            opts5.append(m.group(1).strip() if m else "")
        items5 = []
        for q in range(21, 26):
            m = next(re.match(rf"^{q} (.+) [A-H]$", x) for x in block if re.match(rf"^{q} (.+) [A-H]$", x))
            items5.append(dict(name=clean(m.group(1)), ans="ABCDEFGH".index(key[q][0])))
        l = dict(theme="", ex=ex, p1=p1,
                 p2=dict(intro=clean(intro2), title=clean(title2), rows=rows, lines=part_lines(2)),
                 p3=dict(intro=intro_of(3), qs=qlist(11, 5), lines=part_lines(3)),
                 p4=dict(intro=intro_of(4), qs=qlist(16, 5), lines=part_lines(4)),
                 p5=dict(intro=intro_of(5), left="People", example=[clean(exname), "ABCDEFGH".index(exletter)], items=items5, options=[clean(o) for o in opts5], lines=part_lines(5)))
        th = re.search(r"Lesson \d+: (.+?) [•·] TEACHER", t)
        l["theme"] = clean(th.group(1)) if th else ""
        if any(not o for o in opts5):
            problem(f"Week 1 Lesson {n} listening Part 5 options not read: {opts5}")
        for part in ("p2", "p3", "p4", "p5"):
            if not l[part]["lines"]:
                problem(f"Week 1 Lesson {n} listening {part}: no recording lines")
        out[n] = l
    return out


# ------------------------------------------------------------------ build
def main():
    src, extra = word_sources()
    w1 = week1_details()
    units = []
    used_images = set()
    for w in range(1, 15):
        guide = docx_rows(WEEKS / f"Week {w}" / f"W{w}_05_Teacher_Guide_and_Answer_Key.docx")
        voc = vocab_week(w, guide)
        spk = speaking_week(w)
        gram = grammar_week(w)
        rw = reading_week(w)
        lis = listening_week1() if w == 1 else listening_from_module(w)
        lessons = []
        for n in range(1, 6):
            if n not in rw or n not in voc or n not in lis:
                problem(f"Week {w} Lesson {n}: missing part (reading {n in rw}, vocab {n in voc}, listening {n in lis})")
                continue
            if w > 1:
                check_listening(w, n, lis[n])
            words = []
            means_a = {a.lower(): b for a, b in (voc[n]["taskA"] or [])}
            for word in voc[n]["bank"]:
                k = word.lower().replace("…", "...")
                s = dict(src.get(k, {}))
                if w == 1 and k in w1:
                    r = w1[k]
                    s = dict(pos=r["pos"], meaning=r["meaning"], example=r["example"], ar=s.get("ar", ""))
                ex = extra.get((w, k))
                if w == 1 and ex:
                    s["ar"] = ex[0]
                elif not s.get("ar") and ex:
                    s["ar"] = ex[0]
                if not s.get("meaning") and k in means_a:
                    s["meaning"] = means_a[k]
                if not s.get("ar"):
                    problem(f"Week {w} Lesson {n}: no Arabic for {word!r}")
                words.append(dict(word=word, ar=s.get("ar", ""), pos=s.get("pos", ""), meaning=clean(s.get("meaning", "")), example=clean(s.get("example", "")),
                                  check=bool(ex and ex[1])))
            for img in rw[n]["writing"]["p7"]["images"]:
                used_images.add(img)
            lessons.append(dict(n=n, title=rw[n]["title"], topic=rw[n]["topic"], vocabTitle=clean(voc[n]["title"]),
                                words=words, taskA=voc[n]["taskA"], taskB=voc[n]["taskB"],
                                reading=rw[n]["reading"], writing=rw[n]["writing"], listening=lis[n], speaking=spk[n], grammar=gram.get(n)))
        units.append(dict(n=w, lessons=lessons))
    # pictures for Part 7
    IMG_OUT.mkdir(parents=True, exist_ok=True)
    for img in sorted(used_images):
        f = TOOL / "img" / img
        if f.exists():
            shutil.copy2(f, IMG_OUT / img)
        else:
            problem(f"picture missing: {img}")
    # Script notes for the reader ("[This is the example: the answer is A.]") are not spoken or shown.
    def strip_notes(o):
        if isinstance(o, list):
            if len(o) == 3 and o[1] in ("M", "F") and isinstance(o[2], str):
                o[2] = re.sub(r"\s*\[[^\]]*\]", "", o[2]).strip()
            else:
                for x in o:
                    strip_notes(x)
        elif isinstance(o, dict):
            for x in o.values():
                strip_notes(x)
    for u in units:
        for l in u["lessons"]:
            strip_notes(l["listening"])
    data = dict(units=units)
    text = json.dumps(data, ensure_ascii=False)
    if "[This is the example" in text:
        problem("a script note is still in the listening lines")
    for bad in ("Mr Said", " Week "):
        if bad in text:
            for m in re.finditer(re.escape(bad), text):
                problem(f"house rule: {bad!r} in ...{text[max(0, m.start() - 60):m.end() + 40]}...")
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    nl = sum(len(u["lessons"]) for u in units)
    nw = sum(len(l["words"]) for u in units for l in u["lessons"])
    print(f"A2: {len(units)} units, {nl} lessons, {nw} words, {len(used_images)} pictures -> {OUT.relative_to(APP)}")
    if PROBLEMS:
        print(f"\n{len(PROBLEMS)} problem(s):")
        for p in PROBLEMS:
            print(" -", p)
        sys.exit(1)
    print("All answers match the teacher papers.")


if __name__ == "__main__":
    main()
