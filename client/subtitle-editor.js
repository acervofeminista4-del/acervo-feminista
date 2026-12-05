import { MAX_SUBTITLE_LENGTH, prepareSubtitle, parseSubtitle, subtitleCues, subtitleTimestamp, serializeSubtitle, subtitleToSrt } from './subtitle-format.js';
import { initSubtitlePlayer } from './subtitle-player.js';
export { prepareSubtitle } from './subtitle-format.js';

export function initSubtitleEditor({ $, putPublic, message, onSaved, getMediaUrl }) {
  const dialog = $('av-sub-editor');
  const text = $('av-sub-text');
  const save = $('av-sub-save');
  const close = $('av-sub-close');
  const select = $('av-sub-cue');
  const start = $('av-sub-start');
  const end = $('av-sub-end');
  const content = $('av-sub-content');
  const controls = Array.from(dialog.querySelectorAll('[data-sub-control]'));
  let current = null;
  let original = '';
  let busy = false;
  let model = null;
  let selected = 0;
  let pendingCue = false;
  const player = initSubtitlePlayer({ $, message, getCues: () => model ? subtitleCues(model) : [] });

  function setBusy(value) {
    busy = value;
    [save, close, text, ...controls].forEach(control => { control.disabled = value; });
  }
  function showError(error) { message('av-sub-editor-status', error.message, 'error'); }
  function renderCue() {
    const cues = model ? subtitleCues(model) : [];
    selected = Math.min(selected, Math.max(0, cues.length - 1));
    select.replaceChildren(...cues.map((cue, index) => {
      const option = document.createElement('option');
      option.value = index;
      option.textContent = `${index + 1} · ${subtitleTimestamp(cue.start)} · ${cue.text.slice(0, 55)}`;
      return option;
    }));
    select.value = selected;
    const cue = cues[selected];
    start.value = cue ? subtitleTimestamp(cue.start) : '';
    end.value = cue ? subtitleTimestamp(cue.end) : '';
    content.value = cue?.text || '';
    pendingCue = false;
    $('av-sub-cue-fields').disabled = !cue;
    $('av-sub-cue-count').textContent = cues.length ? `${cues.length} falas. Alterações só são publicadas ao salvar a produção.` : 'Corrija o texto completo para editar por fala.';
    player.update();
  }
  function refresh() {
    try {
      model = parseSubtitle(text.value);
      $('av-sub-editor-status').classList.add('hidden');
    } catch (error) { model = null; showError(error); }
    renderCue();
  }
  function applyCue() {
    if (!pendingCue) return true;
    try {
      // Validate the candidate before replacing the current document, retaining notes and settings.
      const candidate = parseSubtitle(text.value);
      const cue = subtitleCues(candidate)[selected];
      if (!cue) throw new Error('Selecione uma fala para editar.');
      const timePattern = /^(?:\d{2,}:)?[0-5]\d:[0-5]\d[.,]\d{3}$/;
      if (!timePattern.test(start.value) || !timePattern.test(end.value)) throw new Error('Use tempos como 00:00:01.000, com milissegundos.');
      const seconds = value => value.replace(',', '.').split(':').reduce((sum, part) => sum * 60 + Number(part), 0);
      if (!content.value.trim() || /\n\s*\n/.test(content.value)) throw new Error('Escreva uma fala sem linhas em branco no meio.');
      cue.start = seconds(start.value); cue.end = seconds(end.value); cue.text = content.value.trim();
      const vtt = prepareSubtitle(serializeSubtitle(candidate));
      text.value = vtt;
      model = parseSubtitle(vtt);
      renderCue();
      $('av-sub-editor-status').classList.add('hidden');
      return true;
    } catch (error) { showError(error); return false; }
  }
  [start, end, content].forEach(input => input.addEventListener('input', () => { pendingCue = true; }));
  $('av-sub-apply').onclick = applyCue;
  text.addEventListener('focus', () => {
    if (!applyCue()) { text.blur(); content.focus(); }
  });
  text.addEventListener('input', refresh);
  select.onchange = () => {
    const next = Number(select.value);
    if (!applyCue()) { select.value = selected; return; }
    selected = next; renderCue();
  };
  $('av-sub-add').onclick = () => {
    if (!applyCue() || !model) return;
    const cues = subtitleCues(model);
    const last = cues.at(-1);
    const from = last.end;
    model.blocks.push({ kind: 'cue', id: '', start: from, end: from + 3, text: 'Nova fala', settings: '' });
    text.value = serializeSubtitle(model);
    selected = cues.length;
    refresh(); content.focus();
  };
  $('av-sub-remove').onclick = () => {
    if (!applyCue() || !model) return;
    const cues = subtitleCues(model);
    if (cues.length === 1) return showError(new Error('Mantenha ao menos uma fala na legenda.'));
    if (!confirm('Remover esta fala do rascunho?')) return;
    model.blocks.splice(model.blocks.indexOf(cues[selected]), 1);
    text.value = serializeSubtitle(model); refresh();
  };
  $('av-sub-listen').onclick = async () => {
    if (!applyCue() || !model) return;
    try { await player.seek(subtitleCues(model)[selected].start); } catch (error) { showError(error); }
  };
  for (const [id, input] of [['av-sub-mark-start', start], ['av-sub-mark-end', end]]) {
    $(id).onclick = () => {
      try { input.value = subtitleTimestamp(player.time()); pendingCue = true; } catch (error) { showError(error); }
    };
  }
  $('av-sub-import').onchange = async event => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file || busy) return;
    if ((text.value !== original || pendingCue) && !confirm('Substituir o rascunho em edição pelo arquivo? A legenda publicada não será alterada.')) return;
    setBusy(true);
    try {
      // UTF-8 can use up to four bytes per character; reject oversized files before reading into memory.
      if (file.size > MAX_SUBTITLE_LENGTH * 4) throw new Error('Arquivo muito grande. O limite é 600.000 caracteres.');
      const vtt = prepareSubtitle(await file.text());
      text.value = vtt; selected = 0; refresh();
      message('av-sub-editor-status', 'Arquivo importado para revisão. Ainda não foi salvo nem publicado.');
    } catch (error) { showError(error); }
    finally { setBusy(false); }
  };
  function download(format) {
    if (!applyCue()) return;
    try {
      const vtt = prepareSubtitle(text.value);
      const blob = new Blob([format === 'srt' ? subtitleToSrt(vtt) : vtt], { type: format === 'srt' ? 'application/x-subrip;charset=utf-8' : 'text/vtt;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = `legenda-${current.code}.${format}`;
      document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      message('av-sub-editor-status', format === 'srt' ? 'SRT exportado. Notas e posicionamento WebVTT não fazem parte do SRT. A produção não foi alterada.' : 'WebVTT exportado. A produção não foi alterada.');
    } catch (error) { showError(error); }
  }
  $('av-sub-export-vtt').onclick = () => download('vtt');
  $('av-sub-export-srt').onclick = () => download('srt');
  function dismiss() {
    if (busy) return;
    if ((text.value !== original || pendingCue) && !confirm('Descartar as alterações desta legenda?')) return;
    dialog.close();
  }
  dialog.addEventListener('close', () => { player.destroy(); current = null; });
  close.onclick = dismiss;
  dialog.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
  save.onclick = async () => {
    if (!current || busy || !applyCue()) return;
    try {
      const vtt = prepareSubtitle(text.value);
      setBusy(true);
      message('av-sub-editor-status', 'Salvando legenda…', 'info');
      const src = await putPublic(new Blob([vtt], { type: 'text/vtt' }), `legenda-${current.code}.vtt`, 'text/vtt');
      onSaved(current.code, src, current.subtitles);
      original = vtt;
      dialog.close();
      message('av-status', 'Legenda salva no formulário. Clique em “Salvar e publicar” para atualizar a produção.');
    } catch (error) { showError(error); }
    finally { setBusy(false); }
  };

  return async function openEditor(code, label, subtitles, draft) {
    current = { code, subtitles };
    $('av-sub-editor-title').textContent = `${draft !== undefined ? 'Revisar rascunho automático' : subtitles[code] ? 'Revisar / editar' : 'Criar legenda'} — ${label}`;
    text.lang = content.lang = code;
    text.dir = content.dir = code === 'ar' ? 'rtl' : 'ltr';
    player.setSource(getMediaUrl());
    original = text.value = '';
    model = null; selected = 0; pendingCue = false;
    renderCue();
    dialog.showModal(); setBusy(true);
    let loaded = false;
    try {
      if (draft !== undefined) text.value = prepareSubtitle(draft);
      else if (subtitles[code]) {
        message('av-sub-editor-status', 'Carregando legenda…', 'info');
        const response = await fetch(subtitles[code]);
        if (!response.ok) throw new Error('Não foi possível carregar a legenda. Feche e tente novamente.');
        const source = (await response.text()).replace(/\r/g, '').replace(/^\uFEFF/, '').trim();
        if (!source || source.length > MAX_SUBTITLE_LENGTH) throw new Error('A legenda está vazia ou excede 600.000 caracteres.');
        text.value = (source.startsWith('WEBVTT') ? source : 'WEBVTT\n\n' + source).replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2') + '\n';
      } else text.value = 'WEBVTT\n\n00:00:00.000 --> 00:00:03.000\nEscreva a primeira fala aqui.\n';
      original = draft !== undefined ? '' : text.value;
      loaded = true; refresh();
    } catch (error) { showError(error); }
    finally {
      setBusy(false);
      // Import stays available after a failed fetch so a local file can replace the unavailable source.
      save.disabled = text.disabled = !loaded;
      if (loaded) content.focus(); else close.focus();
    }
  };
}
