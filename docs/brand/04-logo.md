# 4. Logo

| File in `assets/` | Use |
|---|---|
| `lockup-horizontal-*` | Default |
| `lockup-stacked-*` | Square spaces |
| `mark-*` | Icons and avatars |
| `wordmark-english-*`, `wordmark-arabic-*` | When the mark is already nearby |

Each comes in colour (on white or paper), reverse (on navy), mono navy and mono white. All text is outlines, so no font is needed.

- **Clear space:** the height of the top three rungs (about a quarter of the mark) on every side.
- **Smallest size on screen:** mark 16 px, horizontal logo 120 px wide, stacked logo 90 px wide. Below 24 px use `public/brand/favicon.svg`, which has thicker rungs.
- **On navy:** rails are white and the top rung is coral, because a navy rung would disappear.
- **Never:** recolour one rung, stretch, add shadows or gradients, or place it on a busy photo.

In the app the logo is drawn by `src/components/Logo.tsx` (`Logo`, `LogoMark`). Do not add logo image files to pages.

| App icon | File in `public/brand/` |
|---|---|
| Browser tab | `favicon.svg`, `favicon.ico` |
| iPhone home screen | `apple-touch-icon-180.png` |
| Android home screen | `app-icon-192/512.png`, `pwa-maskable-192/512.png` |
| Link preview | `og-image.png` (1200 × 630) |
