// Names used on screen. Change a name here and it changes everywhere. Saved-data keys ("sh-…") are NOT names:
// never rename them, or learners lose their progress.
import type { Course } from '../types';

export const APP_NAME = 'Sullam English';
export const APP_NAME_AR = 'سُلَّم';
export const APP_TAGLINE = 'Learn. Practise. Speak with confidence.';
export const APP_TAGLINE_AR = 'تعلّم. تدرّب. تحدّث بثقة.';

export interface LevelInfo { id: Course; name: string; nameAr: string; units: number; bg: string }
/** The levels in the app, in order. Classes are written in full so Tailwind keeps them. */
export const LEVELS: LevelInfo[] = [
  { id: 'A0', name: 'Starter', nameAr: 'تمهيدي', units: 10, bg: 'bg-level-a0' },
  { id: 'A1', name: 'Beginner', nameAr: 'مبتدئ', units: 14, bg: 'bg-level-a1' },
  { id: 'A2', name: 'Elementary', nameAr: 'أساسي', units: 14, bg: 'bg-level-a2' },
];
export const levelInfo = (c: Course): LevelInfo => LEVELS.find((l) => l.id === c)!;
/** "A1 · Beginner": shown under the app name. */
export const levelLabel = (c: Course) => `${c} · ${levelInfo(c).name}`;
