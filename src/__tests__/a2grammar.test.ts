import { describe, expect, it } from 'vitest';
import { a2Extras } from '../data/a2';

// The A2 Grammar page: 16 units of A2 Key grammar (G15-G29 + extras) and a mock test.
// Each unit = the rules, Reading Part 4 (choose the word, 6 gaps), Reading Part 5 (write one word, 6 gaps).
const grammar = a2Extras('grammar');

describe('A2 Grammar (A2 Key style)', () => {
  it('has 16 units and a mock test, with unique ids', () => {
    expect(grammar).toHaveLength(17);
    expect(new Set(grammar.map((x) => x.id)).size).toBe(17);
    expect(grammar[16].title).toBe('A2 Key Mock Test');
  });

  it('each unit teaches the rules, then Part 4, then Part 5 (the mock test has Parts 4 and 5 only)', () => {
    for (const x of grammar) {
      const kinds = x.activities.map((a) => a.kind);
      expect(kinds, x.id).toEqual(x.title === 'A2 Key Mock Test' ? ['ketChoice', 'ketOpen'] : ['grammar', 'ketChoice', 'ketOpen']);
    }
  });

  it('Part 4: six gaps, three options each, one right answer, every gap is in the text', () => {
    for (const x of grammar) {
      const a = x.activities.find((y) => y.kind === 'ketChoice');
      if (!a || a.kind !== 'ketChoice') throw new Error(`${x.id}: no Part 4`);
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
    for (const x of grammar) {
      const a = x.activities.find((y) => y.kind === 'ketOpen');
      if (!a || a.kind !== 'ketOpen') throw new Error(`${x.id}: no Part 5`);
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
