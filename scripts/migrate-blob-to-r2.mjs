// Run on the operator's computer; credentials are read only from its environment.
// Default is a read-only inventory. --copy writes to R2 but never deletes Blob data.
import { list, get } from '@vercel/blob';
import { S3Client, HeadObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { createHash } from 'node:crypto';
import { Readable, Transform } from 'node:stream';

const copy = process.argv.includes('--copy');
for (const name of ['BLOB_READ_WRITE_TOKEN', ...(copy ? ['R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY'] : [])]) {
  if (!process.env[name]) throw new Error(`Configure ${name} no ambiente local, nunca no código ou no chat.`);
}
const bucket = process.env.R2_BUCKET || 'acervo-feminista-media';
const s3 = copy && new S3Client({
  region: 'auto', endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY },
  requestChecksumCalculation: 'WHEN_REQUIRED', responseChecksumValidation: 'WHEN_REQUIRED',
});
async function digest(body) {
  const hash = createHash('sha256');
  for await (const chunk of body) hash.update(chunk);
  return hash.digest('hex');
}
let cursor, count = 0, bytes = 0;
do {
  // No prefix: includes private media, discussion images, backups and legacy keys.
  const page = await list({ limit: 1000, cursor });
  for (const blob of page.blobs) {
    if (copy) {
      let existing;
      try { existing = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: blob.pathname })); }
      catch (error) { if (error.$metadata?.httpStatusCode !== 404) throw error; }
      if (existing && (existing.ContentLength !== blob.size || existing.Metadata?.['source-etag'] !== blob.etag)) {
        throw new Error(`Destino diferente já existe: ${blob.pathname}. Use um bucket vazio; nenhum arquivo será sobrescrito.`);
      }
      const source = await get(blob.pathname, { access: 'private', useCache: false });
      if (!source?.stream || source.blob.etag !== blob.etag) throw new Error('A origem mudou durante a cópia. Pause alterações e execute novamente.');
      let expected;
      if (existing) expected = await digest(Readable.fromWeb(source.stream));
      else {
        const hash = createHash('sha256');
        const meter = new Transform({ transform(chunk, _encoding, callback) { hash.update(chunk); callback(null, chunk); } });
        const input = Readable.fromWeb(source.stream);
        input.on('error', error => meter.destroy(error));
        await new Upload({ client: s3, queueSize: 2, partSize: 8 * 1024 ** 2, leavePartsOnError: false, params: {
          Bucket: bucket, Key: blob.pathname, Body: input.pipe(meter), ContentLength: blob.size,
          ContentType: source.blob.contentType, Metadata: { 'source-etag': blob.etag },
        } }).done();
        expected = hash.digest('hex');
      }
      const destination = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: blob.pathname }));
      if (destination.ContentLength !== blob.size || await digest(destination.Body) !== expected) throw new Error(`Verificação falhou: ${blob.pathname}`);
    }
    count++; bytes += blob.size;
    console.log(`${copy ? 'Verificado' : 'Inventário'}: ${blob.pathname} (${blob.size} bytes)`);
  }
  cursor = page.hasMore ? page.cursor : undefined;
} while (cursor);
console.log(JSON.stringify({ mode: copy ? 'copied-and-sha256-verified' : 'read-only', objects: count, bytes }));
