// Speaking: the A1 Speaking sheets, Units 1-14, Lessons 1-5 (70 lessons).
// Part 1 Questions About You (listen, answer, record, compare with the model answer) and
// Part 2 Ask and Answer (Set 1: you ask from your card; Set 2: you answer from your card).
// Route: /speaking?unit=N&lesson=L
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, Mic, Pause, Play } from 'lucide-react';
import { SPEAKING_LESSONS, SPEAKING_UNITS, speakingOf, speakingSpeaker, type SpeakingLesson } from '../data/speaking';
import { useApp } from '../store';
import { recordSpeaking } from '../lib/learner';
import { speakLines, stopSpeaking, ttsSupported } from '../lib/speech';
import { recordingSupported } from '../lib/recorder';
import { Recorder } from '../components/Recorder';
import { AudioButton } from '../components/AudioButton';
import { Markup } from '../components/Markup';
import { Ar, Button, Card, PageHeader, Pill } from '../components/ui';

export function SpeakingPage() {
  const [params, setParams] = useSearchParams();
  const unit = SPEAKING_UNITS.includes(Number(params.get('unit'))) ? Number(params.get('unit')) : 1;
  const lesson = SPEAKING_LESSONS.find((l) => l.unit === unit && l.lesson === Number(params.get('lesson')));
  const open = (u: number, n?: number) => {
    stopSpeaking();
    setParams(n ? { unit: String(u), lesson: String(n) } : { unit: String(u) });
  };
  useEffect(() => () => stopSpeaking(), []);
  return (
    <div>
      <PageHeader title="Speaking" ar="التحدث" sub="A1 speaking practice: 5 lessons in every unit. Part 1 Questions About You · Part 2 Ask and Answer." icon={<Mic />} />
      {!recordingSupported() && <p className="mb-4 rounded-2xl bg-sky-50 p-4 text-navy">🎙️ Recording is not available in this browser. You can still listen and practise with a partner.</p>}
      {lesson ? <LessonView l={lesson} open={open} /> : <UnitList unit={unit} open={open} />}
    </div>
  );
}

function UnitList({ unit, open }: { unit: number; open: (u: number, n?: number) => void }) {
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Units">
        {SPEAKING_UNITS.map((u) => (
          <button key={u} type="button" role="tab" aria-selected={u === unit} onClick={() => open(u)}
            className={`min-h-[44px] rounded-2xl px-4 font-bold transition ${u === unit ? 'bg-navy text-white' : 'bg-navy-50 text-navy hover:bg-navy-100'}`}>
            Unit {u}
          </button>
        ))}
      </div>
      <h2 className="mb-3 text-lg font-bold text-navy">Unit {unit} · Lessons 1–5</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {speakingOf(unit).map((l) => (
          <button key={l.id} type="button" onClick={() => open(l.unit, l.lesson)} className="text-left">
            <Card className="h-full transition hover:-translate-y-0.5 hover:border-coral">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-navy px-4 py-1.5 text-sm font-bold text-white">Lesson {l.lesson}</span>
                <h3 className="text-xl font-bold text-navy">{l.title}</h3>
              </div>
              <p className="mt-3 text-navy-500">💬 {l.p1[0].q} <span className="text-navy-400">+ 4 more questions</span></p>
              <p className="mt-1 text-navy-500">🃏 Role cards: {l.p2[0].topic} · {l.p2[1].title}</p>
              <p className="mt-3 text-sm font-semibold text-navy-400">{l.accent} voices</p>
            </Card>
          </button>
        ))}
      </div>
    </div>
  );
}

