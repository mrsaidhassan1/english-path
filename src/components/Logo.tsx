// The Sullam English logo: a ladder with one rung per CEFR level, A0 at the bottom. Drawn in code, so it is sharp at
// every size and adds no image download. Master files: docs/brand/assets.
import { level, colors } from '../brand/tokens';
import { APP_NAME, APP_NAME_AR } from '../brand/brand';

export { APP_NAME, APP_NAME_AR, APP_TAGLINE, APP_TAGLINE_AR } from '../brand/brand';

const RUNGS = [level.a0, level.a1, level.a2, level.b1, level.b2, level.c1, level.c2];

/** The mark alone. `white` is the version for navy backgrounds (white rails, coral top rung). */
export function LogoMark({ size = 40, white = false, className = '' }: { size?: number; white?: boolean; className?: string }) {
  const rail = white ? '#FFFFFF' : colors.navy.DEFAULT;
  return (
    <svg viewBox="-8 0 80 80" width={size} height={size} aria-hidden="true" className={`shrink-0 select-none ${className}`}>
      <path d="M9 76 18 4M55 76 46 4" stroke={rail} strokeWidth="4" strokeLinecap="round" />
      {RUNGS.map((c, i) => {
        const inset = i * 1.3125;
        return <rect key={c} x={9.75 + inset} y={67.25 - i * 10.5} width={44.5 - inset * 2} height="5.5" rx="2.75" fill={white && i === 6 ? colors.coral.DEFAULT : c} />;
      })}
    </svg>
  );
}

/** Mark + "Sullam English" + سُلَّم, with the level beside the Arabic name when `label` is given. */
export function Logo({ size = 40, white = false, label }: { size?: number; white?: boolean; label?: string }) {
  return (
    <span className="inline-flex items-center gap-2" role="img" aria-label={label ? `${APP_NAME}, ${label}` : APP_NAME}>
      <LogoMark size={size} white={white} />
      <span className="flex flex-col whitespace-nowrap font-display" aria-hidden="true">
        <span className={`leading-tight tracking-tight ${white ? 'text-white' : 'text-navy'}`} style={{ fontSize: Math.max(15, size * 0.42) }}><b className="font-bold">Sullam</b> <span className="font-light">English</span></span>
        <span className={`flex items-center gap-2 text-sm ${white ? 'text-level-a1' : 'text-navy-400'}`}>
          <span lang="ar" className={`brand-ar ${white ? 'text-coral-300' : 'text-coral-700'}`}>{APP_NAME_AR}</span>
          {label && <span className="text-xs">{label}</span>}
        </span>
      </span>
    </span>
  );
}
