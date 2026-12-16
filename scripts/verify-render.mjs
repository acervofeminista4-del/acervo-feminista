import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, mkdir, writeFile, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { createApp } from '../server/app.mjs';
import { uploadPolicy } from '../lib/files.js';

const root=await mkdtemp(path.join(tmpdir(),'acervo-render-'));
await mkdir(path.join(root,'dist','nested'),{recursive:true});
for(const [name,body] of Object.entries({'index.html':'HOME','admin.html':'ADMIN','senha.html':'SENHA','404.html':'NOT FOUND','nested/index.html':'NESTED','video.mp4':'0123456789','favicon.svg':'SVG'}))await writeFile(path.join(root,'dist',name),body);
await writeFile(path.join(root,'private.txt'),'NEVER PUBLIC');
let calls=[];
const server=createApp({root,maxBodyBytes:100,loadApi:async name=>({default:async(req,res)=>{
 calls.push({name,query:req.query,body:req.body,ip:req.headers['x-real-ip']});
 res.setHeader('Set-Cookie',['session=fixture; HttpOnly; Secure','other=fixture; Secure']);
 res.status(200).json({name,query:req.query,body:req.body});
}})});
server.listen(0,'127.0.0.1'); await once(server,'listening');
const base='http://127.0.0.1:'+server.address().port;
const get=(url,options={})=>fetch(base+url,{...options,redirect:'manual',signal:AbortSignal.timeout(5000)});
try {
 for(const [url,text] of [['/','HOME'],['/admin','ADMIN'],['/senha','SENHA'],['/nested','NESTED'],['/nested/','NESTED'],['/favicon.ico','SVG']]) {
  const res=await get(url);assert.equal(res.status,200);assert.equal(await res.text(),text);assert.equal(res.headers.get('x-content-type-options'),'nosniff');
 }
 assert.equal((await get('/healthz')).status,200);
 for(const url of ['/index.html','/categoria/','/audiovisual/palestras-e-conferencias/a'])assert.equal((await get(url)).status,308);
 for(const url of ['/%2e%2e%2fprivate.txt','/.git/config','/missing','/api/constructor','/api/auth-proxy/other'])assert.equal((await get(url)).status,404,url);
 const auth=await get('/api/auth/sign-in/email?p=forged',{method:'POST',headers:{'Content-Type':'application/json','X-Real-Ip':'forged','X-Forwarded-For':'forged'},body:JSON.stringify({test:1})});
 assert.equal(auth.status,200);assert.equal(auth.headers.getSetCookie().length,2);assert.equal(auth.headers.get('x-robots-tag'),'noindex, nofollow');
 assert.equal(calls.at(-1).name,'auth-proxy');assert.equal(calls.at(-1).query.p,'sign-in/email');assert.equal(calls.at(-1).body.test,1);assert.equal(calls.at(-1).ip,'render-unverified-ingress');
 const range=await get('/video.mp4',{headers:{Range:'bytes=2-4'}});assert.equal(range.status,206);assert.equal(await range.text(),'234');assert.equal(range.headers.get('content-range'),'bytes 2-4/10');
 const suffix=await get('/video.mp4',{headers:{Range:'bytes=-2'}});assert.equal(await suffix.text(),'89');
 assert.equal((await get('/video.mp4',{headers:{Range:'bytes=50-60'}})).status,416);
 const head=await get('/video.mp4',{method:'HEAD'});assert.equal(head.headers.get('content-length'),'10');assert.equal(await head.text(),'');
 assert.equal((await get('/api/admin',{method:'POST',body:'x'.repeat(101)})).status,413);
 assert.equal((await get('/',{method:'POST'})).status,405);
} finally { await new Promise(resolve=>server.close(resolve));await rm(root,{recursive:true,force:true}); }

// Test the actual upload callback without auth, network or storage writes.
const source=(await readFile('api/upload-token.js','utf8')).replace(/^import .*;\n/gm,'').replace('export default async function handler','async function handler');
let options;
const context=vm.createContext({process:{env:{RENDER_EXTERNAL_URL:'https://fixture.onrender.com'}},URL,JSON,uploadPolicy,requireAdmin:async()=>({email:'fixture@example.invalid'}),handleUpload:async config=>{options=await config.onBeforeGenerateToken('media/test.pdf',JSON.stringify({contentType:'application/pdf'}));return{};}});
vm.runInContext(source+';globalThis.handler=handler;',context);
await context.handler({method:'POST',body:{}},{status(){return this;},json(){}});
assert.equal(options.callbackUrl,'https://fixture.onrender.com/api/upload-token');
delete context.process.env.RENDER_EXTERNAL_URL;
await context.handler({method:'POST',body:{}},{status(){return this;},json(){}});
assert.equal(options.callbackUrl,undefined);
console.log('PASS Render: production HTTP routing, security headers, API body/cookies/auth rewrite, traversal denial, ranges/HEAD/413, proxy-header protection and Blob callback isolation.');
