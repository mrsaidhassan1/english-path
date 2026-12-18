// AI speaking practice inside an A2 KET-style Speaking Exam:
//   Part 1 · the examiner asks the warm-up questions and the AI Teacher gives feedback on every answer;
//   Part 2 · the AI Student (Sara) talks about the picture card with the learner, and the AI Teacher keeps
//            giving feedback on every answer;
//   then the AI Grader marks the whole practice with the A2 KET Speaking criteria: Grammar and Vocabulary,
//   Interactive Communication and Global Achievement, bands 0-5 (Pronunciation is left to the teacher).
// Speech is turned into text in the browser; only the text goes to the "speaking-ai" Edge Function.
import { useState } from 'react';
import { Bot, GraduationCap, Mic, Send, Square, UserRound } from 'lucide-react';
import { Ar, Button, Pill } from '../ui';
import { AudioButton } from '../AudioButton';
import { useApp } from '../../store';
import type { AiSpeakingExam } from '../../types';
import { aiGrade, aiSpeakingEnabled, aiTurn, partnerOpening, sayAloud, useSpeechToText, type AiFeedback, type AiGrade, type AiLine } from '../../lib/speakingAi';

const PARTNER = 'Sara';
const MAX_PART2 = 6; // learner turns with the AI Student

type Part = 'part1' | 'part2';
interface Turn { line: AiLine; feedback?: AiFeedback }

