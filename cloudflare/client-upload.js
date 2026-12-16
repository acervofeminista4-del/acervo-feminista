import { validateUpload } from '../client/upload-utils.js';

// Same call signature as the existing admin/editor upload helper. Only included
// in Cloudflare frontend bundles, never in the Vercel build.
export async function upload(pathname, file, options = {}) {
  const contentType = validateUpload(file, options.contentType || undefined);
  const endpoint = options.handleUploadUrl || '/api/upload-token';
  const headers = new Headers(options.headers);
  const send = async (method, body, session, part, signal = options.abortSignal) => {
    const h = new Headers(headers);
    if (session) h.set('x-upload-session', session);
    h.set('Content-Type', body instanceof Blob ? 'application/octet-stream' : 'application/json');
    const response = await fetch(endpoint + (part ? `?part=${part}` : ''), {
      method, headers: h, body: body instanceof Blob ? body : body ? JSON.stringify(body) : undefined, signal,
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Falha no upload.');
    return data;
  };
  const { session, partSize } = await send('POST', { pathname, size: file.size, contentType });
  const parts = [];
  try {
    for (let offset = 0; offset < file.size; offset += partSize) {
      const end = Math.min(offset + partSize, file.size);
      const part = await send('PUT', file.slice(offset, end), session, parts.length + 1);
      parts.push(part);
      options.onUploadProgress?.({ loaded: end, total: file.size, percentage: end / file.size * 100 });
    }
    return await send('POST', { parts }, session);
  } catch (error) {
    // A cancelled transfer still aborts on the server. R2 also expires abandoned uploads.
    await send('DELETE', null, session, undefined, null).catch(() => {});
    throw error;
  }
}
