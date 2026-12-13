"""
A short reel of the designed voices as they will sound in the exams (cloned by Chatterbox), for Said to approve.

    python scripts/a2_voice_reel.py [names...]       → scripts/out/a2-listening/pilot/new_voices.mp3
"""
import json
import os
import sys
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.stdout.reconfigure(encoding="utf-8")
import a2_voice_engine as E  # noqa: E402

TEMPO = 0.95
LINES = {  # A2 exam-style lines, by age
    "Y": ["Sami, are you coming to my cousin's wedding on Saturday?", "I think so. What time does it start?"],
    "M": ["Hello, this is the sports centre. The swimming class starts at seven a.m. on Tuesday and Thursday.",
          "Please bring your own towel. It costs sixty riyals a month."],
    "O": ["When I was your age, I walked to school every day.", "I visit my farm once a month. Would you like to come with me?"],
}


def main():
    spec = json.load(open(E.DESIGNED_JSON, encoding="utf-8"))["voices"]
    names = [n for n in (sys.argv[1:] or spec) if n in E.VOICES]
    with ThreadPoolExecutor(int(os.environ.get("WORKERS", "2"))) as pool:
        takes = dict(zip(names, pool.map(lambda n: E.record("chatterbox", n, LINES[spec[n]["age"]], "reel", int(os.environ.get("THREADS", "6"))), names)))
    pieces = [1.0]
    for n in names:
        for s in LINES[spec[n]["age"]]:
            if s in takes[n]:
                pieces += [E.cleaned(takes[n][s], TEMPO), 0.5]
        pieces.append(1.5)
    mp3 = os.path.join(E.WORK, "pilot", "new_voices.mp3")
    E.write_mp3(pieces, mp3, "96k")
    print("order:", ", ".join(f"{n} ({spec[n]['accent']}{spec[n]['sex']}{spec[n]['age']})" for n in names), "→", mp3)


if __name__ == "__main__":
    main()
