// The A2 course (KET-style), Units 1-14 = Weeks 1-14 of the A2 Weekly Materials.
// Built from generated/a2-content.json (scripts/import_a2.py). This file is only loaded with the A2 pages.
// Each lesson is split into skill sections, always in this order:
//   Vocabulary → Reading → Writing → Listening → Speaking
// and every part is its own small lesson (id a2-u{unit}-d{lesson}-{part}), so A1 progress is never touched.
import raw from '../generated/a2-content.json';
import ketRaw from '../generated/a2-grammar-ket.json';
import { KET_SPEAKING } from './ketSpeaking';
import type { A2Word, Activity, KetLine, KetListeningPart, Lesson, LessonResult, Skill, Tags } from '../../types';

// ------------------------------------------------------------------ raw data (see scripts/import_a2.py)
type Line = [name: string, sex: 'M' | 'F', text: string];
interface RawQ { q?: string | null; sign?: string; opts: string[]; ans: number; why?: string; lines?: Line[] }
interface RawLesson {
  n: number; title: string; topic: string; vocabTitle: string;
  words: (A2Word & { check?: boolean })[];
  taskA: [string, string][] | null;
  taskB: { box: string[]; items: { text: string; answer: string }[] } | null;
  reading: {
    p1: RawQ[];
    p2: { title: string; people: [string, string][]; qs: { q: string; ans: number; why: string }[] };
    p3: { title: string; paras: string[]; qs: RawQ[] };
    p4: { title: string; text: string; qs: { n: number; opts: string[]; ans: number; why: string }[] };
    p5: { frm: string; to: string; text: string; qs: { n: number; answers: string[]; why: string }[] };
  };
  writing: {
    p6: { intro: string; bullets: string[]; to: string; words: number; sample: string };
    p7: { title: string; images: string[]; words: number; pics: string[]; sample: string };
  };
  listening: {
    theme: string;
    ex: { q: string; opts: string[]; lines: Line[] };
    p1: (RawQ & { q: string; lines: Line[] })[];
    p2: { intro: string; title: string; rows: { label: string; pre: string; post: string; answer: string }[]; lines: Line[] };
    p3: { intro: string; qs: (RawQ & { q: string })[]; lines: Line[] };
    p4: { intro: string; qs: (RawQ & { q: string })[]; lines: Line[] };
    p5: { intro: string; left: string; example: [string, number]; items: { name: string; ans: number }[]; options: string[]; lines: Line[] };
  };
  speaking: { p1: string[]; frames: string[]; card: { title: string; question: string; prompts: string[] } | null; followUp: string[] };
  grammar: { title: string; rules: string[]; examples: string[]; check: { q: string; options: string[]; answer: number }[] };
}
interface RawUnit { n: number; lessons: RawLesson[] }
const DATA = raw as unknown as { units: RawUnit[] };

// ------------------------------------------------------------------ the course
export const A2_SKILLS: { skill: Skill; label: string; ar: string }[] = [
  { skill: 'vocabulary', label: 'Vocabulary', ar: 'المفردات' },
  { skill: 'reading', label: 'Reading', ar: 'القراءة' },
  { skill: 'writing', label: 'Writing', ar: 'الكتابة' },
  { skill: 'listening', label: 'Listening', ar: 'الاستماع' },
  { skill: 'speaking', label: 'Speaking', ar: 'التحدث' },
];

export interface A2Part { id: string; skill: Skill; label: string; count?: number; lesson: Lesson }
export interface A2Lesson { id: string; unit: number; n: number; title: string; topic: string; vocabTitle: string; words: A2Word[]; parts: A2Part[] }
export interface A2Unit { n: number; id: string; title: string; lessons: A2Lesson[] }

const tag = (unit: number, skill: Skill, topic: string): Tags => ({ cefr: 'A2', topic, skill, module: unit, status: 'lesson' });
/** Recorded voice of a line: one voice per name and sex (see scripts/audio-requests.ts). */
export const voiceOf = (name: string, sex: string) => `a2${sex.toLowerCase()}:${name.toLowerCase()}`;
/** The examiner who asks the Speaking questions. */
export const A2_EXAMINER = voiceOf('Examiner', 'M');
const lines = (ls: Line[]): KetLine[] => ls.map(([name, sex, text]) => ({ name, voice: voiceOf(name, sex), text }));

