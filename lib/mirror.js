import { get } from '@vercel/blob';
import { sql } from './auth.js';

export const MAX_MIRROR_BYTES = 25 * 1024 * 1024;

let ready;
export function ensureMirrorTable() {
  ready ??= sql`CREATE TABLE IF NOT EXISTS public.media_files (
    storage_key text PRIMARY KEY,
    content_type text NOT NULL DEFAULT 'application/octet-stream',
    size_bytes bigint NOT NULL DEFAULT 0,
    data bytea NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  )`.catch((e) => {
    ready = undefined;
    throw e;
  });
  return ready;
}

export async function mirrorBlob(pathname, contentType, size) {
  if (size && size > MAX_MIRROR_BYTES) return { mirrored: false, reason: 'too_large' };
  try {
    await ensureMirrorTable();
    const blob = await get(pathname, { access: 'private' });
    if (!blob) return { mirrored: false, reason: 'not_found' };
    const buffer = Buffer.from(await new Response(blob.stream).arrayBuffer());
    if (buffer.length > MAX_MIRROR_BYTES) return { mirrored: false, reason: 'too_large' };
    const type = contentType || blob.blob?.contentType || 'application/octet-stream';
    await sql`INSERT INTO public.media_files(storage_key,content_type,size_bytes,data)
      VALUES(${pathname},${type},${buffer.length},decode(${buffer.toString('base64')},'base64'))
      ON CONFLICT(storage_key) DO UPDATE SET content_type=EXCLUDED.content_type,size_bytes=EXCLUDED.size_bytes,data=EXCLUDED.data,created_at=now()`;
    return { mirrored: true };
  } catch (e) {
    console.error('mirror_failed', e?.message);
    return { mirrored: false, reason: 'error' };
  }
}

export async function readMirror(pathname) {
  try {
    await ensureMirrorTable();
    const rows = await sql`SELECT content_type, encode(data,'base64') AS b64 FROM public.media_files WHERE storage_key=${pathname} LIMIT 1`;
    if (!rows[0]) return null;
    return { contentType: rows[0].content_type, buffer: Buffer.from(rows[0].b64, 'base64') };
  } catch (e) {
    console.error('mirror_read_failed', e?.message);
    return null;
  }
}

export async function deleteMirror(pathname) {
  try {
    await ensureMirrorTable();
    await sql`DELETE FROM public.media_files WHERE storage_key=${pathname}`;
  } catch (e) {
    console.error('mirror_delete_failed', e?.message);
  }
}
