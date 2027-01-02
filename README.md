# Sullam English · سُلَّم

*Learn. Practise. Speak with confidence.*

*Sullam* means ladder: a structured English course where learners climb through clear levels, units and lessons, with help in Arabic.

| Level | Units |
|---|---|
| **A1 Beginner** | Units 1–14 |
| **A2 Elementary** | Units 1–14 |
| A0 Starter (first steps before A1) | Units 1–10 |

It covers self-study, teacher-led lessons, revision, vocabulary, grammar, speaking, exam practice and classroom participation.

**Brand and design system:** [`docs/brand/`](docs/brand/README.md) · **Rebrand reports:** [`docs/rebrand/`](docs/rebrand/)

Built with **React 18 + TypeScript + Tailwind CSS + Lucide icons**. It runs fully in the browser and stores data in **localStorage** on the device, so no server or account is needed.

---

## 1. Quick start

You need **Node.js 18 or newer** (Node 24 LTS is installed on this PC).

```bash
cd "Web App/sh-a1-english-webapp"
npm install
npm run dev
```

Open <http://localhost:5173>. Pick a learner card, or press **I'm the teacher**.

| Command | What it does |
|---|---|
| `npm run dev` | Development server with live reload |
| `npm run build` | Production build in `dist/` for any static host (Netlify, GitHub Pages, SharePoint, a school web server) |
| `npm run build:single` | Builds **one file**, `dist-single/index.html`, that opens with a double-click. No server is needed, so it works from a USB stick or a shared drive. |
| `npm run preview` | Serves the `dist/` build locally |
| `npm test` | Logic, classes, brand and content-integrity tests |
| `npm run import-content` | Re-imports the IATC resources (see section 5) |

**Fonts.** Readex Pro, Figtree and Noto Sans Arabic are served with the app (`src/assets/fonts`), so they also work offline.

---

## 2. First use (teacher): load FND 68 and add other classes

1. Open the app and choose **I'm the teacher**.
2. Go to **Teacher Dashboard → Classes → Import a class file** and choose `Web App/class-files/FND68.class.json`. This adds FND 68 with all 26 current students, their Student IDs, roster numbers, groups and Progress Exam 1 skill scores. The scores feed the dashboard and each learner's recommendations from day one.
3. The app also has a **Demo Class** of made-up learners. Remove it with **Settings → Remove demo class** when you're ready.
4. Optional: set a **Teacher PIN** so students on a shared device can't open the teacher area. This is a local convenience only, not real security.
5. Use **Settings → Download backup** to move everything to another device, or **Classes → Export class file** to move one class.

**Classes.** One device can hold any number of classes. The teacher switches class from the sidebar (or the dashboard header on a phone); the roster, overview, assignments, writing to mark and Classroom Mode all show the chosen class only.

- **Add another class:** Classes → Create a new class, then add pupils by name, or import a CSV (`class-files/class-template.csv`: first name, surname, Student ID, level, group).
- **Learners join themselves:** every class has a **join code** (shown on the Classes tab and the dashboard). On the sign-in screen, learners tap **New here? Join with a class code**, type the code and their name, and start. Untick "Learners can join with this code" to close a class, or press ↻ for a new code.
- **Move a learner:** open the learner's report and change **Class**. Their progress moves with them.
- **Re-importing is safe:** learners are matched by Student ID, so importing an updated class file updates names, levels and groups and adds new students without duplicates or lost progress.
- **Names:** the app shows first names, and adds the surname automatically when two learners in a class share a first name (for example the three Abdulaziz in FND 68).

Learners sign in by choosing their class and tapping their own card. On a projector, start **Classroom Mode** from the dashboard.

---

## 3. What is in the app

