// Starts the actual production server locally, with the real built pages.
// No credentials, remote writes or database calls are needed.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readdir, readFile } from 'node:fs/promises';
import { createApp } from '../server/app.mjs';
async function files(dir){return(await Promise.all((await readdir(dir,{withFileTypes:true})).map(e=>e.isDirectory()?files(dir+'/'+e.name):[dir+'/'+e.name]))).flat();}
const server=createApp();server.listen(0,'127.0.0.1');await once(server,'listening');
const origin='http://127.0.0.1:'+server.address().port;
try {
 const paths=(await files('dist')).filter(p=>p.endsWith('.html')&&!p.endsWith('/404.html')).map(p=>p.slice(4).replace(/index.html$/,''));
 paths.push('/admin','/senha','/favicon.ico','/assets/admin.bundle.js');
 for(const url of paths) {
  const res=await fetch(origin+url,{redirect:'manual'});assert.equal(res.status,200,url);
  assert.equal(res.headers.get('x-content-type-options'),'nosniff');
  const local=url==='/admin'?'/admin.html':url==='/senha'?'/senha.html':url==='/favicon.ico'?'/favicon.svg':url.endsWith('/')?url+'index.html':url;
  assert.deepEqual(Buffer.from(await res.arrayBuffer()),await readFile('dist'+local),url);
 }
 // Exercise real handler dispatch without provider calls: missing auth config is
 // reported by auth-proxy without touching Neon.
 assert.equal((await fetch(origin+'/api/auth/get-session')).status,503);
 assert.equal((await fetch(origin+'/api/unknown')).status,404);
 assert.equal((await fetch(origin+'/healthz')).status,200);
 console.log(`PASS Render runtime: ${paths.length} generated page/asset URLs byte-for-byte, headers, health and actual auth-proxy dispatch.`);
} finally {await new Promise(resolve=>server.close(resolve));}
