// Read-only checks. Start wrangler dev separately, or pass an explicitly chosen staging origin.
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
const origin = process.env.SMOKE_ORIGIN || 'http://127.0.0.1:8787';
async function files(dir) {
  return (await Promise.all((await readdir(dir, {withFileTypes:true})).map(e=>e.isDirectory()?files(`${dir}/${e.name}`):[`${dir}/${e.name}`]))).flat();
}
const paths = (await files('dist')).filter(p=>p.endsWith('.html')&&!p.endsWith('/404.html')).map(p=>p.slice(4).replace(/index.html$/,''));
paths.push('/admin','/senha','/favicon.ico','/assets/admin.bundle.js');
for (const path of paths) {
  const response = await fetch(new URL(path, origin), {redirect:'manual',signal:AbortSignal.timeout(15000)});
  assert.equal(response.status,200,path);
  assert.equal(response.headers.get('x-content-type-options'),'nosniff');
  const local = path === '/admin' ? '/admin.html' : path === '/senha' ? '/senha.html' : path === '/favicon.ico' ? '/favicon.svg' : path.endsWith('/') ? path+'index.html' : path;
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),await readFile('dist'+local),path);
}
for (const path of ['/index.html','/categoria/','/audiovisual/palestras-e-conferencias/']) {
  const response=await fetch(new URL(path,origin),{redirect:'manual',signal:AbortSignal.timeout(15000)});
  assert.equal(response.status,308,path);
}
assert.equal((await fetch(new URL('/api/does-not-exist',origin),{signal:AbortSignal.timeout(15000)})).status,404);
console.log(`PASS Workers runtime: ${paths.length} page/asset URLs byte-for-byte, security headers, redirects and missing API.`);
