// Core types for Sullam English.

export type Skill = 'vocabulary' | 'grammar' | 'reading' | 'listening' | 'speaking' | 'writing';
export const SKILLS: Skill[] = ['vocabulary', 'grammar', 'reading', 'listening', 'speaking', 'writing'];

export type Cefr = 'A0' | 'A1' | 'A2';
/** The course a learner is working on: the A1 units or the A2 (KET) units. */
export type Course = 'A0' | 'A1' | 'A2';
export type ContentStatus = 'lesson' | 'revision' | 'exam';

/** Where an imported item came from, so the teacher can find and edit the original. */
export interface SourceRef {
  file: string; // project-relative source file (JSON/TXT that builds the classroom document)
  at?: string; // location inside the source file
  doc?: string | null; // the classroom document (docx/pptx/pdf) that shows the same content
  label: string; // human-friendly label
}

export interface Tags {
  cefr: Cefr | 'A0-A1';
  topic: string;
  grammar?: string; // grammar key, see data/grammarKeys.ts
  vocabTheme?: string;
  skill: Skill;
  module: number;
  status: ContentStatus;
}

export interface VocabItem {
  id: string;
  word: string;
  ar: string;
  pos: string;
  meaning: string;
  example: string;
  topic: string;
  week: number | null;
  day: string | null;
  oxfordA1: boolean;
  src: SourceRef;
}

export type DialogueLine = [speaker: string, text: string];

export interface Dialogue {
  id: string;
  title: string;
  setting?: string;
  lines: DialogueLine[];
  src?: SourceRef;
  original?: boolean; // written for the app (not imported)
}

// ------------------------------------------------------------------ activities
interface ActivityBase {
  id: string;
  title: string;
  prompt: string;
  promptAr?: string;
  tags: Tags;
  src?: SourceRef;
}

export interface McqItem { q: string; options: string[]; answer: number; explain?: string; say?: string; grammar?: string; word?: string }
export interface GapItem { text: string; answer: string; options?: string[]; grammar?: string; hint?: string; instruction?: string; say?: string; explain?: string } // hint = Arabic meaning; say = word to play
export interface OrderItem { answer: string; grammar?: string }
export interface ErrorItem { sentence: string; wrong: string; right: string; options: string[]; grammar?: string }
export interface PictureItem { word: string; options: string[]; answer: string } // vocab ids
export interface DialogueStep { options: string[]; answer: number }
/** One question of a listening paper: `say` = its own short recording (Part 1). */
export interface ListeningQ { q: string; options: string[]; answer: number; say?: DialogueLine[] }
/** One part of a listening paper: `audio` = one recording for the whole part (Parts 2 and 3). */
export interface ListeningPart { id: string; title: string; instructions: string; instructionsAr: string; audio?: DialogueLine[]; items: ListeningQ[] }

// ---- A2 (KET-style) activities: options keep the A/B/C order of the class papers
/** One A/B/C question; `notice` = its own sign or message (Reading Part 1); `num` = the paper's question number. */
export interface KetQ { num: number; q?: string; notice?: string; options: string[]; answer: number; why?: string }
/** One typed answer (Reading Part 5, Listening Part 2): any of `answers` is right. */
export interface KetOpenQ { num: number; label?: string; before?: string; after?: string; answers: string[]; why?: string }
/** A line of an A2 recording: `voice` picks the recorded voice, `name` is what learners see. */
export interface KetLine { name: string; voice: string; text: string }
export type KetListeningPart =
  | { type: 'choice'; title: string; instructions: string; audio?: KetLine[]; items: (KetQ & { audio?: KetLine[] })[]; example?: KetQ & { audio?: KetLine[] } }
  | { type: 'notes'; title: string; instructions: string; notesTitle: string; audio: KetLine[]; items: KetOpenQ[] }
  | { type: 'match'; title: string; instructions: string; audio: KetLine[]; left: string; options: string[]; example: { name: string; answer: number }; items: { num: number; name: string; answer: number }[] };
/** One A0 letter card: big and small letter, its name, a picture word (emoji) and its Arabic. */
export interface AlphabetLetter { letter: string; small: string; name: string; nameAr?: string; word: string; emoji: string; ar?: string; hint: string }
export interface A2Word { word: string; ar: string; pos: string; meaning: string; example: string }

