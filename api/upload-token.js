import { handleUpload } from '@vercel/blob/client';
import { sql, requireAdmin } from '../lib/auth.js';
import { UPLOAD_TYPES, MAX_UPLOAD_BYTES } from '../lib/files.js';
import { mirrorBlob } from '../lib/mirror.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    const result = await handleUpload({
      body: req.body,
      request: req,
      onBeforeGenerateToken: async (pathname) => {
        const user = await requireAdmin(req);
        if (!user) throw new Error('Não autorizado.');
        if (!pathname.startsWith('media/') || pathname.includes('..')) throw new Error('Caminho inválido.');
        return {
          allowedContentTypes: UPLOAD_TYPES,
          maximumSizeInBytes: MAX_UPLOAD_BYTES,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ email: user.email }),
        };
      },
      onUploadCompleted: async ({ blob }) => {
        await sql`INSERT INTO public.media_assets(storage_key,original_filename,content_type,size_bytes) VALUES(${blob.pathname},${blob.pathname.split('/').pop()},${blob.contentType || 'application/octet-stream'},${blob.size || 0}) ON CONFLICT(storage_key) DO NOTHING`;
        await mirrorBlob(blob.pathname, blob.contentType, blob.size);
      },
    });
    return res.status(200).json(result);
  } catch (e) {
    console.error(e);
    return res.status(400).json({ error: 'Não foi possível autorizar o upload.' });
  }
}
