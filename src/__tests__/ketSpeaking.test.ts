// A2 KET Speaking Exams: 34 lessons show the exam (and no old Part 1 / Part 2); every picture card is on disk.
// Students get the picture card on screen only: no exam-paper PDFs are shipped with the app.
import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync } from 'node:fs';
import { A2_UNITS } from '../data/a2';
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
