import { torrentMagnet } from './torrent-link.js';
import { sql } from './auth.js';
import { isSafeAsset, SUBTITLE_LANGS } from './files.js';

export const AV_CATEGORIES = ['Filmes & Documentários', 'Palestras & Debates', 'Entrevistas', 'Aulas & Conferências', 'Seminário', 'Áudios', 'Registros de Manifestações', 'Galeria de imagens'];
const LEGACY_AV = {
  'Palestras e Debates': 'Palestras & Debates',
  'Aulas e Conferências': 'Aulas & Conferências',
  'Palestras & Conferências': 'Palestras & Debates',
  'Aulas': 'Aulas & Conferências',
  'Conferências & Debates': 'Palestras & Debates',
  'Filme / Curta': 'Filmes & Documentários',
  'Documentário': 'Filmes & Documentários',
  'Memória / Registro histórico': 'Filmes & Documentários',
  'Entrevista / Debate': 'Palestras & Debates',
  'Aula / Conferência': 'Aulas & Conferências',
};
export const normalizeAvCategory = (c) => (AV_CATEGORIES.includes(c) ? c : LEGACY_AV[c] || 'Filmes & Documentários');

// Curated category requested for this exact video; do not match by title.
export function audiovisualCategory(category, rawUrl) {
  try {
    const raw = String(rawUrl || '').trim();
    const url = new URL(/^(?:(?:www|m)\.)?(?:youtube\.com|youtu\.be)\//i.test(raw) ? 'https://' + raw : raw);
    const host = url.hostname.toLowerCase();
    const id = host === 'youtu.be' ? url.pathname.slice(1) :
      ['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(host) ?
        (url.pathname === '/watch' ? url.searchParams.get('v') : /^\/(?:embed|shorts)\//.test(url.pathname) ? url.pathname.split('/')[2] : '') : '';
    if (['https:', 'http:'].includes(url.protocol) && id === 'TQa0La1YlFw') return 'Palestras & Debates';
  } catch {}
  return normalizeAvCategory(category);
}

export const LIBRARY_FORMATS = ['pdf', 'epub', 'azw3', 'mobi'];
const LANG_CODES = SUBTITLE_LANGS.map((l) => l.code);
const KEY_RE = (p) => new RegExp('^' + p + '-[a-f0-9-]{36}$');
const str = (v, max) => String(v ?? '').trim().slice(0, max);

function cleanSubtitles(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  return list
    .map((s) => ({ lang: str(s?.lang, 5), src: str(s?.src, 2000) }))
    .filter((s) => LANG_CODES.includes(s.lang) && s.src && isSafeAsset(s.src) && !seen.has(s.lang) && seen.add(s.lang));
}

function cleanImages(list) {
  if (!Array.isArray(list)) return [];
  return list
    .slice(0, 200)
    .map((i) => ({ src: str(i?.src, 2000), alt: str(i?.alt, 500), caption: str(i?.caption, 500), link: str(i?.link, 2000), width: Number(i?.width) || null, height: Number(i?.height) || null }))
    .filter((i) => i.src && isSafeAsset(i.src) && isSafeAsset(i.link));
}

export async function saveAudiovisual(it = {}) {
  const title = str(it.title, 300);
  const category = audiovisualCategory(it.category, it.url);
  const isGallery = category === 'Galeria de imagens';
  const url = str(it.url, 2000);
  const jellyfinUrl = isGallery ? '' : str(it.jellyfinUrl, 2000);
  if (jellyfinUrl) {
    try {
      const u = new URL(jellyfinUrl);
      if (u.protocol !== 'https:' || u.username || u.password || !isSafeAsset(jellyfinUrl)) throw new Error();
    } catch {
      return { error: 'Informe um link HTTPS válido do Jellyfin, sem usuário ou senha no endereço.' };
    }
  }
  const poster = str(it.poster, 2000);
  const images = cleanImages(it.images);
  if (!title) return { error: 'Informe um título.' };
  if (isGallery ? !images.length : !url || (!isSafeAsset(url) && !torrentMagnet(url))) return { error: isGallery ? 'Adicione ao menos uma imagem à galeria.' : 'Informe um link ou arquivo de mídia válido.' };
  if (!isSafeAsset(poster)) return { error: 'Link de capa inválido.' };
  const key = typeof it.key === 'string' && KEY_RE('av').test(it.key) ? it.key : 'av-' + crypto.randomUUID();
  const metadata = {
    type: 'audiovisual',
    url: isGallery ? '' : url,
    jellyfinUrl,
    poster: poster || (isGallery ? images[0].src : ''),
    posterAlt: str(it.posterAlt, 500),
    subtitles: isGallery ? [] : cleanSubtitles(it.subtitles),
    transcript: str(it.transcript, 100000),
    year: Number(it.year) || null,
    author: str(it.author, 300),
    language: str(it.language, 60),
    images,
  };
  await sql`INSERT INTO public.content_entries(entry_key,title,body,section,metadata,updated_at) VALUES(${key},${title},${str(it.description, 4000)},${category},${JSON.stringify(metadata)}::jsonb,now()) ON CONFLICT(entry_key) DO UPDATE SET title=EXCLUDED.title,body=EXCLUDED.body,section=EXCLUDED.section,metadata=EXCLUDED.metadata,updated_at=now()`;
  return { ok: true, key };
}

export async function saveLibraryItem(it = {}) {
  const title = str(it.title, 300);
  if (!title) return { error: 'Informe o título da obra.' };
  const files = (Array.isArray(it.files) ? it.files : [])
    .map((f) => ({ format: str(f?.format, 8).toLowerCase(), src: str(f?.src, 2000), size: Number(f?.size) || 0 }))
    .filter((f) => LIBRARY_FORMATS.includes(f.format) && f.src && isSafeAsset(f.src));
  if (!files.length) return { error: 'Envie ao menos um arquivo PDF, EPUB, AZW3 ou MOBI.' };
  const cover = str(it.cover, 2000);
  if (!isSafeAsset(cover)) return { error: 'Capa inválida.' };
  const key = typeof it.key === 'string' && KEY_RE('lib').test(it.key) ? it.key : 'lib-' + crypto.randomUUID();
  const metadata = {
    type: 'library',
    editorOverride: true,
    editorSource: {key:str(it.editorSource?.key||key,300),title:str(it.editorSource?.title||title,300),author:str(it.editorSource?.author||it.author,300)},
    coverNatural: it.coverNatural === true,
    coverAspect: /^\d{1,4}\/\d{1,4}$/.test(it.coverAspect||'') ? it.coverAspect : '',
    author: str(it.author, 300),
    year: Number(it.year) || null,
    language: str(it.language, 60),
    translator: str(it.translator, 300),
    cover,
    coverAlt: str(it.coverAlt, 500),
    tags: (Array.isArray(it.tags) ? it.tags : String(it.tags || '').split(',')).map((t) => str(t, 100)).filter(Boolean).slice(0, 20),
    files,
  };
  await sql`INSERT INTO public.content_entries(entry_key,title,body,section,metadata,updated_at) VALUES(${key},${title},${str(it.description, 6000)},${'Biblioteca'},${JSON.stringify(metadata)}::jsonb,now()) ON CONFLICT(entry_key) DO UPDATE SET title=EXCLUDED.title,body=EXCLUDED.body,section=EXCLUDED.section,metadata=EXCLUDED.metadata,updated_at=now()`;
  return { ok: true, key };
}

export async function deleteTyped(key, prefix, type) {
  if (!KEY_RE(prefix).test(String(key || ''))) return { error: 'Item inválido.' };
  await sql`DELETE FROM public.content_entries WHERE entry_key=${key} AND metadata->>'type'=${type}`;
  return { ok: true };
}

export function withAmandaPoster(item) {
  const title = String(item.title || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  if (!/^o movimento lgbt e o fim da familia amanda palha(?: seminario)?$/.test(title)) return item;
  return { ...item, poster: '/assets/audiovisual/amanda-palha-fim-da-familia-16-9.png', posterAlt: 'Amanda Palha — Pelo fim da família, capa 16:9', posterAspect: '16/9' };
}

export function withNubiaPosterAspect(item) {
  if (item.key === 'av-d43d994c-0b96-444d-aa26-c32e61bb430b') return { ...item, poster: '/assets/audiovisual/nubia-moreira-movimento-feminista-negro-16-9.png', posterAlt: 'Movimento feminista negro no Brasil — Núbia Moreira, Café Filosófico CPFL', posterAspect: '16/9', posterFit: 'contain' };
  try {
    const raw = String(item.url || '').trim();
    const url = new URL(/^(?:(?:www|m)\.)?(?:youtube\.com|youtu\.be)\//i.test(raw) ? 'https://' + raw : raw);
    const host = url.hostname.toLowerCase();
    const id = host === 'youtu.be' ? url.pathname.split('/').filter(Boolean)[0] :
      ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(host) ?
        (url.searchParams.get('v') || (url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/) || [])[1]) : '';
    if (['https:', 'http:'].includes(url.protocol) && id === 'TQa0La1YlFw') return { ...item, poster: '/assets/audiovisual/nubia-moreira-movimento-feminista-negro-16-9.png', posterAlt: 'Movimento feminista negro no Brasil — Núbia Moreira, Café Filosófico CPFL', posterAspect: '16/9', posterFit: 'contain' };
  } catch {}
  return item;
}

export function withMetalurgicasPoster(item) {
  const title = String(item.title || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  if (title !== 'trabalhadoras metalurgicas') return item;
  return { ...item, poster: '/assets/audiovisual/trabalhadoras-metalurgicas.png', posterAlt: 'Cartaz do 1º Congresso da Mulher Metalúrgica — São Bernardo do Campo e Diadema', posterFit: 'contain' };
}

export function mapAudiovisual(x) {
  const m = x.metadata || {};
  const subtitles = Array.isArray(m.subtitles) ? m.subtitles : m.subtitle ? [{ lang: 'pt', src: m.subtitle }] : [];
  return withMetalurgicasPoster(withNubiaPosterAspect(withAmandaPoster({
    key: x.entry_key,
    title: x.title,
    description: x.body,
    category: audiovisualCategory(x.section, m.url),
    url: m.url || '',
    jellyfinUrl: m.jellyfinUrl || '',
    poster: m.poster || '',
    posterAlt: m.posterAlt || '',
    subtitles,
    transcript: m.transcript || '',
    year: m.year || null,
    author: m.author || '',
    language: m.language || '',
    images: Array.isArray(m.images) ? m.images : [],
  })));
}

export function mapLibrary(x) {
  const m = x.metadata || {};
  return { key: x.entry_key, title: x.title, description: x.body, author: m.author || '', year: m.year || null, language: m.language || '', translator: m.translator || '', cover: m.cover || '', coverAlt: m.coverAlt || '', tags: m.tags || [], files: m.files || [], editorOverride:m.editorOverride===true, editorSource:m.editorSource, coverNatural:m.coverNatural===true, coverAspect:m.coverAspect||'' };
}