export type Activity =
  | (ActivityBase & { kind: 'mcq'; items: McqItem[] })
  | (ActivityBase & { kind: 'match'; pairs: [string, string][]; leftLabel?: string; rightLabel?: string; rtlRight?: boolean })
  | (ActivityBase & { kind: 'sort'; groups: string[]; items: { text: string; group: number }[] })
  | (ActivityBase & { kind: 'picture'; items: PictureItem[] })
  | (ActivityBase & { kind: 'gap'; items: GapItem[] })
  | (ActivityBase & { kind: 'order'; items: OrderItem[] })
  | (ActivityBase & { kind: 'dialogue'; dialogue: Dialogue; steps: Record<number, DialogueStep> })
  | (ActivityBase & { kind: 'error'; items: ErrorItem[] })
  | (ActivityBase & { kind: 'listen'; items: { text: string; ar?: string }[] })
  | (ActivityBase & { kind: 'speak'; task: SpeakingTask })
  | (ActivityBase & { kind: 'write'; task: WritingTask })
  | (ActivityBase & { kind: 'flashcards'; words: string[] })
  | (ActivityBase & { kind: 'grammar'; points: GrammarPoint[] })
  | (ActivityBase & { kind: 'watch'; dialogue: Dialogue })
  | (ActivityBase & { kind: 'video'; videoId: string })
  | (ActivityBase & { kind: 'listening'; parts: ListeningPart[] })
  | (ActivityBase & { kind: 'reading'; text: string; textTitle: string; questions: McqItem[] })
  | (ActivityBase & { kind: 'ketChoice'; passage?: { title: string; text: string }; items: KetQ[] })
  | (ActivityBase & { kind: 'ketPeople'; textTitle: string; people: [name: string, text: string][]; items: KetQ[] })
  | (ActivityBase & { kind: 'ketOpen'; passage: { title: string; text: string }; items: KetOpenQ[] })
  | (ActivityBase & { kind: 'ketListening'; part: KetListeningPart })
  | (ActivityBase & { kind: 'wordList'; words: A2Word[] })
  | (ActivityBase & { kind: 'alphabet'; letters: AlphabetLetter[] });

export type ActivityKind = Activity['kind'];

export interface SpeakingTask {
  title: string;
  steps: string[]; // what to say, one line each
  usefulLanguage: [en: string, ar: string][];
  model?: string;
  examiner?: string; // the steps are questions an examiner asks: each gets a listen button in this speaker's voice (A2)
  picture?: { src: string; alt: string }; // a picture card to talk about, under public/ (A2 KET Speaking Exam)
  ai?: AiSpeakingExam; // AI speaking practice (Teacher, Grader, AI Student): see lib/speakingAi.ts
}

/** What the AI speaking Teacher / Grader / AI Student needs to know about an A2 KET-style Speaking Exam. */
export interface AiSpeakingExam { title: string; theme: string; pictures: string[]; questions: string[]; phrases: string[] }

export interface WritingTask {
  title: string;
  prompt: string;
  bullets: string[];
  frame?: string;
  model: string;
  minWords: number;
  images?: string[]; // picture story (A2 Writing Part 7): picture files under public/
  imageAlts?: string[]; // what each picture shows (for screen readers only: on screen it would give the story away)
}

export interface GrammarPoint {
  title: string;
  titleAr?: string;
  explain: string[]; // short lines; {x} marks the coloured grammar word
  table?: { head: string[]; rows: string[][] };
  examples: string[];
  watch?: string; // common mistake
  watchAr?: string;
  colour: 'navy' | 'coral' | 'sky' | 'mint' | 'sun';
  src?: SourceRef;
}

export type LessonType = 'day' | 'vocab' | 'grammar' | 'dialogue' | 'practice' | 'speaking' | 'writing' | 'quiz';

export interface Lesson {
  id: string; // e.g. u1-d1 (unit 1, Sunday)
  module: number; // unit number
  title: string;
  titleAr?: string;
  day?: string; // "Lesson 1" to "Lesson 5" for day lessons
  type: LessonType;
  minutes: number;
  activities: Activity[];
}

export interface Module {
  n: number;
  id: string;
  title: string;
  titleAr: string;
  subtitle: string;
  icon: string; // lucide icon name, see components/ModuleIcon
  colour: string; // hex accent
  goals: string[];
  goalsAr: string[];
  grammarKeys: string[];
  vocab: string[];
  dialogue: Dialogue;
  lessons: Lesson[];
  full: boolean; // fully built (true for every weekly unit)
  sources: SourceRef[];
  week?: number; // Unit N = Class Week N of the weekly materials
  collegeWeek?: number;
  dates?: string;
  headwayUnit?: number;
  open?: boolean; // opened for all students by the teacher (set in units.ts)
}

// ------------------------------------------------------------------ learner data
export type AvatarChoice =
  | { kind: 'monster'; seed: number }
  | { kind: 'photo'; dataUrl: string; seed: number };

