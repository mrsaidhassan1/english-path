import { Link } from 'react-router-dom';
import { Clock, PenLine } from 'lucide-react';
import { EXAMS, examTotal } from '../data/exams';
import { useLearner } from '../hooks/useLearner';
import { PageHeader, Pill } from '../components/ui';

// A1 Writing Question Bank: 30 timed writing tasks (25 words, three points), each marked out of 15.
export function WritingPage() {
  const { learner: s } = useLearner();
  const items = EXAMS.filter((e) => e.kind === 'writing');
  return (
    <div className="space-y-7">
      <PageHeader title="Writing" ar="الكتابة" sub="30 A1 writing tasks: write 25 words and answer all three points. Marked out of 15." icon={<PenLine />} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((e) => {
          const last = [...s.exams].reverse().find((r) => r.examId === e.id);
          return (
            <Link key={e.id} to={`/exams/${e.id}`} className="flex flex-col gap-2 rounded-3xl border border-navy-100 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-coral">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-mint-50 text-mint-700"><PenLine /></span>
              <span className="text-lg font-bold text-navy">{e.title}</span>
              <span className="text-navy-500">{e.description}</span>
              <span className="mt-auto flex flex-wrap gap-2 pt-1">
                <Pill tone="grey"><Clock size={14} /> {e.minutes} min</Pill>
                <Pill tone="grey">{examTotal(e)} marks</Pill>
                {last && <Pill tone="mint">Last: {last.score}/{last.total}</Pill>}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
