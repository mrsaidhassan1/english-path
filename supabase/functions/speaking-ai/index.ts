// Sullam English · Edge Function "speaking-ai": the AI speaking Teacher, Grader and AI Student partner
// for the A2 KET-style Speaking Exams.
//
// Deploy: Supabase → Edge Functions → Deploy a new function → Via Editor → name "speaking-ai" → paste this
// file → Deploy. Keep "Verify JWT" on. Then Edge Functions → Secrets → add ANTHROPIC_API_KEY.
// Database: run supabase/phase7_speaking_ai.sql once (daily limits per learner).
//
// The Anthropic key never reaches the browser. Only a learner who has joined a class online (or staff) may call.
// Claude cannot hear audio: the browser turns speech into text first, so feedback and grades cover grammar,
// vocabulary and interaction, never pronunciation.
//
//   { action: 'turn',  mode: 'teacher' | 'partner', exam, history, answer }
//        → { feedback: { good, fix, better }, partner? }       Claude Haiku 5.5 (many short turns)
//   { action: 'grade', exam, history }
//        → { grammarVocabulary, interactiveCommunication, globalAchievement (each { band 0-5, reason }),
//            strengths[], nextSteps[], summary }   Claude Opus 5.5
//        Criteria and bands follow the A2 KET Speaking assessment scales (A2 Key Handbook for Teachers,
//        Cambridge English), described here in our own words. Pronunciation is left to the teacher.
import Anthropic from 'npm:@anthropic-ai/sdk';
import { createClient } from 'npm:@supabase/supabase-js@2';

const ALLOWED = ['https://mrsaidhassan1.github.io', 'https://khutwa-english.vercel.app', 'https://sullamenglish.vercel.app', 'http://localhost:5173', 'http://127.0.0.1:5173'];
const TURN_MODEL = 'claude-haiku-5-5';
const GRADE_MODEL = 'claude-opus-5-5';
const LIMITS = { turn: 300, grade: 30 }; // per learner per day (see phase7_speaking_ai.sql)
const MAX_TEXT = 600; // characters per spoken answer
const MAX_TURNS = 40;

