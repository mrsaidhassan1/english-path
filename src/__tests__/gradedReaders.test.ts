import { describe, expect, it } from 'vitest';
import readers from '../data/generated/graded-readers.json';
import manifest from '../data/generated/audio-manifest.json';
import a2Audio from '../data/generated/a2-audio.json';
import { NARRATORS, READERS, readerLine } from '../data/narrators';
import { audioKey } from '../lib/audioKey';
import { readerActivities } from '../data/readerActivities';
import { A2_READERS, a2ReaderActivities } from '../data/a2/readers';

describe('A1 graded readers', () => {
  it('has one complete reader for every week 1-15', () => {
    expect(readers.map((r) => r.week)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
    for (const r of readers) {
      expect(r.title.length).toBeGreaterThan(0);
      expect(r.story.length).toBeGreaterThan(10);
      expect(r.check).toHaveLength(3);
      expect(r.talk).toHaveLength(2);
      expect(r.vocab).toHaveLength(12);
      for (const v of r.vocab) expect(v.ar).toMatch(/[؀-ۿ]/);
    }
  });

  it('is the student version: no teacher notes and never the teacher\'s own name', () => {
    const all = JSON.stringify(readers);
    expect(all).not.toMatch(/Teacher Notes|Grammar used|pre-reading|follow-up task/i);
    expect(all).not.toMatch(/\bSaid\b|Hassan/);
  });

  it('has four interactive activities after every story', () => {
    for (const r of READERS) {
      const acts = readerActivities(r);
      expect(acts.map((a) => a.kind)).toEqual(['mcq', 'match', 'gap', 'speak']);
      for (const a of acts) {
        if (a.kind === 'mcq') {
          expect(a.items).toHaveLength(3);
          for (const it of a.items) expect(new Set(it.options).size).toBe(it.options.length);
        }
        if (a.kind === 'match') expect(a.pairs.length).toBe(6);
        if (a.kind === 'gap') {
          expect(a.items.length).toBeGreaterThanOrEqual(3);
          for (const it of a.items) {
            expect(it.text).toContain('___');
            expect(it.options).toContain(it.answer);
            expect(new Set((it.options ?? []).map((o) => o.toLowerCase())).size).toBe((it.options ?? []).length);
          }
        }
        if (a.kind === 'speak') expect(a.task.steps).toEqual(r.talk);
      }
    }
  });

  it('has a natural recording of every story line for every narrator', () => {
    expect(NARRATORS.length).toBeGreaterThanOrEqual(3);
    expect(NARRATORS.length).toBeLessThanOrEqual(5);
    const missing = NARRATORS.flatMap((n) => READERS.flatMap((r) => r.story
      .filter((l) => !(manifest as Record<string, string>)[audioKey(readerLine(l), n.speaker).id])
      .map((l) => `${n.name} W${r.week}: ${l.text}`)));
    expect(missing).toEqual([]);
  });
});

describe('A2 graded readers', () => {
  it('has one complete reader for every week 1-15, with its Open World unit and grammar', () => {
    expect(A2_READERS.map((r) => r.week)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
    for (const r of A2_READERS) {
      expect(r.level).toBe('a2');
      expect(r.unit).toBeTruthy();
      expect(r.grammar).toBeTruthy();
      expect(r.story.length).toBeGreaterThan(15);
      expect(r.check).toHaveLength(3);
      expect(r.talk).toHaveLength(2);
      expect(r.vocab.length).toBeGreaterThanOrEqual(12);
      expect(r.vocab.length).toBeLessThanOrEqual(15);
      for (const v of r.vocab) expect(v.ar).toMatch(/[؀-ۿ]/);
    }
  });

  it('is the student version: no teacher notes and never the teacher\'s own name', () => {
    const all = JSON.stringify(A2_READERS);
    expect(all).not.toMatch(/Teacher Notes|pre-reading|follow-up task/i);
    expect(all).not.toMatch(/\bSaid\b|Hassan/);
  });

  it('has four activities per story, with a2- ids so A1 progress is never touched', () => {
    const a1Ids = new Set(READERS.flatMap((r) => readerActivities(r).map((a) => a.id)));
    for (const r of A2_READERS) {
      const acts = a2ReaderActivities(r);
      expect(acts.map((a) => a.kind)).toEqual(['mcq', 'match', 'gap', 'speak']);
      for (const a of acts) {
        expect(a.id.startsWith('a2-reader-')).toBe(true);
        expect(a1Ids.has(a.id)).toBe(false);
        expect(a.tags.cefr).toBe('A2');
        if (a.kind === 'mcq') {
          expect(a.items).toHaveLength(3);
          for (const it of a.items) expect(new Set(it.options).size).toBe(it.options.length);
        }
        if (a.kind === 'match') expect(a.pairs.length).toBe(6);
        if (a.kind === 'gap') {
          expect(a.items.length).toBeGreaterThanOrEqual(3);
          for (const it of a.items) {
            expect(it.text).toContain('___');
            expect(it.options).toHaveLength(3);
            expect(new Set((it.options ?? []).map((o) => o.toLowerCase())).size).toBe(3);
          }
        }
      }
    }
  });

  it('has a natural recording of every A2 story line for every narrator', () => {
    const missing = NARRATORS.flatMap((n) => A2_READERS.flatMap((r) => r.story
      .filter((l) => !(a2Audio as Record<string, string>)[audioKey(readerLine(l), n.speaker).id])
      .map((l) => `${n.name} W${r.week}: ${l.text}`)));
    expect(missing).toEqual([]);
  });
});
