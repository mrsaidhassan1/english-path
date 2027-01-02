// Sullam English design tokens: the ONE place where colours, type, spacing, radii, shadows, motion and breakpoints
// are set. tailwind.config.js reads this file, so every class in the app (bg-navy, rounded-2xl, shadow-card …) and
// every CSS variable (--color-navy, --radius-2xl …) comes from here. Do not write hex colours in pages.
// Source: brand guidelines v1.0 (docs/brand/).

/** Level ramp: light = early, dark = advanced. The same colour always means the same level. */
export const level = { a0: '#CFF1F7', a1: '#9BE3F0', a2: '#5CCFE3', b1: '#2AA6C0', b2: '#2F6FA8', c1: '#2D4190', c2: '#161E54' } as const;

export const colors = {
  /** Primary: ink, headers, logo rails. */
  navy: { DEFAULT: '#161E54', 50: '#EEF0FA', 100: '#DCE0F3', 200: '#B5BCE4', 300: '#8590CF', 400: '#4F5BA8', 500: '#2D387A', 600: '#161E54', 700: '#111745', 800: '#0C1033', 900: '#070A21' },
  /** Secondary: support blue, same family as the level ramp. */
  sky: { DEFAULT: '#88E0EF', 50: '#EFFBFD', 100: '#DDF6FA', 200: '#BDEEF6', 300: '#88E0EF', 400: '#4FCBE0', 500: '#25AFC7', 600: '#1A8BA0', 700: '#176F80', 800: '#155A68', 900: '#0F3F49' },
  /** Accent: the next step. Text on coral is navy (white on coral fails WCAG AA). Coral as text on white is coral-700. */
  coral: { DEFAULT: '#FF5151', 50: '#FFF1F1', 100: '#FFE0E0', 200: '#FFC2C2', 300: '#FF9494', 400: '#FF6B6B', 500: '#FF5151', 600: '#E43F3D', 700: '#C8322F', 800: '#9E2523', 900: '#6E1817' },
  /** Success: correct, done. */
  mint: { DEFAULT: '#1F9D6B', 50: '#E9F8F1', 100: '#CFF0E1', 500: '#1F9D6B', 600: '#178257', 700: '#126845' },
  /** Warning, hints and highlights. */
  sun: { DEFAULT: '#FFC14D', 50: '#FFF8E8', 100: '#FFEFC7', 500: '#FFC14D', 700: '#9A6400' },
  /** Page background. Cards are white. */
  paper: '#F6F7FB',
  level,
} as const;

/** What the colours mean. Use these when a new component needs a state. */
export const semantic = {
  primary: colors.navy.DEFAULT, secondary: colors.sky.DEFAULT, accent: colors.coral.DEFAULT, 'on-accent': colors.navy.DEFAULT,
  background: colors.paper, surface: '#FFFFFF', text: colors.navy.DEFAULT, 'text-muted': colors.navy[400],
  success: colors.mint.DEFAULT, 'success-text': colors.mint[700], warning: colors.sun.DEFAULT, 'warning-text': colors.sun[700],
  error: colors.coral[700], 'error-background': colors.coral[50], border: colors.navy[100],
} as const;

export const fontFamily = {
  display: ['"Readex Pro"', 'system-ui', 'sans-serif'],
  sans: ['Figtree', '"Segoe UI"', 'system-ui', '-apple-system', 'Roboto', 'sans-serif'],
  arabic: ['"Noto Sans Arabic"', '"Segoe UI"', 'Tahoma', 'sans-serif'],
};

/** Type scale: [size, line height]. 1rem = 17 px (set on <html>). */
export const fontSize: Record<string, [string, { lineHeight: string }]> = {
  xs: ['0.765rem', { lineHeight: '1.45' }], sm: ['0.85rem', { lineHeight: '1.45' }], base: ['1rem', { lineHeight: '1.55' }], lg: ['1.1rem', { lineHeight: '1.5' }],
  xl: ['1.2rem', { lineHeight: '1.35' }], '2xl': ['1.4rem', { lineHeight: '1.25' }], '3xl': ['1.7rem', { lineHeight: '1.2' }], '4xl': ['2.1rem', { lineHeight: '1.15' }], '5xl': ['2.75rem', { lineHeight: '1.1' }],
};

/** Spacing: Tailwind's 4-point scale (1 = 0.25rem). `touch` is the smallest size for anything a finger taps. */
export const spacing = { touch: '44px' };
export const borderRadius = { xl: '0.875rem', '2xl': '1.25rem', '3xl': '1.75rem' };
export const boxShadow = {
  card: '0 1px 2px rgba(22,30,84,0.06), 0 6px 20px -8px rgba(22,30,84,0.16)',
  lift: '0 2px 4px rgba(22,30,84,0.08), 0 16px 40px -12px rgba(22,30,84,0.28)',
};
export const motion = { fast: '150ms', base: '250ms', slow: '500ms' };
export const screens = { sm: '640px', md: '768px', lg: '1024px', xl: '1280px', '2xl': '1536px' };

/** Every token as a CSS variable, for plain CSS and SVG. */
export function cssVariables(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [name, v] of Object.entries(colors)) {
    if (typeof v === 'string') out[`--color-${name}`] = v;
    else for (const [k, hex] of Object.entries(v)) out[k === 'DEFAULT' ? `--color-${name}` : `--color-${name}-${k}`] = hex;
  }
  for (const [k, v] of Object.entries(semantic)) out[`--${k}`] = v;
  for (const [k, v] of Object.entries(borderRadius)) out[`--radius-${k}`] = v;
  for (const [k, v] of Object.entries(boxShadow)) out[`--shadow-${k}`] = v;
  for (const [k, v] of Object.entries(motion)) out[`--motion-${k}`] = v;
  return out;
}
