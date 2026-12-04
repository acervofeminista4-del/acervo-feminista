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
    openverse: { name: 'Openverse', note: 'Imagens com licenças abertas (Creative Commons e domínio público) reunidas pelo Openverse; a licença varia por imagem.' },
    pixabay: { name: 'Pixabay', note: 'Imagens do Pixabay sob a Licença Pixabay, que permite uso livre com poucas restrições.' },
    unsplash: { name: 'Unsplash', note: 'Fotos do Unsplash sob a Licença Unsplash. Credite a autoria sempre que possível.' },
    pexels: { name: 'Pexels', note: 'Fotos do Pexels sob a Licença Pexels, que permite uso livre. Credite a autoria sempre que possível.' },
    dominiopublico: { name: 'Domínio Público', note: 'O portal Domínio Público (MEC) bloqueia consultas automatizadas. Use o botão para abrir a busca já preenchida.', linkOnly: true },
    google: { name: 'Google Imagens', note: 'O Google não oferece API gratuita de imagens. A busca abre já filtrada por “licenças Creative Commons e outras”; confira a licença de cada imagem na página de origem.', linkOnly: true },
  };
  const TYPE_LABELS = { IMAGE: 'IMAGEM', VIDEO: 'VÍDEO', SOUND: 'ÁUDIO' };

  const extFromType = (type, url) => {
    const m = String(url).match(/\.(jpe?g|png|gif|webp|avif|svg|tiff?)(?:$|\?)/i);
    if (m) return m[1].toLowerCase().replace('jpeg', 'jpg');
    return { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/webp': 'webp', 'image/avif': 'avif', 'image/svg+xml': 'svg' }[type] || 'jpg';
  };
  const slug = (s) =>
    String(s || 'imagem').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 60) || 'imagem';

  // Baixa a imagem como arquivo; se o servidor de origem não permitir (CORS), abre em nova aba para salvar.
  window.acervoDownloadImage = async (url, title) => {
    const href = safeHttps(url);
    if (!href) return false;
    try {
      const r = await fetch(href, { mode: 'cors', referrerPolicy: 'no-referrer' });
      if (!r.ok) throw new Error('http ' + r.status);
      const blob = await r.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${slug(title)}.${extFromType(blob.type, href)}`;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      return true;
    } catch {
      window.open(href, '_blank', 'noopener');
      return false;
    }
  };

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
    if (item.type === 'IMAGE' && safeHttps(item.image)) {
      const dl = el('button', 'ex-link', 'Baixar imagem');
      dl.type = 'button';
      dl.style.cssText = 'background:none;border:0;padding:0;margin-left:.75rem;cursor:pointer;text-decoration:underline;color:inherit';
      dl.addEventListener('click', async () => {
        dl.disabled = true;
        dl.textContent = 'Baixando…';
        const ok = await window.acervoDownloadImage(item.image, item.title);
        dl.textContent = ok ? 'Baixar imagem' : 'Abrir imagem (salve pelo navegador)';
        dl.disabled = false;
      });
      meta.append(dl);
    }

    li.append(thumb, meta);
    return li;
  }

  function linkOutCard() {
    const li = el('li', 'ex-card');
    const meta = el('div', 'ex-meta');
    const needsKey = state.needsKey;
    meta.append(
      el('p', 'ex-name', needsKey ? `Busca direta em ${SOURCES[state.src].name}` : `Abrir a busca em ${SOURCES[state.src].name}`),
      el(
        'p',
        'ex-sub',
        needsKey
          ? 'A busca integrada desta fonte precisa de uma chave de API gratuita, ainda não configurada. Enquanto isso, abra a busca no site.'
          : SOURCES[state.src].note,
      ),
    );
    const a = el('a', 'ex-link', `Buscar “${state.q}” em ${SOURCES[state.src].name}`);
    a.href = state.linkOut;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    meta.append(a);
    li.append(meta);
    return li;
  }

  function render() {
    grid.replaceChildren(...(state.linkOut ? [linkOutCard()] : state.items.map(card)));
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
      state.linkOut = safeHttps(d.linkOut);
      state.needsKey = Boolean(d.needsKey);
      render();
      if (state.linkOut) {
        status.textContent = state.needsKey
          ? `${SOURCES[state.src].name} ainda não está configurado para busca integrada.`
          : `${SOURCES[state.src].name} abre em uma nova aba.`;
        return;
      }
      status.textContent = state.items.length
        ? `${state.items.length} de ${state.total.toLocaleString('pt-BR')} resultados em ${SOURCES[state.src].name}.`
        : `Nenhum resultado em ${SOURCES[state.src].name} para “${state.q}”.`;
    } catch (e) {
      if (!append) {
        state.items = [];
        state.linkOut = '';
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
