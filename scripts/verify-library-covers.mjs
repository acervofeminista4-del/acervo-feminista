import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context={window:{}};
vm.createContext(context);
vm.runInContext(fs.readFileSync('public/assets/library-collection.js','utf8'),context);
const {covers,match,apply,name}=context.window.acervoLibraryCollection;
assert.equal(covers.length,19);
for(const cover of covers){
 assert.ok(fs.statSync('public'+cover.cover).size>0);
 assert.equal(match(cover),cover,cover.title);
 const files=[{format:'pdf',src:'/unchanged.pdf'}];
 const book={...cover,key:'original-key',files,tags:['Original'],cover:'/old.jpg'};
 const result=apply(book);
 assert.equal(result.cover,cover.cover);assert.equal(result.files,files);assert.equal(result.key,book.key);
 assert.deepEqual(Array.from(result.tags),[name,'Original']);assert.equal(book.cover,'/old.jpg');
}
assert.equal(match({title:'THE FEMININE MYSTIQUE: 50th Anniversary',author:'Betty Friedan'}).cover,'/assets/library-covers/feminine-mystique.png');
assert.equal(match({title:'A Mística Feminina',author:'Betty Friedan'}).cover,'/assets/library-covers/mistica-feminina.png');
assert.equal(match({title:'Enemy Feminisms',author:'Outra pessoa'}),undefined);
assert.equal(match({title:'The Selected Papers of Elizabeth Cady Stanton and Susan B. Anthony — Volume IV',author:'Ann Gordon'}),undefined);
const unrelated={title:'Outro livro',author:'Outra pessoa',cover:'/other.jpg'};
assert.equal(apply(unrelated),unrelated);
assert.equal(new Set(covers.map(c=>c.cover)).size,19);
console.log('PASS: 19 local covers; title/author matching, language editions, volume safety, immutable enrichment, original files/tags preserved.');
// Exercise actual inline library renderer against a simulated public catalog.
class Element {
 constructor(){this.children=[];this.value='';this.attrs={};this.textContent='';this.hidden=false;}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=children}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(){}
}
const nodes=Object.fromEntries(['lib-grid','lib-count','lib-q','lib-format','lib-lang','lib-all','lib-liberal-folder','lib-folder-title'].map(id=>[id,new Element()]));
const callbacks=[];
const html=fs.readFileSync('public/index.html','utf8');
const inline=html.match(/<script id="acervo-library-a11y">([\s\S]*?)<\/script>/)[1];
context.document={getElementById:id=>nodes[id],addEventListener:(event,cb)=>{if(event==='DOMContentLoaded')callbacks.push(cb)},createElement:()=>new Element(),createTextNode:text=>({textContent:text})};
context.localStorage={getItem:()=>null};
context.fetch=async()=>({ok:true,json:async()=>({library:[...covers.map(c=>({...c,files:[{format:'pdf',src:'/book.pdf'}]})),{...unrelated,files:[{format:'pdf',src:'/other.pdf'}]}]})});
vm.runInContext(inline,context);
callbacks.at(-1)();await new Promise(resolve=>setImmediate(resolve));
assert.equal(nodes['lib-grid'].children.length,20);
nodes['lib-liberal-folder'].onclick();
assert.equal(nodes['lib-grid'].children.length,19);assert.equal(nodes['lib-folder-title'].hidden,false);
assert.equal(nodes['lib-liberal-folder'].attrs['aria-pressed'],'true');
nodes['lib-q'].value='Friedan';nodes['lib-liberal-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,2);
nodes['lib-q'].value='';nodes['lib-all'].onclick();assert.equal(nodes['lib-grid'].children.length,20);
for(const file of fs.readdirSync('public/secao')){const path='public/secao/'+file+'/index.html';if(fs.existsSync(path))assert.ok(fs.readFileSync(path,'utf8').includes('/assets/library-collection.js?v=1'));}
console.log('PASS: real renderer applies covers; folder filters 19/20 books, combines with search, returns all books, generated section pages include the feature.');

assert.match(html,/\.lib-cover img\{[^}]*position:absolute;[^}]*width:100%;height:100%;object-fit:cover;object-position:center/);
assert.equal(match({title:'Enemy Feminisms',author:'Sophie Lewis'}).cover,'/assets/library-covers/enemy-feminisms-v2.png');
console.log('PASS: all library covers fill their frame and Enemy Feminisms uses the replacement image.');
