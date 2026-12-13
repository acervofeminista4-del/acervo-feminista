import { readFile, writeFile } from 'node:fs/promises';
import { generateText, Output, jsonSchema } from 'ai';

const MODEL = 'anthropic/claude-sonnet-5.5';
const LANGS = { en: 'English', es: 'Spanish', fr: 'French' };
const OUT = new URL('../public/assets/i18n-content.json', import.meta.url);
const norm = (s) => s.replace(/\s+/g, ' ').trim();

const html = await readFile(new URL('../src/pages/index.html', import.meta.url), 'utf8');
const i18nSrc = await readFile(new URL('../public/assets/i18n.js', import.meta.url), 'utf8');

const dictLiteral = i18nSrc.slice(i18nSrc.indexOf('const T = [') + 10, i18nSrc.indexOf('\n  ];') + 4);
const dictionary = new Set(Function(`return ${dictLiteral}`)().flat().map(norm));

const start = html.indexOf('const INITIAL_ENTRIES = [');
const end = html.indexOf('\n        ];', start);
const entries = Function(`return ${html.slice(start + 'const INITIAL_ENTRIES = '.length, end + 11)}`)();

const decode = (s) =>
  s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n));

const markup = html
  .replace(/<script[\s\S]*?<\/script>/gi, '')
  .replace(/<style[\s\S]*?<\/style>/gi, '')
  .replace(/<!--[\s\S]*?-->/g, '');

const short = new Set();
const add = (s) => {
  const t = norm(decode(String(s || '')));
  if (t.length > 1 && /\p{L}{2}/u.test(t) && !dictionary.has(t)) short.add(t);
};
for (const m of markup.matchAll(/>([^<]+)</g)) add(m[1]);
for (const m of markup.matchAll(/\s(?:placeholder|aria-label|title)="([^"]+)"/g)) add(m[1]);
for (const e of entries) {
  [e.title, e.summary, e.category, e.translator, ...(e.axes || [])].forEach(add);
}
const bodies = entries.map((e) => e.body).filter(Boolean);

let cache = {};
try {
  cache = JSON.parse(await readFile(OUT, 'utf8')).strings || {};
} catch {}
const missing = (src) => Object.keys(LANGS).some((l) => !cache[src]?.[l]);

const SYSTEM =
  'You are a professional academic translator specialising in feminist theory, Marxism and social sciences. ' +
  'Translate faithfully with an editorial register. Keep proper names, book titles in their original published form when one exists, ' +
  'acronyms, numbers, symbols (·, →, +, /, &) and leading/trailing punctuation. If the source is already in the target language, return it unchanged.';

async function translateBatch(texts, lang) {
  const { output } = await generateText({
    model: MODEL,
    system: SYSTEM,
    output: Output.object({
      schema: jsonSchema({
        type: 'object',
        properties: { translations: { type: 'array', items: { type: 'string' } } },
        required: ['translations'],
        additionalProperties: false,
      }),
    }),
    prompt:
      `Translate each item of this JSON array into ${LANGS[lang]}. Return exactly ${texts.length} translations in the same order.\n\n` +
      JSON.stringify(texts),
  });
  if (output.translations.length !== texts.length) throw new Error(`Batch size mismatch for ${lang}`);
  return output.translations;
}

async function translateBody(body, lang) {
  const { text } = await generateText({
    model: MODEL,
    system: SYSTEM + ' The input is Markdown: preserve every heading, list, emphasis and link exactly, translating only the prose. Output only the translated Markdown.',
    prompt: body,
  });
  return text.trim();
}

const jobs = [];
const pending = [...short].filter(missing);
for (const lang of Object.keys(LANGS)) {
  const todo = pending.filter((s) => !cache[s]?.[lang]);
  for (let i = 0; i < todo.length; i += 40) {
    const batch = todo.slice(i, i + 40);
    jobs.push(async () => {
      const out = await translateBatch(batch, lang);
      batch.forEach((s, j) => ((cache[s] ||= {})[lang] = out[j]));
    });
  }
  for (const body of bodies.filter((b) => !cache[b]?.[lang])) {
    jobs.push(async () => {
      (cache[body] ||= {})[lang] = await translateBody(body, lang);
    });
  }
}

console.log(`${short.size} strings, ${bodies.length} bodies, ${jobs.length} jobs`);
let done = 0;
const worker = async () => {
  while (jobs.length) {
    const job = jobs.shift();
    try {
      await job();
    } catch (err) {
      console.error('job failed:', err.message);
    }
    console.log(`done ${++done}`);
  }
};
await Promise.all(Array.from({ length: 6 }, worker));

const keep = new Set([...short, ...bodies]);
const strings = Object.fromEntries(Object.entries(cache).filter(([k]) => keep.has(k)));
await writeFile(OUT, JSON.stringify({ model: MODEL, strings }));
console.log(`saved ${Object.keys(strings).length} entries`);
