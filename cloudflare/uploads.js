import { SignJWT, jwtVerify } from 'jose';
import { validateUpload } from '../client/upload-utils.js';
import { PART_BYTES } from './storage.js';

const validPath = path => typeof path === 'string' && path.length <= 300 && /^media\/[\w.-]+(?:\/[\w.-]+)*$/.test(path) && !path.split('/').some(p => p === '.' || p === '..');
const json = (value, status = 200) => Response.json(value, { status, headers: { 'Cache-Control': 'no-store' } });

export function uploadHandler({ bucket, authorize, secret, register }) {
  return async request => {
    if (!['POST', 'PUT', 'DELETE'].includes(request.method)) return json({ error: 'Método não permitido.' }, 405);
    if (!await authorize(request)) return json({ error: 'Não autorizado.' }, 401);
    if (!secret || secret.length < 32) return json({ error: 'Configure CRON_SECRET com pelo menos 32 caracteres.' }, 503);
    const key = new TextEncoder().encode(secret);
    try {
      if (request.method === 'POST' && !request.headers.has('x-upload-session')) {
        const { pathname, size, contentType } = await request.json();
        if (!validPath(pathname) || !Number.isSafeInteger(size)) return json({ error: 'Arquivo inválido.' }, 400);
        validateUpload({ size, type: contentType }, contentType);
        const dot = pathname.lastIndexOf('.');
        const at = dot > pathname.lastIndexOf('/') ? dot : pathname.length;
        const path = pathname.slice(0, at) + '-' + crypto.randomUUID() + pathname.slice(at);
        const upload = await bucket.createMultipartUpload(path, { httpMetadata: { contentType } });
        const session = await new SignJWT({ path, uploadId: upload.uploadId, size, contentType })
          .setProtectedHeader({ alg: 'HS256' }).setAudience('acervo-r2-upload').setExpirationTime('24h').sign(key);
        return json({ session, partSize: PART_BYTES, pathname: path });
      }
      const { payload } = await jwtVerify(request.headers.get('x-upload-session') || '', key, { algorithms: ['HS256'], audience: 'acervo-r2-upload' });
      const { path, uploadId, size, contentType } = payload;
      if (!validPath(path)) return json({ error: 'Sessão inválida.' }, 400);
      const upload = bucket.resumeMultipartUpload(path, uploadId);
      if (request.method === 'DELETE') { await upload.abort(); return json({ ok: true }); }
      const count = Math.ceil(size / PART_BYTES);
      if (request.method === 'PUT') {
        const part = Number(new URL(request.url).searchParams.get('part'));
        if (!Number.isInteger(part) || part < 1 || part > count) return json({ error: 'Parte inválida.' }, 400);
        const expected = part === count ? size - PART_BYTES * (count - 1) : PART_BYTES;
        if (Number(request.headers.get('content-length')) !== expected) return json({ error: 'Tamanho da parte inválido.' }, 400);
        // One small buffer, never the entire video. Also satisfies R2's known-length requirement.
        const data = await request.arrayBuffer();
        if (data.byteLength !== expected) return json({ error: 'Parte incompleta.' }, 400);
        return json(await upload.uploadPart(part, data));
      }
      const { parts } = await request.json();
      if (!Array.isArray(parts) || parts.length !== count || parts.some((p, i) => p.partNumber !== i + 1 || typeof p.etag !== 'string')) return json({ error: 'Partes inválidas.' }, 400);
      const object = await upload.complete(parts);
      if (object.size !== size) return json({ error: 'Tamanho final incorreto.' }, 409);
      // Keep the initial media record used by editor attachments. The admin UI
      // can subsequently enrich its filename and alt text via registerFile.
      await register({ pathname: path, contentType, size });
      return json({ pathname: path, contentType, size });
    } catch {
      return json({ error: 'Não foi possível concluir o upload. Tente novamente.' }, 400);
    }
  };
}
