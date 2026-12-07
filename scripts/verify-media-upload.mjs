import assert from 'node:assert/strict';
import { initMediaUpload } from '../client/media-upload.js';

class Element {
  constructor() {
    this.disabled = false; this.value = ''; this.textContent = ''; this.listeners = {};
    const classes = new Set();
    this.classList = { add: value => classes.add(value), remove: value => classes.delete(value), contains: value => classes.has(value), toggle(value, on) { if (on) classes.add(value); else classes.delete(value); } };
  }
  setAttribute() {}
  addEventListener(type, fn) { this.listeners[type] = fn; }
}
const elements = new Map();
const $ = id => { if (!elements.has(id)) elements.set(id, new Element()); return elements.get(id); };
const ids = ['av-media-file', 'av-media-send', 'av-media-clear', 'av-media-retry', 'av-media-cancel', 'av-title'];
const controls = ids.map($);
$('av-form').querySelectorAll = () => controls;
$('av-title').disabled = true;
let category = 'Filmes & Documentários';
let url = '/previous.mp4';
let count = 0;
let behavior = async () => '/new.mp4';
const uploader = initMediaUpload({ $, getCategory: () => category, send: async (...args) => { count++; return behavior(...args); }, onUploaded: value => { url = value; }, message: (id, text) => { $(id).textContent = text; $(id).classList.remove('hidden'); } });
const choose = files => $('av-media-file').onchange({ target: { files } });
const file = { name: 'video.mkv', type: '', size: 60 * 1024 ** 2 };
choose([file]); assert.equal(uploader.hasSelection(), true); assert.equal(count, 0); assert.equal(url, '/previous.mp4');
assert.match($('av-media-selection').textContent, /video.mkv/);
assert.equal($('av-media-send').disabled, false);
choose([]); assert.equal($('av-media-send').disabled, false);
choose([file, file]); assert.match($('av-media-status').textContent, /apenas um/); assert.equal(count, 0);
category = 'Áudios'; await $('av-media-send').onclick(); assert.equal(count, 0); assert.match($('av-media-status').textContent, /categoria/);
category = 'Filmes & Documentários';
behavior = async () => { throw new Error('Failed to  retrieve the client token'); };
await $('av-media-send').onclick(); assert.equal(url, '/previous.mp4'); assert.equal(uploader.isBusy(), false);
assert.match($('av-media-status').textContent, /autorizar/); assert.equal($('av-media-retry').classList.contains('hidden'), false);
assert.equal($('av-title').disabled, true);
behavior = async (f, type, options) => { options.onUploadProgress({percentage: 50}); assert.equal($('av-media-progress').value, 50); options.onRegister(); assert.equal($('av-media-cancel').disabled, true); return '/new.mp4'; };
await $('av-media-retry').onclick(); assert.equal(url, '/new.mp4'); assert.equal(uploader.hasSelection(), false); assert.equal($('av-media-send').disabled, true);
assert.match($('av-media-status').textContent, /Salvar e publicar/);
choose([file]);
behavior = (f, type, options) => new Promise((resolve, reject) => options.abortSignal.addEventListener('abort', () => reject(new Error('abort'))));
const pending = $('av-media-send').onclick(); assert.equal(uploader.isBusy(), true);
const before = count; await $('av-media-send').onclick(); assert.equal(count, before);
uploader.reset(); assert.match($('av-media-selection').textContent, /video.mkv/);
$('av-media-cancel').onclick(); await pending; assert.equal(url, '/new.mp4'); assert.match($('av-media-status').textContent, /cancelado/);
assert.equal(uploader.isBusy(), false); assert.equal($('av-title').disabled, true);
$('av-media-clear').onclick(); assert.equal($('av-media-send').disabled, true);
const drop = files => { const e = { dataTransfer: { types: ['Files'], files }, preventDefault() {} }; $('av-media-dropzone').listeners.drop(e); };
drop([file]); assert.equal(count, before); assert.equal($('av-media-send').disabled, false);
choose([{...file, size: 15 * 1024 ** 3}]); assert.equal($('av-media-send').disabled, false);
assert.match($('av-media-selection').textContent, /15.00 GB/);
choose([{...file, size: 15 * 1024 ** 3 + 1}]); assert.match($('av-media-status').textContent, /15 GB/);
const event = { dataTransfer: { types: ['Files'], files: [file] }, preventDefault() {} };
$('av-media-dropzone').listeners.dragenter(event); $('av-media-dropzone').listeners.dragenter(event);
$('av-media-dropzone').listeners.dragleave(event); assert.equal($('av-media-dropzone').classList.contains('over'), true);
$('av-media-dropzone').listeners.dragleave(event); assert.equal($('av-media-dropzone').classList.contains('over'), false);
console.log('PASS media controller: explicit send, cancel picker, multiple files, category revalidation, local errors, retry, progress, cancellation, lock restoration, drag/drop and 15 GB video limit.');

// Exercise the catalog's actual transfer/registration function without contacting Blob.
const { readFile } = await import('node:fs/promises');
const { runInNewContext } = await import('node:vm');
const { validateUpload } = await import('../client/upload-utils.js');
const catalog = await readFile(new URL('../client/catalog-admin.js', import.meta.url), 'utf8');
const body = catalog.slice(catalog.indexOf('  async function putPublic('), catalog.indexOf('  /* ---------- Audiovisual'));
let transfers = 0, registrations = 0, failRegistration = true;
const context = {
  pendingRegistration: new WeakMap(), validateUpload, safeName: name => name, publicUrl: path => path,
  token: async () => 'test',
  upload: async (pathname, f, options) => { transfers++; assert.equal(options.multipart, true); assert.equal(JSON.parse(options.clientPayload).contentType,'video/x-matroska'); return {pathname}; },
  api: async () => { registrations++; if (failRegistration) throw new Error('registro falhou'); },
};
runInNewContext(body + ';globalThis.putPublic = putPublic;', context);
await assert.rejects(context.putPublic(file, file.name, 'video/x-matroska'), /registro falhou/);
assert.equal(transfers, 1);
failRegistration = false;
await context.putPublic(file, file.name, 'video/x-matroska');
assert.equal(transfers, 1); assert.equal(registrations, 2);
console.log('PASS catalog recovery: registration retry reuses completed transfer.');

const largeVideo = {...file, size: 15 * 1024 ** 3};
await context.putPublic(largeVideo, largeVideo.name, 'video/x-matroska');
assert.equal(transfers,2);
await assert.rejects(context.putPublic({...largeVideo,size:largeVideo.size+1},largeVideo.name,'video/x-matroska'),/15 GB/);
assert.equal(transfers,2);
console.log('PASS catalog: 15 GiB video uses multipart with video token payload; above-limit file never starts transfer.');
