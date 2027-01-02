// The brand rules that must not slip: the name, the contrast of text on brand colours, and the icon files.
import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { colors, level } from '../brand/tokens';
import { LEVELS } from '../brand/brand';
import { MODULES } from '../data/modules';
import { A2_UNITS } from '../data/a2';
import { A0_UNITS } from '../data/a0';

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

describe('brand', () => {
  it('text on brand colours passes WCAG AA (4.5:1)', () => {
    const navy = colors.navy.DEFAULT;
    const pairs: [string, string][] = [
      [navy, colors.coral.DEFAULT], [navy, colors.coral[400]], [colors.coral[700], '#FFFFFF'], [colors.coral[700], colors.coral[50]],
      ['#FFFFFF', navy], ['#FFFFFF', colors.mint[600]], [colors.mint[700], colors.mint[50]], [colors.sun[700], colors.sun[50]],
      [colors.navy[400], '#FFFFFF'], [colors.navy[400], colors.paper], [navy, level.a0], [navy, level.a1], [navy, level.a2], [navy, level.b1],
    ];
    for (const [fg, bg] of pairs) expect(contrast(fg, bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
  });

  it('the old name is nowhere in the app, its page or its database scripts', () => {
    // "sh-english-path" (saved data) and "english-path" (repository address) are technical names and stay.
    const hits = execSync('git grep -nE "English Path|Khutwa" -- src index.html public/manifest.webmanifest supabase ":!src/__tests__/brand.test.ts" || true', { encoding: 'utf8' });
    expect(hits).toBe('');
  });

  it('every icon in the manifest and the page exists', () => {
    const manifest = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'));
    expect(manifest.name).toBe('Sullam English');
    const inPage = [...readFileSync('index.html', 'utf8').matchAll(/brand\/[\w.-]+/g)].map((m) => m[0]);
    for (const f of [...manifest.icons.map((i: { src: string }) => i.src), ...inPage]) expect(existsSync(`public/${f}`), f).toBe(true);
  });

  it('the level list matches the real courses', () => {
    expect(LEVELS.map((l) => [l.id, l.units])).toEqual([['A0', A0_UNITS.length], ['A1', MODULES.length], ['A2', A2_UNITS.length]]);
  });
});