function LessonView({ l, open }: { l: SpeakingLesson; open: (u: number, n?: number) => void }) {
  const top = useRef<HTMLElement>(null);
  useEffect(() => { top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, [l.id]);
  const idx = SPEAKING_LESSONS.indexOf(l);
  const prev = SPEAKING_LESSONS[idx - 1];
  const next = SPEAKING_LESSONS[idx + 1];
  return (
    <article ref={top} className="scroll-mt-24 space-y-5">
      <div>
        <Button variant="ghost" size="sm" onClick={() => open(l.unit)} className="mb-3"><ArrowLeft size={18} /> Unit {l.unit}</Button>
        <header className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-navy px-4 py-1.5 font-bold text-white">Lesson {l.lesson}</span>
          <h2 className="text-2xl font-bold text-navy sm:text-3xl">{l.title}</h2>
        </header>
        <div className="mt-3 flex flex-wrap gap-2">
          <Pill tone="navy">Unit {l.unit}</Pill>
          <Pill tone="coral">{l.accent} voices</Pill>
        </div>
      </div>
      <PartOne key={`p1-${l.id}`} l={l} />
      <PartTwo key={`p2-${l.id}`} l={l} />
      <nav className="flex flex-wrap justify-between gap-3">
        {prev ? <Button variant="outline" onClick={() => open(prev.unit, prev.lesson)}><ArrowLeft size={18} /> Unit {prev.unit} · Lesson {prev.lesson}</Button> : <span />}
        {next && <Button onClick={() => open(next.unit, next.lesson)}>Unit {next.unit} · Lesson {next.lesson} <ArrowRight size={18} /></Button>}
      </nav>
    </article>
  );
}

/** Saves one speaking try to the learner's progress. */
function useSaveTry() {
  const { me, updateStudent } = useApp();
  return (ref: string) => { if (me) updateStudent((s) => recordSpeaking(s, { recorded: true, ref })); };
}

function PartOne({ l }: { l: SpeakingLesson }) {
  const { data } = useApp();
  const save = useSaveTry();
  const [shown, setShown] = useState<Set<number>>(new Set());
  const [line, setLine] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const ex = speakingSpeaker(l.voices.examiner);
  const st = speakingSpeaker(l.voices.student);
  const all = l.p1.flatMap((x) => [{ speaker: ex, text: x.q }, { speaker: st, text: x.a }]);
  const playAll = async () => {
    setPlaying(true);
    await speakLines(all, { rate: data.settings.speechRate, gapMs: 500, onLine: (i) => setLine(Math.floor(i / 2)) });
    setPlaying(false); setLine(-1);
  };
  return (
    <Card as="section" className="border-l-8 border-l-navy">
      <h3 className="text-xl font-bold text-navy">Part 1 — Questions About You</h3>
      <Ar>الجزء الأول: أسئلة عنك</Ar>
      <p className="mt-2 text-navy-700">Listen to the question. Answer in a <b>full sentence + one more idea</b>. Record your answer, then compare it with the model answer.</p>
      {ttsSupported() && (
        <div className="mt-3">
          {playing
            ? <Button variant="accent" size="sm" onClick={() => { stopSpeaking(); setPlaying(false); setLine(-1); }}><Pause size={18} /> Stop</Button>
            : <Button size="sm" onClick={playAll}><Play size={18} /> Listen to all: questions and model answers</Button>}
        </div>
      )}
      <ol className="mt-4 space-y-3">
        {l.p1.map((x, i) => (
          <li key={i} className={`rounded-2xl p-4 transition ${line === i ? 'bg-sun-100 ring-2 ring-sun' : 'bg-navy-50'}`}>
            <div className="flex items-start gap-3">
              <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy text-sm font-bold text-white">{i + 1}</span>
              <AudioButton text={x.q} speaker={ex} />
              <div className="min-w-0">
                <p className="text-xl font-bold text-navy">{x.q}</p>
                <Ar className="text-base">{x.ar}</Ar>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3 sm:pl-11">
              <Recorder key={`${l.id}-${i}`} label="Record my answer" onRecorded={() => save(`speaking-${l.id}-p1-${i}`)} />
              {!shown.has(i) && <Button variant="soft" size="sm" onClick={() => setShown(new Set(shown).add(i))}><Eye size={18} /> Model answer</Button>}
            </div>
            {shown.has(i) && (
              <div className="mt-3 flex items-center gap-3 rounded-2xl bg-mint-50 p-3 sm:ml-11">
                <AudioButton text={x.a} speaker={st} size="sm" />
                <p className="text-lg text-navy"><span className="font-bold text-mint-700">Model answer: </span>{x.a}</p>
              </div>
            )}
          </li>
        ))}
      </ol>
    </Card>
  );
}

const OPENER = 'Hello. Can I ask you some questions?';

function PartTwo({ l }: { l: SpeakingLesson }) {
  const save = useSaveTry();
  const [asked, setAsked] = useState<Set<number>>(new Set());
  const [heard, setHeard] = useState<Set<number>>(new Set());
  const partner = speakingSpeaker(l.voices.partner);
  const [ask, answer] = l.p2;
  return (
    <Card as="section" className="border-l-8 border-l-coral">
      <h3 className="text-xl font-bold text-navy">Part 2 — Ask and Answer</h3>
      <Ar>الجزء الثاني: اسأل وأجب</Ar>
      <p className="mt-2 text-navy-700">Make a full question from each prompt. Your partner answers from his card in a full sentence. Then change.</p>
      <Ar className="text-base">كوّن سؤالًا كاملًا من بطاقة الأسئلة، وزميلك يجيب من بطاقة الإجابات بجملة كاملة.</Ar>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {/* Set 1: the learner asks */}
        <div className="rounded-3xl border-2 border-navy-100 p-4">
          <Pill tone="navy">Set 1 · You ask</Pill>
          <p className="mt-2 text-lg font-bold text-navy">You ask about: {ask.topic}</p>
          <p className="mt-1 text-navy-500">Start by saying, “{OPENER}”</p>
          <ol className="mt-3 space-y-2">
            {ask.prompts.map((p, i) => (
              <li key={i} className="rounded-2xl bg-navy-50 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-lg font-semibold text-navy">{i + 1}. {p}</span>
                  {!asked.has(i) && <Button variant="soft" size="sm" onClick={() => setAsked(new Set(asked).add(i))}><Eye size={18} /> Check my question</Button>}
                </div>
                {asked.has(i) && (
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center gap-2">
                      <AudioButton text={ask.models[i]} speaker={partner} size="sm" />
                      <p className="text-lg font-bold text-navy">{ask.models[i]}</p>
                    </div>
                    <p className="text-navy-600"><span className="font-semibold text-coral-700">Partner’s card: </span><Markup text={ask.answers[i]} /></p>
                  </div>
                )}
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm text-navy-400">Your partner’s card: {ask.title}</p>
        </div>

        {/* Set 2: the learner answers */}
        <div className="rounded-3xl border-2 border-coral-100 p-4">
          <Pill tone="coral">Set 2 · You answer</Pill>
          <p className="mt-2 text-lg font-bold text-navy">You are: {answer.title}</p>
          <p className="mt-1 text-navy-500">Listen to the question. Answer from your card in a full sentence.</p>
          <ol className="mt-3 space-y-2">
            {answer.answers.map((a, i) => (
              <li key={i} className="rounded-2xl bg-coral-50 p-3">
                <div className="flex items-center gap-3">
                  <AudioButton text={answer.models[i]} speaker={partner} size="sm" label={`Listen to question ${i + 1}`} />
                  <span className="text-lg text-navy">{i + 1}. <Markup text={a} /></span>
                </div>
                {heard.has(i)
                  ? <p className="mt-2 font-semibold text-navy">❓ {answer.models[i]}</p>
                  : <Button variant="ghost" size="sm" className="mt-1" onClick={() => setHeard(new Set(heard).add(i))}><Eye size={16} /> Show the question</Button>}
                <div className="mt-2"><Recorder key={`${l.id}-s2-${i}`} label="Record my answer" onRecorded={() => save(`speaking-${l.id}-p2-${i}`)} /></div>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm text-navy-400">Your partner asks about: {answer.topic}</p>
        </div>
      </div>
    </Card>
  );
}
