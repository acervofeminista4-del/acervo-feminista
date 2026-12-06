import assert from 'node:assert/strict';
import { fileType, validateUpload, mergeFiles, formatBytes } from '../client/upload-utils.js';
import { MAX_UPLOAD_BYTES } from '../lib/files.js';
assert.equal(MAX_UPLOAD_BYTES, 5 * 1024 ** 3);
const file = (name, type, size = 100) => ({ name, type, size, lastModified: 1 });
assert.equal(validateUpload(file('video.MP4', '')), 'video/mp4');
for (const [name, type] of [['filme.mkv', 'video/x-matroska'], ['audio.flac', 'audio/flac'], ['entrevista.opus', 'audio/ogg'], ['filme.avi', 'video/x-msvideo']]) {
  assert.equal(validateUpload(file(name, '')), type);
  assert.equal(validateUpload(file(name, 'application/octet-stream')), type);
}
assert.equal(fileType(file('legenda.srt', 'application/x-subrip')), 'text/plain');
assert.equal(validateUpload(file('audio.mp3', 'application/octet-stream')), 'audio/mpeg');
assert.equal(validateUpload(file('video-grande.mp4', 'video/mp4', 3 * 1024 ** 3)), 'video/mp4');
assert.equal(validateUpload(file('audio-grande.wav', 'audio/wav', MAX_UPLOAD_BYTES)), 'audio/wav');
assert.equal(validateUpload(file('video.webm', 'video/webm', MAX_UPLOAD_BYTES)), 'video/webm');
assert.throws(() => validateUpload(file('video.mp4', 'video/mp4', MAX_UPLOAD_BYTES + 1)), /5 GB/);
assert.throws(() => validateUpload(file('vazio.txt', 'text/plain', 0)), /vazio/);
assert.throws(() => validateUpload(file('programa.exe', 'application/octet-stream')), /Formato/);
assert.equal(validateUpload(new Blob(['WEBVTT'], { type: 'text/vtt' })), 'text/vtt');
const first = file('a.mp4', 'video/mp4');
const second = file('b.mp3', 'audio/mpeg');
assert.deepEqual(mergeFiles([first], [{ ...first }, second]), [first, second]);
assert.equal(mergeFiles([first], [{ ...first, lastModified: 2 }]).length, 2);
assert.equal(formatBytes(1024), '1.0 KB');
assert.equal(formatBytes(1048576), '1.0 MB');
assert.equal(formatBytes(MAX_UPLOAD_BYTES), '5.00 GB');
console.log('PASS validation: empty/oversize/unsupported, MIME fallback, subtitles, queue deduplication and sizes.');

// Exercise the server callback with mocked auth/storage; no real upload or database write.
const fs = await import('node:fs/promises');
const vm = await import('node:vm');
const handlerSource = (await fs.readFile(new URL('../api/upload-token.js', import.meta.url), 'utf8'))
  .replace(/^import .*;\n/gm, '').replace('export default async function handler', 'async function handler');
let tokenOptions;
const context = vm.createContext({
  MAX_UPLOAD_BYTES, UPLOAD_TYPES: ['video/*', 'audio/*'],
  requireAdmin: async () => ({ email: 'test@example.invalid' }),
  handleUpload: async options => { tokenOptions = await options.onBeforeGenerateToken('media/test.mp4'); return { ok: true }; },
});
vm.runInContext(handlerSource + ';globalThis.handler = handler;', context);
let status;
const response = { status(code) { status = code; return this; }, json() {} };
await context.handler({ method: 'POST', body: {} }, response);
assert.equal(status, 200);
assert.equal(tokenOptions.maximumSizeInBytes, 5 * 1024 ** 3);
assert.equal(tokenOptions.addRandomSuffix, true);
console.log('PASS server upload authorization: shared 5 GiB limit in token callback.');
