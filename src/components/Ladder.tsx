// The ladder in use: where a learner is in a level (units) and which level they are on.
import { APP_NAME, LEVELS } from '../brand/brand';
import type { Course } from '../types';
import { colors, level } from '../brand/tokens';

/** One rung per unit, bottom to top, for navy backgrounds: climbed rungs in the level colour, this unit in white. */
export function UnitLadder({ course, unit, height = 200, className = '' }: { course: Course; unit: number; height?: number; className?: string }) {
  const units = LEVELS.find((l) => l.id === course)!.units;
  const step = 180 / units;
  const fill = level[course.toLowerCase() as 'a0' | 'a1' | 'a2'];
  return (
    <svg viewBox="0 0 150 200" height={height} role="img" aria-label={`You are on Unit ${unit} of ${units}`} className={className}>
      <path d="M14 196 40 4M136 196 110 4" stroke="#FFFFFF" strokeOpacity=".35" strokeWidth="5" strokeLinecap="round" />
      {Array.from({ length: units }, (_, i) => {
        const y = 188 - i * step - step / 2;
        const inset = 14 + ((196 - y) * 26) / 192 + 2;
        const here = i + 1 === unit;
        return <rect key={i} x={inset} y={y - step * 0.25} width={150 - inset * 2} height={step * 0.5} rx={step * 0.25} fill={here ? '#FFFFFF' : i + 1 < unit ? fill : colors.navy[400]} fillOpacity={i + 1 > unit ? 0.55 : 1} />;
      })}
    </svg>
  );
}

/** The level badge: always the colour of that level, with navy text. */
export function LevelBadge({ course, name = false, className = '' }: { course: Course; name?: boolean; className?: string }) {
  const l = LEVELS.find((x) => x.id === course)!;
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-display text-sm font-bold text-navy ${l.bg} ${className}`}>{l.id}{name && <span className="font-normal">{l.name}</span>}</span>;
}

/** The levels of the app as rungs, highest on top, with "you are here". */
export function LevelLadder({ course }: { course: Course }) {
  const at = LEVELS.findIndex((l) => l.id === course);
  return (
    <ol className="flex flex-col-reverse gap-2" aria-label={`${APP_NAME} levels`}>
      {LEVELS.map((l, i) => (
        <li key={l.id} aria-current={i === at ? 'step' : undefined} style={{ marginInline: `${i * 4}%` }}
          className={`flex min-h-[44px] items-center justify-between gap-2 rounded-xl px-4 font-display text-navy ${i <= at ? l.bg : 'border-2 border-dashed border-navy-100'}`}>
          <span><b>{l.id}</b> {l.name}</span>
          {i === at && <span className="text-sm font-bold">You are here</span>}
        </li>
      ))}
    </ol>
  );
}
