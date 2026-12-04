const EUROPEANA_ENDPOINT = 'https://api.europeana.eu/record/v2/search.json';
const FLICKR_API = 'https://www.flickr.com/services/rest/';
const FLICKR_FEED = 'https://www.flickr.com/services/feeds/photos_public.gne';
const FLICKR_LICENSES = {
  1: 'CC BY-NC-SA', 2: 'CC BY-NC', 3: 'CC BY-NC-ND', 4: 'CC BY', 5: 'CC BY-SA', 6: 'CC BY-ND',
  7: 'Sem restrições conhecidas', 8: 'Obra do governo dos EUA', 9: 'CC0', 10: 'Domínio público',
};

const first = (v) => (Array.isArray(v) ? v[0] : v) || '';
const clean = (s, max = 300) => String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const httpsOnly = (u) => {
  try {
    const url = new URL(u);
    if (url.protocol === 'http:') url.protocol = 'https:';
    return url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
};

function rightsLabel(uri) {
  const u = String(uri || '').toLowerCase();
  if (!u) return '';
  if (u.includes('publicdomain/mark')) return 'Domínio público';
  if (u.includes('publicdomain/zero')) return 'CC0';
  const m = u.match(/creativecommons\.org\/licenses\/([a-z-]+)\//);
  if (m) return 'CC ' + m[1].toUpperCase();
  if (u.includes('rightsstatements.org/vocab/noc')) return 'Sem restrições conhecidas';
  if (u.includes('rightsstatements.org')) return 'Direitos reservados ou indefinidos';
  return '';
}

async function getJson(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(9000), headers: { Accept: 'application/json' } });
  if (!r.ok) throw new Error('upstream ' + r.status);
  return r.json();
}

async function searchEuropeana(q, page, type) {
  const key = process.env.EUROPEANA_API_KEY || 'api2demo';
  const params = new URLSearchParams({
    wskey: key,
    query: q,
    media: 'true',
    thumbnail: 'true',
    reusability: 'open',
    profile: 'standard',
    rows: '12',
    start: String((page - 1) * 12 + 1),
  });
  if (['IMAGE', 'VIDEO', 'SOUND'].includes(type)) params.set('qf', 'TYPE:' + type);
  const data = await getJson(EUROPEANA_ENDPOINT + '?' + params);
  const items = (data.items || [])
    .map((it) => {
      const link = httpsOnly(it.guid) || '';
      const thumb = httpsOnly(first(it.edmPreview));
      const rights = first(it.rights);
      return {
        id: String(it.id || link),
        title: clean(first(it.title) || 'Sem título', 220),
        thumb,
        image: thumb,
        link: /^https:\/\/(www\.)?europeana\.eu\//.test(link) ? link : '',
        creator: clean(first(it.dcCreator), 160),
        institution: clean(first(it.dataProvider), 160),
        rights: rightsLabel(rights),
        rightsUrl: httpsOnly(rights),
        type: String(it.type || '').toUpperCase(),
      };
    })
    .filter((it) => it.link);
  return { total: Number(data.totalResults) || items.length, items, usingDemoKey: key === 'api2demo' };
}

