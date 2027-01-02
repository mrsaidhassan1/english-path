// The A0 course pages (loaded only when a learner or teacher opens A0).
// /a0                          units
// /a0/a0-u1                    a unit's five lessons
// /a0/a0-u1/a0-u1-d1           a lesson: Vocabulary → Reading → Writing → Listening → Speaking, each with its parts
// /a0/a0-u1/a0-u1-d1/<part>    one part
// /a0/words, /a0/reading, /a0/writing, /a0/listening, /a0/speaking   the A0 words and each skill of every unit
import { useEffect, useMemo, useState } from 'react';
import { Link, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Check, Headphones, Layers, LibraryBig, Mic, PenLine, RotateCcw } from 'lucide-react';
import type { Skill, Student } from '../types';
import { A0_UNITS, type A0Lesson, type A0Part, getA0Lesson, getA0Part, getA0Unit, nextA0Part, partsBySkill } from '../data/a0';
import a0Audio from '../data/generated/a0-audio.json';
import { addClips } from '../lib/speech';
import { useApp } from '../store';
import { useLearner } from '../hooks/useLearner';
import { recordAnswer, recordLesson } from '../lib/learner';
import { summaryLine } from '../lib/feedback';
import { ActivityView, type AnswerEvent } from '../components/activities/ActivityView';
import { AnswerKey } from '../components/activities/AnswerKey';
import { useShowAnswers } from '../components/StaffPreview';
import { AudioButton } from '../components/AudioButton';
import { Ar, Button, Card, EmptyState, LinkButton, PageHeader, Pill, ProgressBar, ProgressRing } from '../components/ui';

// A0 recordings (none yet: until they are made, the words are read by the browser voice).
addClips(a0Audio as Record<string, string>);

const SKILL_ICON: Record<string, typeof BookOpen> = { vocabulary: Layers, reading: LibraryBig, writing: PenLine, listening: Headphones, speaking: Mic };
const SKILL_TONE: Record<string, string> = { vocabulary: 'bg-sun-50 text-sun-700', reading: 'bg-sky-50 text-sky-900', writing: 'bg-coral-50 text-coral-800', listening: 'bg-mint-50 text-mint-700', speaking: 'bg-navy-50 text-navy' };
const sectionLabel = (skill: Skill) => ({ vocabulary: 'Vocabulary', reading: 'Reading', writing: 'Writing', listening: 'Listening', speaking: 'Speaking', grammar: 'Grammar' })[skill];

const partDone = (s: Student, p: A0Part) => !!s.lessons[p.id];
function lessonProgress(s: Student, l: A0Lesson) {
  const done = l.parts.filter((p) => partDone(s, p)).length;
  return { done, total: l.parts.length, pct: Math.round((done / l.parts.length) * 100) };
}
const unitProgress = (s: Student, lessons: A0Lesson[]) => {
  const all = lessons.flatMap((l) => l.parts);
  return Math.round((all.filter((p) => partDone(s, p)).length / Math.max(1, all.length)) * 100);
};
const partUrl = (l: A0Lesson, p: A0Part) => `/a0/a0-u${l.unit}/${l.id}/${p.id}`;
const lessonUrl = (l: A0Lesson) => `/a0/a0-u${l.unit}/${l.id}`;

export default function A0Routes() {
  return (
    <Routes>
      <Route index element={<A0Units />} />
      <Route path="words" element={<A0Words />} />
      <Route path="reading" element={<A0SkillList skill="reading" />} />
      <Route path="writing" element={<A0SkillList skill="writing" />} />
      <Route path="listening" element={<A0SkillList skill="listening" />} />
      <Route path="speaking" element={<A0SkillList skill="speaking" />} />
      <Route path=":unitId" element={<A0UnitPage />} />
      <Route path=":unitId/:lessonId" element={<A0LessonPage />} />
      <Route path=":unitId/:lessonId/:partId" element={<A0PartPlayer />} />
    </Routes>
  );
}

