// Speaking page: the A1 Speaking sheets, Units 1-14, Lessons 1-5 (70 lessons, one per lesson).
// Data: src/data/generated/speaking.json, made by scripts/import_speaking.py from the sheets' source (checked line by
// line against the Speaking PDFs). Part 1 = Questions About You, Part 2 = Ask and Answer (two role cards).
// Recorded with Chatterbox Multilingual (OpenVox) in British and American voices used nowhere else in the app:
// scripts/build_speaking_voices.py → public/audio/speaking/ + generated/speaking-audio.json.
import type { SourceRef } from '../types';
import data from './generated/speaking.json';

export interface SpeakingQuestion1 { q: string; ar: string; a: string }
export interface RoleCard { topic: string; title: string; prompts: string[]; answers: string[]; models: string[] }
export type SpeakingAccent = 'British' | 'American';
export interface SpeakingLesson {
  id: string;
  unit: number;
  lesson: number;
  title: string;
  accent: SpeakingAccent;
  /** examiner asks Part 1, student says the model answers, partner asks the Part 2 questions */
  voices: { examiner: string; student: string; partner: string };
  p1: SpeakingQuestion1[];
  /** [0] = Set 1: you ask about this; [1] = Set 2: you answer as this person / place */
  p2: [RoleCard, RoleCard];
}

/** The speaker id of a Chatterbox voice in the recordings (same in build_speaking_voices.py). */
export const speakingSpeaker = (voice: string) => `sp-${voice.toLowerCase()}`;

export const SPEAKING_LESSONS: SpeakingLesson[] = (data as Omit<SpeakingLesson, 'id'>[]).map((l) => ({ ...l, id: `u${l.unit}-l${l.lesson}` }));
export const SPEAKING_UNITS = [...new Set(SPEAKING_LESSONS.map((l) => l.unit))];
export const speakingOf = (unit: number) => SPEAKING_LESSONS.filter((l) => l.unit === unit);
export const SPEAKING_SHEETS_SRC: SourceRef = {
  file: 'tools/skills-pack/content/wN.json (days[].speak)',
  label: 'A1 Speaking sheets, Lessons 1-5 (Units 1-14)',
  doc: 'Resources/A1/A1 Weekly Materials/Week N/Week_N_Speaking_A1.pdf',
};

// A1 Speaking Exam Part 1 (questions about you). Model answers are examples only.
const SP_SRC: SourceRef = {
  file: 'FND68/CLass FND 68/A0 - A1 Resources/A1 Exam/A1 Speaking Exam/FND_68_A1_Speaking_Parts_1-2_Question_Bank.docx',
  label: 'A1 Speaking Exam — Part 1 question bank',
  doc: 'FND68/CLass FND 68/A0 - A1 Resources/A1 Exam/A1 Speaking Exam/FND_68_A1_Speaking_Parts_1-2_Question_Bank.pdf',
};

export interface SpeakingQuestion { q: string; ar: string; model: string; more?: string; tip?: string; module: number }

export const SPEAKING_PART1: SpeakingQuestion[] = [
  { q: 'What is your first name?', ar: 'ما اسمك الأول؟', model: 'My first name is Ahmed.', module: 1 },
  { q: 'How do you spell it?', ar: 'كيف تتهجّى اسمك؟', model: 'A - H - M - E - D.', tip: 'Say each letter slowly.', module: 4 },
  { q: 'What is your surname?', ar: 'ما اسم عائلتك؟', model: 'My surname is Alqahtani.', module: 3 },
  { q: 'Where are you from?', ar: 'من أين أنت؟', model: 'I’m from Riyadh.', more: 'It is the capital of Saudi Arabia.', module: 2 },
  { q: 'Are you from Saudi Arabia?', ar: 'هل أنت من المملكة العربية السعودية؟', model: 'Yes, I am.', more: 'I’m Saudi.', tip: 'Say “Yes, I am.” Never “Yes, I’m.”', module: 2 },
  { q: 'How old are you?', ar: 'كم عمرك؟', model: 'I’m 19 years old.', tip: 'Not “I have 19 years.”', module: 2 },
  { q: 'Where do you live?', ar: 'أين تسكن؟', model: 'I live in Riyadh.', more: 'I live with my family.', module: 3 },
  { q: 'Do you live in a house or an apartment?', ar: 'هل تسكن في منزل أم في شقة؟', model: 'I live in a house.', more: 'It has two floors.', tip: 'An “or” question: choose one answer.', module: 8 },
  { q: 'Do you have brothers or sisters?', ar: 'هل لديك إخوة أو أخوات؟', model: 'Yes, I do. I have two brothers and one sister.', module: 4 },
  { q: 'Are you a student or do you work?', ar: 'هل أنت طالب أم تعمل؟', model: 'I’m a student. I study English at IATC.', more: 'I want to work in aircraft maintenance.', module: 3 },
  { q: 'What do you do in your free time?', ar: 'ماذا تفعل في وقت فراغك؟', model: 'I play football with my friends.', module: 7 },
  { q: 'What did you do last weekend?', ar: 'ماذا فعلت في نهاية الأسبوع الماضي؟', model: 'I visited my uncle. We had dinner together.', tip: 'Use the past: went, had, visited.', module: 10 },
];
export const SPEAKING_SRC = SP_SRC;