function part(unit: number, lesson: RawLesson, id: string, skill: Skill, label: string, title: string, activity: Activity, count?: number): A2Part {
  const l: Lesson = { id, module: unit, title: `${label}: ${title}`, day: `Lesson ${lesson.n}`, type: 'practice', minutes: 10, activities: [activity] };
  return { id, skill, label, count, lesson: l };
}

function buildLesson(u: RawUnit, l: RawLesson): A2Lesson {
  const base = `a2-u${u.n}-d${l.n}`;
  const t = (skill: Skill) => tag(u.n, skill, l.title);
  const r = l.reading;
  const w = l.writing;
  const li = l.listening;
  const s = l.speaking;
  const parts: A2Part[] = [];
  // Vocabulary
  parts.push(part(u.n, l, `${base}-vocab-cards`, 'vocabulary', 'Word cards', l.vocabTitle,
    { kind: 'wordList', id: `${base}-vocab-cards-a`, title: 'Word cards', prompt: 'Read and listen to the words for this lesson.', promptAr: 'اقرأ كلمات الدرس واستمع إليها.', words: l.words, tags: t('vocabulary') }, l.words.length));
  if (l.taskA) {
    parts.push(part(u.n, l, `${base}-vocab-a`, 'vocabulary', 'Task A', 'Match the meanings',
      { kind: 'match', id: `${base}-vocab-a-a`, title: 'Task A · Match the meanings', prompt: 'Match each word with its meaning.', promptAr: 'صِل كل كلمة بمعناها.', pairs: l.taskA, leftLabel: 'Word', rightLabel: 'Meaning', tags: t('vocabulary') }, l.taskA.length));
  }
  if (l.taskB) {
    parts.push(part(u.n, l, `${base}-vocab-b`, 'vocabulary', 'Task B', 'Complete the sentences',
      { kind: 'gap', id: `${base}-vocab-b-a`, title: 'Task B · Complete the sentences', prompt: 'Choose a word from the box. There are two extra words.', promptAr: 'اختر كلمة من الصندوق. توجد كلمتان زائدتان.',
        items: l.taskB.items.map((it) => ({ text: it.text, answer: it.answer, options: l.taskB!.box })), tags: t('vocabulary') }, l.taskB.items.length));
  }
  // Reading
  parts.push(part(u.n, l, `${base}-read-p1`, 'reading', 'Part 1', 'Notices and messages',
    { kind: 'ketChoice', id: `${base}-read-p1-a`, title: 'Reading Part 1 · Notices and messages', prompt: 'For each question, choose the correct answer.', promptAr: 'اختر الإجابة الصحيحة لكل سؤال.',
      items: r.p1.map((x, k) => ({ num: k + 1, notice: x.sign, q: x.q ?? undefined, options: x.opts, answer: x.ans, why: x.why })), tags: t('reading') }, r.p1.length));
  parts.push(part(u.n, l, `${base}-read-p2`, 'reading', 'Part 2', r.p2.title,
    { kind: 'ketPeople', id: `${base}-read-p2-a`, title: 'Reading Part 2 · Three people', prompt: 'Read about the three people. For each question, choose A, B or C.', promptAr: 'اقرأ عن الأشخاص الثلاثة واختر A أو B أو C.',
      textTitle: r.p2.title, people: r.p2.people, items: r.p2.qs.map((x, k) => ({ num: k + 7, q: x.q, options: [], answer: x.ans, why: x.why })), tags: t('reading') }, r.p2.qs.length));
  parts.push(part(u.n, l, `${base}-read-p3`, 'reading', 'Part 3', r.p3.title,
    { kind: 'ketChoice', id: `${base}-read-p3-a`, title: 'Reading Part 3 · Long text', prompt: 'Read the text. For each question, choose the correct answer.', promptAr: 'اقرأ النص واختر الإجابة الصحيحة.',
      passage: { title: r.p3.title, text: r.p3.paras.join('\n') }, items: r.p3.qs.map((x, k) => ({ num: k + 14, q: x.q ?? undefined, options: x.opts, answer: x.ans, why: x.why })), tags: t('reading') }, r.p3.qs.length));
  parts.push(part(u.n, l, `${base}-read-p4`, 'reading', 'Part 4', r.p4.title,
    { kind: 'ketChoice', id: `${base}-read-p4-a`, title: 'Reading Part 4 · Choose the word', prompt: 'Read the text. Choose the right word for each gap.', promptAr: 'اقرأ النص واختر الكلمة المناسبة لكل فراغ.',
      passage: { title: r.p4.title, text: r.p4.text }, items: r.p4.qs.map((x) => ({ num: x.n, options: x.opts, answer: x.ans, why: x.why })), tags: t('reading') }, r.p4.qs.length));
  parts.push(part(u.n, l, `${base}-read-p5`, 'reading', 'Part 5', `Email from ${r.p5.frm}`,
    { kind: 'ketOpen', id: `${base}-read-p5-a`, title: 'Reading Part 5 · Write one word', prompt: 'Read the email. Write ONE word for each gap.', promptAr: 'اقرأ الرسالة واكتب كلمة واحدة في كل فراغ.',
      passage: { title: `From: ${r.p5.frm} · To: ${r.p5.to}`, text: r.p5.text }, items: r.p5.qs.map((x) => ({ num: x.n, answers: x.answers, why: x.why })), tags: t('reading') }, r.p5.qs.length));
  // Writing
  parts.push(part(u.n, l, `${base}-write-p6`, 'writing', 'Part 6', 'Email',
    { kind: 'write', id: `${base}-write-p6-a`, title: 'Writing Part 6 · Email', prompt: `Write an email to ${w.p6.to}. Write ${w.p6.words} words or more.`, promptAr: `اكتب رسالة من ${w.p6.words} كلمة أو أكثر.`,
      task: { title: `Email to ${w.p6.to}`, prompt: w.p6.intro, bullets: w.p6.bullets.map((b) => b.replace(/\.$/, '')), model: w.p6.sample, minWords: w.p6.words }, tags: t('writing') }));
  parts.push(part(u.n, l, `${base}-write-p7`, 'writing', 'Part 7', w.p7.title || 'Picture story',
    { kind: 'write', id: `${base}-write-p7-a`, title: 'Writing Part 7 · Picture story', prompt: `Look at the three pictures. Write the story. Write ${w.p7.words} words or more.`, promptAr: `انظر إلى الصور الثلاث واكتب القصة في ${w.p7.words} كلمة أو أكثر.`,
      task: { title: w.p7.title || 'Picture story', prompt: 'Look at the three pictures. Write the story shown in the pictures.', bullets: [], model: w.p7.sample, minWords: w.p7.words, images: w.p7.images.map((f) => `a2/img/${f}`), imageAlts: w.p7.pics }, tags: t('writing') }));
  // Listening (that lesson's listening exam, one part at a time)
  const lp = (n: number, title: string, p: KetListeningPart, count: number) =>
    parts.push(part(u.n, l, `${base}-listen-p${n}`, 'listening', `Part ${n}`, title,
      { kind: 'ketListening', id: `${base}-listen-p${n}-a`, title: `Listening Part ${n} · ${title}`, prompt: 'You will hear each recording two times.', promptAr: 'ستسمع كل تسجيل مرتين.', part: p, tags: t('listening') }, count));
  lp(1, 'Short conversations', {
    type: 'choice', title: 'Part 1 · Short conversations', instructions: 'Listen to the short conversations. For each question, choose the correct answer.',
    example: { num: 0, q: li.ex.q, options: li.ex.opts, answer: 0, audio: lines(li.ex.lines) },
    items: li.p1.map((x, k) => ({ num: k + 1, q: x.q, options: x.opts, answer: x.ans, audio: lines(x.lines) })),
  }, li.p1.length);
  lp(2, li.p2.title, {
    type: 'notes', title: 'Part 2 · Gap fill', instructions: `${li.p2.intro} Write ONE word, a number, a date or a time.`, notesTitle: li.p2.title, audio: lines(li.p2.lines),
    items: li.p2.rows.map((x, k) => ({ num: k + 6, label: x.label, before: x.pre, after: x.post, answers: [x.answer] })),
  }, li.p2.rows.length);
  lp(3, 'Conversation', { type: 'choice', title: 'Part 3 · Conversation', instructions: `${li.p3.intro} For each question, choose the correct answer.`, audio: lines(li.p3.lines),
    items: li.p3.qs.map((x, k) => ({ num: k + 11, q: x.q, options: x.opts, answer: x.ans })) }, li.p3.qs.length);
  lp(4, 'Conversation', { type: 'choice', title: 'Part 4 · Conversation', instructions: `${li.p4.intro} For each question, choose the correct answer.`, audio: lines(li.p4.lines),
    items: li.p4.qs.map((x, k) => ({ num: k + 16, q: x.q, options: x.opts, answer: x.ans })) }, li.p4.qs.length);
  lp(5, 'Matching', { type: 'match', title: 'Part 5 · Matching', instructions: `${li.p5.intro} Choose the right answer for each person. There are extra answers.`, audio: lines(li.p5.lines),
    left: li.p5.left, options: li.p5.options, example: { name: li.p5.example[0], answer: li.p5.example[1] },
    items: li.p5.items.map((x, k) => ({ num: k + 21, name: x.name, answer: x.ans })) }, li.p5.items.length);
  // Speaking: the A2 KET Speaking Exam where the lesson has one; Part 1 and Part 2 where it does not yet.
  const exam = KET_SPEAKING[base];
  if (exam) {
    parts.push(part(u.n, l, `${base}-speak-ket`, 'speaking', 'KET Exam', exam.title,
      { kind: 'speak', id: `${base}-speak-ket-a`, title: `A2 KET Speaking Exam · ${exam.title}`, prompt: 'Warm up with the questions. Then look at the picture card and talk with your partner.', promptAr: 'ابدأ بأسئلة التهيئة، ثم انظر إلى بطاقة الصور وتحدث مع زميلك.',
        task: { title: exam.title, steps: [...exam.warm, `Talk with your partner about the pictures of ${exam.theme}. Which do you like best? Why?`],
          picture: { src: exam.picture, alt: `Picture card: ${exam.theme}` },
          ai: { title: exam.title, theme: exam.theme, pictures: exam.pics ?? [], questions: exam.warm, phrases: exam.say },
          usefulLanguage: [...exam.say.map((x) => [x, ''] as [string, string]), ['I think …', 'أعتقد …'], ['I prefer … because …', 'أفضّل … لأن …'], ['Me too. / I agree.', 'وأنا كذلك. / أوافق.'], ['What about you?', 'ماذا عنك؟']] }, tags: t('speaking') }));
    return { id: base, unit: u.n, n: l.n, title: l.title, topic: l.topic === l.title ? '' : l.topic, vocabTitle: l.vocabTitle, words: l.words, parts };
  }
  parts.push(part(u.n, l, `${base}-speak-p1`, 'speaking', 'Part 1', 'Interview questions',
    { kind: 'speak', id: `${base}-speak-p1-a`, title: 'Speaking Part 1 · Interview', prompt: 'The examiner asks you these questions. Answer in full sentences and add one more idea.', promptAr: 'أجب عن الأسئلة بجمل كاملة وأضف فكرة إضافية.',
      task: { title: 'Interview questions', steps: s.p1, examiner: A2_EXAMINER, usefulLanguage: s.frames.map((f) => [f, ''] as [string, string]) }, tags: t('speaking') }, s.p1.length));
  if (s.card || s.followUp.length) {
    const steps = s.card ? [`${s.card.question} Talk with your partner about: ${s.card.prompts.join(', ')}.`, ...s.followUp] : s.followUp;
    parts.push(part(u.n, l, `${base}-speak-p2`, 'speaking', 'Part 2', s.card ? `${s.card.title} card` : 'Discussion',
      { kind: 'speak', id: `${base}-speak-p2-a`, title: 'Speaking Part 2 · Discussion', prompt: 'Look at the card. Ask and answer with your partner. Then answer the examiner.', promptAr: 'انظر إلى البطاقة وتحدث مع زميلك ثم أجب عن أسئلة الممتحن.',
        task: { title: s.card?.title ?? 'Discussion', steps, examiner: A2_EXAMINER, usefulLanguage: [['I think …', 'أعتقد …'], ['In my opinion …', 'في رأيي …'], ['I prefer … because …', 'أفضّل … لأن …'], ['Me too. / I agree.', 'وأنا كذلك. / أوافق.'], ['What about you?', 'ماذا عنك؟']] }, tags: t('speaking') }));
  }
  return { id: base, unit: u.n, n: l.n, title: l.title, topic: l.topic === l.title ? '' : l.topic, vocabTitle: l.vocabTitle, words: l.words, parts };
}

