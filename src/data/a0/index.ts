// The A0 course (before A1): Units 1-10 (Units 1-2 are the alphabet), five lessons each. Built from generated/a0-content.json (scripts/import_a0.py).
// This file is only loaded with the A0 pages (/a0/*). Every id starts with a0-, so A1 and A2 progress is never touched.
// Each lesson is split into skill sections, always in this order:
//   Vocabulary → Reading → Writing → Listening → Speaking
// The unit's skills are spread over its five lessons (see buildLesson). Every part is its own small lesson (id a0-u{unit}-d{lesson}-{part}).
import raw from '../generated/a0-content.json';
import type { A2Word, Activity, DialogueLine, GrammarPoint, Lesson, ListeningPart, McqItem, Skill, Tags } from '../../types';

interface RawVocab extends A2Word { id: string }
/** A part that is written out in the content file (the alphabet units): the activity is used as it is. */
interface RawPart { key: string; skill: Skill; label: string; title: string; count?: number; activity: Activity }
interface RawUnit {
  n: number; title: string; titleAr: string; focus: string; can_do: string[]; teacherNote?: string;
  lessons: { id: string; day: string; theme: string; words: string[]; grammarTitle: string; parts?: RawPart[] }[];
  // The other units give one set of tasks per unit; buildUnit spreads them over the five lessons.
  grammar: { title: string; ar: string; rules: string[]; examples: string[] };
  reading: { title: string; text: string; keywords: string[]; comp: [string, string][]; tf: [string, string][] };
  writing: { title: string; prompt: string; bullets: string[]; frame: string; model: string };
  listening: { title: string; instructions: string; instructionsAr: string; audio: DialogueLine[]; items: { q: string; options: string[]; answer: number }[] };
  speaking: { title: string; p1: [string, string, string][]; usefulLanguage: [string, string][]; tasks: string[] };
  activities: Activity[];
}
const DATA = raw as unknown as { vocab: RawVocab[]; units: RawUnit[] };
const VOCAB = new Map(DATA.vocab.map((w) => [w.id, w]));

export const A0_SKILLS: { skill: Skill; label: string; ar: string }[] = [
  { skill: 'vocabulary', label: 'Vocabulary', ar: 'المفردات' },
  { skill: 'reading', label: 'Reading', ar: 'القراءة' },
  { skill: 'writing', label: 'Writing', ar: 'الكتابة' },
  { skill: 'listening', label: 'Listening', ar: 'الاستماع' },
  { skill: 'speaking', label: 'Speaking', ar: 'التحدث' },
];

export interface A0Part { id: string; skill: Skill; label: string; count?: number; lesson: Lesson }
export interface A0Lesson { id: string; unit: number; n: number; title: string; words: A2Word[]; parts: A0Part[] }
export interface A0Unit { n: number; id: string; title: string; titleAr: string; focus: string; canDo: string[]; lessons: A0Lesson[] }

const COLOURS = ['navy', 'coral', 'sky', 'mint', 'sun'] as const;
const tag = (unit: number, skill: Skill, topic: string): Tags => ({ cefr: 'A0', topic, skill, module: unit, status: 'lesson' });
const wordOf = (w: RawVocab): A2Word => ({ word: w.word, ar: w.ar, pos: w.pos, meaning: w.meaning, example: w.example });

function part(unit: number, n: number, id: string, skill: Skill, label: string, title: string, activity: Activity, count?: number): A0Part {
  const l: Lesson = { id, module: unit, title: `${label}: ${title}`, day: `Lesson ${n}`, type: 'practice', minutes: 10, activities: [activity] };
  return { id, skill, label, count, lesson: l };
}

/** One of the unit's own activities, with an id and tags that belong to this part. */
function own(a: Activity | undefined, id: string, tags: Tags): Activity | null {
  return a ? ({ ...a, id, tags: { ...a.tags, ...tags } } as Activity) : null;
}