function cors(req: Request) {
  const origin = req.headers.get('Origin') ?? '';
  return {
    'Access-Control-Allow-Origin': ALLOWED.includes(origin) ? origin : ALLOWED[0],
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

interface Exam { title: string; theme: string; pictures: string[]; questions: string[]; phrases: string[] }
interface Line { who: 'examiner' | 'student' | 'partner'; text: string }

const clip = (s: unknown, n = MAX_TEXT) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
function cleanExam(x: any): Exam {
  const list = (v: unknown, n: number) => (Array.isArray(v) ? v : []).slice(0, n).map((s) => clip(s, 200)).filter(Boolean);
  return { title: clip(x?.title, 120), theme: clip(x?.theme, 120), pictures: list(x?.pictures, 8), questions: list(x?.questions, 8), phrases: list(x?.phrases, 10) };
}
function cleanHistory(x: unknown): Line[] {
  return (Array.isArray(x) ? x : []).slice(-MAX_TURNS).map((l: any) => ({ who: ['examiner', 'student', 'partner'].includes(l?.who) ? l.who : 'student', text: clip(l?.text) })).filter((l) => l.text);
}
const transcript = (h: Line[]) => h.map((l) => `${l.who.toUpperCase()}: ${l.text}`).join('\n') || '(nothing yet)';

const SHARED = `You work inside Sullam English, an English course for adult learners in Saudi Arabia at CEFR A2.
The learner is practising an A2 KET-style Speaking exam. Part 1: the examiner asks personal questions.
Part 2: two candidates talk together about a picture card and say what they like and why.
The learner's words come from speech-to-text, so ignore spelling and punctuation, and never comment on pronunciation.
Keep every sentence you write at A2 level: short, common words, present and past simple, no idioms.
Stay on the exam topic. Keep the content respectful of Saudi and Islamic culture. Never ask for personal data
such as full names, phone numbers or addresses.`;

const TURN_SCHEMA = {
  type: 'object', additionalProperties: false, required: ['good', 'fix', 'better', 'partner'],
  properties: {
    good: { type: 'string', description: 'One short sentence: what the learner did well.' },
    fix: { type: 'string', description: 'One short sentence: the most important mistake and its correction, or "" if none.' },
    better: { type: 'string', description: "The learner's answer said again in correct, natural A2 English (max 2 sentences)." },
    partner: { type: 'string', description: 'Partner mode: the AI student\'s next turn (1-2 short sentences ending with a question to the learner). Teacher mode: "".' },
  },
};

const BAND = {
  type: 'object', additionalProperties: false, required: ['band', 'reason'],
  properties: {
    band: { type: 'integer', minimum: 0, maximum: 5 },
    reason: { type: 'string', description: 'One short sentence for the learner, quoting their own words as evidence.' },
  },
};
const GRADE_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['grammarVocabulary', 'interactiveCommunication', 'globalAchievement', 'strengths', 'nextSteps', 'summary'],
  properties: {
    grammarVocabulary: BAND, interactiveCommunication: BAND, globalAchievement: BAND,
    strengths: { type: 'array', items: { type: 'string' } },
    nextSteps: { type: 'array', items: { type: 'string' } },
    summary: { type: 'string' },
  },
};

// The A2 KET Speaking criteria (A2 Key Handbook for Teachers, Cambridge English), in our own words.
// Bands 5, 3 and 1 are described; 4 sits between 3 and 5, 2 between 1 and 3, and 0 is below 1.
const RUBRIC = `Grade with the three criteria below, each on bands 0-5.
Bands 5, 3 and 1 are described. Give 4 when the performance has features of both 3 and 5, 2 when it has
features of both 1 and 3, and 0 when it is weaker than 1. Band 3 is a solid A2 performance.

GRAMMAR AND VOCABULARY
- 5: good control of simple grammar (words, phrases, basic tenses, simple clauses); a range of suitable words
     for everyday situations.
- 3: enough control of simple grammar to communicate; suitable words for everyday situations.
- 1: controls only a few simple forms; mostly single words and short memorised phrases.
"Suitable" means the words fit the situation (e.g. "heavy rain", not "big rain"). At A2, learners may control
only the simplest forms of a structure. Do not penalise false starts, unfinished sentences, short answers or
self-correction when the meaning gets across.

INTERACTIVE COMMUNICATION
- 5: keeps simple exchanges going and needs very little help.
- 3: keeps simple exchanges going with some difficulty and needs some help.
- 1: finds it very hard to keep even simple exchanges going and needs a lot of help.
Look for: answering what was asked, saying more than the minimum, giving a reason, reacting to what the
partner said, and asking the partner a question (e.g. "What about you?", "Why?"). Help includes the examiner or
partner repeating or rephrasing a question, or giving the learner a word.

GLOBAL ACHIEVEMENT (the whole task, across Part 1 and Part 2)
- 5: deals with everyday communication despite some hesitation; makes longer utterances, but complex language
     appears only in well-practised phrases.
- 3: gets basic meaning across in very familiar everyday situations; utterances are mostly very short (words or
     phrases) with frequent hesitation.
- 1: has difficulty getting basic meaning across even in very familiar situations; isolated words or short
     phrases with frequent hesitation.

Grade the learner's own performance, not in comparison with the partner. Judge across all parts together.
You see a speech-to-text transcript: you cannot hear sounds, stress, intonation or pauses, so do NOT grade
pronunciation, and judge hesitation only from what the transcript shows (fillers, repeated starts, very short
or missing answers). If there is too little speech to judge a criterion, give the band the evidence supports
and say so in its reason.`;

Deno.serve(async (req) => {
  const headers = cors(req);
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...headers, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response('ok', { headers });
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  try {
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
    const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
    const { data: { user } } = await admin.auth.getUser(token);
    if (!user) return json({ error: 'not signed in' }, 401);
    // a learner who has joined a class, or a staff member
    const { data: learner } = await admin.from('students').select('id').eq('id', user.id).maybeSingle();
    const { data: staff } = learner ? { data: null } : await admin.from('staff').select('status').eq('user_id', user.id).maybeSingle();
    if (!learner && staff?.status !== 'active') return json({ error: 'Join your class online to use AI speaking practice.' }, 403);

    const body = await req.json().catch(() => ({}));
    const action = body.action === 'grade' ? 'grade' : body.action === 'turn' ? 'turn' : null;
    if (!action) return json({ error: 'unknown action' }, 400);
    const exam = cleanExam(body.exam);
    const history = cleanHistory(body.history);
    const answer = clip(body.answer);
    // check the request before it counts against the learner's daily limit
    if (action === 'turn' && !answer) return json({ error: 'Say something first.' }, 400);
    if (action === 'grade' && !history.some((l) => l.who === 'student')) return json({ error: 'Answer some questions first.' }, 400);
    const { data: used, error: limitErr } = await admin.rpc('ai_speaking_use', { p_user: user.id, p_kind: action, p_limit: LIMITS[action] });
    if (limitErr) throw limitErr;
    if (used === false) return json({ error: 'You have used all your AI speaking practice for today. Try again tomorrow.' }, 429);
    const client = new Anthropic({ apiKey: Deno.env.get('ANTHROPIC_API_KEY')! });
    const examText = `Exam topic: ${exam.title} (picture card: ${exam.theme}: ${exam.pictures.join(', ')}).
Part 1 questions: ${exam.questions.join(' | ')}
Useful phrases for the learner: ${exam.phrases.join(' | ')}`;

    if (action === 'turn') {
      const mode = body.mode === 'partner' ? 'partner' : 'teacher';
      const role = mode === 'partner'
        ? `You are two people at once. (1) A kind English TEACHER who gives quick feedback on the learner's last answer.
(2) "Sara" or "Omar", an AI STUDENT at A2 level who is the learner's partner in Part 2. As the partner, give your own
short opinion about the pictures, react to what the learner said, and ask the learner one simple question.
Sometimes use a useful phrase from the list so the learner hears it. Never correct the learner as the partner.`
        : `You are a kind English TEACHER. Give quick feedback on the learner's last answer to the examiner's question.`;
      const msg = await client.messages.create({
        model: TURN_MODEL, max_tokens: 2000,
        output_config: { effort: 'low', format: { type: 'json_schema', schema: TURN_SCHEMA } },
        system: `${SHARED}\n\n${role}\n\nPraise real strengths only. Keep "fix" to one point, the one that matters most at A2.`,
        messages: [{ role: 'user', content: `${examText}\n\nConversation so far:\n${transcript(history)}\n\nThe learner's last answer: "${answer}"` }],
      } as any);
      if (msg.stop_reason === 'refusal') return json({ error: 'The AI could not answer that. Try saying it another way.' }, 422);
      const text = msg.content.find((b: any) => b.type === 'text') as { text: string } | undefined;
      const out = JSON.parse(text?.text ?? '{}');
      return json({ feedback: { good: out.good ?? '', fix: out.fix ?? '', better: out.better ?? '' }, partner: mode === 'partner' ? out.partner ?? '' : undefined });
    }

    // grade
    const msg = await client.beta.messages.create({
      model: GRADE_MODEL, max_tokens: 4000,
      betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
      output_config: { effort: 'medium', format: { type: 'json_schema', schema: GRADE_SCHEMA } },
      system: `${SHARED}

You are an experienced A2 KET-style speaking GRADER. Grade only what the learner (STUDENT lines) said.

${RUBRIC}

Then give 2-3 strengths and 2-3 next steps, each one short, concrete and quoting the learner's own words where
useful. "summary" = 2 short sentences for the learner. Write every reason, strength and step at A2 level.`,
      messages: [{ role: 'user', content: `${examText}\n\nFull exam transcript:\n${transcript(history)}` }],
    } as any);
    if (msg.stop_reason === 'refusal') return json({ error: 'The grader could not grade this practice.' }, 422);
    const text = msg.content.find((b: any) => b.type === 'text') as { text: string } | undefined;
    const g = JSON.parse(text?.text ?? '{}');
    return json({ grade: g });
  } catch (e) {
    console.error(e);
    if (e instanceof Anthropic.RateLimitError) return json({ error: 'The AI is busy. Wait a minute and try again.' }, 503);
    if (e instanceof Anthropic.AuthenticationError) return json({ error: 'AI speaking is not set up yet (API key).' }, 503);
    return json({ error: 'Something went wrong with AI speaking practice.' }, 500);
  }
});
