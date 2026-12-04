import { readFile, writeFile } from 'node:fs/promises';
import { generateText } from 'ai';
import { SUBTITLE_LANGS } from '../lib/files.js';

const MODEL = 'google/gemini-3-flash';
const BATCH = 100;
const [, , sourcePath, outPrefix, ...codes] = process.argv;
if (!sourcePath || !outPrefix || !codes.length) {
  console.error('Uso: node scripts/translate-subtitles.mjs <origem.vtt> <prefixo-de-saida> <idiomas...>');
  process.exit(1);
}

function parseVtt(text) {
  const cues = [];
  for (const block of String(text).replace(/\r/g, '').replace(/^\uFEFF/, '').split(/\n{2,}/)) {
    const lines = block.split('\n');
    const i = lines.findIndex((l) => l.includes('-->'));
    if (i === -1) continue;
    const body = lines.slice(i + 1).join('\n').trim();
    if (body) cues.push({ timing: lines[i].replace(/(\d),(\d{3})/g, '$1.$2'), body });
  }
  return cues;
}

async function translateBatch(texts, target, attempt = 1) {
  try {
    const { text } = await generateText({
      model: MODEL,
      system:
        'You translate film subtitles for a feminist encyclopedic archive. Keep meaning, tone, line breaks, proper names and any <i>/<b> tags. Reply ONLY with a JSON array of strings, same length and order as the input.',
      prompt: `Target language: ${target.label} (${target.code}).\nInput JSON array:\n${JSON.stringify(texts)}`,
    });
    const arr = JSON.parse(text.slice(text.indexOf('['), text.lastIndexOf(']') + 1));
    if (!Array.isArray(arr) || arr.length !== texts.length) throw new Error('tamanho diferente');
    return arr.map(String);
  } catch (e) {
    if (attempt >= 3) throw e;
    return translateBatch(texts, target, attempt + 1);
  }
}

const cues = parseVtt(await readFile(sourcePath, 'utf8'));
console.log(`${cues.length} falas em ${sourcePath}`);

await Promise.all(
  codes.map(async (code) => {
    const target = SUBTITLE_LANGS.find((l) => l.code === code);
    if (!target) throw new Error('Idioma inválido: ' + code);
    const out = [];
    for (let i = 0; i < cues.length; i += BATCH) {
      out.push(...(await translateBatch(cues.slice(i, i + BATCH).map((c) => c.body), target)));
    }
    const vtt = 'WEBVTT\n\n' + cues.map((c, i) => `${i + 1}\n${c.timing}\n${out[i]}`).join('\n\n') + '\n';
    await writeFile(`${outPrefix}-${code}.vtt`, vtt);
    console.log('ok', code);
  }),
);
