// Gera uma página estática indexável para cada seção e categoria, atualiza o sitemap
// e injeta o mapa do site em public/index.html. Execute: npm run build:seo
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { ROUTES, SITE, routePath } from './seo-routes.mjs';

for (const file of ['.env.development.local', '.env.local', '/vercel/share/.env.project']) {
  if (!process.env.DATABASE_URL && existsSync(file)) process.loadEnvFile(file);
}

const root = process.cwd();
const publicDir = path.join(root, 'public');
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const KIND_LABEL = { categoria: 'Categorias', secao: 'Seções', audiovisual: 'Audiovisual' };
const titleOf = (r) => r.title || (r.kind === 'categoria' ? `${r.label} — Categoria | Acervo Feminista` : r.kind === 'audiovisual' ? `${r.label} — Audiovisual | Acervo Feminista` : `${r.label} | Acervo Feminista`);
const urlOf = (r) => SITE + routePath(r);

async function loadEntries() {
  if (!process.env.DATABASE_URL) return [];
  try {
    const { neon } = await import('@neondatabase/serverless');
    const sql = neon(process.env.DATABASE_URL);
    const rows = await sql`SELECT title, section, metadata FROM public.content_entries WHERE COALESCE(metadata->>'type','entry') = 'entry' ORDER BY updated_at DESC`;
    const articles = await sql`SELECT title, category, author, year, axes FROM public.articles WHERE status='published' ORDER BY published_at DESC NULLS LAST`;
    return [
      ...rows.map((x) => ({ title: x.title, category: x.section, author: x.metadata?.author, year: x.metadata?.year, axes: x.metadata?.axes || [] })),
      ...articles.map((x) => ({ title: x.title, category: x.category, author: x.author, year: x.year, axes: x.axes || [] })),
    ];
  } catch (e) {
    console.warn('Sem acesso ao banco; listas de entradas não serão incluídas:', e.message);
    return [];
  }
}

const strip = (html) => html
  .replace(/<!--seo-head:start-->[\s\S]*?<!--seo-head:end-->/g, '')
  .replace(/<!--seo-banner:start-->[\s\S]*?<!--seo-banner:end-->/g, '')
  .replace(/<!--seo-map:start-->[\s\S]*?<!--seo-map:end-->/g, '');

function sitemapNav() {
  const groups = ['categoria', 'secao', 'audiovisual'].map((kind) => {
    const items = ROUTES.filter((r) => r.kind === kind).map((r) => `<li><a href="${routePath(r)}">${esc(r.label)}</a></li>`).join('');
    return `<div><h2 style="margin:0 0 8px;font-weight:700">${KIND_LABEL[kind]}</h2><ul style="margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px">${items}</ul></div>`;
  }).join('');
  return `<!--seo-map:start--><nav id="mapa-do-site" aria-label="Mapa do site" style="background:#090507;color:#fff4f9;padding:32px 24px;border-top:2px solid #e11d74"><div style="max-width:1200px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:24px"><div><h2 style="margin:0 0 8px;font-weight:700">Acervo Feminista</h2><a href="/">Página inicial</a></div>${groups}</div></nav><!--seo-map:end-->`;
}

function banner(r, entries) {
  const parent = r.parent ? ROUTES.find((x) => x.slug === r.parent) : null;
  const crumbs = [`<a href="/">Início</a>`];
  if (r.kind === 'audiovisual') crumbs.push(`<a href="/secao/audiovisual/">Audiovisual</a>`);
  else if (parent) crumbs.push(`<a href="${routePath(parent)}">${esc(parent.label)}</a>`);
  else crumbs.push(esc(r.kind === 'categoria' ? 'Categorias' : 'Seções'));
  crumbs.push(`<span aria-current="page">${esc(r.label)}</span>`);
  const list = entries.length
    ? `<ul style="margin:12px 0 0;padding-left:20px;columns:2 320px">${entries.slice(0, 40).map((e) => `<li>${esc(e.title)}${e.author ? ` — ${esc(e.author)}` : ''}${e.year ? ` (${esc(e.year)})` : ''}</li>`).join('')}</ul>`
    : '';
  return `<!--seo-banner:start--><div id="rota-atual" style="background:#fff4f9;border-bottom:2px solid #090507;padding:16px 24px"><div style="max-width:1200px;margin:0 auto"><nav aria-label="Trilha de navegação" style="display:flex;flex-wrap:wrap;gap:8px">${crumbs.join('<span aria-hidden="true">›</span>')}</nav><h2 style="margin:8px 0 4px;font-weight:700">${esc(r.label)}</h2><p style="margin:0;max-width:75ch">${esc(r.description)}</p>${list}</div></div><!--seo-banner:end-->`;
}

