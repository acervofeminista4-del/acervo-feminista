const MAX_SUBTITLE_LENGTH = 600_000;

export function prepareSubtitle(text) {
  const body = String(text).replace(/\r/g, '').replace(/^\uFEFF/, '').trim();
  if (!body || body.length > MAX_SUBTITLE_LENGTH) throw new Error('Informe uma legenda com até 600.000 caracteres.');
  const vtt = (body.startsWith('WEBVTT') ? body : 'WEBVTT\n\n' + body).replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2');
  const blocks = vtt.split(/\n\s*\n/);
  if (!/^WEBVTT(?:[ \t].*)?$/.test(blocks.shift())) throw new Error('O cabeçalho deve ser WEBVTT seguido de uma linha em branco.');
  const timestamp = '(?:\\d{2,}:)?[0-5]\\d:[0-5]\\d\\.\\d{3}';
  const timing = new RegExp('^(' + timestamp + ')\\s+-->\\s+(' + timestamp + ')(?:[ \\t]+.*)?$');
  const seconds = (value) => value.split(':').reduce((total, part) => total * 60 + Number(part), 0);
  let cues = 0;
  let previousStart = -1;
  for (const block of blocks) {
    if (/^(NOTE(?:[ \t\n]|$)|STYLE(?:\n|$)|REGION(?:\n|$))/.test(block)) continue;
    const lines = block.split('\n');
    const index = lines[0]?.includes('-->') ? 0 : 1;
    const match = lines[index]?.match(timing);
    if (!match || !lines.slice(index + 1).join('\n').trim()) throw new Error(`Confira os tempos e o texto da fala ${cues + 1}. Use 00:00:01.000 --> 00:00:04.000, com uma linha em branco entre falas.`);
    const start = seconds(match[1]);
    if (seconds(match[2]) <= start || start < previousStart) throw new Error(`Tempos inválidos na fala ${cues + 1}: o fim deve vir depois do início e as falas devem estar em ordem.`);
    previousStart = start;
    cues++;
  }
  if (!cues) throw new Error('Adicione ao menos uma fala com início, fim e texto.');
  return vtt + '\n';
}

export function initSubtitleEditor({ $, putPublic, message, onSaved }) {
  const dialog = $('av-sub-editor');
  const text = $('av-sub-text');
  const save = $('av-sub-save');
  const close = $('av-sub-close');
  let current = null;
  let original = '';
  let busy = false;

  function setBusy(value) {
    busy = value;
    save.disabled = close.disabled = text.disabled = value;
  }

  function dismiss() {
    if (busy) return;
    if (text.value !== original && !confirm('Descartar as alterações desta legenda?')) return;
    dialog.close();
    current = null;
  }
  close.onclick = dismiss;
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); dismiss(); });
  save.onclick = async () => {
    if (!current || busy) return;
    try {
      const vtt = prepareSubtitle(text.value);
      setBusy(true);
      message('av-sub-editor-status', 'Salvando legenda…', 'info');
      const src = await putPublic(new Blob([vtt], { type: 'text/vtt' }), `legenda-${current.code}.vtt`, 'text/vtt');
      onSaved(current.code, src, current.subtitles);
      original = vtt;
      dialog.close();
      current = null;
      message('av-status', 'Legenda salva no formulário. Clique em “Salvar e publicar” para atualizar a produção.');
    } catch (err) {
      message('av-sub-editor-status', err.message, 'error');
    } finally { setBusy(false); }
  };

  return async function openEditor(code, label, subtitles, draft) {
    current = { code, subtitles };
    $('av-sub-editor-title').textContent = `${draft !== undefined ? 'Revisar rascunho automático' : subtitles[code] ? 'Revisar / editar' : 'Criar legenda'} — ${label}`;
    $('av-sub-editor-status').classList.add('hidden');
    text.lang = code;
    text.dir = code === 'ar' ? 'rtl' : 'ltr';
    original = text.value = '';
    dialog.showModal();
    setBusy(true);
    let loaded = false;
    try {
      if (draft !== undefined) {
        text.value = prepareSubtitle(draft);
      } else if (subtitles[code]) {
        message('av-sub-editor-status', 'Carregando legenda…', 'info');
        const response = await fetch(subtitles[code]);
        if (!response.ok) throw new Error('Não foi possível carregar a legenda. Feche e tente novamente.');
        const source = (await response.text()).replace(/\r/g, '').replace(/^\uFEFF/, '').trim();
        if (!source || source.length > MAX_SUBTITLE_LENGTH) throw new Error('A legenda está vazia ou excede 600.000 caracteres.');
        text.value = (source.startsWith('WEBVTT') ? source : 'WEBVTT\n\n' + source).replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2') + '\n';
      } else {
        text.value = 'WEBVTT\n\n00:00:00.000 --> 00:00:03.000\nEscreva a primeira fala aqui.\n';
      }
      original = draft !== undefined ? '' : text.value;
      loaded = true;
      $('av-sub-editor-status').classList.add('hidden');
    } catch (err) {
      message('av-sub-editor-status', err.message, 'error');
    } finally {
      setBusy(false);
      save.disabled = text.disabled = !loaded;
      if (loaded) text.focus();
      else close.focus();
    }
  };
}
