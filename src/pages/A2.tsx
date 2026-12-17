// The A2 course pages (loaded only when a learner or teacher opens A2).
// /a2                          units
// /a2/a2-u1                    a unit's five lessons
// /a2/a2-u1/a2-u1-d1           a lesson: Vocabulary → Reading → Writing → Listening → Speaking, each with its parts
// /a2/a2-u1/a2-u1-d1/<part>    one part
// /a2/words, /a2/reading, /a2/writing, /a2/speaking, /a2/listening   the A2 words and each skill of every unit
// /a2/stories                  the 15 A2 Graded Readers (?week=N opens one)
// /a2/grammar, /a2/conversations, /a2/practice, /a2/review (+ /<id>)  pages beside the lessons (see A2_EXTRAS)
import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, BookOpenText, BookText, Check, ClipboardCheck, Dumbbell, Headphones, Layers, LibraryBig, MessagesSquare, Mic, PenLine, Play, RefreshCcw, RotateCcw, Square } from 'lucide-react';
import type { Skill, Student } from '../types';
import { A2_GRAMMAR_UNITS, A2_UNITS, type A2Extra, type A2ExtraKind, type A2Lesson, type A2Part, a2Extras, getA2Extra, getA2Lesson, getA2Part, getA2Unit, nextA2Part, partsBySkill } from '../data/a2';
import a2Audio from '../data/generated/a2-audio.json';
import a2ListeningAudio from '../data/generated/a2-listening-audio.json';
import { A2_READERS, A2_READER_SET } from '../data/a2/readers';
import GradedReaders from './GradedReaders';
import { addClips, speakLines, stopSpeaking, ttsSupported } from '../lib/speech';
import { useApp } from '../store';
import { useLearner } from '../hooks/useLearner';
import { recordAnswer, recordLesson } from '../lib/learner';
import { summaryLine } from '../lib/feedback';
import { ActivityView, type AnswerEvent } from '../components/activities/ActivityView';
import { AnswerKey } from '../components/activities/AnswerKey';
import { useShowAnswers } from '../components/StaffPreview';
import { AudioButton } from '../components/AudioButton';
import { Ar, Button, Card, EmptyState, LinkButton, PageHeader, Pill, ProgressBar, ProgressRing } from '../components/ui';

addClips(a2Audio as Record<string, string>);
// The A2 Listening Exams in their new Chatterbox voices (scripts/build_a2_listening_voices.py): these win over the older voices.
addClips(a2ListeningAudio as Record<string, string>);

const SKILL_ICON: Record<string, typeof BookOpen> = { vocabulary: Layers, reading: LibraryBig, writing: PenLine, listening: Headphones, speaking: Mic };
const SKILL_TONE: Record<string, string> = { vocabulary: 'bg-sun-50 text-sun-700', reading: 'bg-sky-50 text-sky-900', writing: 'bg-coral-50 text-coral-800', listening: 'bg-mint-50 text-mint-700', speaking: 'bg-navy-50 text-navy' };

const partDone = (s: Student, p: A2Part) => !!s.lessons[p.id];
function lessonProgress(s: Student, l: A2Lesson) {
  const done = l.parts.filter((p) => partDone(s, p)).length;
  return { done, total: l.parts.length, pct: Math.round((done / l.parts.length) * 100) };
}
const unitProgress = (s: Student, lessons: A2Lesson[]) => {
  const all = lessons.flatMap((l) => l.parts);
  const done = all.filter((p) => partDone(s, p)).length;
  return Math.round((done / Math.max(1, all.length)) * 100);
};
const partUrl = (l: A2Lesson, p: A2Part) => `/a2/a2-u${l.unit}/${l.id}/${p.id}`;
const lessonUrl = (l: A2Lesson) => `/a2/a2-u${l.unit}/${l.id}`;

