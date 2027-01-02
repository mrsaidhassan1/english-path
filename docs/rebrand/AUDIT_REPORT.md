# Rebranding audit report

2 January 2027 · branch `claude/project-thread-v7b5u8` · started from `ff63372` (`main`) · last code commit `1b66b5e`

Nothing was merged, published or deployed.

## 1. What was found before the change

"English Path" appeared on 37 lines in 29 files on `main`: page title and manifest, logo component, sign-in, backup and teacher messages, two listening papers, README, database script comments, the AI speaking prompt and five video captions. The app also had:

- the old "SH" emblem as logo, browser icon and phone icon
- the old name and emblem drawn into the five Unit 1 lesson videos (a text search cannot find this)
- no link-preview picture, and one 500 px picture as the only phone icon
- a different random colour for each A1 unit
- white text on coral buttons (3.2:1) and on green (3.5:1), below the 4.5:1 minimum
- fonts requested from Google on every visit

## 2. App structure

| Part | Where |
|---|---|
| Shell, menu, level switch | `src/App.tsx`, `src/components/Layout.tsx`, `src/hooks/useCourse.ts` |
| A1 entry points | `/lessons`, `/vocabulary`, `/grammar`, `/reading`, `/writing`, `/conversations`, `/speaking`, `/practice`, `/review`, `/exams` |
| A2 entry points | `/a2/*` (separate download): lessons, words, grammar, reading, stories, writing, conversations, speaking, practice, review, listening |
| A0 entry points | `/a0/*` (separate download) |
| Shared components | `src/components/ui.tsx`, `Logo.tsx`, `Ladder.tsx`, `activities/*` |
| Saved data | `src/lib/storage.ts` (device), `src/lib/online.ts` (Supabase) |

## 3. What changed

| Area | Change |
|---|---|
| Design system | One token file, `src/brand/tokens.ts`, feeds every class and CSS variable |
| Names | `src/brand/brand.ts` holds the app name, tagline and level names |
| Logo and icons | Ladder logo drawn in code; new browser, iPhone, Android and link-preview images |
| Fonts | Readex Pro, Figtree and Noto Sans Arabic, served with the app |
| Header | Navy, with the chosen level in its own colour and name |
| Home | A ladder with one rung for each unit of the chosen level replaces the cartoon decoration |
| My Progress | "Your ladder" shows the level the learner is on |
| Unit tiles | One colour for each level |
| Certificates | New logo and Arabic name |
| Contrast | Navy text on coral; darker green under white text |
| Footer (new) | States that the app is independent. In A2 it also says Cambridge does not run or endorse it |
| Layout | Side-scroll on phone and tablet headers fixed; certificate no longer cut off on phones |
| Video posters | New logo on the five still pictures |
| Speed | Teacher, grammar, reading and conversation pages load when first opened |
| Documents | README, `docs/brand/`, `docs/rebrand/` |

## 4. What did not change

- Lessons, questions, recordings, curriculum and unit order. In the course data only the decorative colour of each A1 unit was removed.
- Saved-data keys, lesson ids, web addresses and database structure.
- Learner avatars.
- A0, which was already in the app. It was kept because removing it would delete content.

## 5. Remaining "English Path" references

| Reference | Class | Action |
|---|---|---|
| `public/video/u1-d1…d5.mp4`: picture and voice | 1. Must replace | Hidden in the app. New render and voice needed, see issue 1 |
| `public/video/u1-d1…d5.vtt`, one line each | 1. Must replace | Captions must match the voice, so they change with the videos |
| This folder (`docs/rebrand/`) | 2. Historical documentation | Keep |
| `scripts/import_iatc_content.py` (folder on the owner's computer), `scripts/import_a0.py` (file name) | 3. Technical identifier | Keep |
| `sh-english-path/…` keys in 4 source files | 3. Technical identifier | Never rename |
| Repository name and `github.io/english-path` address (README, `Staff.tsx`, `vite.config.ts`) | 3. Technical identifier | Change with the address move |

No third-party attribution uses the old name. `src/__tests__/brand.test.ts` fails if the name comes back into the app code.

## 6. Decisions

1. **Existing brand package used.** No new logo or colours were designed.
2. **A light header becomes navy**, as the brand guidelines say.
3. **Gold stays for hints.** The guidelines keep it for exam tracks, and there are none yet.
4. **The level ramp shows real levels only.** B1 to C2 exist as tokens but are not shown.
5. **Logo drawn in code**, so it needs no image download.
6. **The AI speaking prompt was changed in the source only.** It takes effect when that function is next deployed.
