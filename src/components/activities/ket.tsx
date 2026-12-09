// A2 (KET-style) activities. Options keep the A/B/C order of the class papers, so a learner
// can compare the app with the printed lesson; every answer shows the paper's own explanation.
import { useEffect, useMemo, useState } from 'react';
import { Headphones, Play, Square, Turtle } from 'lucide-react';
import type { KetLine, KetOpenQ, KetQ } from '../../types';
import { AudioButton } from '../AudioButton';
import { Ar, Button, Feedback } from '../ui';
import { speakLines, stopSpeaking, ttsSupported } from '../../lib/speech';
import { answerLine, normalise } from '../../lib/text';
import { useApp } from '../../store';
import { NextButton, Option, Shell, type ActivityProps } from './common';

const LETTERS = 'ABCDEFGH';

/** Typed answers: case, spaces and full stops do not count; for numbers, dates and times only the digits must match. */
export function typedOk(given: string, answers: string[]): boolean {
  const g = normalise(given);
  if (!g) return false;
  const digits = (s: string) => s.replace(/[^0-9]/g, '');
  // "15th" = "15", "7.30" = "7:30", "5,500" = "5500"
  return answers.some((a) => g === normalise(a) || (digits(a) !== '' && digits(given) === digits(a)));
}

function useOneByOne<T>(items: T[], onDone: ActivityProps<'ketChoice'>['onDone']) {
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const next = (ok: boolean) => {
    const s = score + (ok ? 1 : 0);
    if (i + 1 >= items.length) { onDone({ score: s, total: items.length }); return; }
    setScore(s);
    setI(i + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  return { i, item: items[i], last: i + 1 === items.length, next };
}

/** A/B/C buttons in the paper's order, with the explanation after answering. */
function ChoiceQ({ item, skill, onAnswer, onNext, last, labels }: { item: KetQ; skill: 'reading' | 'listening'; onAnswer: ActivityProps<'ketChoice'>['onAnswer']; onNext: (ok: boolean) => void; last: boolean; labels?: string[] }) {
  const [picked, setPicked] = useState<number | null>(null);
  const done = picked !== null;
  const ok = picked === item.answer;
  const many = item.options.length > 3;
  return (
    <div>
      {item.q && <p className="mb-4 text-xl font-semibold text-navy sm:text-2xl"><span className="mr-2 text-navy-400">{item.num}</span>{item.q}</p>}
      {!item.q && <p className="mb-2 font-bold text-navy-400">Question {item.num}</p>}
      <div className={`grid gap-3 ${many ? 'sm:grid-cols-2' : ''}`}>
        {item.options.map((o, j) => (
          <Option key={j} disabled={done}
            state={!done ? 'idle' : j === item.answer ? (j === picked ? 'correct' : 'reveal') : j === picked ? 'wrong' : 'idle'}
            onClick={() => { setPicked(j); onAnswer({ correct: j === item.answer, skill }); }}>
            <span className="mr-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy-50 font-bold text-navy">{(labels ?? LETTERS)[j]}</span>
            <span className="flex-1 text-left">{o}</span>
          </Option>
        ))}
      </div>
      {done && (
        <div className="mt-4">
          <Feedback ok={ok} en={ok ? 'Correct!' : `Not this time. ${answerLine(`${LETTERS[item.answer]}: ${item.options[item.answer]}`)}`} ar={ok ? 'أحسنت!' : 'حاول مرة أخرى في السؤال التالي.'} detail={item.why} />
          <NextButton last={last} onClick={() => onNext(ok)} />
        </div>
      )}
    </div>
  );
}

function Passage({ title, text, gap }: { title: string; text: string; gap?: number }) {
  const paras = text.split(/\n+/);
  const mark = (p: string) => {
    if (gap === undefined) return p;
    const parts = p.split(new RegExp(`(\\(${gap}\\)\\s*_+)`));
    return parts.map((x, k) => (k % 2 ? <mark key={k} className="rounded bg-sun-100 px-1 font-bold text-navy">{x}</mark> : x));
  };
  return (
    <article className="rounded-3xl border-2 border-sky-200 bg-sky-50 p-5">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className="text-xl font-bold text-navy">{title}</h3>
        <div className="flex gap-2"><AudioButton text={text.replace(/\(\d+\)\s*_+/g, '…')} size="sm" /></div>
      </div>
      {paras.map((p, k) => <p key={k} className="mb-2 whitespace-pre-line text-lg leading-relaxed text-navy">{mark(p)}</p>)}
    </article>
  );
}

// ------------------------------------------------------------------ Reading Parts 1, 3, 4
export function KetChoice({ activity, onAnswer, onDone }: ActivityProps<'ketChoice'>) {
  const { i, item, last, next } = useOneByOne(activity.items, onDone);
  const q = <ChoiceQ key={i} item={item} skill="reading" onAnswer={onAnswer} onNext={next} last={last} />;
  return (
    <Shell activity={activity} step={i} steps={activity.items.length}>
      {activity.passage ? (
        <div className="grid gap-5 lg:grid-cols-2">
          <Passage title={activity.passage.title} text={activity.passage.text} gap={item.q ? undefined : item.num} />
          <div>{q}</div>
        </div>
      ) : (
        <>
          {item.notice && (
            <div className="mx-auto mb-5 max-w-xl whitespace-pre-line rounded-2xl border-4 border-navy bg-white p-5 text-center text-xl font-semibold leading-relaxed text-navy shadow-card">{item.notice}</div>
          )}
          {q}
        </>
      )}
    </Shell>
  );
}

// ------------------------------------------------------------------ Reading Part 2
export function KetPeople({ activity, onAnswer, onDone }: ActivityProps<'ketPeople'>) {
  const { i, item, last, next } = useOneByOne(activity.items, onDone);
  const names = activity.people.map(([n]) => n);
  return (
    <Shell activity={activity} step={i} steps={activity.items.length}>
      <h3 className="mb-3 text-xl font-bold text-navy">{activity.textTitle}</h3>
      <div className="mb-5 grid gap-3 md:grid-cols-3">
        {activity.people.map(([name, text], k) => (
          <article key={name} className="rounded-3xl border-2 border-sky-200 bg-sky-50 p-4">
            <div className="mb-1 flex items-center justify-between gap-2">
              <b className="text-lg text-navy">{LETTERS[k]} · {name}</b>
              <AudioButton text={text} size="sm" />
            </div>
            <p className="text-base leading-relaxed text-navy">{text}</p>
          </article>
        ))}
      </div>
      <ChoiceQ key={i} item={{ ...item, options: names }} skill="reading" onAnswer={onAnswer} onNext={next} last={last} />
    </Shell>
  );
}

// ------------------------------------------------------------------ Reading Part 5 (one word per gap)
function OpenQ({ item, skill, onAnswer, onNext, last, prompt }: { item: KetOpenQ; skill: 'reading' | 'listening'; onAnswer: ActivityProps<'ketOpen'>['onAnswer']; onNext: (ok: boolean) => void; last: boolean; prompt?: React.ReactNode }) {
  const [val, setVal] = useState('');
  const [err, setErr] = useState('');
  const [res, setRes] = useState<boolean | null>(null);
  const check = () => {
    if (!val.trim()) { setErr('Write an answer first.'); return; }
    const ok = typedOk(val, item.answers);
    setRes(ok);
    onAnswer({ correct: ok, skill });
  };
  return (
    <div>
      {prompt ?? <p className="mb-3 text-xl font-semibold text-navy">Gap ({item.num})</p>}
      <form className="flex gap-3" onSubmit={(e) => { e.preventDefault(); check(); }}>
        <input value={val} onChange={(e) => { setVal(e.target.value); setErr(''); }} disabled={res !== null} aria-label={`Answer for question ${item.num}`} autoComplete="off" spellCheck={false} autoFocus
          className="min-h-[56px] min-w-0 flex-1 rounded-2xl border-2 border-navy-100 px-4 text-xl text-navy outline-none focus:border-navy" placeholder="Type here" />
        <Button type="submit" size="lg" disabled={res !== null}>Check</Button>
      </form>
      {err && <p className="mt-2 font-semibold text-coral-700" role="alert">{err}</p>}
      {res !== null && (
        <div className="mt-4">
          <Feedback ok={res} en={res ? 'Correct!' : `Nice try! ${answerLine(item.answers.join(' / '))}`} ar={res ? 'أحسنت!' : 'محاولة جيدة!'} detail={item.why} />
          <NextButton last={last} onClick={() => onNext(res)} />
        </div>
      )}
    </div>
  );
}

export function KetOpen({ activity, onAnswer, onDone }: ActivityProps<'ketOpen'>) {
  const { i, item, last, next } = useOneByOne(activity.items, onDone);
  return (
    <Shell activity={activity} step={i} steps={activity.items.length}>
      <div className="grid gap-5 lg:grid-cols-2">
        <Passage title={activity.passage.title} text={activity.passage.text} gap={item.num} />
        <OpenQ key={i} item={item} skill="reading" onAnswer={onAnswer} onNext={next} last={last} />
      </div>
    </Shell>
  );
}

// ------------------------------------------------------------------ Listening Parts 1-5
function PlayKet({ lines, label }: { lines: KetLine[]; label: string }) {
  const { data } = useApp();
  const [on, setOn] = useState<'normal' | 'slow' | null>(null);
  useEffect(() => () => stopSpeaking(), []);
  if (!ttsSupported()) return null;
  const play = async (mode: 'normal' | 'slow') => {
    if (on) { stopSpeaking(); setOn(null); if (on === mode) return; }
    setOn(mode);
    await speakLines(lines.map((l) => ({ speaker: l.voice, text: l.text })), { rate: mode === 'slow' ? 0.65 : data.settings.speechRate });
    setOn(null);
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="lg" variant={on === 'normal' ? 'accent' : 'primary'} onClick={() => play('normal')}>
        {on === 'normal' ? <Square size={20} /> : <Play size={20} />} {on === 'normal' ? 'Stop' : label}
      </Button>
      <Button variant={on === 'slow' ? 'accent' : 'soft'} onClick={() => play('slow')} aria-label="Play slowly">
        {on === 'slow' ? <Square size={18} /> : <Turtle size={18} />} {on === 'slow' ? 'Stop' : 'Slowly'}
      </Button>
    </div>
  );
}

function Script({ lines }: { lines: KetLine[] }) {
  return (
    <details className="mt-2">
      <summary className="cursor-pointer font-semibold">Show the words</summary>
      <div className="mt-2 space-y-1 text-base">{lines.map((l, k) => <p key={k}><b>{l.name}: </b>{l.text.replace(/\s*\[This is the example[^\]]*\]/, '')}</p>)}</div>
    </details>
  );
}

export function KetListening({ activity, onAnswer, onDone }: ActivityProps<'ketListening'>) {
  const p = activity.part;
  const items = useMemo(() => p.items as unknown[], [p]);
  const { i, last, next } = useOneByOne(items, onDone);
  const heard = p.type === 'choice' ? (p.items[i].audio ?? p.audio) : p.audio;
  const head = (
    <div className="mb-4 rounded-3xl border-2 border-sky-200 bg-sky-50 p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2 text-sm font-bold uppercase tracking-wide text-sky-800"><Headphones size={18} /> {p.title}</div>
      <p className="mt-1 text-lg text-navy">{p.instructions}</p>
      <Ar>ستسمع كل تسجيل مرتين. اقرأ السؤال قبل أن تستمع.</Ar>
      {heard && <div className="mt-3"><PlayKet key={p.type === 'choice' && p.items[i].audio ? i : 'part'} lines={heard} label={p.type === 'choice' && p.items[i].audio ? 'Listen to the conversation' : 'Listen to the recording'} /></div>}
      {heard && <Script lines={heard} />}
    </div>
  );
  return (
    <Shell activity={activity} step={i} steps={items.length}>
      {head}
      {p.type === 'choice' && <ChoiceQ key={i} item={p.items[i]} skill="listening" onAnswer={onAnswer} onNext={next} last={last} />}
      {p.type === 'notes' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-3xl border-2 border-navy-100 bg-white p-5">
            <h3 className="mb-3 text-xl font-bold text-navy">{p.notesTitle}</h3>
            <table className="w-full text-lg text-navy"><tbody>
              {p.items.map((r, k) => (
                <tr key={r.num} className={k === i ? 'bg-sun-50' : ''}>
                  <td className="py-1 pr-3 font-bold">{r.label}</td>
                  <td className="py-1">{r.before} <b>({r.num})</b> {k < i ? <b className="text-mint-700">{r.answers[0]}</b> : '________'} {r.after}</td>
                </tr>
              ))}
            </tbody></table>
          </div>
          <OpenQ key={i} item={p.items[i]} skill="listening" onAnswer={onAnswer} onNext={next} last={last}
            prompt={<p className="mb-3 text-xl font-semibold text-navy">({p.items[i].num}) {p.items[i].label} {p.items[i].before} ____ {p.items[i].after}</p>} />
        </div>
      )}
      {p.type === 'match' && (
        <div>
          <p className="mb-2 text-navy-500">Example: <b>{p.example.name}</b> → {LETTERS[p.example.answer]} {p.options[p.example.answer]}</p>
          <ChoiceQ key={i} item={{ num: p.items[i].num, q: `${p.left}: ${p.items[i].name}`, options: p.options, answer: p.items[i].answer }} skill="listening" onAnswer={onAnswer} onNext={next} last={last} />
        </div>
      )}
    </Shell>
  );
}

