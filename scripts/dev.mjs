// Local stand-in for Vercel's static hosting + /api functions, used only by `npm run dev`.
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

for (const file of ['.env.development.local', '.env.local']) if (existsSync(file)) process.loadEnvFile(file);

const root = process.cwd();
const publicDir = path.join(root, 'public');
const port = Number(process.env.PORT) || 3000;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.vtt': 'text/vtt', '.json': 'application/json', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.bib': 'application/x-bibtex; charset=utf-8', '.mp4': 'video/mp4', '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.pdf': 'application/pdf' };

function enhance(res) {
  res.status = code => { res.statusCode = code; return res; };
  res.json = data => { if (!res.getHeader('Content-Type')) res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)); return res; };
  res.send = data => { if (typeof data === 'object' && !Buffer.isBuffer(data)) return res.json(data); res.end(data); return res; };
}

async function readBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString();
  if (!raw) return undefined;
  try { return JSON.parse(raw); } catch { return raw; }
}

http.createServer(async (req, res) => {
  enhance(res);
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
    if (url.pathname.startsWith('/api/')) {
      const name = url.pathname.slice(5).replace(/[^a-z0-9-]/gi, '');
      const file = path.join(root, 'api', name + '.js');
      if (!existsSync(file)) return res.status(404).json({ error: 'Not found' });
      req.query = Object.fromEntries(url.searchParams);
      req.body = await readBody(req);
      const mod = await import(pathToFileURL(file).href + '?t=' + (await stat(file)).mtimeMs);
      return await mod.default(req, res);
    }
    let rel = decodeURIComponent(url.pathname);
    if (rel === '/favicon.ico') rel = '/favicon.svg';
    else if (rel === '/admin') rel = '/admin.html';
    else if (rel === '/senha') rel = '/senha.html';
    if (rel.endsWith('/')) rel += 'index.html';
    else if (!path.extname(rel) && existsSync(path.join(publicDir, rel, 'index.html'))) rel += '/index.html';
    const file = path.join(publicDir, path.normalize(rel));
    if (!file.startsWith(publicDir) || !existsSync(file)) return res.status(404).end('Not found');
    res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    res.end(await readFile(file));
  } catch (e) {
    console.error(e);
    if (!res.headersSent) res.status(500).json({ error: 'Erro local.' });
  }
}).listen(port, () => console.log(`Acervo Feminista em http://localhost:${port}`));
