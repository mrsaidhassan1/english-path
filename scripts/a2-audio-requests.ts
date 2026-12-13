// Lists every A2 line to record (kept apart from the A1 list so A1 recordings never change):
//   node node_modules/vite-node/vite-node.mjs scripts/a2-audio-requests.ts   →  scripts/out/a2-audio-requests.json
// Then: build_voices.py a2   →  public/audio/a2/*.mp3 + src/data/generated/a2-audio.json
//
// What is recorded: the listening exam scripts (each person in their own voice; the Conversations page plays
// the same lines), the Grammar Spot examples, the examiner's Speaking
// questions, the useful-language frames, the lesson words with their examples, and the A2 Graded Readers (every
// story read by each narrator, plus the words and practice of each story). Words the A1 course already recorded
// are not recorded again (the player finds them by their text).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { A2_PARTS, A2_UNITS, a2Extras } from '../src/data/a2';
import { audioKey } from '../src/lib/audioKey';
import { NARRATORS, readerLine } from '../src/data/narrators';
import { A2_READERS, a2ReaderActivities } from '../src/data/a2/readers';
import { filledSentence } from '../src/lib/speech';
import type { KetLine } from '../src/types';

interface Req { key: string; text: string; speaker: string; group: string; kind: 'dialogue' | 'model' | 'teacher' | 'word' | 'example' | 'reading'; voice?: string; bundle: string }
const reqs = new Map<string, Req>();
const a1 = JSON.parse(readFileSync('src/data/generated/audio-manifest.json', 'utf-8')) as Record<string, string>;
const a1Text = new Set(Object.keys(a1).map((k) => k.slice(k.indexOf('|') + 1)));

// Kokoro voices on this PC, British first (A2 KET is a Cambridge exam).
const MALE = ['bm_george', 'am_michael', 'bm_daniel', 'am_puck', 'bm_lewis', 'am_eric', 'am_liam', 'am_fenrir'];
const FEMALE = ['bf_emma', 'af_bella', 'bf_isabella', 'af_heart', 'bf_alice', 'af_sarah', 'bf_lily', 'af_nicole'];
const EXAMINER_VOICE = 'bm_george';
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** One voice per person in a recording; two people never share a voice. */
function cast(lines: KetLine[]): Record<string, string> {
  const out: Record<string, string> = {};
  const used = new Set<string>();
  for (const l of lines) {
    if (out[l.voice]) continue;
    const pool = l.voice.startsWith('a2f:') ? FEMALE : MALE;
    const start = hash(l.voice) % pool.length;
    const v = [...pool.slice(start), ...pool.slice(0, start)].find((x) => !used.has(x)) ?? pool[start];
    out[l.voice] = v;
    used.add(v);
  }
  return out;
}

const add = (text: string, speaker: string, kind: Req['kind'], bundle: string, voice?: string) => {
  const key = audioKey(text, speaker);
  if (!key.text || reqs.has(key.id)) return;
  if (!speaker && a1Text.has(key.text.toLowerCase())) return; // already recorded for A1
  reqs.set(key.id, { key: key.id, text: key.spoken, speaker, group: bundle, kind, voice, bundle });
};

for (const { part } of A2_PARTS) {
  const a = part.lesson.activities[0];
  const b = part.id; // one bundle file per part
  if (a.kind === 'ketListening') {
    const p = a.part;
    const all = [...(p.audio ?? []), ...(p.type === 'choice' ? p.items.flatMap((x) => x.audio ?? []) : [])];
    const voices = cast(all);
    for (const l of all) add(l.text, l.voice, 'dialogue', b, voices[l.voice]);
  }
  if (a.kind === 'speak') {
    for (const s of a.task.steps) add(s, a.task.examiner ?? '', 'teacher', b, a.task.examiner ? EXAMINER_VOICE : undefined);
    for (const [en] of a.task.usefulLanguage) add(en.replace(/…/g, ''), '', 'model', b);
  }
}
// Grammar page: the examples of each Grammar Spot
for (const x of a2Extras('grammar')) for (const a of x.activities) if (a.kind === 'grammar') for (const p of a.points) for (const ex of p.examples) add(ex, '', 'example', x.id);
for (const u of A2_UNITS) for (const l of u.lessons) {
  const b = `${l.id}-words`;
  for (const w of l.words) {
    add(w.word.replace(/…/g, ''), '', 'word', b);
    if (w.example) add(w.example, '', 'example', b);
  }
}

// A2 Graded Readers (A2 Reading page): every story read by each narrator, one bundle file per story per narrator,
// with the speaker's name first, as on the page ("Mr Adel: Good morning!").
for (const n of NARRATORS) {
  for (const r of A2_READERS) {
    const b = `a2rd-${n.id}-w${String(r.week).padStart(2, '0')}`;
    for (const l of r.story) add(readerLine(l), n.speaker, 'reading', b, n.voice);
  }
}
// The words of each story, their examples, and what the practice reads aloud (right answers, finished gap sentences).
for (const r of A2_READERS) {
  const b = `a2rq-w${String(r.week).padStart(2, '0')}`;
  for (const v of r.vocab) { add(v.word.replace(/…/g, ''), '', 'word', b); add(v.example, '', 'example', b); }
  for (const a of a2ReaderActivities(r)) {
    if (a.kind === 'mcq') for (const it of a.items) {
      const ans = it.options[it.answer];
      if (!/^(true|false|yes|no)$/i.test(ans.trim())) add(it.q.includes('___') ? filledSentence(it.q, ans) : ans, '', 'example', b);
    }
    if (a.kind === 'gap') for (const it of a.items) add(filledSentence(it.text, it.answer), '', 'example', b);
    if (a.kind === 'match') for (const [w] of a.pairs) add(w.replace(/…/g, ''), '', 'word', b);
  }
}

mkdirSync('scripts/out', { recursive: true });
writeFileSync('scripts/out/a2-audio-requests.json', JSON.stringify([...reqs.values()], null, 1));
const by = [...reqs.values()].reduce<Record<string, number>>((t, r) => ({ ...t, [r.kind]: (t[r.kind] ?? 0) + 1 }), {});
console.log(`A2: ${reqs.size} lines`, by, `${new Set([...reqs.values()].map((r) => r.bundle)).size} bundle files`);
