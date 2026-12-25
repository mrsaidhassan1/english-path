#!/usr/bin/env python3
"""Import the A0 course (draft JSON v0.2 from the A0 Claude Output pack: 10 units, Units 1-2 are the alphabet) into src/data/generated/a0-content.json.

    python scripts/import_a0.py --src "<path>/a0-english-path-content_v0.1.json"

The importer only copies and checks. It drops the local file paths (`src`), prefixes every id with `a0-`,
and stops with a list of problems if a rule is broken. It must end with "0 problems".
"""
import argparse, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'src' / 'data' / 'generated' / 'a0-content.json'
SKILL_ORDER = ['vocabulary', 'reading', 'writing', 'listening', 'speaking']
BAD = [(re.compile(r'\bWeek\s*\d', re.I), 'the word "Week" used as a label'), (re.compile(r'Mr\.?\s*(Said|Hassan)', re.I), '"Mr Said"/"Mr Hassan" (must be "Mr Adel")')]


def strip_src(o):
    if isinstance(o, dict):
        return {k: strip_src(v) for k, v in o.items() if k != 'src'}
    if isinstance(o, list):
        return [strip_src(x) for x in o]
    return o


def strings(o):
    if isinstance(o, str):
        yield o
    elif isinstance(o, dict):
        for v in o.values():
            yield from strings(v)
    elif isinstance(o, list):
        for v in o:
            yield from strings(v)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', required=True)
    a = ap.parse_args()
    d = json.loads(Path(a.src).read_text(encoding='utf-8'))
    problems = []
    vocab = {w['id']: w for w in d['vocab']}
    if len(vocab) != len(d['vocab']):
        problems.append('duplicate vocab ids')
    for w in d['vocab']:
        for k in ('word', 'ar', 'pos', 'meaning', 'example'):
            if not w.get(k):
                problems.append(f'vocab {w["id"]}: empty {k}')
    if len(d['units']) != 10:
        problems.append(f'expected 10 units, found {len(d["units"])}')
    if [u['n'] for u in d['units']] != list(range(1, len(d['units']) + 1)):
        problems.append('unit numbers are not 1, 2, 3 ...')
    letters = [x['letter'] for x in d.get('alphabet', [])]
    if letters != list('ABCDEFGHIJKLMNOPQRSTUVWXYZ'):
        problems.append('the alphabet list is not A to Z')
    taught = []
    ids = set()

    def check_mcq(where, items):
        for it in items:
            if not 0 <= it['answer'] < len(it['options']):
                problems.append(f'{where}: answer out of range in "{it["q"]}"')
            if len(set(it['options'])) != len(it['options']):
                problems.append(f'{where}: repeated option in "{it["q"]}"')

    for u in d['units']:
        n = u['n']
        if u.get('skillOrder') != SKILL_ORDER:
            problems.append(f'unit {n}: skill order is not Vocabulary > Reading > Writing > Listening > Speaking')
        if len(u['lessons']) != 5:
            problems.append(f'unit {n}: {len(u["lessons"])} lessons, expected 5')
        for l in u['lessons']:
            for w in l['words']:
                if w not in vocab:
                    problems.append(f'unit {n} {l["id"]}: word "{w}" is not in the vocabulary')
            taught += l.get('letters', [])
            order = []
            for p in l.get('parts', []):
                a = p['activity']
                if not a['id'].startswith('a0-'):
                    problems.append(f'activity id {a["id"]} does not start with a0-')
                if a['id'] in ids:
                    problems.append(f'duplicate activity id {a["id"]}')
                ids.add(a['id'])
                order.append(SKILL_ORDER.index(p['skill']))
                if a['kind'] == 'mcq':
                    check_mcq(a['id'], a['items'])
                if a['kind'] == 'listening':
                    for pp in a['parts']:
                        check_mcq(a['id'], pp['items'])
                if a['kind'] == 'match':
                    if len({x[0] for x in a['pairs']}) != len(a['pairs']):
                        problems.append(f'{a["id"]}: repeated left item')
            if order != sorted(order):
                problems.append(f'unit {n} {l["id"]}: parts are not in skill order')
            if l.get('parts'):
                if {p['skill'] for p in l['parts']} != set(SKILL_ORDER):
                    problems.append(f'unit {n} {l["id"]}: missing a skill')
        if not any(l.get('parts') for l in u['lessons']):
            for it in u['listening']['items']:
                if not 0 <= it['answer'] < len(it['options']):
                    problems.append(f'unit {n} listening: answer out of range in "{it["q"]}"')
            for t in u['reading']['tf']:
                if t[1] not in ('True', 'False'):
                    problems.append(f'unit {n} reading: bad true/false "{t}"')
            for act in u['activities']:
                if act['id'] in ids:
                    problems.append(f'duplicate activity id {act["id"]}')
                ids.add(act['id'])
                if not act['id'].startswith('a0'):
                    problems.append(f'activity id {act["id"]} does not start with a0')
    if sorted(set(taught)) != sorted(letters) or len(taught) != 26:
        problems.append('letters taught in lessons are not each of A-Z once')
    first7 = [l.get('letters', []) for u in d['units'][:2] for l in u['lessons']][:7]
    if sorted(c for l in first7 for c in l) != sorted(letters):
        problems.append('not all 26 letters are taught in the first 7 lessons')
    for s in strings(strip_src(d)):
        for rx, what in BAD:
            if rx.search(s):
                problems.append(f'{what}: "{s[:60]}"')
    if problems:
        print('\n'.join('  - ' + p for p in problems))
        print(f'{len(problems)} problems')
        sys.exit(1)
    out = strip_src(d)
    out.pop('note', None)
    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    c = d['counts']
    print(f'A0: {c["units"]} units, {c["lessons"]} lessons, {c["vocab"]} words, {c["activities"]} activities -> {OUT.relative_to(ROOT)}')
    print('0 problems')


if __name__ == '__main__':
    main()
