import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';

// No Cloudflare account or real credentials: run the real multipart and storage
// adapters against Workerd's local R2 implementation, not just a JavaScript mock.
const compiled = await build({
  stdin: { contents: `
    import {uploadHandler} from './cloudflare/uploads.js';
    import {createStorage} from './cloudflare/storage.js';
    export default { async fetch(request, env) {
      if (new URL(request.url).pathname === '/upload') return uploadHandler({
        bucket:env.MEDIA, secret:'local-runtime-fixture-not-a-real-secret',
        authorize:async r=>r.headers.get('x-fixture-admin') === 'yes', register:async()=>{},
      })(request);
      const stored = await createStorage(env.MEDIA).get('media/fixture.txt',{headers:request.headers});
      return new Response(stored.stream,{status:stored.headers.has('content-range')?206:200,headers:stored.headers});
    }};
  `, resolveDir: process.cwd(), sourcefile:'cloudflare-runtime-fixture.js' },
  bundle:true, format:'esm', platform:'browser', write:false,
});
const mf = new Miniflare(convertV4MiniflareOptions({modules:true,script:compiled.outputFiles[0].text,compatibilityDate:'2026-12-16',r2Buckets:['MEDIA'],cf:false}));
try {
  const bucket = await mf.getR2Bucket('MEDIA');
  await bucket.put('media/fixture.txt','abcdefgh',{httpMetadata:{contentType:'text/plain'}});
  const range = await mf.dispatchFetch('https://fixture.invalid/read',{headers:{range:'bytes=2-4'}});
  assert.equal(range.status,206); assert.equal(range.headers.get('content-range'),'bytes 2-4/8'); assert.equal(await range.text(),'cde');
  const denied = await mf.dispatchFetch('https://fixture.invalid/upload',{method:'POST',body:'{}'});
  assert.equal(denied.status,401);
  const send = (method, body, session, part) => mf.dispatchFetch('https://fixture.invalid/upload'+(part?`?part=${part}`:''),{
    method, headers:{'x-fixture-admin':'yes',...(session?{'x-upload-session':session}:{})},body,
  });
  const init=await send('POST',JSON.stringify({pathname:'media/public/test.vtt',size:6,contentType:'text/vtt'}));
  assert.equal(init.status,200); const {session,pathname}=await init.json();
  const response=await send('PUT','WEBVTT',session,1);
  assert.equal(response.status,200,await response.clone().text()); const part=await response.json();
  const complete=await send('POST',JSON.stringify({parts:[part]}),session);
  assert.equal(complete.status,200,await complete.clone().text());
  assert.equal(await (await bucket.get(pathname)).text(),'WEBVTT');
  console.log('PASS Workerd/R2 runtime: actual ranged read, unauthorized upload denied, signed multipart session, part upload, completion and persisted object.');
} finally { await mf.dispose(); }
