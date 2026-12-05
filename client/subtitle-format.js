export const MAX_SUBTITLE_LENGTH = 600_000;
const TIMESTAMP = '(?:\\d{2,}:)?[0-5]\\d:[0-5]\\d\\.\\d{3}';
const TIMING = new RegExp('^(' + TIMESTAMP + ')\\s+-->\\s+(' + TIMESTAMP + ')([ \\t]+.*)?$');
export const subtitleSeconds = value => value.split(':').reduce((total, part) => total * 60 + Number(part), 0);

export function subtitleTimestamp(seconds) {
  const ms = Math.max(0, Math.round(seconds * 1000));
  return [Math.floor(ms / 3600000), Math.floor(ms / 60000) % 60, Math.floor(ms / 1000) % 60]
    .map(value => String(value).padStart(2, '0')).join(':') + '.' + String(ms % 1000).padStart(3, '0');
}

export function parseSubtitle(text) {
  const body = String(text).replace(/\r/g, '').replace(/^\uFEFF/, '').trim();
  if (!body || body.length > MAX_SUBTITLE_LENGTH) throw new Error('Informe uma legenda com até 600.000 caracteres.');
  const vtt = (body.startsWith('WEBVTT') ? body : 'WEBVTT\n\n' + body).replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2');
  const raw = vtt.split(/\n\s*\n/);
  const header = raw.shift();
  if (!/^WEBVTT(?:[ \t].*)?$/.test(header)) throw new Error('O cabeçalho deve ser WEBVTT seguido de uma linha em branco.');
  let count = 0;
  let previousStart = -1;
  const blocks = raw.map(block => {
    if (/^(NOTE(?:[ \t\n]|$)|STYLE(?:\n|$)|REGION(?:\n|$))/.test(block)) return { kind: 'meta', raw: block };
    const lines = block.split('\n');
    const index = lines[0]?.includes('-->') ? 0 : 1;
    const match = lines[index]?.match(TIMING);
    const content = lines.slice(index + 1).join('\n').trim();
    if (!match || !content) throw new Error(`Confira os tempos e o texto da fala ${count + 1}. Use 00:00:01.000 --> 00:00:04.000, com uma linha em branco entre falas.`);
    const start = subtitleSeconds(match[1]);
    const end = subtitleSeconds(match[2]);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start || start < previousStart) throw new Error(`Tempos inválidos na fala ${count + 1}: o fim deve vir depois do início e as falas devem estar em ordem.`);
    previousStart = start;
    count++;
    return { kind: 'cue', id: index ? lines[0] : '', start, end, text: content, settings: match[3] || '' };
  });
  if (!count) throw new Error('Adicione ao menos uma fala com início, fim e texto.');
  return { header, blocks };
}

export const subtitleCues = document => document.blocks.filter(block => block.kind === 'cue');

export function serializeSubtitle(document) {
  return document.header + '\n\n' + document.blocks.map(block => block.kind === 'meta' ? block.raw :
    (block.id ? block.id + '\n' : '') + subtitleTimestamp(block.start) + ' --> ' + subtitleTimestamp(block.end) + block.settings + '\n' + block.text
  ).join('\n\n') + '\n';
}

export function prepareSubtitle(text) {
  parseSubtitle(text);
  // Preserve the author's identifiers, cue settings, notes and formatting when using the raw editor.
  const body = String(text).replace(/\r/g, '').replace(/^\uFEFF/, '').trim();
  return (body.startsWith('WEBVTT') ? body : 'WEBVTT\n\n' + body).replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2') + '\n';
}

export function subtitleToSrt(text) {
  return subtitleCues(parseSubtitle(text)).map((cue, index) => `${index + 1}\n${subtitleTimestamp(cue.start).replace('.', ',')} --> ${subtitleTimestamp(cue.end).replace('.', ',')}\n${cue.text}`).join('\n\n') + '\n';
}
