// Teacher Dashboard → Overview → A2: the class's progress in the A2 course (Units 1–14), beside the A1 view.
// Loaded on its own (React.lazy in Teacher.tsx), so the A2 course data never joins the main bundle.
// A2 progress is stored per lesson part (a2-u{unit}-d{lesson}-{part}) in each learner's `lessons`.
import { Link } from 'react-router-dom';
import type { Student } from '../types';
import { A2_PARTS, A2_SKILLS, A2_UNITS, type A2Unit } from '../data/a2';
import { useApp } from '../store';
import { nameOf } from '../lib/classes';
import { Avatar } from './Avatar';
import { Card, Pill, ProgressBar, Stat } from './ui';
import { BarChart3, Layers, Users } from 'lucide-react';

const unitParts = (u: A2Unit) => u.lessons.flatMap((l) => l.parts);

export function a2UnitProgress(s: Student, u: A2Unit): { done: number; total: number; pct: number } {
  const parts = unitParts(u);
  const done = parts.filter((p) => !!s.lessons[p.id]).length;
  return { done, total: parts.length, pct: Math.round((done / Math.max(1, parts.length)) * 100) };
}

/** In the A2 course: chose A2 with the level switch, or has finished any A2 part. */
export const isA2Learner = (s: Student) => s.course === 'A2' || Object.keys(s.lessons).some((id) => id.startsWith('a2-'));

export function a2OverallProgress(s: Student): number {
  const done = A2_PARTS.filter((x) => !!s.lessons[x.part.id]).length;
  return Math.round((done / Math.max(1, A2_PARTS.length)) * 100);
}

/** Percentage correct per skill, from scored A2 parts only (A1 results are not mixed in). */
function a2SkillPct(st: Student[], skill: string): number | null {
  let score = 0;
  let total = 0;
  for (const s of st) for (const x of A2_PARTS) {
    if (x.part.skill !== skill) continue;
    const r = s.lessons[x.part.id];
    if (r && r.total > 0) { score += r.score; total += r.total; }
  }
  return total > 0 ? Math.round((score / total) * 100) : null;
}