export const A2_UNITS: A2Unit[] = DATA.units.map((u) => ({
  n: u.n,
  id: `a2-u${u.n}`,
  title: u.lessons.map((l) => l.title).slice(0, 2).join(' · '),
  lessons: u.lessons.map((l) => buildLesson(u, l)),
}));

/** Every part in the fixed order: unit by unit, lesson by lesson, Vocabulary → Reading → Writing → Listening → Speaking. */
export const A2_PARTS: { unit: A2Unit; lesson: A2Lesson; part: A2Part }[] = A2_UNITS.flatMap((unit) =>
  unit.lessons.flatMap((lesson) => A2_SKILLS.flatMap(({ skill }) => lesson.parts.filter((p) => p.skill === skill).map((part) => ({ unit, lesson, part })))));

export const getA2Unit = (n: number | string) => A2_UNITS.find((u) => u.n === Number(String(n).replace(/^a2-u/, '')));
export const getA2Lesson = (id: string) => A2_UNITS.flatMap((u) => u.lessons).find((l) => l.id === id);
export const getA2Part = (id: string) => A2_PARTS.find((x) => x.part.id === id);
export const nextA2Part = (id: string) => A2_PARTS[A2_PARTS.findIndex((x) => x.part.id === id) + 1];

/** The learner's next A2 step (Home page): the first part, in course order, they have not finished. */
export interface A2Status {
  next: { title: string; to: string } | null; // null when every part is done
  unit: { n: number; id: string; title: string; done: number; total: number };
  pct: number; // whole A2 course
}
export function a2Status(done: Record<string, unknown>): A2Status {
  const x = A2_PARTS.find((p) => !done[p.part.id]);
  const u = x?.unit ?? A2_UNITS[A2_UNITS.length - 1];
  const uParts = u.lessons.flatMap((l) => l.parts);
  const all = A2_PARTS.filter((p) => done[p.part.id]).length;
  const skill = x ? A2_SKILLS.find((s) => s.skill === x.part.skill)?.label ?? '' : '';
  return {
    next: x ? { title: `Unit ${x.unit.n} · Lesson ${x.lesson.n}: ${x.lesson.title} · ${skill} ${x.part.label}`, to: `/a2/${x.unit.id}/${x.lesson.id}/${x.part.id}` } : null,
    unit: { n: u.n, id: u.id, title: u.title, done: uParts.filter((p) => done[p.id]).length, total: uParts.length },
    pct: all ? Math.max(1, Math.round((all / A2_PARTS.length) * 100)) : 0,
  };
}
/**
 * Speaking ticks saved before the Speaking change (PR 1) moved the KET exams to other lessons.
 * A lesson that lost its KET exam credits the finished exam to its Part 1 and Part 2; a lesson that gained one
 * credits Part 1 / Part 2 work to the new KET exam. Returns only the records to add (null = nothing to do);
 * the old records are kept, so nothing is lost if this runs twice.
 */
