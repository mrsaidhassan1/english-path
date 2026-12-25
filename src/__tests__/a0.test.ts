import { describe, expect, it } from 'vitest';
import { A0_PARTS, A0_SKILLS, A0_UNITS, a0Status } from '../data/a0';
import { A2_PARTS } from '../data/a2';

const ORDER = A0_SKILLS.map((s) => s.skill);

describe('A0 course', () => {
  it('has 10 units with 5 lessons each', () => {
    expect(A0_UNITS).toHaveLength(10);
    for (const u of A0_UNITS) expect(u.lessons).toHaveLength(5);
  });

  it('teaches all 26 letters in the first 7 lessons of Units 1 and 2', () => {
    const first7 = A0_UNITS.slice(0, 2).flatMap((u) => u.lessons).slice(0, 7);
    const letters = first7.flatMap((l) => l.parts.flatMap((p) => p.lesson.activities.filter((a) => a.kind === 'alphabet').flatMap((a) => (a.kind === 'alphabet' ? a.letters.map((x) => x.letter) : []))));
    expect([...letters].sort().join('')).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
    for (const l of first7) expect(l.parts.some((p) => p.lesson.activities[0].kind === 'alphabet')).toBe(true);
  });

  it('keeps every id apart from A1 and A2 (all start with a0-)', () => {
    const a2 = new Set(A2_PARTS.map((x) => x.part.id));
    for (const { part } of A0_PARTS) {
      expect(part.id.startsWith('a0-')).toBe(true);
      expect(a2.has(part.id)).toBe(false);
      for (const a of part.lesson.activities) expect(a.id.startsWith('a0-')).toBe(true);
    }
    expect(new Set(A0_PARTS.map((x) => x.part.id)).size).toBe(A0_PARTS.length);
  });

  it('runs Vocabulary → Reading → Writing → Listening → Speaking inside every lesson', () => {
    for (const u of A0_UNITS) for (const l of u.lessons) {
      const idx = A0_PARTS.filter((x) => x.lesson.id === l.id).map((x) => ORDER.indexOf(x.part.skill));
      expect(idx).toEqual([...idx].sort((a, b) => a - b));
      expect(l.parts[0].skill).toBe('vocabulary');
    }
  });

  it('gives every unit all five skills', () => {
    for (const u of A0_UNITS) {
      const skills = new Set(u.lessons.flatMap((l) => l.parts.map((p) => p.skill)));
      for (const s of ORDER) expect(skills.has(s)).toBe(true);
    }
  });

  it('has Arabic for every word and no "Week" label or "Mr Said"', () => {
    const text = JSON.stringify(A0_UNITS.map((u) => u.lessons.map((l) => l.parts.map((p) => p.lesson.title))));
    expect(text).not.toMatch(/Week\s*\d|Mr\.?\s*(Said|Hassan)/i);
    for (const u of A0_UNITS) for (const l of u.lessons) for (const w of l.words) expect(w.ar).toBeTruthy();
  });

  it('has valid answers in every multiple choice item', () => {
    for (const { part } of A0_PARTS) for (const a of part.lesson.activities) {
      const items = a.kind === 'mcq' ? a.items : a.kind === 'reading' ? a.questions : a.kind === 'listening' ? a.parts.flatMap((p) => p.items) : [];
      for (const it of items) { expect(it.answer).toBeGreaterThanOrEqual(0); expect(it.answer).toBeLessThan(it.options.length); }
    }
  });

  it('points the learner to the first unfinished part', () => {
    expect(a0Status({}).next?.to).toBe('/a0/a0-u1/a0-u1-d1/a0-u1-d1-vocab-cards');
    const all = Object.fromEntries(A0_PARTS.map((x) => [x.part.id, true]));
    expect(a0Status(all).next).toBeNull();
    expect(a0Status(all).pct).toBe(100);
  });
});
