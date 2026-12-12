// Natural-voice recordings: every speaking line has one, and every file exists.
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import manifest from '../data/generated/audio-manifest.json';
import speakingClips from '../data/generated/speaking-audio.json';
import { MODULES } from '../data/modules';
import { SPEAKING_LESSONS, SPEAKING_PART1, speakingSpeaker } from '../data/speaking';
import { audioKey } from '../lib/audioKey';
import { IATC } from '../data/content';
import { EXAMS } from '../data/exams';
import { clipFor } from '../lib/speech';

const clips = manifest as Record<string, string>;

describe('recorded voices', () => {
  it.runIf(Object.keys(clips).length > 0)('cover all dialogues, listen-and-repeat and speaking questions', () => {
    const missing: string[] = [];
    const need = (text: string, speaker = '') => clipFor(text, speaker) || missing.push(`${speaker}: ${text}`);
    for (const m of MODULES) {
      m.dialogue.lines.forEach(([who, t]) => need(t, who));
      for (const l of m.lessons) for (const a of l.activities) if (a.kind === 'listen') a.items.forEach((x) => need(x.text));
    }
    SPEAKING_PART1.forEach((q) => need(q.q));
    // every unit's day readings (Week 1–8 handouts), conversations and listening scripts
    for (const m of MODULES) for (const l of m.lessons) for (const a of l.activities) {
      if (a.kind === 'reading') need(a.text);
      if (a.kind === 'watch') a.dialogue.lines.forEach(([who, t]) => need(t, who));
      if (a.kind === 'listening') a.parts.forEach((p) => [...(p.audio ?? []), ...p.items.flatMap((q) => q.say ?? [])].forEach(([who, t]) => need(t, who)));
    }
    expect(missing).toEqual([]);
  });

  it.runIf(Object.keys(clips).length > 0)('has every audio file on disk', () => {
    const lost = [...new Set(Object.values(clips).map((c) => c.split('#')[0]))].filter((f) => !existsSync(`public/audio/${f}`));
    expect(lost).toEqual([]);
  });

  it.runIf(Object.values(clips).some((c) => c.includes('#')))('covers every vocabulary word and example sentence', () => {
    const missing = IATC.vocab.flatMap((w) => [w.word, w.example].filter(Boolean)).filter((t) => !clipFor(t));
    expect(missing).toEqual([]);
    // bundle times are valid: start < end
    for (const c of Object.values(clips)) if (c.includes('#')) {
      const [a, b] = c.split('#')[1].split('-').map(Number);
      expect(a).toBeGreaterThanOrEqual(0);
      expect(b).toBeGreaterThan(a);
    }
  });

  it.runIf(Object.values(clips).some((c) => c.includes('#')))('covers every listening exam line, each speaker in their own voice', () => {
    const missing: string[] = [];
    for (const e of IATC.listeningExams) {
      e.p1.items.forEach((it) => it.lines.forEach(([who, t]) => clips[`${who.toLowerCase()}|${t.replace(/\s+/g, ' ').trim().toLowerCase()}`] || missing.push(`${e.id} ${who}: ${t}`)));
      e.p3.lines.forEach(([who, t]) => clipFor(t, who) || missing.push(`${e.id} ${who}: ${t}`));
      const talk = e.p2.sentences.map((s) => s.text.replace(/[{}]/g, '')).join(' ');
      if (!clipFor(talk, e.p2.speaker)) missing.push(`${e.id} part 2 talk`);
    }
    // reading texts in the mocks and the diagnostic, joined as the exam screen joins them
    for (const ex of EXAMS) for (const s of ex.sections) if (s.text?.length && !clipFor(s.text.join('\n'))) missing.push(`${ex.id} reading text`);
    expect(missing).toEqual([]);
  });

  it('uses each speaker’s own voice where recorded', () => {
    const first = MODULES[0].dialogue.lines[0];
    if (Object.keys(clips).length) expect(clipFor(first[1], first[0])).toBeTruthy();
  });

  // Speaking page (Chatterbox): every question and model answer in its own voice, every file on disk.
  const sp = speakingClips as Record<string, string>;
  it.runIf(Object.keys(sp).length > 0)('Speaking page: every line has its Chatterbox recording', () => {
    const missing: string[] = [];
    for (const l of SPEAKING_LESSONS) {
      const need = (t: string, voice: string) => sp[audioKey(t, speakingSpeaker(voice)).id] || missing.push(`${l.id} ${voice}: ${t}`);
      l.p1.forEach((x) => { need(x.q, l.voices.examiner); need(x.a, l.voices.student); });
      l.p2.forEach((c) => c.models.forEach((q) => need(q, l.voices.partner)));
    }
    expect(missing).toEqual([]);
    expect(Object.values(sp).filter((f) => !existsSync(`public/audio/${f}`))).toEqual([]);
  });
});
