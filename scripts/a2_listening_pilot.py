"""
Pilot for the A2 Listening Exam voices: the same excerpt of Week 1 Lesson 1 in a few casts, with Chatterbox and OmniVoice,
so Said can choose the engine and voices before the full recording (about 3,700 lines).

    python scripts/a2_listening_pilot.py [chatterbox|omnivoice] [cast letters, e.g. AB]
Writes scripts/out/a2-listening/pilot/<cast>_<engine>.mp3 and prints seconds per line.
"""
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.stdout.reconfigure(encoding="utf-8")
import a2_voice_engine as E  # noqa: E402

TEMPO = 0.95
TURN_GAP = 0.5
OUT = os.path.join(E.WORK, "pilot")

# Week 1 Lesson 1, as in the script (Host lines, Part 1 Question 2, part of the Part 2 phone message, Part 3 opening)
EXCERPT = [
    ("host", "Week 1, Lesson 1. A2 Key Listening Practice Exam. You will hear each recording two times. Read the questions before you listen.", 1.5),
    ("host", "Question 2. Who is Nora?", 1.0),
    ("man", "Is Nora your cousin, Hamad?", TURN_GAP),
    ("hamad", "No, she is my twin sister. We have the same birth date.", 1.5),
    ("host", "Part 2. You will hear your aunt leaving a phone message about a family party.", 1.0),
    ("aunt", "Hello Hamad, this is your aunt Huda. We are having a family party for our cousin from Canada. His name is Daniel. "
             "That is D-A-N-I-E-L. The party is on Friday, the fourteenth, no, sorry, the fifteenth. It starts at half past seven.", 1.5),
    ("host", "Part 3. You will hear Nora talking to her friend Sami about a family wedding.", 1.0),
    ("nora", "Sami, are you coming to my cousin's wedding on Saturday?", TURN_GAP),
    ("sami", "I think so. Who is marrying?", TURN_GAP),
    ("nora", "My cousin Hadeel. She is twenty-two and she is marrying a Canadian. His name is Ryan. They met two years ago at university.", TURN_GAP),
    ("sami", "A Canadian! Where is he from?", 1.0),
]

CASTS = {  # A: all British · B: all American · C: mixed, like the planned exams
    "A": dict(host="Felicity", man="Edmund", hamad="Dominic", aunt="Hester", nora="Cecily", sami="Laurence"),
    "B": dict(host="Hudson", man="Everett", hamad="Dawson", aunt="Juniper", nora="Cassidy", sami="Landon"),
    "C": dict(host="Gareth", man="Everett", hamad="Laurence", aunt="Delaney", nora="Isobel", sami="Dawson"),
}


def render(cast, engine, threads):
    voices = CASTS[cast]
    roles = os.environ.get("ROLES")  # e.g. ROLES=host,hamad: a short sample (OmniVoice is slow)
    excerpt = [x for x in EXCERPT if not roles or x[0] in roles.split(",")]
    pieces_by_role = {}
    for role, say, _ in excerpt:
        pieces_by_role.setdefault(role, []).extend(E.split_long(say))
    t0, n = time.time(), 0
    takes = {}
    for role, says in pieces_by_role.items():
        need = [s for s in dict.fromkeys(says) if not os.path.exists(os.path.join(E.CACHE, E.clip_id(engine, voices[role], s) + ".wav"))]
        n += len(need)
        takes[role] = E.record(engine, voices[role], says, f"pilot{cast}", threads)
    secs = time.time() - t0
    pieces = [2.0]
    for role, say, gap in excerpt:
        parts = E.split_long(say)
        for k, s in enumerate(parts):
            if s in takes[role]:
                pieces.append(E.cleaned(takes[role][s], TEMPO))
            pieces.append(0.3 if k < len(parts) - 1 else gap)
    mp3 = os.path.join(OUT, f"{cast}_{engine}{'_' + roles.replace(',', '-') if roles else ''}.mp3")
    E.write_mp3(pieces, mp3, "96k")
    missing = sum(1 for role, say, _ in excerpt for s in E.split_long(say) if s not in takes[role])
    print(f"{cast} {engine}: {n} lines recorded in {secs / 60:.1f} min ({secs / max(1, n):.0f} s/line) · {missing} missing → {mp3}", flush=True)


if __name__ == "__main__":
    engines = [sys.argv[1]] if len(sys.argv) > 1 else ["chatterbox", "omnivoice"]
    casts = sys.argv[2] if len(sys.argv) > 2 else "AB"
    threads = int(os.environ.get("THREADS", "6"))
    for eng in engines:
        for c in casts:
            render(c, eng, threads)
