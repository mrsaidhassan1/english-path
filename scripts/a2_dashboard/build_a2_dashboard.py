"""Build the A2 progress dashboard (bilingual HTML) and workbook from a normalised snapshot.

Usage: python build_a2_dashboard.py <input.json> <out-dir> <stamp>
(Run it outside the repo's public folders: its output names students. Never commit the output.)

input.json (normalised from the online class store):
  { "asof": "17 Dec 2026, 21:40 (Riyadh)", "source": "...", "notes": ["..."],
    "students": [ { "no": 1, "name": "...", "level": "A1", "role": "Leader", "exam": 56, "joined": true,
                    "course": "A2" | "A1" | null, "words": 74, "writing": 5, "unmarked": 5,
                    "activeDays": ["2026-12-01", ...],
                    "lessons": { "<lesson id>": { "score": 3, "total": 4, "attempts": 1, "at": "2026-12-01T17:20:00+03:00" | null } } } ] }
"""
import json, sys, datetime
from collections import Counter, defaultdict
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter
from openpyxl.formatting.rule import ColorScaleRule
from openpyxl.worksheet.table import Table, TableStyleInfo

import os
HERE = os.path.dirname(os.path.abspath(__file__))
inp, out_dir, stamp = sys.argv[1:4]
struct_path = os.path.join(HERE, 'a2-structure.json')
D = json.load(open(inp, encoding='utf-8'))
S = json.load(open(struct_path, encoding='utf-8'))

SKILLS = ['vocabulary', 'reading', 'writing', 'listening', 'speaking']
PART_INFO = {}  # part id -> (unit, lesson n, lesson title, skill, label)
for u in S:
    for l in u['lessons']:
        for p in l['parts']:
            PART_INFO[p['id']] = (u['n'], l['n'], l['title'], p['skill'], p['label'])
TOTAL_PARTS = len(PART_INFO)
UNIT_PARTS = Counter(v[0] for v in PART_INFO.values())
LESSON_PARTS = Counter((v[0], v[1]) for v in PART_INFO.values())


def is_a2(i):
    return i.startswith('a2-')


students = []
for s in D['students']:
    a2 = {k: v for k, v in s['lessons'].items() if is_a2(k)}
    parts = {k: v for k, v in a2.items() if k in PART_INFO}
    extras = {k: v for k, v in a2.items() if k not in PART_INFO}
    a1n = sum(1 for k in s['lessons'] if not is_a2(k))
    sk = {k: [0, 0, 0] for k in SKILLS}  # score, total, parts done
    units = Counter()
    lessons_full = 0
    for k, v in parts.items():
        u, ln, _, skill, _ = PART_INFO[k]
        units[u] += 1
        sk[skill][2] += 1
        if v.get('total'):
            sk[skill][0] += v['score']; sk[skill][1] += v['total']
    for (u, ln), n in LESSON_PARTS.items():
        if sum(1 for k in parts if PART_INFO[k][0] == u and PART_INFO[k][1] == ln) == n:
            lessons_full += 1
    dates = sorted(v['at'][:10] for v in a2.values() if v.get('at'))
    sc = sum(v.get('score', 0) for v in parts.values() if v.get('total'))
    tt = sum(v.get('total', 0) for v in parts.values() if v.get('total'))
    students.append({
        'no': s['no'], 'name': s['name'], 'level': s.get('level'), 'role': s.get('role'), 'exam': s.get('exam'),
        'joined': s.get('joined', True), 'course': s.get('course'), 'words': s.get('words', 0),
        'writing': s.get('writing', 0), 'unmarked': s.get('unmarked'), 'a1': a1n,
        'parts': len(parts), 'extras': len(extras), 'lessonsFull': lessons_full,
        'pct': round(100 * len(parts) / TOTAL_PARTS, 1), 'acc': round(100 * sc / tt) if tt else None,
        'units': {str(u): round(100 * n / UNIT_PARTS[u]) for u, n in units.items()},
        'skills': {k: {'done': v[2], 'acc': round(100 * v[0] / v[1]) if v[1] else None, 'sc': v[0], 'tt': v[1]} for k, v in sk.items()},
        'sc': sc, 'tt': tt,
        'first': dates[0] if dates else None, 'last': dates[-1] if dates else None,
        'detail': [{'id': k, **v} for k, v in sorted(a2.items())],
    })

# hardest parts: lowest average score, at least 3 students
by_part = defaultdict(list)
for s in D['students']:
    for k, v in s['lessons'].items():
        if k in PART_INFO and v.get('total'):
            by_part[k].append(v['score'] / v['total'])