async function searchFlickr(q, page) {
  const key = process.env.FLICKR_API_KEY;
  if (key) {
    const params = new URLSearchParams({
      method: 'flickr.photos.search',
      api_key: key,
      text: q,
      license: '1,2,3,4,5,6,7,8,9,10',
      extras: 'url_m,url_z,owner_name,license',
      media: 'photos',
      content_types: '0',
      safe_search: '1',
      sort: 'relevance',
      per_page: '12',
      page: String(page),
      format: 'json',
      nojsoncallback: '1',
    });
    const data = await getJson(FLICKR_API + '?' + params);
    if (data.stat !== 'ok') throw new Error('flickr ' + (data.message || ''));
    const items = (data.photos?.photo || [])
      .map((p) => ({
        id: String(p.id),
        title: clean(p.title || 'Sem título', 220),
        thumb: httpsOnly(p.url_m),
        image: httpsOnly(p.url_z || p.url_m),
        link: `https://www.flickr.com/photos/${encodeURIComponent(p.owner)}/${encodeURIComponent(p.id)}`,
        creator: clean(p.ownername, 160),
        institution: 'Flickr',
        rights: FLICKR_LICENSES[p.license] || '',
        rightsUrl: '',
        type: 'IMAGE',
      }))
      .filter((it) => it.thumb);
    return { total: Number(data.photos?.total) || items.length, items, licensed: true };
  }

  const tags = q
    .toLowerCase()
    .split(/[\s,]+/)
    .map((t) => t.replace(/[^\p{L}\p{N}]/gu, ''))
    .filter(Boolean)
    .slice(0, 5)
    .join(',');
  if (!tags) return { total: 0, items: [], licensed: false };
  const params = new URLSearchParams({ format: 'json', nojsoncallback: '1', tags, tagmode: 'all' });
  const data = await getJson(FLICKR_FEED + '?' + params);
  const items = (data.items || [])
    .map((p) => {
      const thumb = httpsOnly(p.media?.m);
      const link = httpsOnly(p.link);
      const author = clean((p.author || '').replace(/^nobody@flickr\.com \("?/, '').replace(/"?\)$/, ''), 160);
      return {
        id: link,
        title: clean(p.title || 'Sem título', 220),
        thumb,
        image: thumb.replace(/_m\.(jpg|png|gif)$/i, '_z.$1'),
        link,
        creator: author,
        institution: 'Flickr',
        rights: '',
        rightsUrl: '',
        type: 'IMAGE',
      };
    })
    .filter((it) => it.thumb && /^https:\/\/(www\.)?flickr\.com\//.test(it.link))
    .slice(0, 12);
  return { total: items.length, items, licensed: false };
}

const IA_TYPES = { IMAGE: 'image', VIDEO: 'movies', SOUND: 'audio' };
const IA_TYPE_LABELS = { image: 'IMAGE', movies: 'VIDEO', audio: 'SOUND' };

async function searchInternetArchive(q, page, type) {
  const terms = q.replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  if (!terms) return { total: 0, items: [] };
  const media = IA_TYPES[type] ? `mediatype:(${IA_TYPES[type]})` : 'mediatype:(image OR movies OR audio)';
  const params = new URLSearchParams({ q: `(${terms}) AND ${media}`, rows: '12', page: String(page), output: 'json' });
  for (const f of ['identifier', 'title', 'creator', 'licenseurl', 'mediatype']) params.append('fl[]', f);
  const data = await getJson('https://archive.org/advancedsearch.php?' + params);
  const items = (data.response?.docs || [])
    .filter((d) => /^[A-Za-z0-9._-]+$/.test(String(d.identifier || '')))
    .map((d) => {
      const id = String(d.identifier);
      const thumb = `https://archive.org/services/img/${id}`;
      return {
        id,
        title: clean(first(d.title) || id, 220),
        thumb,
        image: thumb,
        link: `https://archive.org/details/${id}`,
        creator: clean(first(d.creator), 160),
        institution: 'Internet Archive',
        rights: rightsLabel(first(d.licenseurl)),
        rightsUrl: httpsOnly(first(d.licenseurl)),
        type: IA_TYPE_LABELS[d.mediatype] || 'IMAGE',
      };
    });
  return { total: Number(data.response?.numFound) || items.length, items };
}

// O portal do Arquivo Nacional (DIBRARQ/SIAN) exige captcha para consultas automatizadas;
// as imagens do acervo estão publicadas no Wikimedia Commons, que tem API aberta.
const searchArquivoNacional = (q, page, type) =>
  searchCommons(q, page, type, { scope: ' deepcat:"Arquivo Nacional (Brazil)"', institution: 'Arquivo Nacional (via Wikimedia Commons)' });

const searchWikimedia = (q, page, type) => searchCommons(q, page, type, { scope: '', institution: 'Wikimedia Commons' });

async function searchCommons(q, page, type, { scope, institution }) {
  if (type === 'VIDEO' || type === 'SOUND') return { total: 0, items: [] };
  const offset = (page - 1) * 12;
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    generator: 'search',
    gsrsearch: `${q.replace(/["\\]/g, ' ')}${scope} filetype:bitmap`,
    gsrnamespace: '6',
    gsrlimit: '12',
    gsroffset: String(offset),
    prop: 'imageinfo',
    iiprop: 'url|extmetadata',
    iiurlwidth: '640',
    origin: '*',
  });
  const data = await getJson('https://commons.wikimedia.org/w/api.php?' + params);
  const pages = Object.values(data.query?.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0));
  const items = pages
    .map((p) => {
      const info = p.imageinfo?.[0];
      const meta = info?.extmetadata || {};
      const thumb = httpsOnly(info?.thumburl);
      if (!thumb || !/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(thumb)) return null;
      const name = String(p.title || '').replace(/^File:/, '').replace(/\.[a-z0-9]+$/i, '');
      return {
        id: String(p.pageid),
        title: clean(meta.ObjectName?.value || name, 220),
        thumb,
        image: thumb.replace(/\/(?:page\d+-)?\d+px-/, (m) => m.replace(/\d+px-/, '1280px-')),
        link: `https://commons.wikimedia.org/wiki/${encodeURIComponent(String(p.title).replace(/ /g, '_')).replace(/%3A/g, ':')}`,
        creator: /^(unknown|desconhecid)/i.test(clean(meta.Artist?.value)) ? '' : clean(meta.Artist?.value, 160),
        institution,
        rights: clean(meta.LicenseShortName?.value, 60),
        rightsUrl: httpsOnly(meta.LicenseUrl?.value),
        type: 'IMAGE',
      };
    })
    .filter(Boolean);
  const total = data.continue ? offset + items.length + 1 : offset + items.length;
  return { total, items };
}

const PROVIDERS = { europeana: 'Europeana', flickr: 'Flickr', internetarchive: 'Internet Archive', arquivonacional: 'Arquivo Nacional', wikimedia: 'Wikimedia Commons' };

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Método não permitido.' });
  const src = String(req.query.src || '');
  const q = String(req.query.q || '').trim().replace(/\s+/g, ' ').toLowerCase().slice(0, 120);
  const page = Math.min(Math.max(parseInt(req.query.page, 10) || 1, 1), 50);
  if (!Object.hasOwn(PROVIDERS, src)) return res.status(400).json({ error: 'Fonte inválida.' });
  if (q.length < 2) return res.status(400).json({ error: 'Digite ao menos 2 caracteres para buscar.' });
  const type = String(req.query.type || '').toUpperCase();
  try {
    const result =
      src === 'europeana' ? await searchEuropeana(q, page, type)
      : src === 'flickr' ? await searchFlickr(q, page)
      : src === 'internetarchive' ? await searchInternetArchive(q, page, type)
      : src === 'wikimedia' ? await searchWikimedia(q, page, type)
      : await searchArquivoNacional(q, page, type);
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    return res.status(200).json({ provider: PROVIDERS[src], query: q, page, ...result });
  } catch (e) {
    return res.status(502).json({ error: 'Não foi possível consultar o acervo agora. Tente novamente em instantes.' });
  }
}
