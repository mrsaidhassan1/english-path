// AI speaking practice for the A2 Key-style Speaking Exams: the browser turns speech into text, the
// "speaking-ai" Edge Function (supabase/functions/speaking-ai) gives feedback (AI Teacher), plays the
// other candidate (AI Student) and grades the whole practice (AI Grader). No audio is uploaded or saved.
import { useCallback, useEffect, useRef, useState } from 'react';
import { onlineEnabled, speakingAiCall } from './online';
import type { AiSpeakingExam } from '../types';

export interface AiLine { who: 'examiner' | 'student' | 'partner'; text: string }
export interface AiFeedback { good: string; fix: string; better: string }
export interface AiBand { band: number; reason: string }
/** A2 Key Speaking criteria (pronunciation is marked by the teacher, not the AI). */
export interface AiGrade { grammarVocabulary: AiBand; interactiveCommunication: AiBand; globalAchievement: AiBand; strengths: string[]; nextSteps: string[]; summary: string }

export const aiSpeakingEnabled = onlineEnabled;

export function aiTurn(exam: AiSpeakingExam, mode: 'teacher' | 'partner', history: AiLine[], answer: string) {
  return speakingAiCall<{ feedback: AiFeedback; partner?: string }>({ action: 'turn', mode, exam, history, answer });
}
export function aiGrade(exam: AiSpeakingExam, history: AiLine[]) {
  return speakingAiCall<{ grade: AiGrade }>({ action: 'grade', exam, history });
}

/** The AI Student's first turn in Part 2 (written here, so starting costs nothing). */
export function partnerOpening(exam: AiSpeakingExam, name: string): string {
  const first = exam.pictures[0];
  return `Hi, I'm ${name}. Let's talk about these pictures of ${exam.theme}.${first ? ` I really like ${first}.` : ''} What do you like best? Why?`;
}

/** Reads text aloud with the device's English voice (for the AI Student's lines, which are new every time). */
export function sayAloud(text: string, female = true) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices().filter((v) => /^en[-_]GB/i.test(v.lang));
  const pick = voices.find((v) => (female ? /female|libby|sonia|hazel|susan/i : /male|ryan|george|thomas/i).test(v.name)) ?? voices[0];
  if (pick) u.voice = pick;
  u.lang = 'en-GB';
  u.rate = 0.92;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

// ------------------------------------------------------------------ speech to text (Chrome, Edge, Safari)
type Recog = { lang: string; interimResults: boolean; continuous: boolean; start(): void; stop(): void; abort(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null };
const RecogCtor = (): (new () => Recog) | null => {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recog; webkitSpeechRecognition?: new () => Recog };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

export function useSpeechToText() {
  const Ctor = RecogCtor();
  const rec = useRef<Recog | null>(null);
  const [listening, setListening] = useState(false);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  useEffect(() => () => rec.current?.abort(), []);
  const start = useCallback(() => {
    if (!Ctor) return;
    rec.current?.abort();
    const r = new Ctor();
    r.lang = 'en-GB';
    r.interimResults = true;
    r.continuous = true;
    r.onresult = (e) => setText(Array.from(e.results).map((x) => x[0].transcript).join(' ').replace(/\s+/g, ' ').trim());
    r.onerror = (e) => setError(e.error === 'not-allowed' ? 'Please allow the microphone.' : e.error === 'no-speech' ? 'I did not hear anything. Try again.' : '');
    r.onend = () => setListening(false);
    rec.current = r;
    setError('');
    setText('');
    setListening(true);
    r.start();
  }, [Ctor]);
  const stop = useCallback(() => rec.current?.stop(), []);
  return { supported: !!Ctor, listening, text, setText, error, start, stop };
}
