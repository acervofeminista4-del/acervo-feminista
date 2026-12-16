// The subset of the Blob API used by the application, backed by a private R2 bucket.
export const PART_BYTES = 8 * 1024 * 1024;

export async function* chunks(stream, size = PART_BYTES) {
  const reader = stream.getReader();
  let buffer = new Uint8Array(size), used = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      for (let offset = 0; offset < value.length;) {
        const count = Math.min(size - used, value.length - offset);
        buffer.set(value.subarray(offset, offset + count), used);
        used += count; offset += count;
        if (used === size) { yield buffer; buffer = new Uint8Array(size); used = 0; }
      }
    }
    if (used) yield buffer.subarray(0, used);
  } finally { await reader.cancel().catch(() => {}); reader.releaseLock(); }
}

const info = object => ({
  pathname: object.key, size: object.size, uploadedAt: object.uploaded,
  contentType: object.httpMetadata?.contentType || 'application/octet-stream',
});

export function createStorage(bucket) {
  return {
    async get(key, options = {}) {
      const range = options.headers && new Headers(options.headers).get('range');
      let object;
      try { object = await bucket.get(key, range ? { range: new Headers({ range }) } : undefined); }
      catch (error) {
        // Existing media handler has no 416 branch. Return a normal full read for
        // an unsatisfiable range instead of converting a valid object to a 404.
        if (!String(error.message).endsWith('(10039)')) throw error;
        object = await bucket.get(key);
      }
      if (!object) return null;
      const headers = new Headers({ 'content-type': info(object).contentType });
      const partial = range && object.range && (object.range.offset !== 0 || object.range.length !== object.size);
      headers.set('content-length', String(partial ? object.range.length : object.size));
      if (partial) headers.set('content-range', `bytes ${object.range.offset}-${object.range.offset + object.range.length - 1}/${object.size}`);
      return { stream: object.body, headers, blob: info(object) };
    },
    async head(key) {
      const object = await bucket.head(key);
      if (!object) throw new Error('Arquivo não encontrado.');
      return info(object);
    },
    async put(key, body, options = {}) {
      if (options.addRandomSuffix !== false) {
        const dot = key.lastIndexOf('.');
        const at = dot > key.lastIndexOf('/') ? dot : key.length;
        key = key.slice(0, at) + '-' + crypto.randomUUID() + key.slice(at);
      }
      const metadata = { httpMetadata: { contentType: options.contentType || 'application/octet-stream' } };
      let object;
      if (body instanceof ReadableStream) {
        // R2 single PUT is limited to 5 GiB; backups/restores must also support
        // the application's existing 15 GiB videos without buffering the file.
        const upload = await bucket.createMultipartUpload(key, metadata);
        const parts = [];
        try {
          for await (const part of chunks(body)) parts.push(await upload.uploadPart(parts.length + 1, part));
          if (parts.length) object = await upload.complete(parts);
          else { await upload.abort(); object = await bucket.put(key, new Uint8Array(), metadata); }
        } catch (error) { await upload.abort().catch(() => {}); throw error; }
      } else object = await bucket.put(key, body, metadata);
      return info(object);
    },
    del(keys) { return bucket.delete(keys); },
    async list({ prefix, cursor, limit = 1000 } = {}) {
      const page = await bucket.list({ prefix, cursor, limit });
      return { blobs: page.objects.map(info), hasMore: page.truncated, cursor: page.truncated ? page.cursor : undefined };
    },
  };
}
