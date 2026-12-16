import assert from 'node:assert/strict';
import { route, withHeaders } from '../cloudflare/routing.js';
import { createStorage, chunks, PART_BYTES } from '../cloudflare/storage.js';
import { uploadHandler } from '../cloudflare/uploads.js';
import { upload as clientUpload } from '../cloudflare/client-upload.js';
import { randomBytes } from 'node:crypto';

for (const [input, output] of [['/admin','/admin.html'], ['/senha','/senha.html'], ['/favicon.ico','/favicon.svg']]) {
  assert.equal(route(new URL('https://example.invalid' + input)).url.pathname, output);
}
const auth = route(new URL('https://example.invalid/api/auth/sign-in/email?p=forged&x=1')).url;
assert.equal(auth.pathname, '/api/auth-proxy'); assert.equal(auth.searchParams.get('p'), 'sign-in/email');
assert.equal(auth.searchParams.get('x'), '1');
assert.equal(route(new URL('https://example.invalid/categoria/')).redirect, 'https://example.invalid/');
assert.equal(route(new URL('https://acervofeminista.site/admin.html?q=1')).redirect, 'https://acervofeminista.org/admin?q=1');
assert.equal(route(new URL('https://example.invalid/audiovisual/palestras-e-conferencias/x?q=1')).redirect, 'https://example.invalid/audiovisual/conferencias-e-debates/x?q=1');
for (const path of ['/admin','/admin.html','/senha','/api/public']) assert.equal(withHeaders(new Response(), path).headers.get('x-robots-tag'), 'noindex, nofollow');
assert.match(withHeaders(new Response(), '/').headers.get('content-security-policy'), /frame-ancestors 'self'/);
assert.equal(withHeaders(new Response(null, {headers:{'Content-Security-Policy':"default-src 'none'; sandbox"}}), '/api/media').headers.get('content-security-policy'), "default-src 'none'; sandbox");

class Bucket {
  objects = new Map(); sessions = new Map(); aborted = 0;
  async put(key, value, options = {}) {
    const data = new Uint8Array(await new Response(value).arrayBuffer());
    const object = { key, size: data.length, uploaded: new Date(), httpMetadata: options.httpMetadata, data };
    this.objects.set(key, object); return object;
  }
  async head(key) { return this.objects.get(key) || null; }
  async get(key, options) {
    const object = this.objects.get(key); if (!object) return null;
    let data = object.data, range;
    const input = options?.range?.get('range');
    if (input) { const [, start, end] = /bytes=(\d+)-(\d*)/.exec(input); const offset = +start; data = data.slice(offset, end ? +end+1 : undefined); range={offset,length:data.length}; }
    return {...object, range, body: new Blob([data]).stream()};
  }
  async delete(keys) { for (const key of [keys].flat()) this.objects.delete(key); }
  async list({prefix = ''} = {}) { return {objects:[...this.objects.values()].filter(x=>x.key.startsWith(prefix)),truncated:false}; }
  async createMultipartUpload(key, options) {
    const uploadId = crypto.randomUUID(), parts = new Map();
    const session = {
      key, uploadId,
      uploadPart: async (partNumber, data) => { parts.set(partNumber, new Uint8Array(data)); return {partNumber,etag:`part-${partNumber}`}; },
      complete: async list => { const body = new Blob(list.map(p=>parts.get(p.partNumber))); return this.put(key, body, options); },
      abort: async () => { this.aborted++; this.sessions.delete(uploadId); },
    };
    this.sessions.set(uploadId, session); return session;
  }
  resumeMultipartUpload(_key, id) { return this.sessions.get(id); }
}
const bucket = new Bucket(), storage = createStorage(bucket);
const result = await storage.put('media/test.txt', new Blob(['abcdefgh']).stream(), { addRandomSuffix:false, contentType:'text/plain' });
assert.equal(result.size,8); assert.equal((await storage.head(result.pathname)).contentType,'text/plain');
const ranged = await storage.get(result.pathname,{headers:{Range:'bytes=2-4'}});
assert.equal(await new Response(ranged.stream).text(),'cde'); assert.equal(ranged.headers.get('content-range'),'bytes 2-4/8');
assert.equal((await storage.list({prefix:'media/'})).blobs.length,1);
assert.equal(await storage.get('missing'),null);
await storage.del(['media/test.txt']); assert.equal(await storage.get('media/test.txt'),null);
let emitted = []; for await (const chunk of chunks(new Blob(['abcdefg']).stream(),3)) emitted.push(Buffer.from(chunk).toString());
assert.deepEqual(emitted,['abc','def','g']);

