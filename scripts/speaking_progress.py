"""
Progress of the Speaking recording, unit by unit.
    python scripts/speaking_progress.py            one table
    python scripts/speaking_progress.py --watch    prints a line whenever a unit is finished (and when all is done)
A line counts as recorded when its take is in scripts/out/chatterbox/cache (shared lines count in every unit that uses them).
"""
import importlib.util
import json
import os
import sys
import time

sys.stdout.reconfigure(encoding="utf-8")
APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location("bsv", os.path.join(APP, "scripts", "build_speaking_voices.py"))
b = importlib.util.module_from_spec(spec)
spec.loader.exec_module(b)


def needed():
    """{unit: {lesson: [cid, ...]}} for every line a lesson plays."""
    out = {}
    for l in json.load(open(b.DATA, encoding="utf-8")):
        v = l["voices"]
        todo = [(v["examiner"], x["q"]) for x in l["p1"]] + [(v["student"], x["a"]) for x in l["p1"]]
        todo += [(v["partner"], q) for c in l["p2"] for q in c["models"]]
        out.setdefault(l["unit"], {})[l["lesson"]] = sorted({b.clip_id(voice, b.spoken(b.norm(t))) for voice, t in todo})
    return out


def status():
    have = {f[:-4] for f in os.listdir(b.CACHE) if f.endswith(".wav")}
    res = {}
    for unit, lessons in needed().items():
        tot = sum(len(c) for c in lessons.values())
        done = sum(1 for c in lessons.values() for x in c if x in have)
        res[unit] = (done, tot, [n for n, c in lessons.items() if all(x in have for x in c)])
    return res


def table():
    res = status()
    d = sum(v[0] for v in res.values()); t = sum(v[1] for v in res.values())
    lines = [f"Unit {u:>2}: {done:>3}/{tot:<3} lines  {'DONE' if done == tot else f'lessons finished: {len(les)}/5'}" for u, (done, tot, les) in sorted(res.items())]
    return "\n".join(lines) + f"\nAll: {d}/{t} lines ({100 * d // t}%)"


if __name__ == "__main__":
    if "--watch" not in sys.argv:
        print(table())
        sys.exit()
    announced, last_pct = set(), -1
    while True:
        res = status()
        for u, (done, tot, _) in sorted(res.items()):
            if done == tot and u not in announced:
                announced.add(u)
                print(f"Unit {u} recorded ({len(announced)}/14 units done)", flush=True)
        d = sum(v[0] for v in res.values()); t = sum(v[1] for v in res.values())
        if 100 * d // t // 10 > last_pct:
            last_pct = 100 * d // t // 10
            print(f"Overall {100 * d // t}% ({d}/{t} lines)", flush=True)
        if d == t:
            print("ALL UNITS RECORDED", flush=True)
            break
        time.sleep(60)
