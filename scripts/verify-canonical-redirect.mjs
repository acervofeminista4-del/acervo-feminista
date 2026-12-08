import assert from 'node:assert/strict';
import fs from 'node:fs';
import middleware from '../middleware.js';
const config=JSON.parse(fs.readFileSync('vercel.json','utf8'));
assert.ok(!config.redirects.some(rule=>rule.has?.some(h=>h.type==='host'&&h.value==='.*\\.vercel\\.app')));
const previous=process.env.VERCEL_ENV;
try {
 for(const env of ['production','preview','development']){
  process.env.VERCEL_ENV=env;
  for(const host of ['v0-project-two-black-51.vercel.app','acervo-feminista-kappa.vercel.app','v0-project-git-main-team.vercel.app','acervofeminista.org','www.acervofeminista.org','vercel.app.evil.invalid','evilvercel.app']){
   for(const path of ['/','/admin','/secao/audiovisual/?a=1','/legendas/moolaade-pt.vtt']){
    const response=middleware(new Request('https://'+host+path));
    if(env==='production'&&host.endsWith('.vercel.app')){
     assert.equal(response.status,308);assert.equal(response.headers.get('location'),'https://acervofeminista.org'+path);
    }else{assert.equal(response.headers.get('x-middleware-next'),'1');assert.equal(response.headers.get('location'),null);}
   }
  }
 }
} finally {if(previous===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=previous;}
assert.ok(config.rewrites.some(rule=>rule.source==='/admin'));
console.log('PASS canonical middleware: production redirect preserved with query/path; previews/development and custom domains continue; admin rewrite retained.');