hard = sorted(([k, round(100 * sum(v) / len(v)), len(v)] for k, v in by_part.items() if len(v) >= 3), key=lambda x: x[1])[:10]

daily = Counter()
for s in D['students']:
    for k, v in s['lessons'].items():
        if is_a2(k) and v.get('at'):
            daily[v['at'][:10]] += 1

structure = [{'n': u['n'], 'title': u['title'], 'parts': UNIT_PARTS[u['n']], 'lessons': [{'n': l['n'], 'title': l['title'], 'words': l['words'], 'parts': len(l['parts'])} for l in u['lessons']]} for u in S]
blob = {'asof': D['asof'], 'source': D.get('source', ''), 'notes': D.get('notes', []), 'totalParts': TOTAL_PARTS,
        'skillParts': {k: sum(1 for v in PART_INFO.values() if v[3] == k) for k in SKILLS},
        'units': structure, 'students': students, 'hard': [[k, PART_INFO[k][0], PART_INFO[k][1], PART_INFO[k][2], PART_INFO[k][3], PART_INFO[k][4], a, n] for k, a, n in hard],
        'daily': sorted(daily.items())}

html = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
html = html.replace('"__DATA__"', json.dumps(blob, ensure_ascii=False).replace('</', '<\\/'))
open(f'{out_dir}/English Path A2 dashboard {stamp}.html', 'w', encoding='utf-8').write(html)

# ------------------------------------------------------------------ workbook
wb = Workbook()
H = Font(bold=True); T = Font(bold=True, size=14); fill = PatternFill('solid', fgColor='DCE9F9')


def head(ws, row, cols):
    for i, c in enumerate(cols, 1):
        x = ws.cell(row, i, c); x.font = H; x.fill = fill; x.alignment = Alignment(wrap_text=True, vertical='top')


ws = wb.active; ws.title = 'Students'
ws['A1'] = 'English Path A2: what each FND 68 student has done in the A2 course'; ws['A1'].font = T
ws['A2'] = 'Data as of'; ws['B2'] = D['asof']; ws['C2'] = 'Read-only from the online class store. Confidential: contains student names.'
cols = ['Roster no.', 'Student', 'Level', 'Group role', 'Progress Exam 1 (/85)', 'A1 lessons finished', 'A2 parts finished', f'A2 course % (of {TOTAL_PARTS})',
        'A2 full lessons (of 70)', 'A2 accuracy', 'Vocabulary parts', 'Reading parts', 'Writing parts', 'Listening parts', 'Speaking parts', 'A2 extras (grammar, readers, review)',
        'First A2 day', 'Last A2 day', 'Status']
head(ws, 4, cols)
r0 = 5
for i, s in enumerate(sorted(students, key=lambda x: x['no'])):
    r = r0 + i
    vals = [s['no'], s['name'], s['level'], s['role'], s['exam'], s['a1'],
            f'=COUNTIFS(\'A2 parts\'!$A:$A,A{r})', f'=G{r}/{TOTAL_PARTS}', s['lessonsFull'],
            f'=IFERROR(SUMIFS(\'A2 parts\'!$I:$I,\'A2 parts\'!$A:$A,A{r})/SUMIFS(\'A2 parts\'!$J:$J,\'A2 parts\'!$A:$A,A{r}),"")']
    for k in SKILLS:
        vals.append(f'=COUNTIFS(\'A2 parts\'!$A:$A,A{r},\'A2 parts\'!$F:$F,"{k}")')
    vals += [s['extras'], s['first'], s['last'],
             f'=IF(G{r}=0,"Not started A2",IF(H{r}>=0.25,"Well into A2",IF(G{r}>=20,"Under way","Just started")))']
    for j, v in enumerate(vals, 1):
        ws.cell(r, j, v)
    ws.cell(r, 8).number_format = '0%'; ws.cell(r, 10).number_format = '0%'
last = r0 + len(students) - 1
ws.freeze_panes = 'C5'
for j, w in enumerate([8, 24, 7, 11, 11, 10, 10, 11, 11, 10, 10, 10, 10, 10, 10, 14, 12, 12, 16], 1):
    ws.column_dimensions[get_column_letter(j)].width = w