function jsonLd(r, entries) {
  const parent = r.parent ? ROUTES.find((x) => x.slug === r.parent) : null;
  const trail = [{ name: 'Início', url: SITE + '/' }];
  if (r.kind === 'audiovisual') trail.push({ name: 'Audiovisual', url: `${SITE}/secao/audiovisual/` });
  else if (parent) trail.push({ name: parent.label, url: urlOf(parent) });
  trail.push({ name: r.label, url: urlOf(r) });
  const graph = [
    {
      '@type': 'CollectionPage', '@id': urlOf(r) + '#page', url: urlOf(r), name: titleOf(r), description: r.description,
      inLanguage: r.lang || 'pt-BR', isPartOf: { '@id': SITE + '/#website' },
      ...(entries.length ? { mainEntity: { '@type': 'ItemList', numberOfItems: entries.length, itemListElement: entries.slice(0, 40).map((e, i) => ({ '@type': 'ListItem', position: i + 1, name: e.title })) } } : {}),
    },
    { '@type': 'BreadcrumbList', itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: t.url })) },
  ];
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

function entriesFor(r, all) {
  if (r.kind !== 'categoria') return [];
  const inCat = all.filter((e) => e.category === r.category);
  return r.axis ? inCat.filter((e) => (e.axes || []).includes(r.axis)) : inCat;
}

function applyMeta(html, r) {
  const t = esc(titleOf(r));
  const d = esc(r.description);
  const u = urlOf(r);
  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${t}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${d}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${u}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${u}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${t}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${d}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${t}$2`)
    .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${d}$2`)
    .replace(/(<meta property="og:locale" content=")[^"]*(")/, `$1${r.lang === 'en' ? 'en_US' : r.lang === 'es' ? 'es_ES' : 'pt_BR'}$2`);
}

function injectHead(html, extra) {
  const i = html.indexOf('</head>');
  return html.slice(0, i) + `<!--seo-head:start-->${extra}<!--seo-head:end-->` + html.slice(i);
}

function injectBeforeLastBody(html, extra) {
  const i = html.lastIndexOf('</body>');
  return html.slice(0, i) + extra + html.slice(i);
}

const clientSource = await readFile(path.join(root, 'scripts', 'routes-client.js'), 'utf8');
const clientRoutes = ROUTES.map((r) => ({ path: routePath(r), kind: r.kind, slug: r.slug, label: r.label, title: titleOf(r), description: r.description, category: r.category, axis: r.axis, avCategory: r.avCategory, target: r.target, parent: r.parent }));
await writeFile(path.join(publicDir, 'assets', 'routes.js'), `window.__ACERVO_ROUTES=${JSON.stringify(clientRoutes)};\n${clientSource}`);

const baseHtml = strip(await readFile(path.join(publicDir, 'index.html'), 'utf8'));
const allEntries = await loadEntries();

const home = injectBeforeLastBody(baseHtml, `${sitemapNav()}<script src="/assets/routes.js" defer></script>`);
await writeFile(path.join(publicDir, 'index.html'), home.replace('<script src="/assets/routes.js" defer></script>', '<script src="/assets/routes.js" defer></script>'));

for (const dir of ['categoria', 'secao', 'audiovisual']) await rm(path.join(publicDir, dir), { recursive: true, force: true });

for (const r of ROUTES) {
  const entries = entriesFor(r, allEntries);
  let html = applyMeta(baseHtml, r);
  html = injectHead(html, `<script type="application/ld+json">${jsonLd(r, entries)}</script><script>window.__ACERVO_ROUTE=${JSON.stringify({ path: routePath(r) })}</script>`);
  html = html.replace(/(<section id="topo")/, `${banner(r, entries)}$1`);
  html = injectBeforeLastBody(html, `${sitemapNav()}<script src="/assets/routes.js" defer></script>`);
  const dir = path.join(publicDir, r.kind, r.slug);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, 'index.html'), html);
}

const today = new Date().toISOString().slice(0, 10);
const url = (loc, priority, freq = 'weekly') => `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${freq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[url(SITE + '/', '1.0'), ...ROUTES.map((r) => url(urlOf(r), r.kind === 'categoria' ? '0.8' : '0.7'))].join('\n')}\n</urlset>\n`;
await writeFile(path.join(publicDir, 'sitemap.xml'), sitemap);

console.log(`Geradas ${ROUTES.length} páginas, sitemap.xml e assets/routes.js (${allEntries.length} entradas lidas do banco).`);