export function speakingCarryOver(done: Record<string, LessonResult>): Record<string, LessonResult> | null {
  const add: Record<string, LessonResult> = {};
  const later = (a?: LessonResult, b?: LessonResult) => (!a ? b : !b ? a : (a.completedAt ?? '') >= (b.completedAt ?? '') ? a : b);
  for (const l of A2_UNITS.flatMap((u) => u.lessons)) {
    const ids = new Set(l.parts.map((p) => p.id));
    const ket = `${l.id}-speak-ket`, p1 = `${l.id}-speak-p1`, p2 = `${l.id}-speak-p2`;
    if (ids.has(ket)) {
      const old = later(done[p1], done[p2]);
      if (!done[ket] && old) add[ket] = old;
    } else if (done[ket]) {
      for (const p of [p1, p2]) if (ids.has(p) && !done[p]) add[p] = done[ket];
    }
  }
  return Object.keys(add).length ? add : null;
}

export const partsBySkill = (l: A2Lesson) => A2_SKILLS.map((s) => ({ ...s, parts: l.parts.filter((p) => p.skill === s.skill) })).filter((s) => s.parts.length);


// ------------------------------------------------------------------ pages beside the lessons
// Grammar, Conversations, Practice and Review: their own pages in the A2 sidebar. They are not lesson
// parts, so the lesson order (Vocabulary → Reading → Writing → Listening → Speaking) does not change.
export type A2ExtraKind = 'grammar' | 'conversation' | 'practice' | 'review';
export interface A2Extra {
  id: string; kind: A2ExtraKind; unit: number; lesson?: number;
  title: string; sub: string;
  activities: Activity[]; // empty for a conversation
  lines?: KetLine[]; // a conversation to listen to and read
}

