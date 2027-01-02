# Outstanding issues

2 January 2027. "Owner" is the person who runs Sullam English.

## Needs the owner's decision

| # | Issue | Level | What is needed |
|---|---|---|---|
| 1 | The five Unit 1 videos show and say the old name. **Hidden in the app since 2 January 2027, by the owner's choice** | Medium | Render them again with the new logo, record the opening line again and update the captions. Then remove their ids from `HIDDEN_VIDEOS` in `src/data/lessonVideos.ts`. The files are still in `public/video`, so a direct link still opens them |
| 2 | The teacher-name rule is broken in course data that is already live: 32 mentions in A1 conversations, A1 listening and A2 reading. Some are also in the recordings | High: privacy | Change the source files, import again and record the affected lines again. Older than the rebrand |
| 3 | Licensing of learning content (see below) | High | Written permission, or replacement |
| 4 | Trademark search for the name, and the web domains | High before printing or selling | Owner |
| 5 | Move from the current address to the new one | Medium | Owner approves. Set `SITE_URL` in the build so link previews use the new address |
| 6 | Publish the rebrand | | Owner approves each release |

## Technical

| # | Issue | Level |
|---|---|---|
| 7 | `npm audit` reports high-severity advisories in React Router 6 ([GHSA-2w69-qvjg-hvjx](https://github.com/advisories/GHSA-2w69-qvjg-hvjx), open redirect). Older than the rebrand. Update it as a separate change | Medium |
| 8 | A1 unit cards say "7 lessons" and the page says "five lessons" (five lessons plus conversation and check) | Low |
| 9 | Pull request 5 conflicts with `src/pages/Home.tsx`. It conflicted with `main` before this work too. Pull request 2 and the address-move branch merge cleanly | Low |
| 10 | Some pages still have more than one coral button | Low |
| 11 | The AI speaking prompt has the new name in the source, but the deployed function keeps the old one until it is deployed | Low |

## Licensing to confirm

Permission was not found in the repository for these. They are listed for review, not judged.

| Material | Where | Question |
|---|---|---|
| A1 and A2 lessons, readings, conversations, listening and exams imported from college course files | `src/data/generated/`, `public/audio/` | Who owns them, and is there written permission to publish? |
| Word list based on the Oxford 3000 | `scripts/data/`, Vocabulary page | May the list be republished? |
| A1 order of topics and writing guides follow a published coursebook | `src/data/modules/units.ts`, `src/data/headwayWriting.ts` | Is any text or exercise copied? |
| A2 tasks in the style of A2 Key | `src/data/a2/` | Are all questions original? The name must stay descriptive only |
| 210 A2 pictures | `public/a2/img/` | Where did each come from? |
| Recorded voices | `public/audio/` | Do the voice models' licences allow this use? |
