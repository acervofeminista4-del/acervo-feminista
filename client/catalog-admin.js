import { upload } from '@vercel/blob/client';
import { validateUpload, formatBytes } from './upload-utils.js';
import { initSubtitleEditor, prepareSubtitle } from './subtitle-editor.js';
import { initYoutubeSubtitles } from './youtube-subtitles.js';

const LANGS = [
  ['pt', 'Português'], ['en', 'English'], ['es', 'Español'], ['fr', 'Français'], ['de', 'Deutsch'], ['el', 'Ελληνικά'],
  ['ru', 'Русский'], ['ar', 'العربية'], ['hi', 'हिन्दी'], ['zh', '中文'], ['ja', '日本語'],
];
const EBOOK_TYPES = { pdf: 'application/pdf', epub: 'application/epub+zip', azw3: 'application/vnd.amazon.mobi8-ebook', mobi: 'application/x-mobipocket-ebook' };
const publicUrl = (p) => '/api/media?p=' + encodeURIComponent(p);

function safeName(name) {
  return name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/-+/g, '-').toLowerCase() || 'arquivo';
}

function imageSize(file) {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => { resolve({ width: img.naturalWidth, height: img.naturalHeight }); URL.revokeObjectURL(url); };
    img.onerror = () => { resolve({ width: null, height: null }); URL.revokeObjectURL(url); };
    img.src = url;
  });
}

