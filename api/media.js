import { get } from '@vercel/blob';
import { Readable } from 'node:stream';
import { sql } from '../lib/auth.js';

const PUBLIC_PREFIX = 'media/public/';
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.status(405).end();
  const pathname = typeof req.query.p === 'string' ? req.query.p : '';
  if (!pathname.startsWith(PUBLIC_PREFIX) || pathname.includes('..')) return res.status(404).end();
  try {
    const rows = await sql`SELECT content_type FROM public.media_assets WHERE storage_key=${pathname} LIMIT 1`;
    const contentType = rows[0]?.content_type;
    if (!IMAGE_TYPES.includes(contentType)) return res.status(404).end();
    const blob = await get(pathname, { access: 'private' });
    if (!blob) return res.status(404).end();
    res.setHeader('Content-Type', contentType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800');
    res.setHeader('Content-Disposition', 'inline');
    if (req.method === 'HEAD') return res.status(200).end();
    Readable.fromWeb(blob.stream).pipe(res);
  } catch (e) {
    console.error(e);
    return res.status(404).end();
  }
}
