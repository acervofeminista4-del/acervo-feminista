import assert from 'node:assert/strict';
import { fileType, validateUpload, mergeFiles, formatBytes } from '../client/upload-utils.js';
import { MAX_UPLOAD_BYTES, MAX_VIDEO_UPLOAD_BYTES, uploadPolicy } from '../lib/files.js';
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
assert.equal(MAX_VIDEO_UPLOAD_BYTES, 15 * 1024 ** 3);
for (const name of ['video.mp4', 'video.webm', 'video.mkv', 'video.avi', 'video.mov']) {
  assert.ok(validateUpload(file(name, '', MAX_VIDEO_UPLOAD_BYTES)).startsWith('video/'));
  assert.throws(() => validateUpload(file(name, '', MAX_VIDEO_UPLOAD_BYTES + 1)), /15 GB/);
}
assert.equal(validateUpload(file('video.mp4', 'video/mp4', MAX_UPLOAD_BYTES + 1)), 'video/mp4');
for (const [name,type] of [['audio.wav','audio/wav'], ['book.pdf','application/pdf'], ['cover.png','image/png'], ['subtitle.vtt','text/vtt']]) {
  assert.equal(validateUpload(file(name,type,MAX_UPLOAD_BYTES)),type);
  assert.throws(() => validateUpload(file(name,type,MAX_UPLOAD_BYTES + 1)), /5 GB/);
}
assert.equal(formatBytes(MAX_VIDEO_UPLOAD_BYTES), '15.00 GB');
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
let tokenOptions, tokenCallback;
let authorized = true;
const context = vm.createContext({
  uploadPolicy,
  requireAdmin: async () => authorized ? { email: 'test@example.invalid' } : null,
  handleUpload: async options => {
    tokenCallback = options.onBeforeGenerateToken;
    tokenOptions = await tokenCallback('media/test.mp4', JSON.stringify({contentType:'video/mp4'}));
    return { ok: true };
  },
});
vm.runInContext(handlerSource + ';globalThis.handler = handler;', context);
let status;
const response = { status(code) { status = code; return this; }, json() {} };
await context.handler({ method: 'POST', body: {} }, response);
assert.equal(status, 200);
assert.equal(tokenOptions.maximumSizeInBytes, MAX_VIDEO_UPLOAD_BYTES);
assert.deepEqual(tokenOptions.allowedContentTypes, ['video/*']);
assert.equal(tokenOptions.addRandomSuffix, true);
for (const contentType of ['audio/wav','image/png','application/pdf','text/vtt',42,{}]) {
  const options = await tokenCallback('media/test',JSON.stringify({contentType}));
  assert.equal(options.maximumSizeInBytes, MAX_UPLOAD_BYTES);
}
assert.equal((await tokenCallback('media/legacy.mp4',null)).maximumSizeInBytes,MAX_UPLOAD_BYTES);
await assert.rejects(tokenCallback('media/test','invalid json'));
await assert.rejects(tokenCallback('other/video.mp4',JSON.stringify({contentType:'video/mp4'})),/Caminho/);
await assert.rejects(tokenCallback('media/../video.mp4',JSON.stringify({contentType:'video/mp4'})),/Caminho/);
authorized=false;
await assert.rejects(tokenCallback('media/test.mp4',JSON.stringify({contentType:'video/mp4'})),/Não autorizado/);
console.log('PASS server upload authorization: 15 GiB tokens restricted to video, other/legacy requests 5 GiB, auth/path checks preserved.');

// Exercise the Files tab's actual upload helper with a large video, without storage writes.
const adminSource = await fs.readFile(new URL('../client/admin.js',import.meta.url),'utf8');
const uploadOneSource = adminSource.slice(adminSource.indexOf('async function uploadOne('), adminSource.indexOf('function renderQueue()'));
let transfers = 0;
const uploadContext = vm.createContext({
  validateUpload, IMAGE_TYPES:['image/png'], pendingRegistration:new WeakMap(),
  safeName:name=>name, publicUrl:path=>path, token:async()=>'test', api:async()=>({}),
  upload:async(pathname,f,options)=>{
    transfers++;
    assert.equal(f.size,MAX_VIDEO_UPLOAD_BYTES);
    assert.equal(options.multipart,true);
    assert.equal(JSON.parse(options.clientPayload).contentType,'video/mp4');
    assert.equal(options.handleUploadUrl,'/api/upload-token');
    return {pathname};
  },
});
vm.runInContext(uploadOneSource+';globalThis.uploadOne=uploadOne;',uploadContext);
await uploadContext.uploadOne(file('large.mp4','video/mp4',MAX_VIDEO_UPLOAD_BYTES),{makePublic:false});
assert.equal(transfers,1);
await assert.rejects(uploadContext.uploadOne(file('large.mp4','video/mp4',MAX_VIDEO_UPLOAD_BYTES+1),{makePublic:false}),/15 GB/);
assert.equal(transfers,1);
const html = await fs.readFile(new URL('../src/pages/admin.html',import.meta.url),'utf8');
assert.match(html,/vídeos até 15 GB; áudios até 5 GB/);
assert.match(html,/vídeos até 15 GB; demais arquivos até 5 GB/);
console.log('PASS Files tab: large video uses multipart/video token payload, oversize never transfers; UI states separate video/audio limits.');
