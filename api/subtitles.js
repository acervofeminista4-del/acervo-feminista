import { generateText } from 'ai';
import { requireAdmin } from '../lib/auth.js';
import { SUBTITLE_LANGS } from '../lib/files.js';

export const config = { maxDuration: 300 };

const MODEL = 'google/gemini-3-flash';
const BATCH = 120;
const MAX_SOURCE = 600_000;

function parseVtt(text) {
  const blocks = String(text).replace(/\r/g, '').replace(/^\uFEFF/, '').split(/\n{2,}/);
  const cues = [];
  for (const block of blocks) {
    const lines = block.split('\n');
    const i = lines.findIndex((l) => l.includes('-->'));
    if (i === -1) continue;
    const timing = lines[i].replace(/(\d),(\d{3})/g, '$1.$2');
    const body = lines.slice(i + 1).join('\n').trim();
    if (body) cues.push({ timing, body });
  }
  return cues;
}

async function translateBatch(texts, target) {
  const { text } = await generateText({
    model: MODEL,
    system:
      'You translate film and lecture subtitles for a feminist encyclopedic archive. Keep meaning, tone and line breaks. Keep proper names, keep any <i>/<b> tags. Reply ONLY with a JSON array of strings, same length and order as the input.',
    prompt: `Target language: ${target.label} (${target.code}).\nInput JSON array:\n${JSON.stringify(texts)}`,
  });
  const start = text.indexOf('[');
  const end = text.lastIndexOf(']');
  const arr = JSON.parse(text.slice(start, end + 1));
  if (!Array.isArray(arr) || arr.length !== texts.length) throw new Error('Tradução incompleta.');
  return arr.map((s) => String(s));
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido.' });
  const user = await requireAdmin(req);
  if (!user) return res.status(401).json({ error: 'Acesso administrativo não autorizado.' });
  const { source, lang } = req.body || {};
  const target = SUBTITLE_LANGS.find((l) => l.code === lang);
  if (!target) return res.status(400).json({ error: 'Idioma inválido.' });
  if (typeof source !== 'string' || !source.trim() || source.length > MAX_SOURCE) return res.status(400).json({ error: 'Legenda de origem inválida ou grande demais.' });
  const cues = parseVtt(source);
  if (!cues.length) return res.status(400).json({ error: 'Não encontrei falas na legenda de origem.' });
  try {
    const out = [];
    for (let i = 0; i < cues.length; i += BATCH) {
      const slice = cues.slice(i, i + BATCH);
      out.push(...(await translateBatch(slice.map((c) => c.body), target)));
    }
    const vtt = 'WEBVTT\n\n' + cues.map((c, i) => `${i + 1}\n${c.timing}\n${out[i]}`).join('\n\n') + '\n';
    return res.status(200).json({ vtt, cues: cues.length });
  } catch (e) {
    console.error('subtitle_translate_failed', e.message);
    return res.status(502).json({ error: 'Não foi possível traduzir agora. Tente novamente.' });
  }
}
