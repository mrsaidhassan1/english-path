/** Tailwind reads every design value from src/brand/tokens.ts. Change values there, not here. */
import { fileURLToPath } from 'node:url';
import plugin from 'tailwindcss/plugin';
import { borderRadius, boxShadow, colors, cssVariables, fontFamily, fontSize, screens, spacing } from './src/brand/tokens.ts';

const here = fileURLToPath(new URL('.', import.meta.url)).replace(/\\/g, '/');

/** @type {import('tailwindcss').Config} */
export default {
  content: [`${here}index.html`, `${here}src/**/*.{ts,tsx}`],
  theme: {
    screens,
    extend: {
      colors, fontFamily, fontSize, spacing, borderRadius, boxShadow,
      keyframes: {
        pop: { '0%': { transform: 'scale(0.92)', opacity: '0' }, '100%': { transform: 'scale(1)', opacity: '1' } },
        rise: { '0%': { transform: 'translateY(8px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        wiggle: { '0%,100%': { transform: 'rotate(0)' }, '25%': { transform: 'rotate(-4deg)' }, '75%': { transform: 'rotate(4deg)' } },
      },
      animation: { pop: 'pop var(--motion-base) ease-out', rise: 'rise var(--motion-base) ease-out', wiggle: 'wiggle var(--motion-slow) ease-in-out' },
    },
  },
  plugins: [plugin(({ addBase }) => addBase({ ':root': cssVariables() }))],
};
