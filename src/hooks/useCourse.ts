// The A0 / A1 / A2 level switch. A learner's choice is saved with their progress (so it follows them to a new
// phone); a teacher's choice, or a choice before anyone signs in, is saved on this device.
import { useCallback } from 'react';
import type { Course } from '../types';
import { useApp } from '../store';

export function useCourse(): [Course, (c: Course) => void] {
  const { data, me, update, updateStudent } = useApp();
  const course: Course = me?.course ?? data.settings.course ?? 'A1';
  const setCourse = useCallback((c: Course) => {
    update((d) => { d.settings.course = c; });
    if (me) updateStudent((s) => { s.course = c; });
  }, [me, update, updateStudent]);
  return [course, setCourse];
}

/** Where each main page lives in the A2 course (pages not listed are the same in both courses). */
export const A2_PATHS: Record<string, string> = {
  '/lessons': '/a2', '/vocabulary': '/a2/words', '/grammar': '/a2/grammar', '/reading': '/a2/reading', '/writing': '/a2/writing', '/conversations': '/a2/conversations',
  '/speaking': '/a2/speaking', '/practice': '/a2/practice', '/review': '/a2/review', '/exams': '/a2/listening',
};

/** Where each main page lives in the A0 course. A0 has no separate Grammar, Conversations, Practice, Review or Exams pages yet:
 *  its grammar is a part of Lesson 1 of every unit, and Listening has its own page. */
export const A0_PATHS: Record<string, string> = {
  '/lessons': '/a0', '/vocabulary': '/a0/words', '/reading': '/a0/reading', '/writing': '/a0/writing', '/speaking': '/a0/speaking', '/exams': '/a0/listening',
};