export default function A2Routes() {
  return (
    <Routes>
      <Route index element={<A2Units />} />
      <Route path="words" element={<A2Words />} />
      <Route path="reading" element={<A2Reading />} />
      <Route path="reading/ket" element={<Navigate to="/a2/reading" replace />} />
      <Route path="stories" element={<A2Stories />} />
      <Route path="writing" element={<A2SkillList skill="writing" />} />
      <Route path="speaking" element={<A2SpeakingPage />} />
      <Route path="listening" element={<A2SkillList skill="listening" />} />
      <Route path="grammar" element={<A2ExtraList kind="grammar" />} />
      <Route path="conversations" element={<A2ExtraList kind="conversation" />} />
      <Route path="practice" element={<A2ExtraList kind="practice" />} />
      <Route path="review" element={<A2ExtraList kind="review" />} />
      {(['grammar', 'conversations', 'practice', 'review'] as const).map((k) => <Route key={k} path={`${k}/:extraId`} element={<A2ExtraPlayer />} />)}
      <Route path=":unitId" element={<A2UnitPage />} />
      <Route path=":unitId/:lessonId" element={<A2LessonPage />} />
      <Route path=":unitId/:lessonId/:partId" element={<A2PartPlayer />} />
    </Routes>
  );
}

// ------------------------------------------------------------------ units
function A2Units() {
  const { learner: s } = useLearner();
  return (
    <div>
      <PageHeader title="A2 Lessons" ar="دروس المستوى A2" sub="14 units of A2 KET practice. Each unit has five lessons, and each lesson has Vocabulary, Reading, Writing, Listening and Speaking." icon={<BookOpen />} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {A2_UNITS.map((u) => {
          const pct = unitProgress(s, u.lessons);
          return (
            <Link key={u.id} to={`/a2/${u.id}`} className="group flex flex-col rounded-3xl border border-navy-100 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">
              <div className="flex items-center gap-4">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-navy text-xl font-bold text-white">{u.n}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-navy-400">Unit {u.n}</div>
                  <h2 className="text-lg font-bold leading-tight text-navy">{u.lessons[0]?.title}</h2>
                </div>
                <ProgressRing pct={pct} />
              </div>
              <ol className="mt-3 space-y-0.5 text-navy-500">
                {u.lessons.map((l) => <li key={l.id}>Lesson {l.n}: {l.title}</li>)}
              </ol>
              {pct === 100 && <Pill tone="mint" className="mt-3 w-fit"><Check size={14} /> Done</Pill>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function A2UnitPage() {
  const { unitId } = useParams();
  const u = getA2Unit(unitId ?? '');
  const { learner: s } = useLearner();
  if (!u) return <EmptyState icon="🤔" title="Unit not found" action={<LinkButton to="/a2">All A2 units</LinkButton>} />;
  return (
    <div className="mx-auto max-w-5xl">
      <Link to="/a2" className="mb-3 inline-flex items-center gap-1 font-semibold text-navy-500 hover:text-navy"><ArrowLeft size={18} /> All A2 units</Link>
      <PageHeader title={`Unit ${u.n}`} ar={`الوحدة ${u.n}`} sub="Choose a lesson. Each lesson has five skills, always in the same order." />
      <div className="grid gap-4 md:grid-cols-2">
        {u.lessons.map((l) => {
          const p = lessonProgress(s, l);
          return (
            <Link key={l.id} to={lessonUrl(l)} className="rounded-3xl border border-navy-100 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">
              <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-navy-400">Lesson {l.n}</div>
                  <h2 className="text-xl font-bold text-navy">{l.title}</h2>
                  {l.vocabTitle !== l.title && <p className="text-navy-500">{l.vocabTitle}</p>}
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
    </div>
  );
}

// ------------------------------------------------------------------ a lesson: skills with their parts
function A2LessonPage() {
  const { lessonId } = useParams();
  const l = getA2Lesson(lessonId ?? '');
  const { learner: s } = useLearner();
  const { data } = useApp();
  if (!l) return <EmptyState icon="🤔" title="Lesson not found" action={<LinkButton to="/a2">All A2 units</LinkButton>} />;
  const p = lessonProgress(s, l);
  const next = l.parts.find((x) => !partDone(s, x));
  const ordered = partsBySkill(l);
  return (
    <div className="mx-auto max-w-5xl">
      <Link to={`/a2/a2-u${l.unit}`} className="mb-3 inline-flex items-center gap-1 font-semibold text-navy-500 hover:text-navy"><ArrowLeft size={18} /> Unit {l.unit}</Link>
      <Card className="mb-5 p-5">
        <div className="flex flex-wrap items-center gap-4">
          <div className="min-w-0 flex-1">
            <div className="text-sm font-bold text-navy-400">Unit {l.unit} · Lesson {l.n}</div>
            <h1 className="text-2xl font-bold text-navy sm:text-3xl">{l.title}</h1>
            {l.vocabTitle !== l.title && <p className="text-navy-500">{l.vocabTitle}</p>}
          </div>
          <ProgressRing pct={p.pct} size={60} stroke={7} textClass="text-sm" />
          {next ? <LinkButton to={partUrl(l, next)} variant="accent" size="lg">{p.done ? 'Continue' : 'Start'}: {next.label} <ArrowRight size={20} /></LinkButton> : <Pill tone="mint"><Check size={14} /> Lesson finished</Pill>}
        </div>
      </Card>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ordered.map((sec, k) => {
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
                        <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${r ? 'bg-mint text-white' : 'border-2 border-navy-200'}`}>{r && <Check size={14} />}</span>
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
function A2PartPlayer() {
  const { partId } = useParams();
  const hit = getA2Part(partId ?? '');
  if (!hit) return <EmptyState icon="🤔" title="Part not found" action={<LinkButton to="/a2">All A2 units</LinkButton>} />;
  return <PartRun key={hit.part.id} lesson={hit.lesson} part={hit.part} />;
}

function PartRun({ lesson, part }: { lesson: A2Lesson; part: A2Part }) {
  const { me, updateStudent, isTeacher } = useApp();
  const nav = useNavigate();
  const [showAnswers] = useShowAnswers();
  const [result, setResult] = useState<{ score: number; total: number } | null>(null);
  const act = part.lesson.activities[0];
  const next = nextA2Part(part.id);
  useEffect(() => { window.scrollTo(0, 0); }, [part.id]);
  const onAnswer = (a: AnswerEvent) => { if (me) updateStudent((s) => recordAnswer(s, a)); };
  const onDone = (r: { score: number; total: number }) => {
    if (me) updateStudent((s) => recordLesson(s, part.id, r.score, r.total));
    setResult(r);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const sections = partsBySkill(lesson);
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
        {sections.flatMap((sec) => sec.parts).map((x) => (
          <Link key={x.id} to={partUrl(lesson, x)} title={`${sectionLabel(x.skill)} ${x.label}`} aria-current={x.id === part.id ? 'step' : undefined}
            className={`rounded-full px-2.5 py-1 text-xs font-bold ${x.id === part.id ? 'bg-navy text-white' : SKILL_TONE[x.skill]}`}>
            {sectionLabel(x.skill).slice(0, 1)} {x.label.replace('Part ', 'P').replace('Task ', '').replace('Word cards', 'Words')}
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

const sectionLabel = (skill: Skill) => ({ vocabulary: 'Vocabulary', reading: 'Reading', writing: 'Writing', listening: 'Listening', speaking: 'Speaking', grammar: 'Grammar' })[skill];

// ------------------------------------------------------------------ all words
function A2Words() {
  const [unit, setUnit] = useState(1);
  const [q, setQ] = useState('');
  const u = getA2Unit(unit)!;
  const found = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (t.length < 2) return null;
    return A2_UNITS.flatMap((x) => x.lessons.flatMap((l) => l.words.filter((w) => w.word.toLowerCase().includes(t) || w.ar.includes(q.trim())).map((w) => ({ w, l }))));
  }, [q]);
  return (
    <div>
      <PageHeader title="A2 Vocabulary" ar="مفردات A2" sub={`${A2_UNITS.reduce((n, x) => n + x.lessons.reduce((m, l) => m + l.words.length, 0), 0)} words in 14 units, with Arabic, meanings and examples.`} icon={<Layers />} />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a word" aria-label="Find a word" className="min-h-[48px] w-64 rounded-2xl border-2 border-navy-100 px-4 text-lg outline-none focus:border-navy" />
        {!found && (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Unit">
            {A2_UNITS.map((x) => (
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
            <div className="mb-2 flex flex-wrap items-center gap-3">
              <h2 className="flex-1 text-xl font-bold text-navy">Unit {l.unit} · Lesson {l.n}: {l.vocabTitle}</h2>
              {l.parts.filter((p) => p.id.endsWith('-vocab-a') || p.id.endsWith('-vocab-b')).map((p) => (
                <LinkButton key={p.id} to={partUrl(l, p)} variant="soft" size="sm">{p.label}</LinkButton>
              ))}
            </div>
            <WordGrid words={l.words} />
          </section>
        ))
      )}
    </div>
  );
}

function WordGrid({ words, title }: { words: (A2Lesson['words'][number] & { where?: string })[]; title?: string }) {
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

// ------------------------------------------------------------------ every unit's speaking or listening parts
const SKILL_PAGE = {
  reading: { title: 'A2 Reading', ar: 'القراءة A2', sub: 'Reading Parts 1-5 of every lesson: notices, three people, a long text, choose the word and write one word.', Icon: LibraryBig },
  writing: { title: 'A2 Writing', ar: 'الكتابة A2', sub: 'Writing Part 6 (an email) and Part 7 (a picture story) of every lesson. Your teacher reads what you write.', Icon: PenLine },
  speaking: { title: 'A2 Speaking', ar: 'التحدث A2', sub: 'Three A2 Key-style Speaking exams in every unit, at Lessons 1, 3 and 5, each on its lesson’s topic. Lessons 2 and 4 have Part 1 and Part 2 practice.', Icon: Mic },
  listening: { title: 'A2 Listening exams', ar: 'اختبارات الاستماع A2', sub: 'Each lesson has a five-part A2 KET listening exam. Do the parts one by one.', Icon: ClipboardCheck },
};

// A2 Stories (/a2/stories, its own menu item between Reading and Writing): the 15 A2 Graded Readers, one story
// per Open World unit. ?week=N opens one story.
function A2Stories() {
  return (
    <div>
      <PageHeader title="A2 Stories" ar="قصص A2" sub="15 A2 stories, one for each Open World unit. Read, listen, then practise the words." icon={<BookOpenText />} />
      <GradedReaders readers={A2_READERS} set={A2_READER_SET} label="A2 Graded Readers · Stories 1–15" />
    </div>
  );
}

// A2 Reading (/a2/reading) is the KET Reading Parts of every lesson. Old links still work: a story link
// (/a2/reading?week=N) opens that story, and /a2/reading/ket opens Reading.
function A2Reading() {
  const [params] = useSearchParams();
  const week = params.get('week');
  if (week) return <Navigate to={`/a2/stories?week=${week}`} replace />;
  return <A2SkillList skill="reading" />;
}

function A2SkillList({ skill }: { skill: keyof typeof SKILL_PAGE }) {
  const { learner: s } = useLearner();
  const { Icon, ...page } = SKILL_PAGE[skill];
  return (
    <div>
      <PageHeader title={page.title} ar={page.ar} sub={page.sub} icon={<Icon />} />
      <div className="space-y-4">
        {A2_UNITS.map((u) => (
          <Card key={u.id} className="p-4">
            <h2 className="mb-2 text-lg font-bold text-navy">Unit {u.n}</h2>
            <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
              {u.lessons.map((l) => {
                const parts = l.parts.filter((p) => p.skill === skill);
                const done = parts.filter((p) => partDone(s, p));
                const score = done.reduce((t, p) => t + (s.lessons[p.id]?.score ?? 0), 0);
                const total = done.reduce((t, p) => t + (s.lessons[p.id]?.total ?? 0), 0);
                return (
                  <div key={l.id} className="rounded-2xl bg-navy-50/60 p-3">
                    <div className="mb-1 flex items-center gap-2"><b className="flex-1 text-navy">Lesson {l.n}: {l.title}</b>{total > 0 && <span className="text-sm font-bold text-mint-700">{score}/{total}</span>}</div>
                    <ProgressBar pct={(done.length / Math.max(1, parts.length)) * 100} className="mb-2" label={`${done.length} of ${parts.length} parts done`} />
                    <div className="flex flex-wrap gap-1.5">
                      {parts.map((p) => (
                        <Link key={p.id} to={partUrl(l, p)} className={`rounded-full px-3 py-1 text-sm font-semibold ${partDone(s, p) ? 'bg-mint text-white' : 'bg-white text-navy hover:bg-navy-100'}`}>{p.label}</Link>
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


// A2 Speaking (/a2/speaking): each unit's three KET-style exams (Lessons 1, 3 and 5) first, then the Part 1 and
// Part 2 practice of Lessons 2 and 4. The picture cards are shown on screen only (no PDFs).
function A2SpeakingPage() {
  const { learner: s } = useLearner();
  const { Icon, ...page } = SKILL_PAGE.speaking;
  const all = A2_UNITS.flatMap((u) => u.lessons.flatMap((l) => l.parts.filter((p) => p.skill === 'speaking' && p.label === 'KET Exam')));
  const doneExams = all.filter((p) => partDone(s, p)).length;
  return (
    <div>
      <PageHeader title={page.title} ar={page.ar} sub={page.sub} icon={<Icon />} />
      <Card className="mb-4 p-4">
        <div className="flex flex-wrap items-center gap-4">
          <ProgressRing pct={(doneExams / Math.max(1, all.length)) * 100} />
          <div className="min-w-0 flex-1">
            <p className="text-lg font-bold text-navy">{doneExams} of {all.length} Speaking exams done</p>
            <p className="text-navy-600">Each exam has warm-up questions and a picture card to talk about with your partner.</p>
            <p className="text-navy-600">When you join your class online, you can also practise with the <b>AI Teacher</b> (feedback after each answer), talk with <b>Sara, the AI Student</b>, and get an <b>AI grade</b> in A2 Key bands. Your teacher marks pronunciation.</p>
            <Ar className="text-navy-600">ثلاثة اختبارات محادثة في كل وحدة: الدروس 1 و3 و5. تدرّب مع المعلم الذكي والطالبة سارة عند الانضمام إلى صفك عبر الإنترنت.</Ar>
          </div>
        </div>
      </Card>
      <div className="space-y-4">
        {A2_UNITS.map((u) => {
          const exams = u.lessons.flatMap((l) => l.parts.filter((p) => p.skill === 'speaking' && p.label === 'KET Exam').map((p) => ({ l, p })));
          const practice = u.lessons.map((l) => ({ l, parts: l.parts.filter((p) => p.skill === 'speaking' && p.label !== 'KET Exam') })).filter((x) => x.parts.length);
          return (
            <Card key={u.id} className="p-4">
              <h2 className="mb-2 text-lg font-bold text-navy">Unit {u.n}</h2>
              <div className="grid gap-2 md:grid-cols-3">
                {exams.map(({ l, p }) => {
                  const done = partDone(s, p);
                  const title = p.lesson.title.replace(/^KET Exam: /, '');
                  return (
                    <Link key={p.id} to={partUrl(l, p)} className={`flex min-h-[44px] items-start gap-2 rounded-2xl border p-3 ${done ? 'border-mint-200 bg-mint-50' : 'border-navy-100 bg-white hover:bg-navy-50'}`}>
                      <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${done ? 'bg-mint text-white' : 'border-2 border-navy-200'}`}>{done && <Check size={14} />}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-navy-500">Lesson {l.n} · KET Exam</span>
                        <b className="block text-navy">{title}</b>
                        {l.title !== title && <span className="block text-sm text-navy-600">Lesson topic: {l.title}</span>}
                      </span>
                    </Link>
                  );
                })}
              </div>
              {practice.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-sm font-semibold text-navy-500">Practice:</span>
                  {practice.flatMap(({ l, parts }) => parts.map((p) => (
                    <Link key={p.id} to={partUrl(l, p)} className={`rounded-full px-3 py-1 text-sm font-semibold ${partDone(s, p) ? 'bg-mint text-white' : 'bg-navy-50 text-navy hover:bg-navy-100'}`}>Lesson {l.n} · {p.label}</Link>
                  )))}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ Grammar, Conversations, Practice, Review
const EXTRA_PAGE: Record<A2ExtraKind, { title: string; ar: string; sub: string; path: string; Icon: typeof BookOpen }> = {
  grammar: { title: 'A2 Grammar', ar: 'القواعد A2', sub: 'A2 KET grammar, one unit at a time: the rules, examples to listen to, then exam questions (Reading Part 4 and Part 5).', path: 'grammar', Icon: BookText },
  conversation: { title: 'A2 Conversations', ar: 'المحادثات A2', sub: 'The conversations from each lesson’s listening exam. Listen and read along.', path: 'conversations', Icon: MessagesSquare },
  practice: { title: 'A2 Practice', ar: 'التدريب A2', sub: 'Word quizzes for every unit: meanings, Arabic, and sentences with a gap.', path: 'practice', Icon: Dumbbell },
  review: { title: 'A2 Review', ar: 'المراجعة A2', sub: 'A review after every two units: grammar and words together.', path: 'review', Icon: RefreshCcw },
};
const extraUrl = (x: A2Extra) => `/a2/${EXTRA_PAGE[x.kind].path}/${x.id}`;

function ExtraChip({ x, s, label }: { x: A2Extra; s: Student; label?: string }) {
  const r = s.lessons[x.id];
  return (
    <Link to={extraUrl(x)} className={`flex min-h-[44px] items-center gap-2 rounded-2xl border px-3 py-2 font-semibold ${r ? 'border-mint-200 bg-mint-50 text-mint-800' : 'border-navy-100 bg-white text-navy hover:bg-navy-50'}`}>
      <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${r ? 'bg-mint text-white' : 'border-2 border-navy-200'}`}>{r && <Check size={14} />}</span>
      <span className="min-w-0 flex-1">{label ?? x.title}</span>
      {r && r.total > 0 && <span className="text-sm font-bold">{r.score}/{r.total}</span>}
    </Link>
  );
}

function A2ExtraList({ kind }: { kind: A2ExtraKind }) {
  const { learner: s } = useLearner();
  const { Icon, ...page } = EXTRA_PAGE[kind];
  const all = a2Extras(kind);
  if (kind === 'grammar') {
    return (
      <div>
        <PageHeader title={page.title} ar={page.ar} sub={page.sub} icon={<Icon />} />
        <div className="grid gap-4 lg:grid-cols-2">
          {A2_GRAMMAR_UNITS.map((u) => {
            const mine = all.filter((x) => x.unit === u.n);
            return (
              <Card key={u.n} className="p-4">
                <div className="mb-3">
                  <div className="text-sm font-bold uppercase tracking-wide text-coral-700">{u.mock ? 'Mock test' : `Unit ${u.n} · ${u.g}`}</div>
                  <h2 className="text-xl font-bold text-navy">{u.title}</h2>
                  {!u.mock && <Ar className="text-base">{u.ar}</Ar>}
                  <p className="text-sm text-navy-500">{u.sub}</p>
                </div>
                <div className="space-y-1.5">{mine.map((x) => <ExtraChip key={x.id} x={x} s={s} />)}</div>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }
  if (kind === 'review') {
    return (
      <div>
        <PageHeader title={page.title} ar={page.ar} sub={page.sub} icon={<Icon />} />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{all.map((x) => <ExtraChip key={x.id} x={x} s={s} />)}</div>
      </div>
    );
  }
  return (
    <div>
      <PageHeader title={page.title} ar={page.ar} sub={page.sub} icon={<Icon />} />
      <div className="space-y-4">
        {A2_UNITS.map((u) => {
          const mine = all.filter((x) => x.unit === u.n);
          return (
            <Card key={u.id} className="p-4">
              <h2 className="mb-2 text-lg font-bold text-navy">Unit {u.n}</h2>
              {kind === 'practice' ? (
                <div className="grid gap-2 md:grid-cols-3">{mine.map((x) => <ExtraChip key={x.id} x={x} s={s} />)}</div>
              ) : (
                <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
                  {u.lessons.map((l) => (
                    <div key={l.id} className="rounded-2xl bg-navy-50/60 p-3">
                      <b className="mb-2 block text-navy">Lesson {l.n}: {l.title}</b>
                      <div className="space-y-1.5">
                        {mine.filter((x) => x.lesson === l.n).map((x) => <ExtraChip key={x.id} x={x} s={s} label={kind === 'conversation' ? x.sub.split(' · ')[1] + ': ' + x.title : x.title} />)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function A2ExtraPlayer() {
  const { extraId } = useParams();
  const x = getA2Extra(extraId ?? '');
  if (!x) return <EmptyState icon="🤔" title="Not found" action={<LinkButton to="/a2">A2 lessons</LinkButton>} />;
  return x.kind === 'conversation' ? <ConversationRun key={x.id} x={x} /> : <ExtraRun key={x.id} x={x} />;
}

function ExtraHeader({ x }: { x: A2Extra }) {
  const nav = useNavigate();
  const { Icon, ...page } = EXTRA_PAGE[x.kind];
  return (
    <div className="mb-4 flex items-center gap-3">
      <button onClick={() => nav(`/a2/${page.path}`)} className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-navy shadow-card hover:bg-navy-50" aria-label={`Back to ${page.title}`}><ArrowLeft /></button>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-bold text-navy-400">{page.title}{x.kind !== 'review' && x.kind !== 'grammar' && ` · Unit ${x.unit}`}{x.kind !== 'practice' && x.kind !== 'review' ? ` · ${x.sub}` : ''}</div>
        <div className="flex items-center gap-2 text-lg font-bold text-navy"><Icon size={18} /> {x.title}</div>
      </div>
    </div>
  );
}

const nextExtra = (x: A2Extra) => { const all = a2Extras(x.kind); return all[all.findIndex((y) => y.id === x.id) + 1]; };

/** Grammar, Practice and Review: their activities one after the other, then one result. */
function ExtraRun({ x }: { x: A2Extra }) {
  const { me, updateStudent, isTeacher } = useApp();
  const [showAnswers] = useShowAnswers();
  const [step, setStep] = useState(0);
  const [got, setGot] = useState({ score: 0, total: 0 });
  const [result, setResult] = useState<{ score: number; total: number } | null>(null);
  const act = x.activities[step];
  const next = nextExtra(x);
  useEffect(() => { window.scrollTo(0, 0); }, [step]);
  const onAnswer = (a: AnswerEvent) => { if (me) updateStudent((s) => recordAnswer(s, a)); };
  const onDone = (r: { score: number; total: number }) => {
    const sum = { score: got.score + r.score, total: got.total + r.total };
    if (step + 1 < x.activities.length) { setGot(sum); setStep(step + 1); return; }
    if (me) updateStudent((s) => recordLesson(s, x.id, sum.score, sum.total));
    setResult(sum);
  };
  const again = () => { setResult(null); setGot({ score: 0, total: 0 }); setStep(0); };
  if (result) {
    const line = summaryLine(result.score, result.total || 1);
    return (
      <div className="mx-auto max-w-2xl">
        <Card className="p-6 text-center sm:p-10">
          <h1 className="text-3xl font-bold text-navy">Finished! 🎉</h1>
          {result.total > 0 && <p className="mt-3 text-4xl font-bold text-navy">{result.score}/{result.total}</p>}
          <p className="mt-2 text-xl text-navy">{line.en}</p>
          <Ar className="text-lg">{line.ar}</Ar>
          <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center">
            <Button variant="outline" onClick={again}><RotateCcw size={18} /> Try again</Button>
            <LinkButton to={`/a2/${EXTRA_PAGE[x.kind].path}`} variant="soft">{EXTRA_PAGE[x.kind].title}</LinkButton>
            {next && <LinkButton to={extraUrl(next)} variant="accent" size="lg">Next: {next.title} <ArrowRight size={20} /></LinkButton>}
          </div>
        </Card>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-4xl">
      <ExtraHeader x={x} />
      {x.activities.length > 1 && <p className="mb-3 font-semibold text-navy-500">Step {step + 1} of {x.activities.length}: {act.title}</p>}
      {!me && isTeacher && <p className="mb-4"><Pill tone="sun">Teacher preview — answers are not saved</Pill></p>}
      <Card className="p-5 sm:p-7">
        <ActivityView key={act.id} activity={act} onAnswer={onAnswer} onDone={onDone} />
      </Card>
      {isTeacher && showAnswers && <div className="mt-4"><AnswerKey activity={act} /></div>}
    </div>
  );
}

/** A conversation: listen to it all (each person in their own voice), or line by line, and read along. */
function ConversationRun({ x }: { x: A2Extra }) {
  const { me, updateStudent, data } = useApp();
  const { learner: s } = useLearner();
  const [line, setLine] = useState(-1);
  const [on, setOn] = useState<'normal' | 'slow' | null>(null);
  const lines = x.lines ?? [];
  const next = nextExtra(x);
  useEffect(() => () => stopSpeaking(), []);
  const play = async (mode: 'normal' | 'slow') => {
    if (on) { stopSpeaking(); setOn(null); setLine(-1); if (on === mode) return; }
    setOn(mode);
    const finished = await speakLines(lines.map((l) => ({ speaker: l.voice, text: l.text })), { rate: mode === 'slow' ? 0.65 : data.settings.speechRate, onLine: setLine });
    setOn(null);
    setLine(-1);
    if (finished && me && !s.lessons[x.id]) updateStudent((st) => recordLesson(st, x.id, 0, 0));
  };
  const names = [...new Set(lines.map((l) => l.name))];
  return (
    <div className="mx-auto max-w-3xl">
      <ExtraHeader x={x} />
      <Card className="p-5 sm:p-7">
        {ttsSupported() && (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Button size="lg" variant={on === 'normal' ? 'accent' : 'primary'} onClick={() => play('normal')}>{on === 'normal' ? <Square size={20} /> : <Play size={20} />} {on === 'normal' ? 'Stop' : 'Listen to the conversation'}</Button>
            <Button variant={on === 'slow' ? 'accent' : 'soft'} onClick={() => play('slow')}>{on === 'slow' ? <Square size={18} /> : <Play size={18} />} {on === 'slow' ? 'Stop' : 'Slowly'}</Button>
            {s.lessons[x.id] && <Pill tone="mint"><Check size={14} /> Listened</Pill>}
          </div>
        )}
        <ol className="space-y-2">
          {lines.map((l, k) => (
            <li key={k} className={`flex items-start gap-3 rounded-2xl p-3 ${line === k ? 'bg-sun-50 ring-2 ring-sun' : names.indexOf(l.name) % 2 ? 'bg-sky-50' : 'bg-navy-50/60'}`}>
              <b className="w-24 shrink-0 text-navy">{l.name}</b>
              <span className="flex-1 text-lg text-navy">{l.text}</span>
              <AudioButton text={l.text} speaker={l.voice} size="sm" label={`Listen: ${l.text}`} />
            </li>
          ))}
        </ol>
      </Card>
      <div className="mt-4 flex flex-wrap justify-end gap-3">
        <LinkButton to="/a2/conversations" variant="soft">All conversations</LinkButton>
        {next && <LinkButton to={extraUrl(next)} variant="accent">Next conversation <ArrowRight size={18} /></LinkButton>}
      </div>
    </div>
  );
}
