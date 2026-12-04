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

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Método não permitido.' });
  const src = String(req.query.src || '');
  const q = String(req.query.q || '').trim().replace(/\s+/g, ' ').toLowerCase().slice(0, 120);
  const page = Math.min(Math.max(parseInt(req.query.page, 10) || 1, 1), 50);
  if (!['europeana', 'flickr'].includes(src)) return res.status(400).json({ error: 'Fonte inválida.' });
  if (q.length < 2) return res.status(400).json({ error: 'Digite ao menos 2 caracteres para buscar.' });
  try {
    const result = src === 'europeana' ? await searchEuropeana(q, page, String(req.query.type || '').toUpperCase()) : await searchFlickr(q, page);
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    return res.status(200).json({ provider: src === 'europeana' ? 'Europeana' : 'Flickr', query: q, page, ...result });
  } catch (e) {
    return res.status(502).json({ error: 'Não foi possível consultar o acervo agora. Tente novamente em instantes.' });
  }
}
