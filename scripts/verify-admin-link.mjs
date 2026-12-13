import assert from 'node:assert/strict';
import fs from 'node:fs';
const config=JSON.parse(fs.readFileSync('vercel.json','utf8'));
for(const path of ['/admin/:path*','/admin.html']){
 const rule=config.redirects.find(r=>r.source===path);assert.ok(rule);assert.equal(rule.permanent,true);
 const host=new RegExp('^(?:'+rule.has[0].value+')$');
 for(const value of ['www.acervofeminista.site','acervofeminista.site'])assert.ok(host.test(value));
 for(const value of ['acervofeminista.org','www.acervofeminista.org','www.acervofeminista.site.evil.invalid'])assert.ok(!host.test(value));
 assert.ok(rule.destination.startsWith('https://acervofeminista.org/admin'));
}
for(const file of ['src/pages/index.html','src/pages/secao/audiovisual/index.html']){
 const html=fs.readFileSync(file,'utf8');assert.match(html,/<a href="https:\/\/acervofeminista.org\/admin"[^>]*>Área administrativa<\/a>/);
 assert.ok(html.includes("a.href='https://acervofeminista.org/admin';a.textContent='Área administrativa'"));
}
console.log('PASS legacy admin redirects: old hosts only; permanent; static and floating links point to current admin.');