// ------------------------------------------------------------------ Vocabulary word cards
export function WordList({ activity, onDone }: ActivityProps<'wordList'>) {
  const { data } = useApp();
  return (
    <Shell activity={activity}>
      <div className="grid gap-3 sm:grid-cols-2">
        {activity.words.map((w) => (
          <article key={w.word} className="flex gap-3 rounded-2xl border-2 border-navy-100 bg-white p-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-2">
                <b className="text-2xl text-navy">{w.word}</b>
                {w.pos && <span className="text-sm text-navy-400">{w.pos}</span>}
              </div>
              {w.ar && <p className="font-arabic text-xl text-sky-900" dir="rtl" lang="ar">{w.ar}</p>}
              {w.meaning && <p className="text-navy-500">{w.meaning}</p>}
              {w.example && <p className="mt-1 text-lg italic text-navy">{w.example}</p>}
            </div>
            <div className="flex flex-col gap-2">
              <AudioButton text={w.word} size="sm" />
              {w.example && <AudioButton text={w.example} size="sm" label={`Listen: ${w.example}`} />}
            </div>
          </article>
        ))}
      </div>
      {data.settings.arabic && <Ar className="mt-3">اقرأ الكلمات واستمع إليها، ثم اضغط إنهاء.</Ar>}
      <NextButton last label="I know these words" onClick={() => onDone({ score: 0, total: 0 })} />
    </Shell>
  );
}