function buildUnit(u: RawUnit): A0Unit {
  const acts = u.activities;
  const bySkill = (s: string) => acts.filter((a) => a.tags.skill === s);
  const vocabActs = bySkill('vocabulary'); // match, gap, gap or sort, mini quiz
  const readActs = bySkill('reading');
  const writeActs = bySkill('writing');
  const lessons: A0Lesson[] = u.lessons.map((rl, i) => {
    const n = i + 1;
    const base = `a0-u${u.n}-d${n}`;
    const words = rl.words.map((id) => VOCAB.get(id)!).map(wordOf);
    const t = (skill: Skill) => tag(u.n, skill, rl.theme);
    const parts: A0Part[] = [];
    if (rl.parts) {
      for (const rp of rl.parts) parts.push(part(u.n, n, `${base}-${rp.key}`, rp.skill, rp.label, rp.title, rp.activity, rp.count));
      return { id: base, unit: u.n, n, title: rl.theme, words, parts };
    }
    const add = (id: string, skill: Skill, label: string, title: string, a: Activity | null, count?: number) => { if (a) parts.push(part(u.n, n, `${base}-${id}`, skill, label, title, a, count)); };
    // Vocabulary: word cards in every lesson, then the unit's tasks one at a time.
    add('vocab-cards', 'vocabulary', 'Word cards', rl.theme,
      { kind: 'wordList', id: `${base}-vocab-cards-a`, title: 'Word cards', prompt: 'Read and listen to the words for this lesson.', promptAr: 'اقرأ كلمات الدرس واستمع إليها.', words, tags: t('vocabulary') }, words.length);
    if (n === 1) {
      const g: GrammarPoint = {
        title: u.grammar.title, titleAr: u.grammar.ar, explain: u.grammar.rules, examples: u.grammar.examples, colour: COLOURS[(u.n - 1) % COLOURS.length],
      };
      add('vocab-grammar', 'vocabulary', 'Grammar', u.grammar.title,
        { kind: 'grammar', id: `${base}-vocab-grammar-a`, title: `Grammar · ${u.grammar.title}`, prompt: 'Read the rules and listen to the examples.', promptAr: 'اقرأ القواعد واستمع إلى الأمثلة.', points: [g], tags: t('vocabulary') });
      add('vocab-a', 'vocabulary', 'Task A', vocabActs[0]?.title ?? 'Match', own(vocabActs[0], `${base}-vocab-a-a`, t('vocabulary')));
    } else if (n === 2) {
      add('vocab-a', 'vocabulary', 'Task A', vocabActs[1]?.title ?? 'Fill the gaps', own(vocabActs[1], `${base}-vocab-a-a`, t('vocabulary')));
    } else if (n === 3) {
      add('vocab-a', 'vocabulary', 'Task A', vocabActs[2]?.title ?? 'Practice', own(vocabActs[2], `${base}-vocab-a-a`, t('vocabulary')));
    } else if (n === 4) {
      add('vocab-a', 'vocabulary', 'Quiz', vocabActs[3]?.title ?? 'Mini quiz', own(vocabActs[3], `${base}-vocab-a-a`, t('vocabulary')));
    }
    // Reading (Lesson 2): the text, then true or false.
    if (n === 2) {
      const tf: McqItem[] = u.reading.tf.map(([q, a]) => ({ q, options: ['True', 'False'], answer: a === 'True' ? 0 : 1 }));
      const answers = u.reading.comp.map(([, a]) => a);
      const comp: McqItem[] = u.reading.comp.map(([q, a]) => ({ q, options: [a, ...answers.filter((x) => x !== a)], answer: 0 }));
      add('read-a', 'reading', 'Text', u.reading.title,
        { kind: 'reading', id: `${base}-read-a-a`, title: `Reading · ${u.reading.title}`, prompt: 'Read the text. Then answer the questions.', promptAr: 'اقرأ النص ثم أجب عن الأسئلة.', textTitle: u.reading.title, text: u.reading.text, questions: [...comp, ...tf], tags: t('reading') }, comp.length + tf.length);
      add('read-b', 'reading', 'True or false', 'Words and numbers', own(readActs[0], `${base}-read-b-a`, t('reading')));
    }
    // Writing (Lesson 3): put words in order, then a short writing task.
    if (n === 3) {
      add('write-a', 'writing', 'Order', 'Put the words in order', own(writeActs[0], `${base}-write-a-a`, t('writing')));
      add('write-b', 'writing', 'Write', u.writing.title,
        { kind: 'write', id: `${base}-write-b-a`, title: `Writing · ${u.writing.title}`, prompt: u.writing.prompt, promptAr: 'اكتب جملًا قصيرة.',
          task: { title: u.writing.title, prompt: u.writing.prompt, bullets: u.writing.bullets, frame: u.writing.frame, model: u.writing.model, minWords: 8 }, tags: t('writing') });
    }
    // Listening (Lesson 4): the dialogue, then questions.
    if (n === 4) {
      const lp: ListeningPart = { id: `${base}-listen-a`, title: u.listening.title, instructions: u.listening.instructions, instructionsAr: u.listening.instructionsAr, audio: u.listening.audio, items: u.listening.items };
      add('listen-a', 'listening', 'Dialogue', u.title,
        { kind: 'listening', id: `${base}-listen-a-a`, title: u.listening.title, prompt: u.listening.instructions, promptAr: u.listening.instructionsAr, parts: [lp], tags: t('listening') }, u.listening.items.length);
    }
    // Speaking (Lesson 5): questions and tasks.
    if (n === 5) {
      const steps = [...u.speaking.p1.map((x) => x[0]), ...u.speaking.tasks];
      const model = u.speaking.p1.map((x) => `${x[0]} → ${x[2]}`).join('\n');
      add('speak-a', 'speaking', 'Speak', u.speaking.title.replace(/^Speak: /, ''),
        { kind: 'speak', id: `${base}-speak-a-a`, title: u.speaking.title, prompt: 'Say each line out loud. Then say your own answers.', promptAr: 'قل كل جملة بصوت عالٍ ثم أجب بنفسك.',
          task: { title: u.speaking.title.replace(/^Speak: /, ''), steps, usefulLanguage: u.speaking.usefulLanguage, model }, tags: t('speaking') }, steps.length);
    }
    return { id: base, unit: u.n, n, title: rl.theme, words, parts };
  });
  return { n: u.n, id: `a0-u${u.n}`, title: u.title, titleAr: u.titleAr, focus: u.focus, canDo: u.can_do, lessons };
}

