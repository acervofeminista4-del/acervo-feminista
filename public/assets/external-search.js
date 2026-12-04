(() => {
  const $ = (id) => document.getElementById(id);
  const form = $('ex-form');
  if (!form) return;

  const SOURCES = {
    europeana: { name: 'Europeana', note: 'Resultados com reutilização aberta, via API da Europeana.' },
    flickr: { name: 'Flickr', note: 'Fotos publicadas com licença aberta ou sem restrições conhecidas.' },
    internetarchive: { name: 'Internet Archive', note: 'Os direitos variam por item: confira a licença na página de origem antes de reutilizar.' },
    arquivonacional: { name: 'Arquivo Nacional', note: 'Imagens do Arquivo Nacional (Brasil) publicadas no Wikimedia Commons, pois o portal do Arquivo Nacional não permite consulta automatizada.' },
    wikimedia: { name: 'Wikimedia Commons', note: 'Imagens do Wikimedia Commons: a licença varia por arquivo, então confira crédito e licença na página de origem antes de reutilizar.' },
  };
  const TYPE_LABELS = { IMAGE: 'IMAGEM', VIDEO: 'VÍDEO', SOUND: 'ÁUDIO' };

  const grid = $('ex-grid');
  const status = $('ex-status');
  const actions = $('ex-actions');
  const note = $('ex-note');
  const moreBtn = $('ex-more');
  const openBtn = $('ex-open');
  const saveBtn = $('ex-save');
  const qInput = $('ex-q');
  const typeSelect = $('ex-type');
  const tabs = [...form.querySelectorAll('.ex-tab')];

  const state = { src: 'europeana', q: '', type: '', page: 1, total: 0, items: [], busy: false };

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const safeHttps = (u) => {
    try {
      const url = new URL(u);
      return url.protocol === 'https:' ? url.href : '';
    } catch {
      return '';
    }
  };

  const imageItems = () => state.items.filter((it) => it.type === 'IMAGE' && safeHttps(it.image));

  function galleryItem(items) {
    return {
      title: `${SOURCES[state.src].name}: ${state.q}`,
      images: items.map((it) => ({
        src: it.image,
        alt: it.title,
        caption: [it.creator, it.institution, it.rights].filter(Boolean).join(' · '),
        link: it.link,
      })),
    };
  }

  function openGalleryAt(item) {
    const images = imageItems();
    const index = images.findIndex((it) => it.id === item.id);
    if (index < 0 || typeof window.openGallery !== 'function') {
      window.open(item.link, '_blank', 'noopener');
      return;
    }
    window.openGallery(galleryItem(images), index);
  }

  function card(item) {
    const li = el('li', 'ex-card');
    const canPreview = item.type === 'IMAGE' && safeHttps(item.image) && typeof window.openGallery === 'function';
    const thumb = el(canPreview ? 'button' : 'a', 'ex-thumb');
    if (canPreview) {
      thumb.type = 'button';
      thumb.addEventListener('click', () => openGalleryAt(item));
    } else {
      thumb.href = item.link;
      thumb.target = '_blank';
      thumb.rel = 'noopener noreferrer';
    }
    thumb.setAttribute('aria-label', (canPreview ? 'Ver em galeria: ' : 'Abrir no site de origem: ') + item.title);
    if (safeHttps(item.thumb)) {
      const img = document.createElement('img');
      img.src = item.thumb;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      thumb.append(img);
    }
    thumb.append(el('span', 'ex-type', TYPE_LABELS[item.type] || item.type));

    const meta = el('div', 'ex-meta');
    meta.append(el('p', 'ex-name', item.title));
    const sub = [item.creator, item.institution].filter(Boolean).join(' · ');
    if (sub) meta.append(el('p', 'ex-sub', sub));
    meta.append(el('p', 'ex-rights', item.rights || 'Licença: confira na origem'));
    const link = el('a', 'ex-link', 'Ver no site de origem');
    link.href = item.link;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    meta.append(link);

    li.append(thumb, meta);
    return li;
  }

  function render() {
    grid.replaceChildren(...state.items.map(card));
    const hasImages = imageItems().length > 0;
    openBtn.hidden = !hasImages || typeof window.openGallery !== 'function';
    saveBtn.hidden = !hasImages || !window.acervoAdmin?.saveAudiovisual;
    moreBtn.hidden = state.page * 12 >= state.total;
    actions.hidden = openBtn.hidden && saveBtn.hidden && moreBtn.hidden;
    note.textContent = state.items.length ? SOURCES[state.src].note : '';
  }

  async function load(append) {
    if (state.busy) return;
    state.busy = true;
    status.textContent = 'Buscando em ' + SOURCES[state.src].name + '…';
    moreBtn.disabled = true;
    try {
      const params = new URLSearchParams({ src: state.src, q: state.q, page: String(state.page) });
      if (state.type) params.set('type', state.type);
      const r = await fetch('/api/external?' + params);
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'Busca indisponível no momento.');
      state.total = Number(d.total) || 0;
      state.items = append ? state.items.concat(d.items || []) : d.items || [];
      render();
      status.textContent = state.items.length
        ? `${state.items.length} de ${state.total.toLocaleString('pt-BR')} resultados em ${SOURCES[state.src].name}.`
        : `Nenhum resultado em ${SOURCES[state.src].name} para “${state.q}”.`;
    } catch (e) {
      if (!append) {
        state.items = [];
        render();
      }
      status.textContent = e.message || 'Busca indisponível no momento.';
    } finally {
      state.busy = false;
      moreBtn.disabled = false;
    }
  }

  function search() {
    state.q = qInput.value.trim();
    state.type = typeSelect.value;
    state.page = 1;
    if (state.q.length < 2) {
      status.textContent = 'Digite ao menos 2 caracteres para buscar.';
      return;
    }
    load(false);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    search();
  });

  tabs.forEach((tab) =>
    tab.addEventListener('click', () => {
      state.src = tab.dataset.src;
      tabs.forEach((t) => t.setAttribute('aria-pressed', String(t === tab)));
      typeSelect.disabled = state.src === 'flickr';
      if (qInput.value.trim().length >= 2) search();
    }),
  );

  moreBtn.addEventListener('click', () => {
    state.page += 1;
    load(true);
  });

  openBtn.addEventListener('click', () => {
    const images = imageItems();
    if (images.length && typeof window.openGallery === 'function') window.openGallery(galleryItem(images), 0);
  });

  saveBtn.addEventListener('click', async () => {
    const images = imageItems();
    if (!images.length || !window.acervoAdmin?.saveAudiovisual) return;
    saveBtn.disabled = true;
    try {
      const g = galleryItem(images);
      await window.acervoAdmin.saveAudiovisual({
        title: g.title,
        category: 'Galeria de imagens',
        description: `Imagens de ${SOURCES[state.src].name} reunidas a partir da busca “${state.q}”. Direitos: confira cada registro na origem.`,
        images: g.images.slice(0, 200),
      });
      status.textContent = 'Galeria salva no catálogo. Recarregue a página para vê-la na seção Galeria de imagens.';
    } catch (e) {
      status.textContent = e.message || 'Não foi possível salvar a galeria.';
    } finally {
      saveBtn.disabled = false;
    }
  });
})();