export default function A2ClassOverview() {
  const { students } = useApp();
  // Only learners in the A2 course: those who chose A2 with the level switch or have done A2 work.
  const st = students.filter(isA2Learner);
  const inA2 = st.filter((s) => A2_PARTS.some((x) => !!s.lessons[x.part.id]));
  if (st.length === 0) return <Card><p className="text-lg font-bold text-navy">No A2 learners in this class yet</p><p className="mt-1 text-navy-500">Learners appear here once they switch to A2 or finish an A2 part. Switch to A1 at the top to see the A1 course.</p></Card>;
  const avg = Math.round(st.reduce((t, s) => t + a2OverallProgress(s), 0) / st.length);
  const words = A2_UNITS.reduce((t, u) => t + u.lessons.reduce((n, l) => n + l.words.length, 0), 0);
  const lessons = A2_UNITS.reduce((t, u) => t + u.lessons.length, 0);

  return (
    <div className="space-y-6">
      <Card className="border-sun/50 bg-sun-50">
        <p className="font-bold text-sun-700">A2 course: draft content, under review</p>
        <p className="mt-1 text-sm text-navy">
          The A2 units are being checked against CEFR A2 and the A2 Key format. Some lessons and topics may still change,
          so treat these figures as early data rather than a final picture of A2 progress.
        </p>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Average A2 progress" value={`${avg}%`} icon={<BarChart3 />} tone="navy" />
        <Stat label="A2 learners" value={`${st.length}/${students.length}`} sub={`${inA2.length} have finished an A2 part`} icon={<Users />} tone="mint" />
        <Stat label="A2 units" value={A2_UNITS.length} sub={`${lessons} lessons · ${A2_PARTS.length} parts`} icon={<Layers />} tone="sky" />
        <Stat label="A2 lesson words" value={words} sub="word cards across all units" icon={<Layers />} tone="sun" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-1 text-lg font-bold text-navy">A2 accuracy by skill (class)</h2>
          <p className="mb-3 text-sm text-navy-400">Correct answers in scored A2 parts only.</p>
          <ul className="space-y-3">
            {A2_SKILLS.map(({ skill, label }) => {
              const v = a2SkillPct(st, skill);
              return (
                <li key={skill}>
                  <div className="mb-1 flex justify-between font-semibold text-navy"><span>{label}</span><span>{v === null ? '—' : `${v}%`}</span></div>
                  <ProgressBar pct={v ?? 0} colour={v === null ? 'bg-navy-100' : v >= 70 ? 'bg-mint' : v >= 50 ? 'bg-sun' : 'bg-coral'} label={label} />
                </li>
              );
            })}
          </ul>
        </Card>
        <Card>
          <h2 className="mb-3 text-lg font-bold text-navy">A2 completion rate by unit</h2>
          <ul className="space-y-2">
            {A2_UNITS.map((u) => {
              const done = st.filter((s) => { const p = a2UnitProgress(s, u); return p.done === p.total; }).length;
              const started = st.filter((s) => a2UnitProgress(s, u).done > 0).length;
              return (
                <li key={u.id} className="grid grid-cols-[8rem,1fr,4.5rem] items-center gap-2 text-sm">
                  <span className="truncate font-semibold text-navy" title={u.title}>{u.n}. {u.title}</span>
                  <div className="relative h-4 overflow-hidden rounded-full bg-navy-50">
                    <div className="absolute inset-y-0 left-0 bg-sky-300" style={{ width: `${(started / st.length) * 100}%` }} />
                    <div className="absolute inset-y-0 left-0 bg-mint" style={{ width: `${(done / st.length) * 100}%` }} />
                  </div>
                  <span className="text-right text-navy-500">{Math.round((done / st.length) * 100)}%</span>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-xs text-navy-400"><span className="inline-block h-2 w-3 bg-mint" /> completed · <span className="inline-block h-2 w-3 bg-sky-300" /> started</p>
        </Card>
      </div>

      <Card className="overflow-x-auto">
        <h2 className="mb-3 text-lg font-bold text-navy">A2 progress by unit (each student)</h2>
        <table className="w-full min-w-[760px] text-sm">
          <thead><tr><th className="sticky left-0 bg-white px-2 py-2 text-left text-navy-500">Student</th>{A2_UNITS.map((u) => <th key={u.id} className="px-1 py-2 text-navy-500" title={u.title}>U{u.n}</th>)}<th className="px-2 text-navy-500">Total</th></tr></thead>
          <tbody>
            {st.map((s) => (
              <tr key={s.id} className="border-t border-navy-50">
                <td className="sticky left-0 bg-white px-2 py-1.5"><Link to={`/teacher/student/${s.id}`} className="flex items-center gap-2 font-semibold text-navy hover:underline"><Avatar student={s} size={28} /> {nameOf(s)}</Link></td>
                {A2_UNITS.map((u) => {
                  const p = a2UnitProgress(s, u).pct;
                  return <td key={u.id} className="px-1 py-1.5 text-center"><span className="inline-grid h-8 w-10 place-items-center rounded-lg text-xs font-bold" style={{ background: p === 0 ? '#F1F3F9' : p === 100 ? '#1F9D6B' : `rgba(31,157,107,${0.15 + p / 140})`, color: p >= 60 ? '#fff' : '#161E54' }}>{p ? `${p}` : '·'}</span></td>;
                })}
                <td className="px-2 text-center font-bold text-navy">{a2OverallProgress(s)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card className="overflow-x-auto">
        <h2 className="mb-1 text-lg font-bold text-navy">A2 content by unit</h2>
        <p className="mb-3 text-sm text-navy-400">What each A2 unit holds in the app today.</p>
        <table className="w-full min-w-[560px] text-sm">
          <thead><tr className="text-left text-navy-500"><th className="py-1">Unit</th><th>Lessons</th><th>Parts</th><th>Words</th>{A2_SKILLS.map((k) => <th key={k.skill}>{k.label}</th>)}</tr></thead>
          <tbody>
            {A2_UNITS.map((u) => {
              const parts = unitParts(u);
              return (
                <tr key={u.id} className="border-t border-navy-50">
                  <td className="py-1.5 font-semibold text-navy"><Link to={`/a2/${u.id}`} className="hover:underline">{u.n}. {u.title}</Link></td>
                  <td>{u.lessons.length}</td>
                  <td>{parts.length}</td>
                  <td>{u.lessons.reduce((n, l) => n + l.words.length, 0)}</td>
                  {A2_SKILLS.map((k) => { const n = parts.filter((p) => p.skill === k.skill).length; return <td key={k.skill}>{n ? n : <Pill tone="coral">0</Pill>}</td>; })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