export interface LessonResult { score: number; total: number; completedAt: string; attempts: number }
export interface VocabState { box: number; due: string; seen: number; right: number; wrong: number; last: string }
export interface ExamResult {
  examId: string;
  reported?: string; // e.g. official scaled score and level from an imported college exam
  title: string;
  date: string;
  bySkill: Partial<Record<Skill, { score: number; total: number }>>;
  score: number;
  total: number;
  minutes: number;
  writingId?: string; // the exam's writing, so the teacher's rubric mark can replace the provisional one
}
export interface LogEntry { at: string; type: 'lesson' | 'vocab' | 'speak' | 'exam' | 'practice' | 'class'; ref: string; score?: number; total?: number }

export interface Student {
  id: string;
  classId: string;
  firstName: string;
  lastName?: string;
  showSurname?: boolean; // set when two learners in a class share a first name
  iatcId?: string; // college Student ID (teacher-only; the key for imports)
  rosterNo?: number;
  group?: string;
  groupRole?: string; // Leader / Assistant / Middle / Support
  partnerNos?: number[]; // roster numbers of pair partners in the same class
  pairNote?: string;
  joinedBy?: 'teacher' | 'import' | 'code' | 'demo' | 'online';
  onlineId?: string; // the learner's id in the online class store (see lib/online.ts)
  onlineAt?: string; // when the teacher last loaded this learner's progress from online
  restoreCode?: string; // short personal code to get his online record back on a phone that forgot him
  restoreCodeSaved?: boolean; // the learner said he has written his code down
  level: Cefr;
  course?: Course; // the course this learner chose with the level switch (A1 when not set)
  avatar: AvatarChoice;
  goal: string;
  interests: string[];
  createdAt: string;
  demo?: boolean;
  lessons: Record<string, LessonResult>;
  skillStats: Partial<Record<Skill, { correct: number; total: number }>>;
  grammarStats: Record<string, { correct: number; wrong: number }>;
  vocab: Record<string, VocabState>;
  practiseAgain: string[];
  speaking: { recordings: number; tasks: number; confidence: number[] };
  exams: ExamResult[];
  streak: { count: number; last: string };
  activeDays: string[];
  badges: Record<string, string>;
  log: LogEntry[];
  participation: { count: number; correct: number; incorrect: number; last?: string };
}

export interface Assignment {
  id: string;
  classId: string;
  kind: 'lesson' | 'module' | 'vocab' | 'review' | 'exam' | 'grammar';
  ref: string;
  title: string;
  to: 'class' | string[];
  due?: string;
  createdAt: string;
  done: string[]; // student ids
  online?: boolean; // also in the online class store, so it reaches learners' own phones
}

export interface WritingSubmission {
  id: string;
  studentId: string;
  taskTitle: string;
  prompt: string;
  bullets: string[];
  text: string;
  words: number;
  selfCheck: number; // 0–5 from the student's checklist
  estimate?: { content: number; organisation: number; language: number }; // automatic first suggestion (A1 writing rubric)
  marks?: { content: number; organisation: number; language: number }; // teacher's marks, 0–5 each (A1 writing rubric, /15)
  teacherScore?: number; // /15 when `marks` is set; older submissions were marked /5
  teacherNote?: string;
  createdAt: string;
  source: string; // lesson or exam id
  sentOnline?: boolean; // the learner's phone has sent it to the online class store
  online?: boolean; // the teacher loaded it from the online class store (marks are saved back online)
  markedBy?: string; // email of the teacher who marked it (online)
}

export interface Settings {
  arabic: boolean;
  teacherPin: string; // optional, local only (not real security)
  unlockAll: boolean;
  speechRate: number;
  examReadAloud: boolean; // Listen buttons on exam reading texts (the real ELEM exam has none)
  showAnswers?: boolean; // teacher preview: answers shown under each activity (default on)
  course?: Course; // level switch on this device (teachers, and learners before they join)
}

export interface ClassInfo {
  id: string;
  name: string; // e.g. "FND 68"
  level: string; // e.g. "A0 → A1"
  term?: string; // e.g. "2026-27 S1"
  code: string; // join code learners type to join this class
  allowJoin: boolean; // learners may add themselves with the code
  createdAt: string;
  demo?: boolean;
}

export interface AppData {
  version: 2;
  classes: ClassInfo[];
  activeClassId: string; // the class the teacher is working with
  students: Student[];
  assignments: Assignment[];
  writing: WritingSubmission[];
  settings: Settings;
  session: { role: 'student' | 'teacher' | null; studentId: string | null; staff?: StaffAccess; viewAsStudent?: boolean };
}

/** A teacher's access in the online class store (Phase 1 roles), re-checked every time the app opens. */
export type StaffRole = 'admin' | 'teacher' | 'observer';
export type ClassStaffRole = 'admin' | 'owner' | 'teacher' | 'observer';
export interface StaffAccess {
  email: string;
  role: StaffRole;
  classes: { code: string; name: string; role: ClassStaffRole }[];
  checkedAt: string;
}
