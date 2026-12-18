// A2 KET Speaking Exams: 34 lessons show the exam (and no old Part 1 / Part 2); every picture card is on disk.
// Students get the picture card on screen only: no exam-paper PDFs are shipped with the app.
import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync } from 'node:fs';
import { A2_UNITS, speakingCarryOver } from '../data/a2';
import { KET_SPEAKING } from '../data/a2/ketSpeaking';

const lessons = A2_UNITS.flatMap((u) => u.lessons);

describe('A2 KET Speaking Exams', () => {
  it('replaces the old speaking in the lessons that have an exam, and only there', () => {
    expect(Object.keys(KET_SPEAKING)).toHaveLength(42);
    for (const l of lessons) {
      const ids = l.parts.filter((p) => p.skill === 'speaking').map((p) => p.id);
      if (KET_SPEAKING[l.id]) expect(ids, l.id).toEqual([`${l.id}-speak-ket`]);
      else expect(ids[0], l.id).toBe(`${l.id}-speak-p1`);
    }
  });

  it('gives every unit three exams, at Lessons 1, 3 and 5, each with its picture card', () => {
    for (const u of A2_UNITS) expect(u.lessons.filter((l) => KET_SPEAKING[l.id]).map((l) => l.n), u.id).toEqual([1, 3, 5]);
    for (const e of Object.values(KET_SPEAKING)) {
      expect(existsSync(`public/${e.picture}`), e.picture).toBe(true);
      expect(e).not.toHaveProperty('pdf');
    }
  });

  it('ships no speaking exam PDFs (students must not download the papers)', () => {
    expect(readdirSync('public/a2/speaking').filter((f) => /\.pdf$/i.test(f))).toEqual([]);
  });
});

describe('Speaking ticks from before the KET exams moved', () => {
  const r = (d: string) => ({ score: 0, total: 0, completedAt: d, attempts: 1 });
  const lessons = A2_UNITS.flatMap((u) => u.lessons);
  const withKet = lessons.find((l) => l.parts.some((p) => p.id.endsWith('-speak-ket')))!;
  const without = lessons.find((l) => l.parts.some((p) => p.id.endsWith('-speak-p1')))!;
  it('an old KET exam in a lesson that now has Part 1/2 ticks those parts', () => {
    const add = speakingCarryOver({ [`${without.id}-speak-ket`]: r('2026-12-15') })!;
    expect(add[`${without.id}-speak-p1`]).toBeTruthy();
  });
  it('old Part 1/2 work in a lesson that now has a KET exam ticks the exam', () => {
    const add = speakingCarryOver({ [`${withKet.id}-speak-p1`]: r('2026-12-14'), [`${withKet.id}-speak-p2`]: r('2026-12-15') })!;
    expect(add[`${withKet.id}-speak-ket`].completedAt).toBe('2026-12-15');
  });
  it('does nothing when every tick already matches', () => {
    expect(speakingCarryOver({ [`${withKet.id}-speak-ket`]: r('2026-12-15') })).toBeNull();
  });
});
