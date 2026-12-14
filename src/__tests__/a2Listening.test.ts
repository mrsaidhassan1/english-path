// The A2 Listening Exams' Chatterbox recordings (scripts/build_a2_listening_voices.py → generated/a2-listening-audio.json).
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import clips from '../data/generated/a2-listening-audio.json';
import DATA from '../data/generated/a2-content.json';
import { voiceOf } from '../data/a2';
import { audioKey } from '../lib/audioKey';

const CLIPS = clips as Record<string, string>;
type Line = [string, string, string];
const isLine = (x: unknown): x is Line => Array.isArray(x) && x.length === 3 && typeof x[0] === 'string' && (x[1] === 'F' || x[1] === 'M') && typeof x[2] === 'string';
const walk = (x: unknown): Line[] => (isLine(x) ? [x] : Array.isArray(x) ? x.flatMap(walk) : x && typeof x === 'object' ? Object.values(x).flatMap(walk) : []);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const lines = (l: any): Line[] => walk(l.listening ?? {});
const key = ([name, sex, text]: Line) => `${voiceOf(name, sex)}${audioKey(text).id}`;
// Lessons whose exams are recorded, as "unit-lesson" (the rest keep the older voices until their recording is done).
const recorded = new Set(Object.values(CLIPS).map((f) => /a2-u(\d+)-d(\d+)-/.exec(f)?.slice(1).join('-')));

describe('A2 listening voices', () => {
  it('Unit 1 is recorded', () => expect([1, 2, 3, 4, 5].every((n) => recorded.has(`1-${n}`))).toBe(true));

  it('every line of a recorded lesson has its new voice', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const missing = (DATA as any).units.flatMap((u: any) => u.lessons.filter((l: any) => recorded.has(`${u.n}-${l.n}`)).flatMap(lines)).filter((x: Line) => !CLIPS[key(x)]);
    expect(missing).toEqual([]);
  });

  it('has every audio file on disk', () => {
    const lost = [...new Set(Object.values(CLIPS).map((c) => c.split('#')[0]))].filter((f) => !existsSync(`public/audio/${f}`));
    expect(lost).toEqual([]);
  });
});
