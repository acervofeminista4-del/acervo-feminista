import { createServer } from 'node:http';
import { httpServerHandler } from 'cloudflare:node';
import { route, withHeaders } from './routing.js';
import { uploadHandler } from './uploads.js';

// Literal lazy imports keep all existing APIs bundled but let static pages and
// diagnostics start before runtime secrets have been configured.
const handlers = {
  admin: () => import('../api/admin.js'),
  attachment: () => import('../api/attachment.js'),
  'auth-proxy': () => import('../api/auth-proxy.js'),
  backup: () => import('../api/backup.js'),
  discussions: () => import('../api/discussions.js'),
  external: () => import('../api/external.js'),
  file: () => import('../api/file.js'),
  media: () => import('../api/media.js'),
  public: () => import('../api/public.js'),
  restore: () => import('../api/restore.js'),
  search: () => import('../api/search.js'),
  subtitles: () => import('../api/subtitles.js'),
  'transcribe-video': () => import('../api/transcribe-video.js'),
  'verify-signup': () => import('../api/verify-signup.js'),
};

const server = createServer(async (req, res) => {
  res.status = code => { res.statusCode = code; return res; };
  res.json = value => { res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(value)); return res; };
  res.send = value => {
    if (value && typeof value === 'object' && !Buffer.isBuffer(value)) return res.json(value);
    res.end(value); return res;
  };
  try {
    const url = new URL(req.url, 'https://worker.local');
    const name = url.pathname.slice(5);
    if (!Object.hasOwn(handlers, name)) return res.status(404).json({ error: 'Não encontrado.' });
    const load = handlers[name];
    req.query = Object.fromEntries(url.searchParams);
    // Never allow caller-supplied proxy headers to bypass the shared rate limit.
    req.headers['x-real-ip'] = req.headers['cf-connecting-ip'] || 'unknown';
    const chunks = []; let length = 0;
    for await (const chunk of req) {
      length += chunk.length;
      if (length > 16 * 1024 * 1024) return res.status(413).json({ error: 'Requisição muito grande.' });
      chunks.push(chunk);
    }
    if (length) {
      const raw = Buffer.concat(chunks).toString();
      try { req.body = JSON.parse(raw); } catch { req.body = raw; }
    }
    await (await load()).default(req, res);
  } catch {
    console.error('cloudflare_api_failed');
    if (!res.headersSent) res.status(500).json({ error: 'Serviço indisponível. Verifique a configuração do Worker.' });
    else res.end();
  }
});
server.listen(8080);
const node = httpServerHandler({ port: 8080 });

export default {
  async fetch(request, env, ctx) {
    try {
      const original = new URL(request.url);
      const target = route(original);
      if (target.redirect) return withHeaders(Response.redirect(target.redirect, 308), original.pathname);
      let response;
      if (target.url.pathname === '/api/upload-token') {
        const { sql, requireAdmin } = await import('../lib/auth.js');
        response = await uploadHandler({
          bucket: env.MEDIA, secret: env.CRON_SECRET,
          authorize: req => requireAdmin({ headers: Object.fromEntries(req.headers) }),
          register: blob => sql`INSERT INTO public.media_assets(storage_key,original_filename,content_type,size_bytes) VALUES(${blob.pathname},${blob.pathname.split('/').pop()},${blob.contentType},${blob.size}) ON CONFLICT(storage_key) DO NOTHING`,
        })(request);
      } else if (target.url.pathname.startsWith('/api/')) {
        response = await node.fetch(new Request(target.url, request), env, ctx);
      } else {
        // Explicit index lookup preserves the existing Astro/Vercel URLs.
        if (target.url.pathname.endsWith('/')) target.url.pathname += 'index.html';
        else if (!target.url.pathname.split('/').pop().includes('.')) target.url.pathname += '/index.html';
        response = await env.ASSETS.fetch(new Request(target.url, request));
      }
      return withHeaders(response, original.pathname);
    } catch {
      console.error('cloudflare_request_failed');
      return withHeaders(Response.json({ error: 'Serviço indisponível. Verifique a configuração do Worker.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }), new URL(request.url).pathname);
    }
  },
  async scheduled(_event, env, ctx) {
    if (!env.CRON_SECRET) throw new Error('Configure CRON_SECRET para os backups.');
    const response = await node.fetch(new Request('https://worker.local/api/backup', {
      headers: { Authorization: 'Bearer ' + env.CRON_SECRET },
    }), env, ctx);
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error('Backup agendado falhou.');
    console.log('backup_complete', { pending: result.mediaPending });
  },
};
