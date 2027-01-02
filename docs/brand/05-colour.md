# 5. Colour

Values live only in `src/brand/tokens.ts`.

## Level ramp

| Level | Hex | Text on it | Contrast |
|---|---|---|---|
| A0 | `#CFF1F7` | navy | 13.0:1 |
| A1 | `#9BE3F0` | navy | 10.9:1 |
| A2 | `#5CCFE3` | navy | 8.5:1 |
| B1 (not in use) | `#2AA6C0` | navy | 5.4:1 |
| B2 (not in use) | `#2F6FA8` | white | 5.3:1 |
| C1 (not in use) | `#2D4190` | white | 9.2:1 |
| C2 (not in use) | `#161E54` | white | 15.6:1 |

## Core

| Job | Token | Hex | Rule |
|---|---|---|---|
| Primary | `navy` | `#161E54` | Text, header, sidebar |
| Secondary | `sky` | `#88E0EF` | Support panels |
| Accent | `coral` | `#FF5151` | Next step. Text on it is navy (4.9:1). White on it fails (3.2:1) |
| Accent text | `coral-700` | `#C8322F` | Coral words on white (5.3:1) |
| Success | `mint` / `mint-600` | `#1F9D6B` / `#178257` | Use `mint-600` under white text (4.8:1). White on `mint` is 3.5:1 |
| Warning, hints | `sun-50` + `sun-700` | `#FFF8E8` + `#9A6400` | 4.7:1 |
| Error | `coral-50` + `coral-700` | `#FFF1F1` + `#C8322F` | 4.8:1 |
| Border | `navy-100` | `#DCE0F3` | |
| Page | `paper` | `#F6F7FB` | Cards are white |

The target is [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/#contrast-minimum): 4.5:1 for normal text. `src/__tests__/brand.test.ts` checks these pairs.

**Difference from the brand package.** The package keeps gold for exam tracks. The app has none, and it already used the same gold (`sun`) for hints and highlights, so that use stays. If an exam track is added, give hints another colour first.
