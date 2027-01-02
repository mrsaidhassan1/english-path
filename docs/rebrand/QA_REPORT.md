# QA and regression report

2 January 2027 · production build of the rebrand branch · Chromium with Playwright, online class store switched off

## Automatic checks

| Check | Result |
|---|---|
| TypeScript | Pass |
| Production build | Pass |
| Single-file build | Pass |
| Unit tests | 134 passed, 1 skipped, 0 failed (22 files). Five are new. The skipped test was already skipped |

## Pages

| Check | Result |
|---|---|
| All 14 A1 units and every lesson and lesson step linked from them | 14 units, 914 links opened, no empty page, error or old name |
| All 14 A2 units and all 70 lesson pages | Opened, same checks, no problems |
| 35 main pages (A0, A1, A2, teacher) at 360, 390, 640, 768, 1024, 1280 and 1440 px | No side-scroll after fixes. No script errors |
| Names on buttons and links, alternative text, text contrast on those pages | One low-contrast label found and fixed. Two kinds of text were not measured: on gradients and on faded (locked) items |

A1 units 1–5 and 11–14 were opened at 1280 px and units 6–10 at 390 px. A2 lesson pages were opened at 390 px.

## Functions, on a phone-sized touch screen

| Check | Result |
|---|---|
| Join with the class code | Works |
| Lesson video (Unit 1, Lesson 1) | Played, captions present. All five videos were hidden after this test |
| Audio: A1 words, A1 conversation, A2 words, A2 listening | All four play recorded voices |
| Level switch | A1 → A2 → A1 works. The A1 menu has no A2 links |
| Progress after a reload | Kept |
| Progress saved by the old version, opened in the new one | Kept: Unit 1 showed 2/7 in both |

## Size

| | Before | After |
|---|---|---|
| Main bundle | 4,126 kB | **3,774 kB** (target 4,000 kB) |
| Main bundle, compressed | 1,042 kB | 939 kB |
| Fonts | From Google | 208 kB for all ten files, served with the app. A browser takes only what a page needs |

## Not tested

- **Microsoft Edge, Safari, real iPhones and Android phones.** Edge uses the same engine as Chromium. Safari does not, so check an iPhone before release.
- **The online class** (staff sign-in, syncing, marking). This build had no connection to the live database. The sync code was not changed.
- **Microphone recording and AI speaking.**
- **Every recording and every A2 exercise.** A sample was played. A2 lesson pages were opened, but not each of their parts.
- **Load time on a slow phone connection.** Only file sizes were measured.