// ------------------------------------------------------------------ units
function A0Units() {
  const { learner: s } = useLearner();
  return (
    <div>
      <PageHeader title="A0 Lessons" ar="دروس المستوى A0" sub="10 units for beginners. Units 1 and 2 teach the English alphabet. Each unit has five lessons, and the skills come in the same order every time: Vocabulary, Reading, Writing, Listening, Speaking." icon={<BookOpen />} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {A0_UNITS.map((u) => {
          const pct = unitProgress(s, u.lessons);
          return (
            <Link key={u.id} to={`/a0/${u.id}`} className="group flex flex-col rounded-3xl border border-navy-100 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">
              <div className="flex items-center gap-4">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-level-a0 font-display text-xl font-bold text-navy">{u.n}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-navy-400">Unit {u.n}</div>
                  <h2 className="text-lg font-bold leading-tight text-navy">{u.title}</h2>
                </div>
                <ProgressRing pct={pct} />
              </div>
              <p className="mt-3 text-navy-500">Grammar: {u.focus}</p>
              {pct === 100 && <Pill tone="mint" className="mt-3 w-fit"><Check size={14} /> Done</Pill>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function A0UnitPage() {
  const { unitId } = useParams();
  const u = getA0Unit(unitId ?? '');
  const { learner: s } = useLearner();
  const { data } = useApp();
  if (!u) return <EmptyState icon="🤔" title="Unit not found" action={<LinkButton to="/a0">All A0 units</LinkButton>} />;
  return (
    <div className="mx-auto max-w-5xl">
      <Link to="/a0" className="mb-3 inline-flex items-center gap-1 font-semibold text-navy-500 hover:text-navy"><ArrowLeft size={18} /> All A0 units</Link>
      <PageHeader title={`Unit ${u.n}: ${u.title}`} ar={u.titleAr} sub={`Grammar: ${u.focus}`} />
      <Card className="mb-5 p-5">
        <h2 className="mb-2 text-lg font-bold text-navy">In this unit I can…</h2>
        <ul className="list-disc space-y-1 pl-6 text-navy">{u.canDo.map((c) => <li key={c}>{c}</li>)}</ul>
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        {u.lessons.map((l) => {
          const p = lessonProgress(s, l);
          return (
            <Link key={l.id} to={lessonUrl(l)} className="rounded-3xl border border-navy-100 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">
              <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-navy-400">Lesson {l.n}</div>
                  <h2 className="text-xl font-bold text-navy">{l.title}</h2>
                </div>
                <ProgressRing pct={p.pct} />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {partsBySkill(l).map((sec) => {
                  const Icon = SKILL_ICON[sec.skill];
                  const d = sec.parts.filter((x) => partDone(s, x)).length;
                  return <span key={sec.skill} className={`flex items-center gap-1 rounded-full px-3 py-1 text-sm font-semibold ${SKILL_TONE[sec.skill]}`}><Icon size={14} /> {sec.label} {d}/{sec.parts.length}</span>;
                })}
              </div>
            </Link>
          );
        })}
      </div>
      {data.settings.arabic && <p className="mt-4 text-navy-400">الوحدة {u.n}</p>}
    </div>
  );
}

// ------------------------------------------------------------------ a lesson: skills with their parts
function A0LessonPage() {
  const { lessonId } = useParams();
  const l = getA0Lesson(lessonId ?? '');
  const { learner: s } = useLearner();
  const { data } = useApp();
  if (!l) return <EmptyState icon="🤔" title="Lesson not found" action={<LinkButton to="/a0">All A0 units</LinkButton>} />;
  const p = lessonProgress(s, l);
  const next = l.parts.find((x) => !partDone(s, x));
  return (
    <div className="mx-auto max-w-5xl">
      <Link to={`/a0/a0-u${l.unit}`} className="mb-3 inline-flex items-center gap-1 font-semibold text-navy-500 hover:text-navy"><ArrowLeft size={18} /> Unit {l.unit}</Link>
      <Card className="mb-5 p-5">
        <div className="flex flex-wrap items-center gap-4">
          <div className="min-w-0 flex-1">
            <div className="text-sm font-bold text-navy-400">Unit {l.unit} · Lesson {l.n}</div>
            <h1 className="text-2xl font-bold text-navy sm:text-3xl">{l.title}</h1>
          </div>
          <ProgressRing pct={p.pct} size={60} stroke={7} textClass="text-sm" />
          {next ? <LinkButton to={partUrl(l, next)} variant="accent" size="lg">{p.done ? 'Continue' : 'Start'}: {next.label} <ArrowRight size={20} /></LinkButton> : <Pill tone="mint"><Check size={14} /> Lesson finished</Pill>}
        </div>
      </Card>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {partsBySkill(l).map((sec, k) => {
          const Icon = SKILL_ICON[sec.skill];
          return (
            <section key={sec.skill} className="rounded-3xl border border-navy-100 bg-white p-4 shadow-card" aria-labelledby={`sk-${sec.skill}`}>
              <h2 id={`sk-${sec.skill}`} className="mb-2 flex items-center gap-2 text-lg font-bold text-navy">
                <span className={`grid h-9 w-9 place-items-center rounded-xl ${SKILL_TONE[sec.skill]}`}><Icon size={18} /></span>
                <span className="flex-1">{k + 1}. {sec.label}</span>
                {data.settings.arabic && <span className="font-arabic text-sm text-navy-400" lang="ar">{sec.ar}</span>}
              </h2>
              <ul>
                {sec.parts.map((x) => {
                  const r = s.lessons[x.id];
                  return (
                    <li key={x.id}>
                      <Link to={partUrl(l, x)} className="flex min-h-[48px] items-center gap-2 border-t border-navy-100 px-1 py-2 text-navy hover:bg-navy-50">
                        <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${r ? 'bg-mint-600 text-white' : 'border-2 border-navy-200'}`}>{r && <Check size={14} />}</span>
                        <span className="min-w-0 flex-1"><b>{x.label}</b> · {x.lesson.title.split(': ').slice(1).join(': ')}</span>
                        {r && r.total > 0 ? <span className="text-sm font-bold text-mint-700">{r.score}/{r.total}</span> : x.count ? <span className="text-sm text-navy-400">{x.count}</span> : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ one part
function A0PartPlayer() {
  const { partId } = useParams();
  const hit = getA0Part(partId ?? '');
  if (!hit) return <EmptyState icon="🤔" title="Part not found" action={<LinkButton to="/a0">All A0 units</LinkButton>} />;
  return <PartRun key={hit.part.id} lesson={hit.lesson} part={hit.part} />;
}

function PartRun({ lesson, part }: { lesson: A0Lesson; part: A0Part }) {
  const { me, updateStudent, isTeacher } = useApp();
  const nav = useNavigate();
  const [showAnswers] = useShowAnswers();
  const [result, setResult] = useState<{ score: number; total: number } | null>(null);
  const act = part.lesson.activities[0];
  const next = nextA0Part(part.id);
  useEffect(() => { window.scrollTo(0, 0); }, [part.id]);
  const onAnswer = (a: AnswerEvent) => { if (me) updateStudent((s) => recordAnswer(s, a)); };
  const onDone = (r: { score: number; total: number }) => {
    if (me) updateStudent((s) => recordLesson(s, part.id, r.score, r.total));
    setResult(r);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const Icon = SKILL_ICON[part.skill];
  if (result) {
    const line = summaryLine(result.score, result.total || 1);
    const nextIsNewLesson = next && next.lesson.id !== lesson.id;
    return (
      <div className="mx-auto max-w-2xl">
        <Card className="p-6 text-center sm:p-10">
          <h1 className="text-3xl font-bold text-navy">{part.skill === 'writing' ? 'Sent to your teacher! ✉️' : 'Part finished! 🎉'}</h1>
          {result.total > 0 && <p className="mt-3 text-4xl font-bold text-navy">{result.score}/{result.total}</p>}
          <p className="mt-2 text-xl text-navy">{line.en}</p>
          <Ar className="text-lg">{line.ar}</Ar>
          <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center">
            <Button variant="outline" onClick={() => setResult(null)}><RotateCcw size={18} /> Try again</Button>
            <LinkButton to={lessonUrl(lesson)} variant="soft">Lesson page</LinkButton>
            {next && (
              <LinkButton to={partUrl(next.lesson, next.part)} variant="accent" size="lg">
                {nextIsNewLesson ? `Next lesson: ${next.lesson.title}` : `Next: ${next.part.skill === part.skill ? '' : `${sectionLabel(next.part.skill)} `}${next.part.label}`} <ArrowRight size={20} />
              </LinkButton>
            )}
          </div>
        </Card>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-4 flex items-center gap-3">
        <button onClick={() => nav(lessonUrl(lesson))} className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-navy shadow-card hover:bg-navy-50" aria-label="Back to the lesson"><ArrowLeft /></button>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-bold text-navy-400">Unit {lesson.unit} · Lesson {lesson.n}: {lesson.title}</div>
          <div className="flex items-center gap-2 truncate text-lg font-bold text-navy"><Icon size={18} /> {sectionLabel(part.skill)} · {part.lesson.title}</div>
        </div>
      </div>
      <nav className="mb-4 flex flex-wrap gap-1.5" aria-label="Parts of this lesson">
        {partsBySkill(lesson).flatMap((sec) => sec.parts).map((x) => (
          <Link key={x.id} to={partUrl(lesson, x)} title={`${sectionLabel(x.skill)} ${x.label}`} aria-current={x.id === part.id ? 'step' : undefined}
            className={`rounded-full px-2.5 py-1 text-xs font-bold ${x.id === part.id ? 'bg-navy text-white' : SKILL_TONE[x.skill]}`}>
            {sectionLabel(x.skill).slice(0, 1)} {x.label.replace('Word cards', 'Words')}
          </Link>
        ))}
      </nav>
      {!me && isTeacher && <p className="mb-4"><Pill tone="sun">Teacher preview — answers are not saved</Pill></p>}
      <Card className="p-5 sm:p-7">
        <ActivityView key={act.id} activity={act} onAnswer={onAnswer} onDone={onDone} />
      </Card>
      {isTeacher && showAnswers && <div className="mt-4"><AnswerKey activity={act} /></div>}
    </div>
  );
}

// ------------------------------------------------------------------ all words
function A0Words() {
  const [unit, setUnit] = useState(1);
  const [q, setQ] = useState('');
  const u = getA0Unit(unit)!;
  const total = new Set(A0_UNITS.flatMap((x) => x.lessons.flatMap((l) => l.words.map((w) => w.word)))).size; // a word taught in two lessons counts once
  const found = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (t.length < 2) return null;
    return A0_UNITS.flatMap((x) => x.lessons.flatMap((l) => l.words.filter((w) => w.word.toLowerCase().includes(t) || w.ar.includes(q.trim())).map((w) => ({ w, l }))));
  }, [q]);
  return (
    <div>
      <PageHeader title="A0 Vocabulary" ar="مفردات A0" sub={`${total} words in 10 units, with Arabic, meanings and examples.`} icon={<Layers />} />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a word" aria-label="Find a word" className="min-h-[48px] w-64 rounded-2xl border-2 border-navy-100 px-4 text-lg outline-none focus:border-navy" />
        {!found && (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Unit">
            {A0_UNITS.map((x) => (
              <button key={x.n} onClick={() => setUnit(x.n)} aria-pressed={unit === x.n} className={`h-11 min-w-[44px] rounded-xl px-2 font-bold ${unit === x.n ? 'bg-navy text-white' : 'bg-white text-navy shadow-card hover:bg-navy-50'}`}>{x.n}</button>
            ))}
          </div>
        )}
      </div>
      {found ? (
        <WordGrid title={`${found.length} word${found.length === 1 ? '' : 's'} found`} words={found.map((f) => ({ ...f.w, where: `Unit ${f.l.unit} · Lesson ${f.l.n}` }))} />
      ) : (
        u.lessons.map((l) => (
          <section key={l.id} className="mb-6">
            <h2 className="mb-2 text-xl font-bold text-navy">Unit {l.unit} · Lesson {l.n}: {l.title}</h2>
            <WordGrid words={l.words} />
          </section>
        ))
      )}
    </div>
  );
}

function WordGrid({ words, title }: { words: (A0Lesson['words'][number] & { where?: string })[]; title?: string }) {
  return (
    <>
      {title && <p className="mb-2 font-bold text-navy-500">{title}</p>}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {words.map((w, k) => (
          <article key={`${w.word}-${k}`} className="flex gap-3 rounded-2xl border border-navy-100 bg-white p-4 shadow-card">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-2"><b className="text-xl text-navy">{w.word}</b>{w.pos && <span className="text-sm text-navy-400">{w.pos}</span>}</div>
              {w.ar && <p className="font-arabic text-lg text-sky-900" dir="rtl" lang="ar">{w.ar}</p>}
              {w.meaning && <p className="text-navy-500">{w.meaning}</p>}
              {w.example && <p className="mt-1 italic text-navy">{w.example}</p>}
              {w.where && <p className="mt-1 text-sm text-navy-400">{w.where}</p>}
            </div>
            <div className="flex flex-col gap-2"><AudioButton text={w.word} size="sm" />{w.example && <AudioButton text={w.example} size="sm" label={`Listen: ${w.example}`} />}</div>
          </article>
        ))}
      </div>
    </>
  );
}

// ------------------------------------------------------------------ every unit's reading, writing, listening or speaking parts
const SKILL_PAGE = {
  reading: { title: 'A0 Reading', ar: 'القراءة A0', sub: 'A short text in every unit, with questions.', Icon: LibraryBig },
  writing: { title: 'A0 Writing', ar: 'الكتابة A0', sub: 'Put words in order, then write short sentences. Your teacher reads what you write.', Icon: PenLine },
  speaking: { title: 'A0 Speaking', ar: 'التحدث A0', sub: 'Say the questions and answers out loud, then talk with a partner.', Icon: Mic },
  listening: { title: 'A0 Listening', ar: 'الاستماع A0', sub: 'Listen to a short dialogue in every unit, then answer.', Icon: Headphones },
};

function A0SkillList({ skill }: { skill: keyof typeof SKILL_PAGE }) {
  const { learner: s } = useLearner();
  const { Icon, ...page } = SKILL_PAGE[skill];
  return (
    <div>
      <PageHeader title={page.title} ar={page.ar} sub={page.sub} icon={<Icon />} />
      <div className="space-y-4">
        {A0_UNITS.map((u) => (
          <Card key={u.id} className="p-4">
            <h2 className="mb-2 text-lg font-bold text-navy">Unit {u.n}: {u.title}</h2>
            <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
              {u.lessons.map((l) => ({ l, parts: l.parts.filter((p) => p.skill === skill) })).filter((x) => x.parts.length).map(({ l, parts }) => {
                const done = parts.filter((p) => partDone(s, p));
                const score = done.reduce((t, p) => t + (s.lessons[p.id]?.score ?? 0), 0);
                const total = done.reduce((t, p) => t + (s.lessons[p.id]?.total ?? 0), 0);
                return (
                  <div key={l.id} className="rounded-2xl bg-navy-50/60 p-3">
                    <div className="mb-1 flex items-center gap-2"><b className="flex-1 text-navy">Lesson {l.n}: {l.title}</b>{total > 0 && <span className="text-sm font-bold text-mint-700">{score}/{total}</span>}</div>
                    <ProgressBar pct={(done.length / Math.max(1, parts.length)) * 100} className="mb-2" label={`${done.length} of ${parts.length} parts done`} />
                    <div className="flex flex-wrap gap-1.5">
                      {parts.map((p) => (
                        <Link key={p.id} to={partUrl(l, p)} className={`rounded-full px-3 py-1 text-sm font-semibold ${partDone(s, p) ? 'bg-mint-600 text-white' : 'bg-white text-navy hover:bg-navy-100'}`}>{p.label}</Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

