// The A2 Graded Readers (Weeks 1-15): one story per week, on the Open World A2 unit of that week.
// Data: generated/a2-graded-readers.json, made by  python scripts/import_graded_readers.py --level a2
// (check the stories first with  python scripts/check_a2_readers.py). Only loaded with the A2 pages.
// Activity ids start "a2-reader-" so A1 progress is never touched.
import data from '../generated/a2-graded-readers.json';
import type { Reader } from '../narrators';
import { readerActivities, type ReaderSet } from '../readerActivities';
import { A2_READER_QUIZ } from './readerQuiz';

export const A2_READERS = data as Reader[];

/** Wrong gap choices that would also fit the sentence, so they are never offered for that answer (checked by hand). */
const ALSO_FITS: Record<number, Record<string, string[]>> = {
  1: { lifestyle: ['experience', 'cv'], receptionist: ['cv'] },
  2: { snowy: ['icy', 'freezing'] },
  3: { incredible: ['awful', 'dull', 'disappointing'], 'science fiction': ['incredible', 'dull', 'disappointing', 'awful'] },
  4: { suddenly: ['immediately', 'at first'] },
  7: { role: ['voice'] },
  9: { angry: ['polite', 'pleased', 'stressed', 'worried'], 'in a bad mood': ['polite', 'pleased', 'stressed', 'worried'], polite: ['pleased', 'stressed', 'angry', 'worried'] },
  10: { 'go straight on': ['turn left'], corner: ['fountain', 'square'] },
  11: { afford: ['pay back', 'save', 'borrow', 'spend', 'waste'] },
  12: { history: ['thief', 'experiment', 'crime'] },
  14: { 'enter a race': ['go cycling'] },
  15: { spider: ['plant', 'insect'] },
};

/** Example sentences where almost any noun fits the gap ("That was their ___."): not used as gaps. */
const NO_GAP: Record<number, string[]> = { 5: ['decision'] };

export const A2_READER_SET: ReaderSet = { prefix: 'a2-reader', cefr: 'A2', quiz: A2_READER_QUIZ, alsoFits: ALSO_FITS, noGap: NO_GAP };

export const a2ReaderActivities = (r: Reader) => readerActivities(r, A2_READER_SET);
