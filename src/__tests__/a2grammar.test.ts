import { describe, expect, it } from 'vitest';
import { A2_GRAMMAR_UNITS, a2Extras } from '../data/a2';

// The A2 Grammar page: 16 units of A2 KET grammar (G15-G29 + extras) and a mock test.
// Each unit has its own panel with three small lessons: Rules, Reading Part 4 (choose the word, 6 gaps),
// Reading Part 5 (write one word, 6 gaps). The mock test has Parts 4 and 5 only.
const grammar = a2Extras('grammar');
const steps = (x: (typeof grammar)[number]) => x.activities.map((a) => a.kind);

describe('A2 Grammar (A2 KET style)', () => {
  it('has 16 units and a mock test, one panel each, with unique ids', () => {
    expect(A2_GRAMMAR_UNITS).toHaveLength(17);
    expect(A2_GRAMMAR_UNITS[16].title).toBe('A2 KET Mock Test');
    expect(new Set(grammar.map((x) => x.id)).size).toBe(grammar.length);
    for (const u of A2_GRAMMAR_UNITS) {
      const mine = grammar.filter((x) => x.unit === u.n);
      expect(mine.map((x) => steps(x)), `unit ${u.n}`).toEqual(u.mock ? [['ketChoice'], ['ketOpen']] : [['grammar'], ['ketChoice'], ['ketOpen']]);
    }
    expect(grammar).toHaveLength(16 * 3 + 2);
  });

  it('Part 4: six gaps, three options each, one right answer, every gap is in the text', () => {
    const part4s = grammar.filter((x) => x.activities[0].kind === 'ketChoice');
    expect(part4s).toHaveLength(17);
    for (const x of part4s) {
      const a = x.activities[0];
      if (a.kind !== 'ketChoice') throw new Error(`${x.id}: no Part 4`);
      expect(a.items, x.id).toHaveLength(6);
      for (const q of a.items) {
        expect(q.options, `${x.id} Q${q.num}`).toHaveLength(3);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(3);
        expect(a.passage?.text, `${x.id} gap ${q.num}`).toContain(`(${q.num}) ______`);
        expect(q.why, `${x.id} Q${q.num}`).toBeTruthy();
      }
    }
  });

  it('Part 5: six typed gaps, each with at least one accepted answer, every gap is in the text', () => {
    const part5s = grammar.filter((x) => x.activities[0].kind === 'ketOpen');
    expect(part5s).toHaveLength(17);
    for (const x of part5s) {
      const a = x.activities[0];
      if (a.kind !== 'ketOpen') throw new Error(`${x.id}: no Part 5`);
      expect(a.items, x.id).toHaveLength(6);
      for (const q of a.items) {
        expect(q.answers.length, `${x.id} Q${q.num}`).toBeGreaterThan(0);
        expect(q.answers.every((w) => w.trim().length > 0)).toBe(true);
        expect(a.passage.text, `${x.id} gap ${q.num}`).toContain(`(${q.num}) ______`);
      }
    }
  });

  it('no leftover template gaps like {1}', () => {
    expect(JSON.stringify(grammar)).not.toMatch(/\{\d+\}/);
  });
});
