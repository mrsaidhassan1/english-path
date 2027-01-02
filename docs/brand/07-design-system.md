# 7. UI design system

`src/brand/tokens.ts` is the single source. `tailwind.config.js` turns it into classes and CSS variables.

| Token | Class | CSS variable |
|---|---|---|
| Colours | `bg-navy`, `text-coral-700`, `bg-level-a1` | `--color-navy`, `--color-level-a1` |
| Meaning | | `--primary`, `--secondary`, `--accent`, `--success`, `--warning`, `--error`, `--border`, `--text`, `--text-muted`, `--background` |
| Type | `font-display`, `text-2xl` | |
| Spacing | Tailwind 4-point scale, plus `touch` (44 px) | |
| Radius | `rounded-xl`, `-2xl`, `-3xl` | `--radius-xl` … |
| Shadow | `shadow-card`, `shadow-lift` | `--shadow-card` … |
| Motion | `animate-pop`, `-rise`, `-wiggle` | `--motion-fast` 150 ms, `-base` 250 ms, `-slow` 500 ms |
| Breakpoints | `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536 | |

## Components

| Component | File | Notes |
|---|---|---|
| `Button`, `LinkButton` | `components/ui.tsx` | `accent` = next step, `primary` = other main action, `success`, `outline`, `soft`, `ghost` |
| `Card`, `Pill`, `Tabs`, `Modal`, `PageHeader`, `EmptyState`, `Feedback`, `ProgressBar`, `ProgressRing`, `Stat` | `components/ui.tsx` | |
| `Logo`, `LogoMark` | `components/Logo.tsx` | `white` on navy |
| `UnitLadder`, `LevelLadder`, `LevelBadge` | `components/Ladder.tsx` | Show position, never decoration |

## Rules

- No hex colours in pages. Exceptions: the avatar artwork (`Monster.tsx`) and pure white in the logo.
- Touch targets are at least 44 px. Level buttons in the header are 36 px tall, as before.
- Animation stops when the device asks for reduced motion.
- The layout must not scroll sideways from 360 px up.
