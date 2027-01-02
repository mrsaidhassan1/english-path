# 8. Application naming

| Thing | Write | Not |
|---|---|---|
| Product | Sullam English | Sullam, SullamEnglish, Sullam-English |
| Level | A1 Beginner, A2 Elementary, A0 Starter | Level 1, Basic |
| Unit, lesson | Unit 3, Lesson 2 | Week 3, Day 2, Module 3 |
| Skills, in this order | Vocabulary, Reading, Writing, Listening, Speaking | |
| Phone icon | Sullam | |

Names and level labels are set in `src/brand/brand.ts`.

## Technical names that must NOT be renamed

| Name | Why |
|---|---|
| `sh-a1-english-webapp/v1` | Saved progress on learners' devices. Renaming it loses their progress |
| `sh-english-path/auth`, `/online-owner`, `/step/…`, `/home-screen-tip` | Online sign-in and place in a lesson. Renaming signs learners out |
| `a2-…`, `a0-…`, `u1-d1` … | Lesson ids in saved progress and in the database |
| `mrsaidhassan1/Sullam-English`, `…github.io/Sullam-English/` | Current repository and live address (renamed 2 Jan 2027; GitHub Pages does not redirect the old `…github.io/english-path/` link) |
| `a0-english-path-content_*.json` | Name of a source file outside the repository |