| Area | Highlights |
|---|---|
| **Home** | Greeting, next best lesson, Daily 5 words, quick links |
| **My Learning** | "Welcome back, Abdullah!", today's message, recommendations with reasons, weekly goal, streak, teacher tasks, Practise again list, and **My Learning Path** (completed / current / recommended next / locked / revision) |
| **Lessons** | 14 units = Weeks 1–14 of the A0 – A1 Weekly Materials. Each unit has a lesson for every class day (Sunday–Thursday: new words → grammar → sentence building → the day's reading → opposites / plurals → writing), then Conversation & listening and Check yourself. Unit goals ("In this unit… I can …"), completion screen with score, words learned, progress and next lesson |
| **Activities** | Matching, multiple choice, drag & drop (with a tap alternative), picture choice, gap-fill, sentence ordering, dialogue building, error correction, reading, listen & repeat, speaking task, writing (25 words, 3 bullets, 5-point self-check) |
| **Vocabulary** | Flashcards with picture, audio (normal and slow), Arabic, meaning and example. New / Learning / Review / Mastered status, **I know this** and **Practise again**, search, unit filters, **Daily 5 challenge**, spaced-repetition review, weekly chart and the Oxford 3000 A1 list |
| **Speaking** | 8 role plays: meeting someone, introducing yourself, ordering food or a drink, family, asking the time, directions, hobbies, daily routine. Each follows **Listen → Repeat → Record → Replay**, with sentence highlighting and slow and normal audio. Also A1 Speaking Part 1 questions. Feedback is encouraging only, with no pronunciation scoring |
| **Practice** | Grammar gym, one booster per A1 Grammar deck (1–10), a "practice focus" built from the learner's mistakes, and writing practice on 29 A1 topics |
| **Review** | A review lesson after every two units |
| **Exams** | Starting Point Check (diagnostic), ELEM-format Reading & Writing mocks (Parts 1–5 + 25-word writing), A1 Listening papers (Parts 1–3, each recording plays twice), and Speaking Part 1. Exams are timed, show **results by skill** with next steps and an answer check, and give a certificate at 60% |
| **My Progress** | Profile, level, goal, interests, skills, vocabulary mastery, difficult words, speaking confidence, grammar progress, badges and certificates |
| **Teacher Dashboard** | Class overview, progress by skill and by unit (heat map), completion rates, common grammar errors (with **Assign booster**), difficult vocabulary, speaking participation, exam performance, recommendations for each student, **assignments**, **writing to mark** with the A1 writing rubric (Content, Organisation, Language: 0–5 each, /15; the app suggests a band for each, the teacher confirms), the **content map** with sources, settings and backups. Student reports can be printed or copied |
| **Classroom Mode** | Full-screen projector view. Teacher-paced or automatic mode, lesson and question timers, pause and resume, previous and next, reveal answer, correct and incorrect feedback, participation tracker, and the **STUDENT TO ANSWER** picker |

**Student to Answer.** The picker chooses at random from learners who have answered the least this session, and never picks the same learner twice in a row. For classes with groups (FND 68's G1–G5 from the class file) it also has a **Group** mode: it picks a whole group fairly (every group gets a turn before any group goes twice) and shows its members with their roles (⭐ Leader, 🤝 Assistant, Middle, 🌱 Support). **Pick one student from G4** chooses fairly inside that group, and **From: G1…G5** limits student picks to one group. A picked student's pair partner is shown so you can say “ask your partner”. Every **Correct** adds a **team point** to the group; the participation strip shows the class by group with team points, and the end screen shows the winning team. It shows who has already answered, lets you choose a learner manually, and suggests a question type based on that learner's weak area. You can mark the answer correct or "try again". Keyboard shortcuts in Classroom Mode: ← → change question, Space reveals the answer, S opens the picker, P pauses.

**Badges.** First Lesson, Vocabulary Star, Brave Speaker, Five-Day Streak, Unit Master.

---

## 4. Branding and privacy rules (built in)

- Names, level labels and the tagline are set in `src/brand/brand.ts`. Colours, type, radii and shadows are set in `src/brand/tokens.ts`. The rules are in [`docs/brand/`](docs/brand/README.md).
- The teacher's personal name must not appear in the app. The main importers replace it, and a test checks the A1 course data. Known gaps are in [`docs/rebrand/OUTSTANDING_ISSUES.md`](docs/rebrand/OUTSTANDING_ISSUES.md).
- Never rename the saved-data keys that start with `sh-`: learners would lose their progress.
- Certificates show the logo mark, "Sullam English", the learner's first name, the achievement and the date. The signature line says only "Teacher".
- **Privacy.** Learner names, photos and results stay in this browser's localStorage. Voice recordings are kept in memory only: they are never saved or uploaded. Photos are resized to 256 px before they are saved. Class files with real names and IDs live in `Web App/class-files/`, **outside** the app folder, so they are never built into `dist/` or `dist-single/`. Load them through the Classes tab on each device, and don't upload them to the internet.
- **Cultural sensitivity.** Content follows IATC QF 05. The importer skips any item that mentions an "avoid" topic, and a test checks the whole app for them.

---

## 5. Content from the IATC English resources

`scripts/import_iatc_content.py` reads the structured sources that already build the FND 68 Word, PDF and PowerPoint materials, and writes `src/data/generated/iatc-content.json`:

| Source (in `IATC English/tools/`) | Used for |
|---|---|
| `weekly-pack/content/week1–8.json` | 975 words with Arabic, meanings and examples · daily lessons, grammar rules and practice · readings · opposites · plurals · writing tasks · 7 Thursday mocks |
| `weekly-pack/content/readings/week1–8.json` | The official Week 1–8 reading handouts (Sun–Thu, aligned to New Headway Beginner Units 1–8): reading, key words, questions, True/False, opposites, plurals, writing task. These drive the units. |
| `weekly-pack/content/topic-words/a1_topics.txt` | 29 A1 vocabulary topics with writing frames (from *A1 Vocabulary Topics*) |
| `weekly-pack/content/oxford3000_A1.txt` | The Oxford 3000 A1 headwords (tags and list) |
| `grammar-deck/content/grammar1–10.json` | A1 Grammar 1–10 explanations, tables, examples and practice |
| `skills-pack/content/w1–8.json` | 39 conversations, 39 listening tasks, 39 speaking tasks |
| `listening-exam/content/w5d1–5.json` | A1 Listening practice exams |
| `A1 Exam/A1 Speaking Exam/…Question_Bank.docx` | Speaking Part 1 questions (curated into `src/data/speaking.ts`) |

Every imported item keeps a **source reference**: the file, the location inside it and the matching classroom document. Teachers see these in **Teacher Dashboard → Content map**, which also shows each item's CEFR level, topic, grammar point, vocabulary theme, skill, unit and lesson/revision/exam status, and on unit pages. See `docs/CONTENT_MAP.md` for the full map.

**Not imported.** Scanned coursebook PDFs (Headway, English Unlimited) are not used, for copyright reasons. Headway Beginner only guided the order of topics. Every explanation and activity is either original or comes from your own IATC materials.

To refresh after editing a source:

```bash
npm run import-content
```

---

## 6. Course structure: Units 1–14 = Weeks 1–14

The course follows the class: **Unit N = Week N** of `FND68/CLass FND 68/A0 - A1 Resources/A0 - A1 Weekly Materials/`, which is aligned to **New Headway Beginner Unit N**. Units are A0 (1–2), A0–A1 (3–5) and A1 (6–14).

| Unit | Week | Title | Focus |
|---|---|---|---|
| 1 | 1 | Hello! | I'm • my / your • a / an • plurals |
| 2 | 2 | Your World | he / she • his / her • Where … from? • numbers 11–30 |
| 3 | 3 | All About You | jobs • am / is / are: negatives and questions |
| 4 | 4 | Family and Friends | our / their • possessive 's • has / have |
| 5 | 5 | The Way I Live | Present Simple I / you / we / they • a / an • prices |
| 6 | 6 | Every Day | the time • Present Simple he / she • always / never |
| 7 | 7 | My Favourites | question words • this / that • Can I …? • me / him / them |
| 8 | 8 | Where I Live | There is / are • prepositions • some / any • directions |
| 9 | 9 | Times Past | was / were born • dates • Past Simple irregular |
| 10 | 10 | We Had a Great Time! | Past Simple regular and irregular • Did you …? • sport and sightseeing |
| 11 | 11 | I Can Do That! | can / can't • adverbs • adjective + noun • everyday problems |
| 12 | 12 | Please and Thank You | I'd like • some / any • in a restaurant • signs |
| 13 | 13 | Here and Now | colours and clothes • Present Continuous • opposite verbs • What's the matter? |
| 14 | 14 | It's Time to Go! | transport • going to • grammar revision • social expressions |

Each unit has:

- **Five day lessons (Sunday–Thursday).** Each one uses that day's handout and deck: the day's words (cards, matching, pictures), the grammar box and practice from the lesson slides, sentence building, the reading with True/False and comprehension questions, opposites and plurals, and the 25-word writing task.
- **Conversation & listening.** From the unit's own week in the Conversations / Listening / Speaking pack (`tools/skills-pack/content/wN.json`, Headway-aligned since Oct 2026): Sunday's conversation (listen, then build it), Monday's listening with its questions, listen-and-repeat, and Sunday's Speaking Part 1 questions with Arabic and a model answer.
- **Check yourself.** Ten questions: grammar from the week, word meanings and listening.

After every two units (2, 4, 6 … 14) there is a review.

Everything is generated from the weekly source files by `scripts/import_iatc_content.py` (the `units` block). `src/data/modules/units.ts` only holds each unit's title, Arabic goals and chosen conversation / listening. To add Week 15, add `week15.json` and `readings/week15.json` (and `skills-pack/content/w15.json`) to the packs. The importer finds every week that has both files. Then add a `UNIT_CFG` entry (title, Arabic title and goals, icon, colour, grammar points) and re-run `npm run import-content` and the voice recording. Week 1's deck has four days (Mon–Thu) for five readings (Sun–Thu), so the importer maps them with `W1_DECK`.

Grammar points are tracked with the keys in `src/data/grammarKeys.ts`. Each key links to an A1 Grammar deck, so repeated mistakes, for example with *am / is / are*, lead to a targeted booster.

**Pictures.** Vocabulary cards use emoji so the app stays light and works offline. To use a real picture, put `public/images/vocab/<word-id>.png` in place and add the id to `PHOTO_IDS` in `src/data/images.ts`.

---

## 7. Adding secure accounts and cloud storage later

All data goes through one interface, `DataStore` in `src/lib/storage.ts`, with `load()`, `save()` and `reset()`. Today it is `localStore` (localStorage). To move to the cloud:

1. Add an authentication provider (for example Microsoft Entra ID, Firebase Auth or Supabase Auth) and replace the card-tap sign-in in `src/pages/Welcome.tsx` with real sign-in.
2. Write an `apiStore` that loads and saves `AppData`, or better, each `Student` record, to your backend. Pass it in with `<AppProvider store={apiStore}>`.
3. Keep the teacher role on the server side. The local PIN is not security.
4. Store photos in private object storage rather than as data URLs.

The data model (`src/types.ts`) already separates students, assignments, writing submissions and settings, so it maps directly onto database tables.

---

## 7a. Online class (GitHub Pages + Supabase)

**Live app:** https://mrsaidhassan1.github.io/Sullam-English/ (GitHub repository `mrsaidhassan1/Sullam-English`). Every push to `main` is built, tested and published by `.github/workflows/deploy.yml`.

With an online class store, learners' work reaches the teacher from their own phones:

- **Learners** open the link, tap *Join with the class code*, type **FND68-SH** and their name. The phone signs in anonymously (no password) and sends their progress and writing online automatically. A chip in the top bar shows *Saved online* or *Saved on this phone* (offline; it is sent later).
- **Teacher**: on the welcome screen choose *I'm the teacher* and sign in with email and password (the online version has no PIN: teacher mode needs a real staff login, checked again every time the app opens). Then *Teacher Dashboard → Online class → Load the class now* to bring every learner's progress and writing into the dashboard. Learners from the class file are linked by name. Marks saved in *Writing* go back to the learner's phone (*Progress → My writing*).
- **Staff roles** (`supabase/phase1_roles.sql`): **Admin** sees and manages every class; **Teacher** (class owner or teacher) reads and marks their own classes; **Observer** reads a class, its answers and student work but cannot mark. Suspended staff have no access. The server records who marked each piece of writing (`marked_by`). Students are unchanged.
- **Staff tab** (Admin only; `supabase/phase3_staff.sql` + Edge Function `supabase/functions/staff-admin`): add a teacher by email (a new login gets a temporary password, shown once, with a ready-made message to send; an existing login keeps its password), choose Admin / Teacher / Observer, put teachers in classes as owner, teacher or observer, suspend or reactivate, remove access (the login is kept but sees nothing), give a new temporary password (no email needed), and create a class with its join code. The app always keeps at least one active Admin, and an Admin cannot remove their own access. Supabase's free email service only reaches members of the Supabase organisation, which is why passwords are handed over by the Admin.
- **All classes and tasks online** (`supabase/phase4_classes.sql`): the **All classes** tab lists every class a staff member can see (the Admin: all) with its teachers, learners, how many were active this week, writing to mark and tasks; the Admin or class owner can rename a class and open or close joining. Tasks made in **Assign** (or from a lesson or exam preview) are saved online and reach learners' own phones (the whole class, or chosen learners who have joined online); phones check for tasks when the app opens, every 5 minutes and when it comes back on screen. Teachers see who has finished from the learners' progress after **Load the class now**. Each marked piece of writing shows who marked it.
- **Data care** (`supabase/phase5_data.sql`): **Settings → Export** saves a class report (one row per learner) and all writing as CSV files that open in Excel (on the teacher's laptop only: they contain names). **Delete student** on a learner's page also removes him online when you teach the class (his writing goes with him). A learner who joined online under a different spelling can be **linked to his roster card** (his online progress and writing move onto the card). **All classes → Archive** makes a class read-only at the end of term (no joining, marking or new tasks; bring it back any time); an archived class can then be **cleared** of its learners for a new group (two confirmations; export first). The **Staff → Activity log** (Admins only) lists changes to staff, classes, tasks and learners joining or being removed. A scheduled GitHub job (`.github/workflows/keep-awake.yml`) pings the online store every 3 days so the free project does not pause in the holidays.
- **Restore codes** (`supabase/phase6_restore.sql`): some browsers forget a website's saved data (private mode, the browsers inside Instagram / TikTok / Snapchat, Safari after 7 days unused), so a learner may start at 0 and join again as a new person. Every learner has a 4-character restore code (on Home until he says he has saved it, always on My Progress; teachers see all codes in Online class and on each learner's page). When a name that already has a record joins on a phone that does not remember him, the app asks for the code and brings back his lessons, words, exams and writing. 8 wrong codes per hour at most; a phone that belongs to another learner cannot take a record. The app also asks the browser to keep its data, warns inside in-app browsers or when saving is blocked, and shows iPhone users how to add it to the home screen.
- **Teacher preview** (Admin, Teacher and Observer; offline copies: the teacher): every lesson has a preview bar to open any step without doing the ones before (also from the unit page, or a link ending `?a=3`), **Show answers** (on by default; remembered per device) with the answers under each step, **Show to class** (full-screen projector view; answers stay hidden until *Reveal answers*; ← → keys), **View as student** (the app exactly as a new learner sees it, locks included, nothing saved; a yellow bar leads back), and **Assign** (not for Observers). Exams have a full answer key with the recordings written out, the answer under each question during a preview, and **Assign**. Assignments are also sent to learners' own phones online (see All classes and tasks online).
- **Privacy**: names typed by learners, their progress and writing are stored in the Supabase project. Row-level security lets a phone read only its own rows, and only the teacher's login reads the class (`supabase/setup.sql`). No IATC IDs, photos or class-file data are sent. One phone = one online learner.

**Set up once:**

1. Create a free project at supabase.com.
2. In **SQL Editor**, run `supabase/setup.sql`.
3. In **Authentication → Sign In / Providers**, turn on **Allow anonymous sign-ins**.
4. In **Authentication → Users → Invite user**, invite the teacher's email. Accept the email and set a password.
5. Run the last line of `setup.sql` with that email. It connects the teacher to FND68-SH.
6. In **SQL Editor**, run `supabase/phase1_roles.sql` with the admin's email in place of `ADMIN-EMAIL-HERE`. It adds the staff roles and makes that login the Admin and owner of FND68-SH.
7. Leave **Allow new users to sign up** ON: learners join with anonymous sign-ins, which that switch can also block. It is safe: a login that is not in the `staff` table sees nothing and cannot open teacher mode.
8. In GitHub, go to **Settings → Secrets and variables → Actions → Variables** and add `SUPABASE_URL` (Project URL) and `SUPABASE_ANON_KEY` (the anon public key, found in Supabase Settings → API). Re-run the deploy workflow.

Without those two variables the app works exactly as before, saving on each device only. The claude.ai copy always works that way.

## 8. Natural voices (OpenVox / Kokoro)

Almost everything the app says uses real recorded voices, made offline on this PC with the Kokoro voices that **OpenVox – Local Voice AI** installed:

- **Speaking:** every unit conversation and listening script, all 8 role plays, listen-and-repeat lines, model answers, useful phrases, Speaking Part 1 questions.
- **Vocabulary:** all ~1,075 words and their example sentences, plus the Oxford 3000 A1 headwords.
- **Grammar:** every example in the grammar panels, every sentence in the A1 Grammar decks (boosters), and the sentence-order answers.
- **Readings:** all 70 Week 1–14 reading texts (one per class day) and the exam reading texts (Reading Part 1 emails and the diagnostic). A teacher setting turns the exam Listen buttons off for real exam conditions.
- **Listening exams:** all 5 papers, each speaker in the same voice as the class MP3s (the exam's own cast).

Each person in a dialogue has their own voice (teachers, officers and shop staff a deeper voice; students two lighter voices). Spelled names (B-A-D-E-R), phone numbers, abbreviations (IATC, FND, TV) and words like "a.m.", "OK", "Mr" are rewritten so the voice reads them the way people say them. Short lines are packed into one MP3 per dialogue, activity or group of 30 words; the app plays just the part it needs.

To re-record after changing any of those texts:

```bash
npx vite-node scripts/audio-requests.ts
```
```bash
"%LOCALAPPDATA%\OpenVox - Local Voice AI\py\c\python.exe" scripts/build_voices.py
```

Clips are cached, so only new or changed lines are recorded. Files go to `public/audio/` and `src/data/generated/audio-manifest.json`. Anything without a recording still uses the browser voice. The single-file build puts the clips in `dist-single/audio/`: keep that folder next to `index.html`.

## 9. Browser support and fallbacks

- **Audio** uses the recorded voices above where they exist, otherwise the browser's built-in voices (Web Speech API), at normal and slow speed. If the browser has no speech support, the app says so and shows the transcript. Voice quality depends on the device. Chrome and Edge on Windows have good English voices.
- **Recording** uses the microphone (MediaRecorder). If it isn't supported or is blocked, learners see a clear note and practise aloud instead.
- **Accessibility:** touch targets of at least 44 px, keyboard navigation with visible focus, a skip link, ARIA labels, transcripts for all audio, a tap alternative to drag and drop, and reduced motion respected. The design is mobile-first and projector-friendly.

---

## 10. Folder structure

```
sh-a1-english-webapp/
├─ scripts/import_iatc_content.py   IATC → app content importer
├─ docs/CONTENT_MAP.md              Content map (sources → units)
├─ docs/brand/, docs/rebrand/       brand guide, rebrand reports
├─ public/                          audio, video, web manifest; brand/ = app icons
├─ src/
│  ├─ brand/                        design tokens, names and levels
│  ├─ assets/fonts/                 brand fonts and licences
│  ├─ data/
│  │  ├─ generated/iatc-content.json  imported IATC content (do not edit)
│  │  ├─ modules/                   units.ts (Units 1–14 = Weeks 1–14), builder helpers, reviews
│  │  ├─ content.ts  exams.ts  speaking.ts  images.ts  grammarKeys.ts  contentIndex.ts
│  ├─ lib/                          storage, speech, recorder, srs, recommend, learner, picker, demo, …
│  ├─ components/                   UI kit, Monster avatars, Avatar, Layout, Roster, StudentPicker,
│  │                                DialoguePlayer, Recorder, activities/*
│  ├─ pages/                        Home, MyLearning, Lessons, LessonPlayer, Vocabulary, Speaking,
│  │                                Practice (+Review), Exams, Progress (+Certificate), Teacher,
│  │                                StudentReport, Classroom, Welcome
│  ├─ store.tsx  App.tsx  types.ts
│  └─ __tests__/                    logic + content-integrity tests
```

## 11. Known limitations

- Sign-in is a local card tap, not real authentication. See section 7.
- Writing is marked with the A1 writing rubric (`FND68/CLass FND 68/A0 - A1 Resources/A1 Exam/A1 Writing Exam/A1 writing rubric.pdf`): Content, Organisation and Language, 0–5 each, /15. The app's first check is in `src/data/writingCheck.ts`:
  - **Which unit:** every weekly task (Units 1–14 = New Headway Plus Beginner Units 1–14) is matched to its own unit by its exact wording (`lookupTask`). Tasks that do not match reliably (mock exams, Practice topics, older saved writing) get a general A1 check and never a guessed unit. What each unit teaches is in `src/data/headwayWriting.ts`, read from the Student's Book PDFs (`A0 - A`1 Books/01. Headway Beginner/01–05 Book-NHWP-Beg-*.pdf`): grammar, vocabulary, the book's own writing task with its page, and common mistakes from the "Check it" exercises.
  - **Content:** each bullet point, judged by what makes it different from the other points (synonyms, plus "where / when / why / how old" evidence); writing about another topic; past instead of future (and the reverse); length. The task's model answer is used as the topic guide.
  - **Organisation:** (1) linking words, counted only once the book has used them (and → Unit 1, but → 3, also → 4, then → 6, because → 7, so → 8); in Units 1–2 short separate sentences are fine, and no linker is ever compulsory; (2) what *he / she / it / they* refer to: each one is checked against the people and things already named (or named in the task), so "My brother … She …", "My father and my brother … He …" or an opening "It is …" with nothing named are reported as unclear, and a pronoun is never counted just for being there; (3) the kind of writing: a postcard or message needs a greeting and an ending (Unit 7, p. 53), a place is described in groups (Unit 8, p. 62), a routine in time order (Unit 6), a conversation in a sensible order; (4) ideas that jump back to a point already finished. A clear, relevant text in a sensible order gets at least band 3, with or without linking words.
  - **Language:** about 20 common A1 errors plus the mistakes with each unit's language from that unit on ("I amn't", "my father name", "car German", "He goes always", "There is two", "I born", "didn't went", "can to swim", "I'd like go", "going to studying"), each with the exact words and a correction; errors per 10 words; spelling against the A1 word lists; capitals, full stops and "I". The unit's target language is reported when used, never required.
  - **Calibration:** the five marked samples in the rubric PDF come out at 15, 13, 10, 7 and 2 against the official 15, 12, 9, 4 and 2 (1.0 mark mean error). The 70 model answers average 13.8/15 with no unclear references or order warnings. Weakened versions score lower in 69–70 cases out of 70. Re-run `npx vite-node scripts/out/calibrate.ts` (local only) after any change.
  - **On screen:** students see their marks, which points they covered, and 2–4 tips in English and Arabic; their checklist before sending follows the task's unit and kind of writing (`writingChecklist`). The teacher sees the unit (or "General check"), the kind of writing, the text with the mistakes highlighted, the reason for each suggested band (including what each pronoun refers to) and a suggested comment. The marks are provisional: the teacher always decides; exam writing stays provisional until the teacher saves a mark.
- In the code, units are still called `Module` (types, routes such as `/lessons/u3`, stored progress). Only the wording on screen says Unit.
- Emoji pictures can look slightly different on Windows, Android and iOS.