const xtag = (unit: number, skill: Skill, topic: string): Tags => ({ cefr: 'A2', topic, skill, module: unit, status: 'revision' });
/** Same "random" choice every time (so a quiz never changes under a learner). */
function seeded(seed: number) {
  let t = seed >>> 0;
  return () => { t += 0x6d2b79f5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}
function shuffle<T>(xs: T[], rnd: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/** The right answer and two other words, in a fixed mixed order. */
function choices(right: string, pool: string[], rnd: () => number) {
  const others = shuffle([...new Set(pool)].filter((w) => w.toLowerCase() !== right.toLowerCase()), rnd).slice(0, 2);
  const options = shuffle([right, ...others], rnd);
  return { options, answer: options.indexOf(right) };
}
const bare = (w: A2Word) => w.word.replace(/…/g, '').trim();
const posOf = (w: A2Word) => (w.pos || '').toLowerCase().split(/[\s,/(]/)[0];
/** Wrong answers for a gap: words of another part of speech, so only one word fits the sentence. */
const gapPool = (w: A2Word, words: A2Word[]) => {
  const other = words.filter((x) => posOf(x) && posOf(w) && posOf(x) !== posOf(w)).map(bare);
  return other.length >= 2 ? other : words.map(bare);
};
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** The example with its word as a gap, when the word is written there as it is. */
function gapOf(w: A2Word): string | null {
  const word = w.word.replace(/…/g, '').trim();
  if (!w.example || !word || word.includes('/')) return null;
  const re = new RegExp(`\\b${escapeRe(word)}\\b`, 'i');
  return re.test(w.example) ? w.example.replace(re, '___') : null;
}

/** A2 Grammar (A2 KET style): the rules, then Reading Part 4 (choose the word) and Part 5 (write one word).
 *  Built from generated/a2-grammar-ket.json (the "A2 Grammar for A2 KET" pack: G15-G29 + A2 KET extras + a mock test). */
interface KetGrammarUnit {
  n: number; g: string; title: string; ar: string; sub: string;
  head: string[]; rows: string[][]; note: string; uses: [string, string, string][]; watch: [string, string][];
  p4: { title: string; text: string; qs: { n: number; opts: string[]; ans: number; why: string }[] };
  p5: { title: string; text: string; qs: { n: number; answers: string[]; why: string }[] };
}
const KET_GRAMMAR = (ketRaw as unknown as { units: KetGrammarUnit[] }).units;
const GRAMMAR_COLOURS = ['navy', 'coral', 'sky', 'mint', 'sun'] as const;

/** The units of the A2 Grammar page (one panel each). */
export const A2_GRAMMAR_UNITS = KET_GRAMMAR.map((u) => ({ n: u.n, g: u.g, title: u.title, ar: u.ar, sub: u.sub, mock: u.g === 'Mock' }));

/** Each unit is three small lessons: Rules, Part 4, Part 5 (the mock test has Parts 4 and 5 only). */
function ketGrammarOf(u: KetGrammarUnit): A2Extra[] {
  const base = `a2-ket-g${u.n}`;
  const tags = xtag(u.n, 'grammar', u.title);
  const isMock = u.g === 'Mock';
  const sub = isMock ? u.title : `Unit ${u.n}: ${u.title} · ${u.g}`;
  const out: A2Extra[] = [];
  if (!isMock) {
    out.push({
      id: `${base}-rules`, kind: 'grammar', unit: u.n, title: 'Rules and examples', sub,
      activities: [{
        kind: 'grammar', id: `${base}-rules-a`, title: `Grammar · ${u.title}`, prompt: 'Read the rules and listen to the examples.', promptAr: 'اقرأ القواعد واستمع إلى الأمثلة.',
        points: [{
          title: u.title, titleAr: u.ar,
          explain: [...u.uses.map(([label, pattern]) => `${label}: ${pattern}`), u.note].filter(Boolean),
          table: { head: u.head, rows: u.rows },
          examples: u.uses.map(([, , ex]) => ex),
          watch: u.watch.map(([bad, good]) => `✗ ${bad} → ✓ ${good}`).join('   •   '),
          colour: GRAMMAR_COLOURS[(u.n - 1) % GRAMMAR_COLOURS.length],
        }],
        tags,
      }],
    });
  }
  out.push(
    { id: `${base}-p4`, kind: 'grammar', unit: u.n, title: 'Part 4 · Choose the word', sub, activities: [
      { kind: 'ketChoice', id: `${base}-p4-a`, title: 'Reading Part 4 · Choose the word', prompt: 'Read the text. Choose the right word for each gap.', promptAr: 'اقرأ النص واختر الكلمة المناسبة لكل فراغ.',
        passage: { title: u.p4.title, text: u.p4.text }, items: u.p4.qs.map((x) => ({ num: x.n, options: x.opts, answer: x.ans, why: x.why })), tags }] },
    { id: `${base}-p5`, kind: 'grammar', unit: u.n, title: 'Part 5 · Write one word', sub, activities: [
      { kind: 'ketOpen', id: `${base}-p5-a`, title: 'Reading Part 5 · Write one word', prompt: 'Read the text. Write ONE word for each gap.', promptAr: 'اقرأ النص واكتب كلمة واحدة في كل فراغ.',
        passage: { title: u.p5.title, text: u.p5.text }, items: u.p5.qs.map((x) => ({ num: x.n, answers: x.answers, why: x.why })), tags }] },
  );
  return out;
}

function conversationsOf(u: RawUnit, l: RawLesson): A2Extra[] {
  return (['p3', 'p4'] as const).map((k) => ({
    id: `a2-u${u.n}-d${l.n}-conv-${k}`, kind: 'conversation' as const, unit: u.n, lesson: l.n,
    title: l.listening[k].intro.replace(/^You will hear /, '').replace(/^./, (c) => c.toUpperCase()),
    sub: `Lesson ${l.n}: ${l.title} · Listening ${k === 'p3' ? 'Part 3' : 'Part 4'}`,
    activities: [], lines: lines(l.listening[k].lines),
  }));
}

function practiceOf(u: RawUnit): A2Extra[] {
  const words = u.lessons.flatMap((l) => l.words);
  const pool = words.map((w) => w.word.replace(/…/g, '').trim());
  const tags = xtag(u.n, 'vocabulary', `Unit ${u.n} words`);
  const make = (key: string, title: string, sub: string, prompt: string, promptAr: string, items: { q: string; right: string; pool?: string[] }[]): A2Extra => {
    const rnd = seeded(u.n * 1000 + key.length);
    return { id: `a2-u${u.n}-practice-${key}`, kind: 'practice', unit: u.n, title, sub, activities: [{ kind: 'mcq', id: `a2-u${u.n}-practice-${key}-a`, title, prompt, promptAr, tags,
      items: shuffle(items, rnd).slice(0, 12).map((x) => ({ q: x.q, ...choices(x.right, x.pool ?? pool, rnd) })) }] };
  };
  const out = [
    make('meaning', 'What does it mean?', 'Read the meaning. Choose the word.', 'Read the meaning. Choose the word.', 'اقرأ المعنى واختر الكلمة.',
      words.filter((w) => w.meaning).map((w) => ({ q: w.meaning, right: w.word.replace(/…/g, '').trim() }))),
    make('arabic', 'Arabic to English', 'Read the Arabic. Choose the English word.', 'Choose the English word.', 'اختر الكلمة الإنجليزية.',
      words.filter((w) => w.ar).map((w) => ({ q: w.ar, right: w.word.replace(/…/g, '').trim() }))),
    make('sentences', 'Complete the sentence', 'Choose the word for the gap.', 'Choose the word for the gap.', 'اختر الكلمة المناسبة للفراغ.',
      words.map((w) => ({ w, q: gapOf(w) })).filter((x) => x.q).map((x) => ({ q: x.q!, right: bare(x.w), pool: gapPool(x.w, words) }))),
  ];
  return out.filter((x) => (x.activities[0] as { items: unknown[] }).items.length >= 4);
}

function reviewsOf(units: RawUnit[]): A2Extra[] {
  const out: A2Extra[] = [];
  for (let i = 0; i < units.length; i += 2) {
    const us = units.slice(i, i + 2);
    const n = out.length + 1;
    const rnd = seeded(5000 + n);
    const label = us.map((x) => x.n).join(' and ');
    const tags = xtag(us[0].n, 'grammar', `Review ${n}`);
    const gram = us.flatMap((x) => x.lessons.flatMap((l) => l.grammar?.check ?? []));
    const words = us.flatMap((x) => x.lessons.flatMap((l) => l.words));
    const gaps = shuffle(words.map((w) => ({ w, q: gapOf(w) })).filter((x) => x.q), rnd).slice(0, 10);
    out.push({
      id: `a2-review-${n}`, kind: 'review', unit: us[0].n, title: `Review ${n}: Units ${label}`, sub: '10 grammar questions and 10 word gaps from these units.',
      activities: [
        { kind: 'mcq', id: `a2-review-${n}-a`, title: 'Grammar', prompt: 'Choose the right word.', promptAr: 'اختر الكلمة الصحيحة.', tags, items: shuffle(gram, rnd).slice(0, 10).map((c) => ({ q: c.q, options: c.options, answer: c.answer })) },
        { kind: 'mcq', id: `a2-review-${n}-b`, title: 'Words', prompt: 'Choose the word for the gap.', promptAr: 'اختر الكلمة المناسبة للفراغ.', tags: { ...tags, skill: 'vocabulary' }, items: gaps.map((x) => ({ q: x.q!, ...choices(bare(x.w), gapPool(x.w, words), rnd) })) },
      ],
    });
  }
  return out;
}

export const A2_EXTRAS: A2Extra[] = [
  ...KET_GRAMMAR.flatMap(ketGrammarOf),
  ...DATA.units.flatMap((u) => u.lessons.flatMap((l) => conversationsOf(u, l))),
  ...DATA.units.flatMap((u) => practiceOf(u)),
  ...reviewsOf(DATA.units),
];
export const getA2Extra = (id: string) => A2_EXTRAS.find((x) => x.id === id);
export const a2Extras = (kind: A2ExtraKind) => A2_EXTRAS.filter((x) => x.kind === kind);
