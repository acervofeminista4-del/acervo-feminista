import { get } from '@vercel/blob';
import { Readable } from 'node:stream';
import { sql } from '../lib/auth.js';
import { PUBLIC_PREFIX, publicKind } from '../lib/files.js';
import { readMirror } from '../lib/mirror.js';

const INLINE_KINDS = ['image', 'pdf', 'subtitle', 'audio', 'video'];

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.status(405).end();
  const pathname = typeof req.query.p === 'string' ? req.query.p : '';
  if (!pathname.startsWith(PUBLIC_PREFIX) || pathname.includes('..')) return res.status(404).end();
  try {
    const rows = await sql`SELECT content_type, original_filename FROM public.media_assets WHERE storage_key=${pathname} LIMIT 1`;
    const row = rows[0];
    const kind = row && publicKind(row.content_type, row.original_filename);
    if (!kind) return res.status(404).end();

    const range = typeof req.headers.range === 'string' && /^bytes=\d*-\d*$/.test(req.headers.range) ? req.headers.range : null;
    let blob = null;
    try {
      blob = await get(pathname, { access: 'private', headers: range ? { Range: range } : undefined });
    } catch (e) {
      console.error('blob_read_failed', e?.message);
    }
    if (!blob) {
      const copy = await readMirror(pathname);
      if (!copy) return res.status(404).end();
      res.setHeader('Content-Type', row.content_type);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400');
      res.setHeader('Content-Length', copy.buffer.length);
      if (kind === 'image' || kind === 'subtitle') res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
      const name = encodeURIComponent(row.original_filename || pathname.split('/').pop());
      res.setHeader('Content-Disposition', `${req.query.download === '1' || !INLINE_KINDS.includes(kind) ? 'attachment' : 'inline'}; filename*=UTF-8''${name}`);
      res.status(200);
      return req.method === 'HEAD' ? res.end() : res.end(copy.buffer);
    }

    const upstream = blob.headers;
    const status = range && upstream.get('content-range') ? 206 : 200;
    res.setHeader('Content-Type', row.content_type);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=31536000, stale-while-revalidate=86400');
    if (upstream.get('content-length')) res.setHeader('Content-Length', upstream.get('content-length'));
    if (status === 206) res.setHeader('Content-Range', upstream.get('content-range'));
    if (kind === 'image' || kind === 'subtitle') res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
    const filename = encodeURIComponent(row.original_filename || pathname.split('/').pop());
    const wantsDownload = req.query.download === '1' || !INLINE_KINDS.includes(kind);
    res.setHeader('Content-Disposition', `${wantsDownload ? 'attachment' : 'inline'}; filename*=UTF-8''${filename}`);
    res.status(status);
    if (req.method === 'HEAD') return res.end();
    Readable.fromWeb(blob.stream).pipe(res);
  } catch (e) {
    console.error(e);
    return res.status(404).end();
  }
}