wp = wb.create_sheet('A2 parts')
wp['A1'] = 'Every A2 part finished, one row per student and part (last attempt)'; wp['A1'].font = T
head(wp, 3, ['Roster no.', 'Student', 'Unit', 'Lesson', 'Lesson title', 'Skill', 'Part', 'Part id', 'Score', 'Out of', 'Score %', 'Attempts', 'Finished at'])
r = 4
for s in sorted(students, key=lambda x: x['no']):
    for d in s['detail']:
        if d['id'] not in PART_INFO:
            continue
        u, ln, lt, sk, lb = PART_INFO[d['id']]
        row = [s['no'], s['name'], u, ln, lt, sk, lb, d['id'], d.get('score'), d.get('total'),
               f'=IF(J{r}>0,I{r}/J{r},"")', d.get('attempts'), d.get('at')]
        for j, v in enumerate(row, 1):
            wp.cell(r, j, v)
        wp.cell(r, 11).number_format = '0%'
        r += 1
if r == 4:
    wp.cell(4, 1, 'No A2 parts finished yet.')
wp.freeze_panes = 'C4'

wu = wb.create_sheet('Units')
wu['A1'] = 'A2 progress by unit: % of each unit\'s parts finished'; wu['A1'].font = T
head(wu, 3, ['Roster no.', 'Student'] + [f'U{u["n"]}' for u in S])
for i, s in enumerate(sorted(students, key=lambda x: x['no'])):
    rr = 4 + i
    wu.cell(rr, 1, s['no']); wu.cell(rr, 2, s['name'])
    for j, u in enumerate(S):
        c = wu.cell(rr, 3 + j, f'=COUNTIFS(\'A2 parts\'!$A:$A,A{rr},\'A2 parts\'!$C:$C,{u["n"]})/{UNIT_PARTS[u["n"]]}')
        c.number_format = '0%'
end = 3 + len(students)
wu.conditional_formatting.add(f'C4:{get_column_letter(2 + len(S))}{end}', ColorScaleRule(start_type='num', start_value=0, start_color='F4F4F2', end_type='num', end_value=1, end_color='2A78D6'))
wu.column_dimensions['B'].width = 24

wc = wb.create_sheet('A2 content')
wc['A1'] = 'What each A2 unit holds in the app'; wc['A1'].font = T
head(wc, 3, ['Unit', 'Lesson', 'Lesson title', 'Word cards', 'Parts'] + [k.capitalize() for k in SKILLS])
r = 4
for u in S:
    for l in u['lessons']:
        row = [u['n'], l['n'], l['title'], l['words'], len(l['parts'])] + [sum(1 for p in l['parts'] if p['skill'] == k) for k in SKILLS]
        for j, v in enumerate(row, 1):
            wc.cell(r, j, v)
        r += 1
wc.column_dimensions['C'].width = 30

sm = wb.create_sheet('Summary')
sm['A1'] = 'Summary (calculated from the other sheets)'; sm['A1'].font = T
head(sm, 3, ['Measure', 'Value', 'Note'])
rows = [
    ('Roster students', f'=COUNTA(Students!$A$5:$A${last})', ''),
    ('Started A2 (1+ part)', f'=COUNTIFS(Students!$G$5:$G${last},">0")', ''),
    ('Not started A2', f'=COUNTIFS(Students!$G$5:$G${last},0)', ''),
    ('A2 parts finished (class)', f'=SUM(Students!$G$5:$G${last})', ''),
    ('Average A2 course %', f'=AVERAGE(Students!$H$5:$H${last})', 'Share of all A2 parts, averaged over the roster.'),
    ('Class A2 accuracy', '=IFERROR(SUM(\'A2 parts\'!$I:$I)/SUM(\'A2 parts\'!$J:$J),"")', 'Scored parts only.'),
    ('A2 parts in the course', TOTAL_PARTS, '14 units x 5 lessons; each lesson has Vocabulary, Reading, Writing, Listening and Speaking parts.'),
]
for i, (a, b, c) in enumerate(rows):
    sm.cell(4 + i, 1, a); sm.cell(4 + i, 2, b); sm.cell(4 + i, 3, c)
sm['B8'].number_format = '0%'; sm['B9'].number_format = '0%'
sm.column_dimensions['A'].width = 28; sm.column_dimensions['C'].width = 70

nt = wb.create_sheet('Notes')
nt['A1'] = 'Notes and limits'; nt['A1'].font = T
for i, n in enumerate([D.get('source', '')] + D.get('notes', [])):
    nt.cell(2 + i, 1, n).alignment = Alignment(wrap_text=True)
nt.column_dimensions['A'].width = 120
wb.save(f'{out_dir}/English Path A2 student progress {stamp}.xlsx')
print('ok', len(students), 'students', sum(s['parts'] for s in students), 'A2 parts')
