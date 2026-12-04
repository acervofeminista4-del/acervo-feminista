export const TRANSCRIPTION_CHUNK = 180;
export const MAX_VIDEO_SECONDS = 7200;

export function youtubeVideoUrl(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Informe um link HTTPS público do YouTube.');
  const host = url.hostname;
  let id;
  if (host === 'youtu.be') id = url.pathname.slice(1);
  else if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(host)) {
    id = url.pathname === '/watch' ? url.searchParams.get('v') : url.pathname.match(/^\/(?:shorts|embed)\/([^/]+)\/?$/)?.[1];
  }
  if (!/^[\w-]{11}$/.test(id || '')) throw new Error('Informe um link válido de vídeo do YouTube.');
  // Ignore t/start: transcription always covers the timeline starting at zero.
  return 'https://www.youtube.com/watch?v=' + id;
}

export function videoDuration(value) {
  if (!/^\d{1,2}:[0-5]\d:[0-5]\d$/.test(value)) throw new Error('Informe a duração total em HH:MM:SS.');
  const seconds = value.split(':').reduce((sum, part) => sum * 60 + Number(part), 0);
  if (!seconds || seconds > MAX_VIDEO_SECONDS) throw new Error('A duração deve ser maior que zero e de até 02:00:00.');
  return seconds;
}

export function transcriptCues(text, start, end) {
  const body = JSON.parse(text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, ''));
  if (body.complete !== true || !Array.isArray(body.cues) || body.cues.length > 1000) throw new Error('Transcrição incompleta. Tente novamente.');
  let previous = -1;
  return body.cues.map((cue) => {
    if (!Number.isFinite(cue.start) || !Number.isFinite(cue.end) || cue.start < 0 || cue.end <= cue.start || cue.end > end - start || cue.start < previous || typeof cue.text !== 'string' || !cue.text.trim() || cue.text.length > 2000) throw new Error('A transcrição retornou falas ou tempos inválidos.');
    previous = cue.start;
    return { start: start + cue.start, end: start + cue.end, text: cue.text.trim().replace(/\n\s*\n/g, '\n').replace(/-->/g, '→').replace(/</g, '&lt;').replace(/>/g, '&gt;') };
  });
}

export function cuesToVtt(cues) {
  const timestamp = (seconds) => {
    const ms = Math.round(seconds * 1000);
    return [Math.floor(ms / 3600000), Math.floor(ms / 60000) % 60, Math.floor(ms / 1000) % 60].map(v => String(v).padStart(2, '0')).join(':') + '.' + String(ms % 1000).padStart(3, '0');
  };
  return 'WEBVTT\n\n' + cues.map((cue, i) => `${i + 1}\n${timestamp(cue.start)} --> ${timestamp(cue.end)}\n${cue.text}`).join('\n\n') + '\n';
}
