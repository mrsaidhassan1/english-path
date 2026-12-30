// Teacher Dashboard → Overview → A2: progress maths for the A2 units.
import { describe, expect, it } from 'vitest';
import { A2_PARTS, A2_UNITS } from '../data/a2';
import { a2OverallProgress, a2UnitProgress, isA2Learner } from '../components/A2ClassOverview';
import { newStudent } from '../lib/learner';

describe('A2 dashboard progress', () => {
  it('has 14 units', () => expect(A2_UNITS.map((u) => u.n)).toEqual(Array.from({ length: 14 }, (_, i) => i + 1)));

  it('starts at zero and counts only A2 parts', () => {
    const s = newStudent('Test');
    s.lessons['m1-l1'] = { score: 1, total: 1, date: '2026-12-15' } as never;
    expect(a2OverallProgress(s)).toBe(0);
    expect(a2UnitProgress(s, A2_UNITS[0]).done).toBe(0);
  });

  it('a finished unit shows 100%', () => {
    const s = newStudent('Test');
    const u = A2_UNITS[0];
    u.lessons.flatMap((l) => l.parts).forEach((p) => { s.lessons[p.id] = { score: 1, total: 1, date: '2026-12-15' } as never; });
    expect(a2UnitProgress(s, u).pct).toBe(100);
    expect(a2UnitProgress(s, A2_UNITS[1]).pct).toBe(0);
    expect(a2OverallProgress(s)).toBe(Math.round((u.lessons.flatMap((l) => l.parts).length / A2_PARTS.length) * 100));
  });
});

describe('who the A2 dashboard shows', () => {
  it('only A2 learners', () => {
    const a1 = newStudent('One'); a1.lessons['u1-d1'] = { score: 1, total: 1, completedAt: '2026-12-01', attempts: 1 };
    const chose = newStudent('Two'); chose.course = 'A2';
    const did = newStudent('Three'); did.lessons['a2-u1-d1-vocab-cards'] = { score: 0, total: 0, completedAt: '2026-12-01', attempts: 1 };
    expect([a1, chose, did].map(isA2Learner)).toEqual([false, true, true]);
  });
});
