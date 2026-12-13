// A2 KET Speaking Exams: 34 lessons show the exam (and no old Part 1 / Part 2); every file is on disk.
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { A2_UNITS } from '../data/a2';
import { KET_SPEAKING } from '../data/a2/ketSpeaking';

const lessons = A2_UNITS.flatMap((u) => u.lessons);

describe('A2 KET Speaking Exams', () => {
  it('replaces the old speaking in the lessons that have an exam, and only there', () => {
    expect(Object.keys(KET_SPEAKING)).toHaveLength(34);
    for (const l of lessons) {
      const ids = l.parts.filter((p) => p.skill === 'speaking').map((p) => p.id);
      if (KET_SPEAKING[l.id]) expect(ids, l.id).toEqual([`${l.id}-speak-ket`]);
      else expect(ids[0], l.id).toBe(`${l.id}-speak-p1`);
    }
  });

  it('gives every unit at least two exams, each with its picture card and paper', () => {
    for (const u of A2_UNITS) expect(u.lessons.filter((l) => KET_SPEAKING[l.id]).length, u.id).toBeGreaterThanOrEqual(2);
    for (const e of Object.values(KET_SPEAKING)) {
      expect(existsSync(`public/${e.picture}`), e.picture).toBe(true);
      expect(existsSync(`public/${e.pdf}`), e.pdf).toBe(true);
      expect(e.pdf).not.toMatch(/teacher|marking/i);
    }
  });
});
