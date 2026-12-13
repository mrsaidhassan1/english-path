// Exports the graded-reader practice (the same activities the Reading page shows) for the printed readers.
//   node ./node_modules/vite-node/vite-node.mjs scripts/export_reader_activities.ts        (A1)
//   node ./node_modules/vite-node/vite-node.mjs scripts/export_reader_activities.ts a2     (A2)
// Writes reader-activities.json next to the stories in IATC English/Resources/<level>/<level> Graded_Readers/,
// read by build_graded_readers_docx.py there.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { READERS, type Reader } from '../src/data/narrators';
import { readerActivities, type ReaderSet } from '../src/data/readerActivities';
import { A2_READERS, A2_READER_SET } from '../src/data/a2/readers';

const a2 = process.argv.includes('a2');
const readers: Reader[] = a2 ? A2_READERS : READERS;
const set: ReaderSet | undefined = a2 ? A2_READER_SET : undefined;

const out = readers.map((r) => {
  const acts = readerActivities(r, set);
  const pick = <K extends (typeof acts)[number]['kind']>(k: K) => acts.find((a) => a.kind === k) as Extract<(typeof acts)[number], { kind: K }>;
  return {
    week: r.week,
    questions: pick('mcq').items.map((it) => ({ q: it.q, options: it.options, answer: it.answer })),
    match: pick('match').pairs,
    gap: pick('gap').items.map((it) => ({ text: it.text, answer: it.answer, options: it.options ?? [] })),
    talk: pick('speak').task.steps,
  };
});
const level = a2 ? 'A2' : 'A1';
const file = join(process.cwd(), '..', '..', 'IATC English', 'Resources', level, `${level} Graded_Readers`, 'reader-activities.json');
writeFileSync(file, JSON.stringify(out, null, 1));
console.log(`wrote ${file}: ${out.length} stories`);