export const A0_UNITS: A0Unit[] = DATA.units.map(buildUnit);

/** Every part in the fixed order: unit by unit, lesson by lesson, Vocabulary → Reading → Writing → Listening → Speaking. */
export const A0_PARTS: { unit: A0Unit; lesson: A0Lesson; part: A0Part }[] = A0_UNITS.flatMap((unit) =>
  unit.lessons.flatMap((lesson) => A0_SKILLS.flatMap(({ skill }) => lesson.parts.filter((p) => p.skill === skill).map((part) => ({ unit, lesson, part })))));

export const getA0Unit = (n: number | string) => A0_UNITS.find((u) => u.n === Number(String(n).replace(/^a0-u/, '')));
export const getA0Lesson = (id: string) => A0_UNITS.flatMap((u) => u.lessons).find((l) => l.id === id);
export const getA0Part = (id: string) => A0_PARTS.find((x) => x.part.id === id);
export const nextA0Part = (id: string) => A0_PARTS[A0_PARTS.findIndex((x) => x.part.id === id) + 1];
export const partsBySkill = (l: A0Lesson) => A0_SKILLS.map((s) => ({ ...s, parts: l.parts.filter((p) => p.skill === s.skill) })).filter((s) => s.parts.length);

/** The learner's next A0 step (Home page): the first part, in course order, they have not finished. */
export interface A0Status {
  next: { title: string; to: string } | null;
  unit: { n: number; id: string; title: string; done: number; total: number };
  pct: number;
}
export function a0Status(done: Record<string, unknown>): A0Status {
  const x = A0_PARTS.find((p) => !done[p.part.id]);
  const u = x?.unit ?? A0_UNITS[A0_UNITS.length - 1];
  const uParts = u.lessons.flatMap((l) => l.parts);
  const all = A0_PARTS.filter((p) => done[p.part.id]).length;
  const skill = x ? A0_SKILLS.find((s) => s.skill === x.part.skill)?.label ?? '' : '';
  return {
    next: x ? { title: `Unit ${x.unit.n} · Lesson ${x.lesson.n}: ${x.lesson.title} · ${skill} ${x.part.label}`, to: `/a0/${x.unit.id}/${x.lesson.id}/${x.part.id}` } : null,
    unit: { n: u.n, id: u.id, title: u.title, done: uParts.filter((p) => done[p.id]).length, total: uParts.length },
    pct: Math.round((all / A0_PARTS.length) * 100),
  };
}