let authorized = true, registrations = [];
const handler = uploadHandler({bucket, secret:randomBytes(32).toString('hex'), authorize:async()=>authorized, register:async b=>registrations.push(b)});
async function call(method, body, session, part) {
  const headers = new Headers();
  if (session) headers.set('x-upload-session',session);
  if (body instanceof Blob) headers.set('content-length',String(body.size));
  return handler(new Request('https://example.invalid/api/upload-token'+(part?`?part=${part}`:''),{method,headers,body:body instanceof Blob?body:body?JSON.stringify(body):undefined}));
}
authorized=false; assert.equal((await call('POST',{})).status,401); authorized=true;
for (const pathname of ['other/test','media/../test','media/a/../../test']) assert.equal((await call('POST',{pathname,size:1,contentType:'text/plain'})).status,400);
for (const [size,contentType] of [[0,'text/plain'],[5*1024**3+1,'application/pdf'],[15*1024**3+1,'video/mp4'],[1,'application/x-msdownload']]) assert.equal((await call('POST',{pathname:'media/test',size,contentType})).status,400);
const start=await call('POST',{pathname:'media/public/movie.mp4',size:PART_BYTES+1,contentType:'video/mp4'});
assert.equal(start.status,200); const session=await start.json();
assert.match(session.pathname,/^media\/public\/movie-.*\.mp4$/);
assert.equal((await call('PUT',new Blob(['x']),session.session,1)).status,400);
assert.equal((await call('PUT',new Blob(['x']),session.session+'tampered',2)).status,400);
const part1=await (await call('PUT',new Blob([new Uint8Array(PART_BYTES)]),session.session,1)).json();
const part2=await (await call('PUT',new Blob(['x']),session.session,2)).json();
assert.equal((await call('POST',{parts:[part2,part1]},session.session)).status,400);
const completed=await call('POST',{parts:[part1,part2]},session.session);
assert.equal(completed.status,200); assert.equal((await completed.json()).size,PART_BYTES+1); assert.equal(registrations.length,1);
const abort=await (await call('POST',{pathname:'media/test',size:1,contentType:'text/plain'})).json();
assert.equal((await call('DELETE',null,abort.session)).status,200);

// The real browser upload helper against the real handler, with no provider network.
const originalFetch=globalThis.fetch;
try {
  globalThis.fetch=async(url,options)=> {
    const headers=new Headers(options.headers);
    if(options.body instanceof Blob) headers.set('content-length',String(options.body.size));
    return handler(new Request(new URL(url,'https://example.invalid'),{...options,headers}));
  };
  let percent=0;
  const uploaded=await clientUpload('media/public/test.vtt',new Blob(['WEBVTT'],{type:'text/vtt'}),{onUploadProgress:p=>percent=p.percentage});
  assert.equal(percent,100); assert.match(uploaded.pathname,/^media\/public\/test-.*\.vtt$/);
  assert.equal(await new Response((await storage.get(uploaded.pathname)).stream).text(),'WEBVTT');
} finally { globalThis.fetch=originalFetch; }
console.log('PASS Cloudflare: redirects/auth rewrites, security headers, R2 streaming/range/list/delete, upload auth/paths/MIME/size/session/part order/abort and real client round-trip.');