export function AiSpeaking({ exam }: { exam: AiSpeakingExam }) {
  const { me } = useApp();
  const stt = useSpeechToText();
  const [part, setPart] = useState<Part>('part1');
  const [q, setQ] = useState(0); // Part 1 question
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [grade, setGrade] = useState<AiGrade | null>(null);
  const [p2n, setP2n] = useState(0); // learner turns in Part 2

  if (!aiSpeakingEnabled) return null;
  if (!me?.onlineId) {
    return (
      <Box>
        <p className="text-navy">Join your class online (sign in with your class code) to practise with the AI Teacher and the AI Student.</p>
        <Ar>انضم إلى صفك عبر الإنترنت لتتدرب مع المعلم الذكي والطالب الذكي.</Ar>
      </Box>
    );
  }

  const history = turns.map((t) => t.line);
  const p1Done = q >= exam.questions.length;
  const p2Done = part === 'part2' && p2n >= MAX_PART2;
  const question = exam.questions[q];

  function startPart2() {
    const open = partnerOpening(exam, PARTNER);
    setPart('part2');
    setTurns((ts) => [...ts, { line: { who: 'partner', text: open } }]);
    sayAloud(open);
  }

  async function send() {
    const answer = stt.text.trim();
    if (!answer || busy) return;
    stt.stop();
    setBusy(true);
    setError('');
    const before: Turn[] = part === 'part1' ? [...turns, { line: { who: 'examiner', text: question } }] : turns;
    try {
      const r = await aiTurn(exam, part === 'part1' ? 'teacher' : 'partner', before.map((t) => t.line), answer);
      const next: Turn[] = [...before, { line: { who: 'student', text: answer }, feedback: r.feedback }];
      if (part === 'part2' && r.partner) { next.push({ line: { who: 'partner', text: r.partner } }); sayAloud(r.partner); }
      setTurns(next);
      stt.setText('');
      if (part === 'part1') setQ((n) => n + 1); else setP2n((n) => n + 1);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function getGrade() {
    setBusy(true);
    setError('');
    try { setGrade((await aiGrade(exam, history)).grade); } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }

  const canGrade = turns.filter((t) => t.line.who === 'student').length >= 3;

  return (
    <Box>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h3 className="mr-auto text-xl font-bold text-navy">Practise with AI 🤖</h3>
        <Pill tone={part === 'part1' ? 'coral' : 'grey'}>Part 1 · Examiner + AI Teacher</Pill>
        <Pill tone={part === 'part2' ? 'coral' : 'grey'}>Part 2 · AI Student</Pill>
      </div>
      <p className="mb-4 text-sm text-navy-400">
        Your browser turns your voice into text, and only the text goes to the AI. Nothing is recorded or saved.
        The AI cannot hear your pronunciation, so ask your teacher about that.
      </p>

      {/* the conversation so far */}
      <ol className="space-y-3">
        {turns.map((t, k) => <TurnView key={k} turn={t} />)}
      </ol>

      {/* what to do now */}
      {!grade && (
        <div className="mt-4 rounded-2xl bg-white p-4">
          {part === 'part1' && !p1Done && (
            <div className="mb-3 flex items-start gap-3">
              <Who icon={<GraduationCap className="h-5 w-5" />} label="Examiner" />
              <span className="flex-1 text-lg font-semibold text-navy">{question}</span>
              <AudioButton text={question} size="sm" label={`Listen: ${question}`} />
            </div>
          )}
          {part === 'part1' && p1Done && (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-navy">Part 1 is finished. Now talk about the picture card with {PARTNER}, the AI Student.</span>
              <Button onClick={startPart2}><Bot className="h-5 w-5" /> Start Part 2</Button>
            </div>
          )}
          {((part === 'part1' && !p1Done) || (part === 'part2' && !p2Done)) && (
            <Answer stt={stt} busy={busy} onSend={send} />
          )}
          {part === 'part2' && p2Done && <p className="text-navy">Well done! You finished the discussion. Get your grade below.</p>}
          {error && <p role="alert" className="mt-3 font-semibold text-coral-700">{error}</p>}
          {canGrade && (
            <div className="mt-4 border-t border-navy-100 pt-3">
              <Button variant="outline" disabled={busy} onClick={getGrade}>Finish and get my grade</Button>
            </div>
          )}
        </div>
      )}

      {grade && <GradeView grade={grade} />}
    </Box>
  );
}

function Box({ children }: { children: React.ReactNode }) {
  return <div className="mt-5 rounded-3xl border-2 border-sky-200 bg-sky-50/60 p-5">{children}</div>;
}

function Who({ icon, label }: { icon: React.ReactNode; label: string }) {
  return <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-navy-50 px-2 py-1 text-sm font-bold text-navy">{icon}{label}</span>;
}

function TurnView({ turn }: { turn: Turn }) {
  const { line, feedback } = turn;
  const who = line.who === 'student' ? <Who icon={<UserRound className="h-5 w-5" />} label="You" />
    : line.who === 'partner' ? <Who icon={<Bot className="h-5 w-5" />} label={`${PARTNER} (AI Student)`} />
    : <Who icon={<GraduationCap className="h-5 w-5" />} label="Examiner" />;
  return (
    <li>
      <div className="flex items-start gap-3">
        {who}
        <span className="flex-1 text-lg text-navy">{line.text}</span>
        {line.who === 'partner' && <button className="text-sm font-bold text-navy underline" onClick={() => sayAloud(line.text)}>Listen</button>}
      </div>
      {feedback && (
        <div className="ml-4 mt-2 rounded-2xl border-l-4 border-mint bg-mint-50 p-3 text-navy">
          <div className="font-bold">AI Teacher</div>
          {feedback.good && <p>✅ {feedback.good}</p>}
          {feedback.fix && <p>💡 {feedback.fix}</p>}
          {feedback.better && (
            <p className="mt-1 flex items-center gap-2"><span>🗣️ Try: <strong>{feedback.better}</strong></span><AudioButton text={feedback.better} size="sm" /></p>
          )}
        </div>
      )}
    </li>
  );
}

function Answer({ stt, busy, onSend }: { stt: ReturnType<typeof useSpeechToText>; busy: boolean; onSend: () => void }) {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {stt.supported && (stt.listening
          ? <Button variant="outline" onClick={stt.stop}><Square className="h-5 w-5" /> Stop</Button>
          : <Button onClick={stt.start} disabled={busy}><Mic className="h-5 w-5" /> Speak</Button>)}
        <span className="text-sm text-navy-400">{stt.supported ? (stt.listening ? 'Listening…' : 'Press Speak and answer in English.') : 'Type your answer (voice needs Chrome, Edge or Safari).'}</span>
      </div>
      <textarea value={stt.text} onChange={(e) => stt.setText(e.target.value)} rows={2} aria-label="Your answer"
        className="mt-2 w-full rounded-2xl border-2 border-navy-100 p-3 text-lg text-navy" placeholder="Your answer appears here. You can correct it." />
      {stt.error && <p className="text-sm text-coral-700">{stt.error}</p>}
      <Button className="mt-2" disabled={busy || !stt.text.trim()} onClick={onSend}><Send className="h-5 w-5" /> {busy ? 'Thinking…' : 'Send'}</Button>
    </div>
  );
}

function GradeView({ grade }: { grade: AiGrade }) {
  const rows: [string, AiGrade['grammarVocabulary']][] = [
    ['Grammar and Vocabulary', grade.grammarVocabulary],
    ['Interactive Communication', grade.interactiveCommunication],
    ['Global Achievement', grade.globalAchievement],
  ];
  return (
    <div className="mt-4 rounded-2xl bg-white p-4">
      <h4 className="mb-2 text-lg font-bold text-navy">AI Grader · A2 KET Speaking criteria</h4>
      <p className="mb-3 text-navy">{grade.summary}</p>
      <ul className="mb-3 space-y-3">
        {rows.map(([label, b]) => (
          <li key={label}>
            <div className="flex flex-wrap items-center gap-3">
              <span className="w-56 font-semibold text-navy">{label}</span>
              <span className="flex gap-1" aria-label={`Band ${b.band} of 5`}>{[1, 2, 3, 4, 5].map((n) => <span key={n} className={`h-4 w-8 rounded ${n <= b.band ? 'bg-mint' : 'bg-navy-100'}`} />)}</span>
              <span className="font-bold text-navy">Band {b.band}</span>
            </div>
            <p className="text-sm text-navy-500">{b.reason}</p>
          </li>
        ))}
        <li className="flex flex-wrap items-center gap-3">
          <span className="w-56 font-semibold text-navy">Pronunciation</span>
          <span className="text-sm text-navy-400">Your teacher marks this. The AI cannot hear you.</span>
        </li>
      </ul>
      <p className="mb-2 text-sm text-navy-400">Bands 0–5. Band 3 = a good A2 performance.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div><div className="font-bold text-navy">What went well</div><ul className="list-disc pl-5 text-navy">{grade.strengths.map((s, k) => <li key={k}>{s}</li>)}</ul></div>
        <div><div className="font-bold text-navy">Next steps</div><ul className="list-disc pl-5 text-navy">{grade.nextSteps.map((s, k) => <li key={k}>{s}</li>)}</ul></div>
      </div>
    </div>
  );
}
