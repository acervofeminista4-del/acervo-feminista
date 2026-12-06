import { validateUpload, formatBytes } from './upload-utils.js';

export function initMediaUpload({ $, send, onUploaded, message, getCategory }) {
  const input = $('av-media-file');
  const zone = $('av-media-dropzone');
  const start = $('av-media-send');
  const clear = $('av-media-clear');
  const retry = $('av-media-retry');
  const cancel = $('av-media-cancel');
  const progress = $('av-media-progress');
  let selected = null;
  let controller = null;
  let dragDepth = 0;

  function status(text, kind = 'info') { message('av-media-status', text, kind); }
  function render() {
    $('av-media-selection').textContent = selected ? `${selected.name} · ${formatBytes(selected.size)}` : 'Nenhum arquivo selecionado.';
    start.disabled = !selected || !!controller;
    clear.disabled = !selected || !!controller;
    zone.setAttribute('aria-disabled', String(!!controller));
    zone.classList.toggle('busy', !!controller);
  }
  function validate(file) {
    const type = validateUpload(file);
    if (!/^(audio|video)\//.test(type)) throw new Error('Escolha um arquivo de vídeo ou áudio.');
    if (getCategory() === 'Áudios' && !type.startsWith('audio/')) throw new Error('Nesta categoria, escolha um arquivo de áudio ou altere a categoria para vídeo.');
    return type;
  }
  function select(files) {
    if (controller) return;
    // Canceling the system file picker leaves the previous selection unchanged.
    if (!files.length) return;
    try {
      if (files.length !== 1) throw new Error('Escolha apenas um vídeo ou áudio por produção.');
      validate(files[0]);
      selected = files[0];
      retry.classList.add('hidden');
      status('Arquivo selecionado. Clique em “Enviar mídia” para iniciar. O link atual será mantido até o envio terminar.');
    } catch (err) { status(err.message, 'error'); }
    input.value = '';
    render();
  }
  function reset() {
    if (controller) return;
    selected = null; input.value = ''; retry.classList.add('hidden');
    $('av-media-status').classList.add('hidden');
    render();
  }
  async function run() {
    if (!selected || controller) return;
    let type;
    try { type = validate(selected); } catch (err) { status(err.message, 'error'); return; }
    const file = selected;
    controller = new AbortController();
    const controls = [...$('av-form').querySelectorAll('input,button,select,textarea'), $('av-new')];
    const disabled = controls.map(control => control.disabled);
    controls.forEach(control => { control.disabled = true; });
    cancel.disabled = false;
    retry.classList.add('hidden');
    $('av-media-progress-box').classList.remove('hidden');
    progress.value = 0;
    $('av-media-progress-text').textContent = 'Preparando transferência…';
    render();
    status(`Enviando ${file.name} (${formatBytes(file.size)})…`);
    try {
      const url = await send(file, type, {
        abortSignal: controller.signal,
        onUploadProgress({ percentage }) {
          progress.value = percentage;
          $('av-media-progress-text').textContent = `${Math.round(percentage)}% transferido`;
        },
        onRegister() {
          cancel.disabled = true;
          status('Transferência concluída. Registrando o arquivo no catálogo…');
        },
      });
      onUploaded(url);
      selected = null;
      status('Mídia enviada e registrada. Clique em “Salvar e publicar” para atualizar a produção.', 'ok');
    } catch (err) {
      const canceled = controller.signal.aborted;
      const detail = /retrieve\s+(the\s+)?client token/i.test(err.message)
        ? 'Não foi possível autorizar o envio. Confira sua conexão e sua sessão; se necessário, entre novamente.'
        : err.message;
      status((canceled ? 'Envio cancelado.' : `Falha no envio: ${detail}`) + ' O link anterior foi mantido. O arquivo permanece selecionado para nova tentativa.', 'error');
      retry.classList.remove('hidden');
    } finally {
      controls.forEach((control, i) => { control.disabled = disabled[i]; });
      controller = null;
      $('av-media-progress-box').classList.add('hidden');
      render();
    }
  }
  input.onchange = event => select([...event.target.files]);
  start.onclick = run;
  retry.onclick = run;
  clear.onclick = reset;
  cancel.onclick = () => { controller?.abort(); cancel.disabled = true; };
  function isFileDrag(event) { return Array.from(event.dataTransfer?.types || []).includes('Files'); }
  ['dragenter', 'dragover'].forEach(type => zone.addEventListener(type, event => {
    if (!isFileDrag(event)) return;
    event.preventDefault();
    if (controller) { event.dataTransfer.dropEffect = 'none'; return; }
    if (type === 'dragenter') dragDepth++;
    event.dataTransfer.dropEffect = 'copy';
    zone.classList.add('over');
  }));
  zone.addEventListener('dragleave', event => {
    if (!isFileDrag(event)) return;
    event.preventDefault();
    dragDepth = Math.max(0, dragDepth - 1);
    if (!dragDepth) zone.classList.remove('over');
  });
  zone.addEventListener('drop', event => {
    if (!isFileDrag(event)) return;
    event.preventDefault(); dragDepth = 0; zone.classList.remove('over');
    select([...event.dataTransfer.files]);
  });
  render();
  return { isBusy: () => !!controller, hasSelection: () => !!selected, reset };
}
