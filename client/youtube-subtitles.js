import { youtubeVideoUrl, videoDuration, TRANSCRIPTION_CHUNK, cuesToVtt } from '../lib/youtube-subtitles.js';

export function initYoutubeSubtitles({ $, api, message, getSubtitles, openSubtitleEditor }) {
  const dialog = $('av-transcribe-dialog');
  const run = $('av-transcribe-run');
  const review = $('av-transcribe-review');
  const close = $('av-transcribe-close');
  const stop = $('av-transcribe-stop');
  let job = null;
  let running = false;
  let stopped = false;

  // Same supported languages as the subtitle editor and translation control.
  $('av-transcribe-language').replaceChildren(...Array.from($('av-sub-source').options, o => o.cloneNode(true)));
  function draft() {
    const vtt = cuesToVtt(job.cues);
    const note = job.next < job.duration ? `NOTE RASCUNHO INCOMPLETO: processado até ${job.next}s de ${job.duration}s.\n\n` : 'NOTE Rascunho automático. Revise texto e sincronização antes de publicar.\n\n';
    return vtt.replace('WEBVTT\n\n', 'WEBVTT\n\n' + note);
  }
  function sync() {
    run.disabled = running || job.next >= job.duration;
    review.disabled = running || !job.cues.length;
    close.disabled = running;
    stop.disabled = !running || stopped;
    $('av-transcribe-draft').value = draft();
  }
  async function process() {
    if (running) return;
    running = true;
    stopped = false;
    sync();
    try {
      while (job.next < job.duration && !stopped) {
        const end = Math.min(job.next + TRANSCRIPTION_CHUNK, job.duration);
        message('av-transcribe-status', `Transcrevendo ${job.next}s–${end}s de ${job.duration}s. Mantenha esta janela aberta.`, 'info');
        const result = await api('/api/transcribe-video', { method: 'POST', body: JSON.stringify({ url: job.url, lang: job.code, start: job.next, end }) });
        job.cues.push(...result.cues);
        job.next = end;
        sync();
      }
      if (job.next === job.duration) message('av-transcribe-status', job.cues.length ? 'Duração informada processada desde 00:00. Revise o rascunho e confira se abrange todo o vídeo; a IA pode omitir ou errar falas e tempos.' : 'Nenhuma fala foi retornada. Confira o idioma e o acesso ao áudio; nenhuma legenda foi substituída.', job.cues.length ? 'ok' : 'error');
      else message('av-transcribe-status', 'Geração interrompida. O rascunho é parcial. Continue para processar o restante, ou revise apenas a parte disponível.', 'info');
    } catch (error) {
      message('av-transcribe-status', error.message + ' Você pode continuar do último trecho concluído. Nenhuma legenda da produção foi substituída.', 'error');
    } finally {
      running = false;
      sync();
    }
  }
  $('av-transcribe').onclick = () => {
    try {
      const url = youtubeVideoUrl($('av-form-url').value.trim());
      const duration = videoDuration($('av-transcribe-duration').value.trim());
      const select = $('av-transcribe-language');
      if (!confirm('O áudio será enviado ao Google Gemini e pode gerar cobrança na sua conta da API. Você confirma que tem autorização para processar este vídeo?')) return;
      job = { url, duration, code: select.value, label: select.selectedOptions[0].textContent, subtitles: getSubtitles(), next: 0, cues: [] };
      dialog.showModal();
      process();
    } catch (error) { message('av-status', error.message, 'error'); }
  };
  run.onclick = process;
  stop.onclick = () => {
    stopped = true;
    sync();
    message('av-transcribe-status', 'A geração vai parar após o trecho em andamento. Essa chamada ainda pode ser cobrada.', 'info');
  };
  review.onclick = async () => {
    if (running || !job.cues.length) return;
    if (job.next < job.duration && !confirm('Este rascunho está INCOMPLETO. Abrir apenas a parte transcrita para revisão?')) return;
    if (job.subtitles[job.code] && !confirm('Já existe uma legenda neste idioma. Ela só será substituída no formulário se você salvar o rascunho no editor. Continuar?')) return;
    const text = draft();
    dialog.close();
    await openSubtitleEditor(job.code, job.label, job.subtitles, text);
  };
  function dismiss() {
    if (running) { stop.click(); return; }
    if (job.cues.length && !confirm('Descartar o rascunho desta geração? Ele ainda não foi salvo na produção.')) return;
    dialog.close();
    job = null;
  }
  close.onclick = dismiss;
  dialog.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
}