export function initCatalogAdmin({ $, api, token, message, esc }) {
  async function putPublic(fileOrBlob, name, contentType, alt = '', options = {}) {
    validateUpload(fileOrBlob, contentType);
    const blob = await upload('media/public/' + safeName(name), fileOrBlob, {
      access: 'private',
      handleUploadUrl: '/api/upload-token',
      contentType,
      multipart: fileOrBlob.size > 50 * 1024 * 1024,
      abortSignal: options.abortSignal,
      onUploadProgress: options.onUploadProgress,
      headers: { Authorization: 'Bearer ' + (await token()) },
    });
    await api('/api/admin', { method: 'POST', body: JSON.stringify({ action: 'registerFile', pathname: blob.pathname, name, alt }) });
    return publicUrl(blob.pathname);
  }

  /* ---------- Audiovisual ---------- */
  let avItems = [];
  let avSubs = {};
  let avImages = [];
  const subsBox = $('av-subs');
  const openSubtitleEditor = initSubtitleEditor({
    $, putPublic, message, getMediaUrl: () => $('av-form-url').value,
    onSaved(code, src, subtitles) {
      subtitles[code] = src;
      if (subtitles === avSubs) renderSubs();
    },
  });

  initYoutubeSubtitles({ $, api, message, getSubtitles: () => avSubs, openSubtitleEditor });

  const translationTargets = new Set(LANGS.map(([code]) => code));
  $('av-sub-filter').onchange = renderSubs;
  function renderSubs() {
    const count = LANGS.filter(([code]) => avSubs[code]).length;
    $('av-sub-summary').textContent = `${count} de ${LANGS.length} idiomas com legenda. Alterações só serão publicadas ao salvar a produção.`;
    $('av-sub-targets').replaceChildren();
    LANGS.forEach(([code, label]) => {
      const item = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'checkbox'; input.value = code;
      input.disabled = !!avSubs[code]; input.checked = !input.disabled && translationTargets.has(code);
      input.onchange = () => input.checked ? translationTargets.add(code) : translationTargets.delete(code);
      item.append(input, document.createTextNode(label + (avSubs[code] ? ' (já adicionada)' : '')));
      $('av-sub-targets').append(item);
    });
    subsBox.replaceChildren();
    LANGS.forEach(([code, label]) => {
      const filter = $('av-sub-filter').value;
      if (filter === 'added' && !avSubs[code] || filter === 'missing' && avSubs[code]) return;
      const row = document.createElement('div');
      row.className = 'sub-row';
      const subtitles = avSubs;
      const has = subtitles[code];
      row.innerHTML = `<span lang="${code}"><strong>${label}</strong> <small class="muted">${code}</small></span><span class="badge${has ? '' : ' private'}">${has ? 'Adicionada' : 'Faltando'}</span>`;
      const actions = document.createElement('div');
      actions.className = 'actions';
      const pick = document.createElement('label');
      pick.className = 'btn light';
      pick.innerHTML = `Enviar .vtt/.srt<input type="file" accept=".vtt,.srt,text/vtt" class="sr-only" aria-label="Enviar legenda em ${label}">`;
      pick.querySelector('input').onchange = async (e) => {
        const f = e.target.files[0];
        if (!f) return;
        try {
          message('av-status', `Enviando legenda em ${label}…`, 'info');
          if (f.size > 2_400_000) throw new Error('A legenda deve ter até 600.000 caracteres.');
          if (subtitles[code] && !confirm(`Substituir a legenda em ${label} no formulário?`)) return;
          const vtt = prepareSubtitle(await f.text());
          subtitles[code] = await putPublic(new Blob([vtt], { type: 'text/vtt' }), `legenda-${code}.vtt`, 'text/vtt');
          message('av-status', `Legenda em ${label} adicionada. Salve a produção para publicar.`);
          if (subtitles === avSubs) renderSubs();
        } catch (err) { message('av-status', err.message, 'error'); }
      };
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'btn light';
      edit.textContent = has ? 'Revisar / editar' : 'Criar legenda';
      edit.setAttribute('aria-label', `${has ? 'Revisar / editar legenda' : 'Criar legenda'} em ${label}`);
      edit.onclick = () => openSubtitleEditor(code, label, subtitles);
      actions.append(edit, pick);
      if (has) {
        const link = document.createElement('a');
        link.className = 'btn light'; link.textContent = 'Abrir VTT';
        link.href = has; link.target = '_blank'; link.rel = 'noopener';
        actions.append(link);
        const rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'btn light';
        rm.textContent = 'Remover';
        rm.onclick = () => { if (confirm(`Remover a legenda em ${label} do formulário? A remoção só será publicada ao salvar.`)) { delete subtitles[code]; renderSubs(); } };
        actions.append(rm);
      }
      row.append(actions);
      subsBox.append(row);
    });
  }

  async function translateMissing() {
    const sourceLang = $('av-sub-source').value;
    const subtitles = avSubs;
    const src = subtitles[sourceLang];
    if (!src) return message('av-status', 'Crie ou envie primeiro a legenda no idioma de origem escolhido.', 'error');
    const missing = LANGS.filter(([c]) => !subtitles[c] && translationTargets.has(c));
    if (!missing.length) return message('av-status', 'Selecione ao menos um idioma de destino sem legenda.');
    if (!confirm(`Traduzir para ${missing.length} idioma(s) com IA? Pode haver cobrança na conta da API. Revise o resultado antes de publicar.`)) return;
    const btn = $('av-translate');
    btn.disabled = true;
    try {
      const response = await fetch(src);
      if (!response.ok) throw new Error('Não foi possível carregar a legenda de origem.');
      const source = prepareSubtitle(await response.text());
      let done = 0;
      for (const [code, label] of missing) {
        message('av-status', `Traduzindo para ${label} (${done + 1} de ${missing.length})… isso pode levar alguns minutos.`, 'info');
        const r = await api('/api/subtitles', { method: 'POST', body: JSON.stringify({ source, lang: code }) });
        if (subtitles[code]) continue;
        const vtt = prepareSubtitle(r.vtt);
        subtitles[code] = await putPublic(new Blob([vtt], { type: 'text/vtt' }), `legenda-${code}.vtt`, 'text/vtt');
        done++;
        if (subtitles === avSubs) renderSubs();
      }
      message('av-status', 'Legendas traduzidas automaticamente. Revise e salve a produção para publicar.');
    } catch (err) {
      message('av-status', err.message + ' As legendas já geradas foram mantidas.', 'error');
    } finally { btn.disabled = false; }
  }

  function renderImages() {
    const box = $('av-images');
    box.replaceChildren();
    avImages.forEach((im, i) => {
      const fig = document.createElement('figure');
      fig.className = 'img-edit';
      const img = document.createElement('img');
      img.src = im.src; img.alt = ''; img.loading = 'lazy';
      const alt = document.createElement('input');
      alt.value = im.alt || ''; alt.placeholder = 'Descrição da imagem (obrigatória)';
      alt.setAttribute('aria-label', `Descrição da imagem ${i + 1}`);
      alt.oninput = () => { im.alt = alt.value; };
      const cap = document.createElement('input');
      cap.value = im.caption || ''; cap.placeholder = 'Legenda/crédito (opcional)';
      cap.setAttribute('aria-label', `Crédito da imagem ${i + 1}`);
      cap.oninput = () => { im.caption = cap.value; };
      const meta = document.createElement('small');
      meta.className = 'muted';
      meta.textContent = im.width ? `${im.width} × ${im.height}px` : '';
      const rm = document.createElement('button');
      rm.type = 'button'; rm.className = 'btn light'; rm.textContent = 'Remover';
      rm.onclick = () => { avImages.splice(i, 1); renderImages(); };
      fig.append(img, alt, cap, meta, rm);
      box.append(fig);
    });
  }

  function syncAvForm() {
    const cat = $('av-form-category').value;
    const gallery = cat === 'Galeria de imagens';
    $('av-media-fields').classList.toggle('hidden', gallery);
    $('av-form-jellyfin-url').disabled = gallery;
    $('av-gallery-fields').classList.toggle('hidden', !gallery);
    $('av-media-file').accept = cat === 'Áudios' ? 'audio/*' : 'video/*,audio/*';
  }

  function editAv(x) {
    if (mediaController) return;
    $('av-key').value = x?.key || '';
    $('av-form-title').value = x?.title || '';
    $('av-form-category').value = x?.category || 'Filmes & Documentários';
    $('av-form-author').value = x?.author || '';
    $('av-form-year').value = x?.year || '';
    $('av-form-language').value = x?.language || '';
    $('av-form-description').value = x?.description || '';
    $('av-form-url').value = x?.url || '';
    $('av-form-jellyfin-url').value = x?.jellyfinUrl || '';
    $('av-form-poster').value = x?.poster || '';
    $('av-form-poster-alt').value = x?.posterAlt || '';
    $('av-form-transcript').value = x?.transcript || '';
    avSubs = Object.fromEntries((x?.subtitles || []).map((s) => [s.lang, s.src]));
    avImages = (x?.images || []).map((i) => ({ ...i }));
    $('av-form-heading').textContent = x ? 'Editar produção' : 'Nova produção';
    syncAvForm(); renderSubs(); renderImages();
  }

  async function loadAv() {
    const d = await api('/api/admin?kind=audiovisual');
    avItems = d.items;
    const list = $('av-list');
    list.replaceChildren();
    if (!avItems.length) list.innerHTML = '<p class="muted">Nenhuma produção cadastrada ainda.</p>';
    avItems.forEach((x) => {
      const div = document.createElement('div');
      div.className = 'item';
      const n = x.category === 'Galeria de imagens' ? `${x.images.length} imagens` : `${x.subtitles.length}/11 legendas`;
      div.innerHTML = `<div><strong>${esc(x.title)}</strong><small>${esc(x.category)} · ${n}</small></div>`;
      const a = document.createElement('div');
      a.className = 'actions';
      const ed = document.createElement('button'); ed.className = 'btn light'; ed.textContent = 'Editar';
      ed.onclick = () => { editAv(x); $('av-form').scrollIntoView({ behavior: 'smooth' }); };
      const del = document.createElement('button'); del.className = 'btn danger'; del.textContent = 'Excluir';
      del.onclick = async () => {
        if (!confirm(`Excluir "${x.title}" do catálogo?`)) return;
        await api('/api/admin', { method: 'POST', body: JSON.stringify({ action: 'deleteAudiovisual', key: x.key }) });
        loadAv();
      };
      a.append(ed, del); div.append(a); list.append(div);
    });
  }

  $('av-form-category').onchange = syncAvForm;
  $('av-translate').onclick = translateMissing;
  $('av-new').onclick = () => editAv(null);
  let mediaController = null;
  async function sendMedia(f) {
    if (!f || mediaController) return;
    let contentType;
    try {
      contentType = validateUpload(f);
      if (!/^(audio|video)\//.test(contentType)) throw new Error('Escolha um arquivo de vídeo ou áudio.');
    } catch (err) { message('av-status', err.message, 'error'); return; }
    mediaController = new AbortController();
    const controls = [...$('av-form').querySelectorAll('input,button,select,textarea'), $('av-new')];
    const disabled = controls.map(control => control.disabled);
    controls.forEach(control => { control.disabled = true; });
    const cancel = $('av-media-cancel');
    cancel.disabled = false;
    cancel.onclick = () => { mediaController?.abort(); cancel.disabled = true; };
    $('av-media-progress-box').classList.remove('hidden');
    $('av-media-progress').value = 0;
    $('av-media-progress-text').textContent = `Preparando ${f.name} (${formatBytes(f.size)})…`;
    try {
      const src = await putPublic(f, f.name, contentType, '', {
        abortSignal: mediaController.signal,
        onUploadProgress({ percentage }) {
          $('av-media-progress').value = percentage;
          $('av-media-progress-text').textContent = `${f.name}: ${Math.round(percentage)}%` + (percentage >= 100 ? ' — finalizando registro…' : '');
          if (percentage >= 100) cancel.disabled = true;
        },
      });
      $('av-form-url').value = src;
      message('av-status', 'Mídia enviada e registrada. Salve a produção para publicar.');
    } catch (err) {
      message('av-status', mediaController.signal.aborted ? 'Envio cancelado. O link anterior foi mantido. Selecione o arquivo para tentar novamente.' : `Falha no envio: ${err.message} O link anterior foi mantido. Selecione o arquivo para tentar novamente.`, 'error');
    } finally {
      controls.forEach((control, i) => { control.disabled = disabled[i]; });
      $('av-media-progress-box').classList.add('hidden');
      $('av-media-file').value = '';
      mediaController = null;
    }
  }
  $('av-media-file').onchange = e => sendMedia(e.target.files[0]);
  const mediaDropzone = $('av-media-dropzone');
  ['dragenter', 'dragover'].forEach(type => mediaDropzone.addEventListener(type, e => { e.preventDefault(); mediaDropzone.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(type => mediaDropzone.addEventListener(type, e => { e.preventDefault(); mediaDropzone.classList.remove('over'); }));
  mediaDropzone.addEventListener('drop', e => {
    if (e.dataTransfer.files.length !== 1) return message('av-status', 'Envie uma mídia por produção.', 'error');
    sendMedia(e.dataTransfer.files[0]);
  });
  $('av-poster-file').onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      message('av-status', 'Enviando capa…', 'info');
      $('av-form-poster').value = await putPublic(f, f.name, f.type, $('av-form-poster-alt').value);
      message('av-status', 'Capa enviada.');
    } catch (err) { message('av-status', err.message, 'error'); } finally { e.target.value = ''; }
  };
  $('av-images-file').onchange = async (e) => {
    const files = [...e.target.files];
    try {
      let i = 0;
      for (const f of files) {
        i++;
        message('av-status', `Enviando imagem ${i} de ${files.length} em resolução original…`, 'info');
        const size = await imageSize(f);
        const src = await putPublic(f, f.name, f.type);
        avImages.push({ src, alt: '', caption: '', ...size });
        renderImages();
      }
      message('av-status', 'Imagens enviadas. Escreva a descrição de cada uma e salve a galeria.');
    } catch (err) { message('av-status', err.message, 'error'); } finally { e.target.value = ''; }
  };
  $('av-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (mediaController) return;
    const category = $('av-form-category').value;
    if (category === 'Galeria de imagens' && avImages.some((i) => !i.alt.trim())) return message('av-status', 'Escreva a descrição de todas as imagens: ela é lida por pessoas cegas ou com baixa visão.', 'error');
    try {
      const r = await api('/api/admin', {
        method: 'POST',
        body: JSON.stringify({
          action: 'saveAudiovisual',
          item: {
            key: $('av-key').value || undefined,
            title: $('av-form-title').value, category, author: $('av-form-author').value, year: $('av-form-year').value,
            language: $('av-form-language').value, description: $('av-form-description').value, url: $('av-form-url').value.trim(),
            jellyfinUrl: $('av-form-jellyfin-url').value.trim(),
            poster: $('av-form-poster').value.trim(), posterAlt: $('av-form-poster-alt').value, transcript: $('av-form-transcript').value,
            subtitles: Object.entries(avSubs).map(([lang, src]) => ({ lang, src })), images: avImages,
          },
        }),
      });
      $('av-key').value = r.key;
      message('av-status', 'Produção salva e publicada no site.');
      loadAv();
    } catch (err) { message('av-status', err.message, 'error'); }
  });

  /* ---------- Biblioteca ---------- */
  let libFiles = [];
  function renderLibFiles() {
    const box = $('lib-files');
    box.replaceChildren();
    if (!libFiles.length) box.innerHTML = '<p class="muted">Nenhum arquivo ainda.</p>';
    libFiles.forEach((f, i) => {
      const row = document.createElement('div');
      row.className = 'item';
      row.innerHTML = `<div><strong>${f.format.toUpperCase()}</strong><small>${Math.round((f.size || 0) / 1024)} KB</small></div>`;
      const rm = document.createElement('button');
      rm.type = 'button'; rm.className = 'btn light'; rm.textContent = 'Remover';
      rm.onclick = () => { libFiles.splice(i, 1); renderLibFiles(); };
      row.append(rm); box.append(row);
    });
  }
  function editLib(x) {
    $('lib-key').value = x?.key || '';
    ['title', 'author', 'year', 'language', 'translator', 'description', 'cover'].forEach((k) => { $('lib-' + k).value = x?.[k] || ''; });
    $('lib-cover-alt').value = x?.coverAlt || '';
    $('lib-tags').value = (x?.tags || []).join(', ');
    libFiles = (x?.files || []).map((f) => ({ ...f }));
    $('lib-form-heading').textContent = x ? 'Editar obra' : 'Nova obra';
    renderLibFiles();
  }
  async function loadLib() {
    const d = await api('/api/admin?kind=library');
    const list = $('lib-list');
    list.replaceChildren();
    if (!d.items.length) list.innerHTML = '<p class="muted">Nenhuma obra na biblioteca ainda.</p>';
    d.items.forEach((x) => {
      const div = document.createElement('div');
      div.className = 'item';
      div.innerHTML = `<div><strong>${esc(x.title)}</strong><small>${esc(x.author)} · ${x.files.map((f) => f.format.toUpperCase()).join(', ')}</small></div>`;
      const a = document.createElement('div'); a.className = 'actions';
      const ed = document.createElement('button'); ed.className = 'btn light'; ed.textContent = 'Editar';
      ed.onclick = () => { editLib(x); $('lib-form').scrollIntoView({ behavior: 'smooth' }); };
      const del = document.createElement('button'); del.className = 'btn danger'; del.textContent = 'Excluir';
      del.onclick = async () => {
        if (!confirm(`Excluir "${x.title}" da biblioteca?`)) return;
        await api('/api/admin', { method: 'POST', body: JSON.stringify({ action: 'deleteLibrary', key: x.key }) });
        loadLib();
      };
      a.append(ed, del); div.append(a); list.append(div);
    });
  }
  $('lib-new').onclick = () => editLib(null);
  $('lib-file').onchange = async (e) => {
    const files = [...e.target.files];
    try {
      for (const f of files) {
        const format = f.name.split('.').pop().toLowerCase();
        if (!EBOOK_TYPES[format]) { message('lib-status', `${f.name}: formato não aceito (use PDF, EPUB, AZW3 ou MOBI).`, 'error'); continue; }
        message('lib-status', `Enviando ${f.name}…`, 'info');
        const src = await putPublic(f, f.name, EBOOK_TYPES[format]);
        libFiles = libFiles.filter((x) => x.format !== format).concat({ format, src, size: f.size });
        renderLibFiles();
      }
      message('lib-status', 'Arquivos enviados. Salve a obra para publicar.');
    } catch (err) { message('lib-status', err.message, 'error'); } finally { e.target.value = ''; }
  };
  $('lib-cover-file').onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try { $('lib-cover').value = await putPublic(f, f.name, f.type, $('lib-cover-alt').value); message('lib-status', 'Capa enviada.'); }
    catch (err) { message('lib-status', err.message, 'error'); } finally { e.target.value = ''; }
  };
  $('lib-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const r = await api('/api/admin', {
        method: 'POST',
        body: JSON.stringify({
          action: 'saveLibrary',
          item: {
            key: $('lib-key').value || undefined, title: $('lib-title').value, author: $('lib-author').value, year: $('lib-year').value,
            language: $('lib-language').value, translator: $('lib-translator').value, description: $('lib-description').value,
            cover: $('lib-cover').value.trim(), coverAlt: $('lib-cover-alt').value, tags: $('lib-tags').value, files: libFiles,
          },
        }),
      });
      $('lib-key').value = r.key;
      message('lib-status', 'Obra salva e publicada na Biblioteca.');
      loadLib();
    } catch (err) { message('lib-status', err.message, 'error'); }
  });

  editAv(null);
  editLib(null);
  return () => Promise.all([loadAv(), loadLib()]);
}
