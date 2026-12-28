import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
const context={window:{}};
vm.createContext(context);
vm.runInContext(fs.readFileSync('public/assets/library-collection.js','utf8'),context);
const {covers,match,apply,name}=context.window.acervoLibraryCollection;
assert.equal(covers.length,20);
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
assert.equal(match({title:'A Mística Feminina',author:'Betty Friedan'}).cover,'/assets/library-covers/mistica-feminina-v2.png');
assert.equal(match({title:'Enemy Feminisms',author:'Outra pessoa'}),undefined);
assert.equal(match({title:'The Selected Papers of Elizabeth Cady Stanton and Susan B. Anthony — Volume IV',author:'Ann Gordon'}),undefined);
const unrelated={title:'Outro livro',author:'Outra pessoa',cover:'/other.jpg'};
assert.equal(apply(unrelated),unrelated);
assert.equal(new Set(covers.map(c=>c.cover)).size,20);
console.log('PASS: 20 local covers; title/author matching, language editions, volume safety, immutable enrichment, original files/tags preserved.');
// Exercise actual inline library renderer against a simulated public catalog.
class Element {
 constructor(){this.dataset={};this.children=[];this.value='';this.attrs={};this.textContent='';this.hidden=false;}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=children}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(){}
}
const nodes=Object.fromEntries(['lib-grid','lib-count','lib-q','lib-format','lib-lang','lib-all','lib-liberal-folder','lib-trans-folder','lib-negros-folder','lib-radical-folder','lib-folder-title'].map(id=>[id,new Element()]));
vm.runInContext(fs.readFileSync('public/assets/transfeminismos-library.js','utf8'),context);
// Isolate existing collection fixtures; exercise the real new collection below.
context.window.acervoFeminismosNegros={name:'Feminismos Negros: História, Perspectiva e Crítica',merge:items=>items};
nodes['lib-all'].parentElement=new Element();
const callbacks=[];
const html=fs.readFileSync('src/pages/index.html','utf8');
const inline=html.match(/<script id="acervo-library-a11y">([\s\S]*?)<\/script>/)[1];
context.document={querySelectorAll:()=>[],getElementById:id=>nodes[id],addEventListener:(event,cb)=>{if(event==='DOMContentLoaded')callbacks.push(cb)},createElement:()=>new Element(),createTextNode:text=>({textContent:text})};
context.localStorage={getItem:()=>null};
context.fetch=async(url)=>url.includes('transfeminismos-data')?({ok:true,json:async()=>[]}):({ok:true,json:async()=>({library:[...covers.map(c=>({...c,files:[{format:'pdf',src:'/book.pdf'}]})),{...unrelated,files:[{format:'pdf',src:'/other.pdf'}]}]})});
vm.runInContext(inline,context);
callbacks.at(-1)();await new Promise(resolve=>setImmediate(resolve));
assert.equal(nodes['lib-grid'].children.length,21);
nodes['lib-liberal-folder'].onclick();
assert.equal(nodes['lib-grid'].children.length,20);assert.equal(nodes['lib-folder-title'].hidden,false);
assert.equal(nodes['lib-liberal-folder'].attrs['aria-pressed'],'true');
nodes['lib-q'].value='Friedan';nodes['lib-liberal-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,2);
nodes['lib-q'].value='';nodes['lib-all'].onclick();assert.equal(nodes['lib-grid'].children.length,21);
for(const file of fs.readdirSync('src/pages/secao')){const path='src/pages/secao/'+file+'/index.html';if(fs.existsSync(path))assert.ok(fs.readFileSync(path,'utf8').includes('/assets/library-collection.js?v=8'));}
console.log('PASS: real renderer applies covers; folder filters 20/21 books, combines with search, returns all books, generated section pages include the feature.');

assert.match(html,/\.lib-cover img\{[^}]*position:absolute;[^}]*width:100%;height:100%;object-fit:cover;object-position:center/);
assert.equal(match({title:'Enemy Feminisms',author:'Sophie Lewis'}).cover,'/assets/library-covers/enemy-feminisms-v2.png');
console.log('PASS: all library covers fill their frame and Enemy Feminisms uses the replacement image.');

// Real library renderer: local collection must survive managed-catalog downtime.
const localBooks=JSON.parse(fs.readFileSync('public/assets/transfeminismos-data.json','utf8'));
context.fetch=async url=>url.includes('transfeminismos-data')?({ok:true,json:async()=>localBooks}):Promise.reject(new Error('offline'));
vm.runInContext(inline,context);callbacks.at(-1)();await new Promise(resolve=>setImmediate(resolve));
nodes['lib-trans-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,21);assert.equal(nodes['lib-folder-title'].textContent,context.window.acervoTransfeminismos.name);
nodes['lib-q'].value='Marquis Bey';nodes['lib-trans-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
const frame=nodes['lib-grid'].children[0].children[0].children[0];assert.equal(frame.children.length,2);assert.equal(frame.children[0].attrs['aria-hidden'],'true');assert.ok(frame.children[1].alt.includes('Black Trans Feminism'));
nodes['lib-q'].value='Transfeminist International';nodes['lib-trans-folder'].onclick();
assert.equal(nodes['lib-grid'].children.length,1);
const internationalCard=nodes['lib-grid'].children[0].children[0];
assert.equal(internationalCard.children[0].children[1].attrs.style,'object-fit:cover;object-position:right center');
assert.equal(internationalCard.children[0].children[1].src,'/assets/library-covers/transfeminismos/transfeminist-international.jpg');
assert.equal(internationalCard.children[1].children.at(-1).children[0].href,'/livros/transfeminismos/transfeminist-international.pdf');
assert.equal(localBooks.filter(book=>book.coverPosition).length,1);
nodes['lib-q'].value='';nodes['lib-lang'].value='pt';nodes['lib-trans-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,6);
nodes['lib-lang'].value='';nodes['lib-liberal-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);assert.match(nodes['lib-grid'].children[0].textContent,/Nenhuma obra/);
console.log('PASS local collection UI: 21 books even if API fails; folder/search/language combine; two-layer cover with decorative background.');

assert.match(html,/\.lib-cover\{[^}]*background:#fff;/);
assert.match(html,/\.lib-cover \.lib-cover-backdrop\{display:none\}/);
console.log('PASS cover frame: decorative backdrop hidden; library images fill the frame with centered cover sizing.');

// Actual renderer: the separately supplied Jaqueline cover preserves the managed downloads.
const jaqueline={key:'jaqueline',title:'Transfeminismo: teorias & práticas',author:'Jaqueline Gomes de Jesus & colaboradores',cover:'',files:[{format:'pdf',src:'/existing-jaqueline.pdf'}]};
context.fetch=async url=>({ok:true,json:async()=>url.includes('transfeminismos-data')?[]:{library:[jaqueline]}});
vm.runInContext(inline,context);callbacks.at(-1)();await new Promise(resolve=>setImmediate(resolve));
assert.equal(nodes['lib-grid'].children.length,1);
const jaquelineCard=nodes['lib-grid'].children[0].children[0];
assert.equal(jaquelineCard.children[0].children[1].src,'/assets/library-covers/transfeminismos/transfeminismo-teorias-praticas.png');
assert.ok(jaquelineCard.children[0].children[1].alt.includes('Jaqueline Gomes de Jesus'));
assert.equal(jaquelineCard.children[1].children.at(-1).children[0].href,'/existing-jaqueline.pdf');
console.log('PASS real renderer: Jaqueline cover and alt text applied, existing PDF link unchanged.');

assert.equal(match({title:'Mística feminina',author:'Betty Friedan'}).cover,'/assets/library-covers/mistica-feminina-v2.png');

assert.equal(match({title:'Mística feminina',author:'Outra pessoa'}),undefined);
const mistica={key:'mistica',title:'Mística feminina',author:'Betty Friedan',cover:'',files:[{format:'pdf',src:'/existing-mistica.pdf'}]};
context.fetch=async url=>({ok:true,json:async()=>url.includes('transfeminismos-data')?[]:{library:[mistica]}});
vm.runInContext(inline,context);callbacks.at(-1)();await new Promise(resolve=>setImmediate(resolve));
const misticaCard=nodes['lib-grid'].children[0].children[0];
assert.equal(misticaCard.children[0].children[1].src,'/assets/library-covers/mistica-feminina-v2.png');
assert.equal(misticaCard.children[1].children.at(-1).children[0].href,'/existing-mistica.pdf');
console.log('PASS exact catalog title from screenshot: Mística feminina receives supplied cover; author safety and PDF link preserved.');

const individualistTitle='Individualist Feminism of the Nineteenth Century: Collected Writings and Biographical Profiles';
const individualistCover='/assets/library-covers/individualist-feminism-nineteenth-century.png';
for(const title of [individualistTitle,'Individualist Feminism of the Nineteenth Century'])assert.equal(match({title,author:'Wendy McElroy'}).cover,individualistCover);
assert.equal(match({title:individualistTitle,author:'Outra pessoa'}),undefined);
const individualist={key:'individualist',title:individualistTitle,author:'Wendy McElroy',cover:'',files:[{format:'pdf',src:'/existing-individualist.pdf'}]};
context.fetch=async url=>({ok:true,json:async()=>url.includes('transfeminismos-data')?[]:{library:[individualist]}});
vm.runInContext(inline,context);callbacks.at(-1)();await new Promise(resolve=>setImmediate(resolve));
const individualistCard=nodes['lib-grid'].children[0].children[0];
assert.equal(individualistCard.children[0].children[1].src,individualistCover);
assert.ok(individualistCard.children[0].children[1].alt.includes('Wendy McElroy'));
assert.equal(individualistCard.children[1].children.at(-1).children[0].href,'/existing-individualist.pdf');
console.log('PASS Individualist Feminism: full/short titles, author safety, supplied cover and alt text in real renderer, existing PDF preserved.');

const selectedTitle='The Selected Papers of Elizabeth Cady Stanton and Susan B. Anthony';
assert.equal(match({title:selectedTitle,author:'Ann D. Gordon'}).cover,'/assets/library-covers/selected-papers-volume-v-v2.png');

for(const suffix of [' — Volume V',' — Vol. 5',' — Their Place Inside the Body-Politic, 1887–1895'])assert.equal(match({title:selectedTitle+suffix,author:'Ann D. Gordon'}).cover,'/assets/library-covers/selected-papers-volume-v-v2.png');
for(const suffix of [' — Volume IV',' — Volume VI',' — Volume 4, 1887–1895',' — Complete set'])assert.equal(match({title:selectedTitle+suffix,author:'Ann D. Gordon'}),undefined);
assert.equal(match({title:selectedTitle,author:'Outra pessoa'}),undefined);
const selected={key:'selected',title:selectedTitle,author:'Ann D. Gordon',cover:'',files:[{format:'pdf',src:'/existing-selected.pdf'}]};
context.fetch=async url=>({ok:true,json:async()=>url.includes('transfeminismos-data')?[]:{library:[selected]}});
vm.runInContext(inline,context);callbacks.at(-1)();await new Promise(resolve=>setImmediate(resolve));
const selectedCard=nodes['lib-grid'].children[0].children[0];
assert.equal(selectedCard.children[0].children[1].src,'/assets/library-covers/selected-papers-volume-v-v2.png');
assert.ok(selectedCard.children[0].children[1].alt.includes('Volume V'));
assert.equal(selectedCard.children[1].children.at(-1).children[0].href,'/existing-selected.pdf');
console.log('PASS confirmed volume V: exact catalog title and volume variants receive supplied image; other volumes/set rejected; real renderer preserves PDF.');

context.fetch=async url=>({ok:true,json:async()=>url.includes('transfeminismos-data')?localBooks:{library:[]}});
vm.runInContext(inline,context);callbacks.at(-1)();await new Promise(resolve=>setImmediate(resolve));
nodes['lib-trans-folder'].onclick();
const renderedCovers=nodes['lib-grid'].children.map(li=>li.children[0].children[0]);
const blackCovers=renderedCovers.filter(cover=>cover.attrs.style==='background-color:#000');
assert.deepEqual(blackCovers.map(cover=>cover.children[1].src).sort(),[
 '/assets/library-covers/transfeminismos/las-degeneradas-trans.jpg',
 '/assets/library-covers/transfeminismos/transfeminismo-o-barbarie.jpg'
].sort());
console.log('PASS actual renderer: only Las degeneradas and Transfeminismo o barbarie have black cover backgrounds; original images preserved and cover layout fills the frame.');

const matchingCovers=renderedCovers.filter(cover=>cover.attrs.style==='background-color:#100810');
assert.equal(matchingCovers.length,1);
assert.equal(matchingCovers[0].children[1].src,'/assets/library-covers/transfeminismos/transfeminismo-nascimento.jpg');
assert.ok(matchingCovers[0].children[1].alt.includes('Letícia Nascimento'));
console.log('PASS real renderer: only Transfeminismo by Letícia Nascimento receives the border-matched tone; black backgrounds remain intact.');

const issueCovers=renderedCovers.filter(cover=>cover.attrs.style==='background-color:#8c1c06');
assert.equal(issueCovers.length,1);
assert.equal(issueCovers[0].children[1].src,'/assets/library-covers/transfeminismos/the-transgender-issue.jpg');
assert.ok(issueCovers[0].children[1].alt.includes('Shon Faye'));
console.log('PASS real renderer: The Transgender Issue alone uses its exact border color; other backgrounds preserved.');

const historyCovers=renderedCovers.filter(cover=>cover.attrs.style==='background-color:#b29a21');
assert.equal(historyCovers.length,1);
assert.equal(historyCovers[0].children[1].src,'/assets/library-covers/transfeminismos/short-history-trans-misogyny.jpg');
assert.ok(historyCovers[0].children[1].alt.includes('Jules Gill-Peterson'));
console.log('PASS real renderer: A Short History alone receives its border-matched tone; other backgrounds preserved.');

const whippingCovers=renderedCovers.filter(cover=>cover.attrs.style==='background-color:#bc0787');
assert.equal(whippingCovers.length,1);
assert.equal(whippingCovers[0].children[1].src,'/assets/library-covers/transfeminismos/whipping-girl.jpg');
assert.ok(whippingCovers[0].children[1].alt.includes('Julia Serano'));
console.log('PASS real renderer: only Whipping Girl receives its border-matched tone; previous backgrounds preserved.');

const selectedBackground=apply({title:selectedTitle,author:'Ann D. Gordon',files:[]});
assert.equal(selectedBackground.coverBackground,'#ad9e9a');
context.fetch=async url=>({ok:true,json:async()=>url.includes('transfeminismos-data')?[]:{library:[selected]}});
vm.runInContext(inline,context);callbacks.at(-1)();await new Promise(resolve=>setImmediate(resolve));
const selectedBackgroundCard=nodes['lib-grid'].children[0].children[0];
assert.equal(selectedBackgroundCard.children[0].attrs.style,'background-color:#ad9e9a');
assert.equal(selectedBackgroundCard.children[0].children[1].src,'/assets/library-covers/selected-papers-volume-v-v2.png');
assert.equal(selectedBackgroundCard.children[1].children.at(-1).children[0].href,'/existing-selected.pdf');
assert.equal(apply({title:'Outro livro',author:'Outra pessoa'}).coverBackground,undefined);
console.log('PASS Volume V: matching background in actual renderer, original cover and PDF preserved, unrelated books unchanged.');

const freeWomen={key:'free-women',title:'Free Women, Free Men',author:'Camille Paglia',files:[{format:'pdf',src:'/existing-free-women.pdf'}]};
assert.equal(apply(freeWomen).coverBackground,'#ec1e2c');
context.fetch=async url=>({ok:true,json:async()=>url.includes('transfeminismos-data')?[]:{library:[freeWomen]}});
vm.runInContext(inline,context);callbacks.at(-1)();await new Promise(resolve=>setImmediate(resolve));
const freeWomenCard=nodes['lib-grid'].children[0].children[0];
assert.equal(freeWomenCard.children[0].attrs.style,'background-color:#ec1e2c');
assert.equal(freeWomenCard.children[0].children[1].src,'/assets/library-covers/free-women-free-men.png');
assert.equal(freeWomenCard.children[1].children.at(-1).children[0].href,'/existing-free-women.pdf');
assert.equal(freeWomen.coverBackground,undefined);
console.log('PASS Free Women, Free Men: border-matched background, image and PDF preserved, source unchanged.');

// The new TSQ issue remains discoverable with folder, title/author, language and PDF filters.
context.fetch=async url=>url.includes('transfeminismos-data')?({ok:true,json:async()=>localBooks}):Promise.reject(new Error('offline'));
vm.runInContext(inline,context);callbacks.at(-1)();await new Promise(resolve=>setImmediate(resolve));
nodes['lib-lang'].value='en';nodes['lib-format'].value='pdf';
for(const query of ['Trans-Exclusionary Feminisms','Greta LaFleur','TSQ']){
 nodes['lib-q'].value=query;nodes['lib-trans-folder'].onclick();
 assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].children[1].src,'/assets/library-covers/transfeminismos/trans-exclusionary-feminisms-global-new-right.png');
 assert.ok(card.children[0].children[1].alt.includes('TSQ'));
 assert.equal(card.children[0].attrs.style,'background-color:#363335');
 const link=card.children[1].children.at(-1).children[0];
 assert.equal(link.href,'/livros/transfeminismos/trans-exclusionary-feminisms-global-new-right.pdf');
 assert.equal(link.target,'_blank');
}
nodes['lib-lang'].value='pt';nodes['lib-trans-folder'].onclick();
assert.match(nodes['lib-grid'].children[0].textContent,/Nenhuma obra/);
console.log('PASS TSQ renderer: folder, title/author/series search, English/PDF filters, supplied cover and local PDF link work with API offline.');

// The Drive embed is removed; local collections remain on all generated pages.
const generatedPages=['src/pages/index.html',...['secao','categoria','audiovisual'].flatMap(kind=>fs.readdirSync('src/pages/'+kind).filter(slug=>fs.existsSync(`src/pages/${kind}/${slug}/index.html`)).map(slug=>`src/pages/${kind}/${slug}/index.html`))];
for(const page of generatedPages){
 const markup=fs.readFileSync(page,'utf8');
 assert.ok(!markup.includes('lib-drive-folder'),page);
 assert.ok(!markup.includes('1Hkoho6EoCuj6NQ7oph_hQD4jIgW9PvOw'),page);
 for(const id of ['lib-negros-folder','lib-liberal-folder','lib-trans-folder','lib-filters','lib-grid'])assert.ok(markup.includes('id="'+id+'"'),page);
}
console.log('PASS Drive removed from all pages; local collection navigation and catalog preserved.');

// Exercise the actual new collection and its PDF/cover through the real renderer.
vm.runInContext(fs.readFileSync('public/assets/feminismos-negros-library.js','utf8'),context);
const negros=context.window.acervoFeminismosNegros;
assert.equal(negros.books.length,19);
const carneiro=negros.books[0];
assert.equal(carneiro.author,'Sueli Carneiro');
assert.equal(fs.statSync('public'+carneiro.files[0].src).size,73008);
assert.equal(fs.readFileSync('public'+carneiro.files[0].src).subarray(0,5).toString(),'%PDF-');
assert.equal(fs.readFileSync('public'+carneiro.cover).subarray(1,4).toString(),'PNG');
assert.ok(carneiro.coverAlt.includes('Primeira página original do artigo'));
assert.equal(carneiro.year,undefined); // PDF creation date is not a publication year.
const managedCarneiro={...carneiro,key:'preserved-key',cover:'/old.png',tags:['Original'],files:[{format:'epub',src:'/existing.epub'},{format:'pdf',src:'/old.pdf'}]};
const before=JSON.stringify(managedCarneiro);
const mergedCarneiro=negros.merge([managedCarneiro]);
assert.equal(mergedCarneiro.length,19);
assert.equal(mergedCarneiro[0].key,'preserved-key');
assert.equal(mergedCarneiro[0].files[0].src,'/existing.epub');
assert.ok(mergedCarneiro[0].tags.includes('Original'));
assert.equal(JSON.stringify(managedCarneiro),before);
context.fetch=async url=>url.includes('transfeminismos-data')?({ok:true,json:async()=>localBooks}):Promise.reject(new Error('offline'));
vm.runInContext(inline,context);callbacks.at(-1)();await new Promise(resolve=>setImmediate(resolve));
nodes['lib-q'].value='';nodes['lib-lang'].value='';nodes['lib-format'].value='';
nodes['lib-negros-folder'].onclick();
assert.equal(nodes['lib-grid'].children.length,19);
assert.equal(nodes['lib-folder-title'].textContent,negros.name);
assert.equal(nodes['lib-negros-folder'].attrs['aria-pressed'],'true');
let newCard=nodes['lib-grid'].children[0].children[0];
assert.equal(newCard.children[0].children[1].src,carneiro.cover);
assert.equal(newCard.children[0].attrs.style,'background-color:#ffffff');
assert.equal(newCard.children[1].children.at(-1).children[0].href,carneiro.files[0].src);
for(const query of ['Enegrecer','América Latina']){
 nodes['lib-q'].value=query;nodes['lib-negros-folder'].onclick();
 assert.equal(nodes['lib-grid'].children.length,1);
 assert.match(nodes['lib-grid'].children[0].children[0].children[1].children[1].textContent,/Enegrecer/);
}
nodes['lib-q'].value='';nodes['lib-format'].value='epub';nodes['lib-negros-folder'].onclick();
assert.match(nodes['lib-grid'].children[0].textContent,/Nenhuma obra/);
nodes['lib-format'].value='pdf';nodes['lib-lang'].value='en';nodes['lib-negros-folder'].onclick();
assert.equal(nodes['lib-grid'].children.length,10);
assert.equal(nodes['lib-grid'].children[0].children[0].children[0].children[1].src,negros.books[1].cover);
nodes['lib-lang'].value='pt';nodes['lib-negros-folder'].onclick();
assert.equal(nodes['lib-grid'].children.length,9);
assert.equal(nodes['lib-grid'].children[0].children[0].children[0].children[1].src,carneiro.cover);
nodes['lib-lang'].value='';nodes['lib-all'].onclick();
assert.equal(nodes['lib-grid'].children.length,40);
assert.equal(nodes['lib-negros-folder'].attrs['aria-pressed'],'false');
for(const page of generatedPages){
 const markup=fs.readFileSync(page,'utf8');
 assert.ok(markup.includes('id="lib-negros-folder"'),page);
 assert.ok(markup.includes('/assets/feminismos-negros-library.js?v=25'),page);
}
console.log('PASS Sueli Carneiro: supplied PDF, original article first page, immutable deduplication, folder/search/format/language filters, API-offline fallback and all generated pages.');

// Original cover and supplied PDF for Jennifer C. Nash, plus actual renderer search.
const nash=negros.books[1];
assert.equal(nash.author,'Jennifer C. Nash');
assert.equal(nash.year,2019);
assert.equal(fs.statSync('public'+nash.files[0].src).size,1582761);
assert.equal(fs.readFileSync('public'+nash.files[0].src).subarray(0,5).toString(),'%PDF-');
assert.equal(fs.readFileSync('public'+nash.cover).subarray(1,4).toString(),'PNG');
for(const query of ['Jennifer C. Nash','After Intersectionality','Black Feminism Reimagined']){
 nodes['lib-q'].value=query;nodes['lib-negros-folder'].onclick();
 assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].children[1].src,nash.cover);
 assert.equal(card.children[1].children.at(-1).children[0].href,nash.files[0].src);
}
console.log('PASS Jennifer C. Nash: original cover, supplied PDF, metadata, folder and search.');

// Original scanned title of the Claudia Jones file, centered without retyping.
const jones=negros.books[2];
assert.equal(jones.author,'Claudia Jones');
assert.equal(fs.statSync('public'+jones.files[0].src).size,859817);
assert.equal(fs.readFileSync('public'+jones.files[0].src).subarray(0,5).toString(),'%PDF-');
assert.equal(fs.readFileSync('public'+jones.cover).subarray(1,4).toString(),'PNG');
assert.match(jones.coverAlt,/Capa de.*Color Collective Press/);
nodes['lib-lang'].value='en';
for(const query of ['Claudia Jones','An End to the Neglect']){
 nodes['lib-q'].value=query;nodes['lib-negros-folder'].onclick();
 assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].children[1].src,jones.cover);
 assert.equal(card.children[1].children.at(-1).children[0].href,jones.files[0].src);
}
console.log('PASS Claudia Jones: centered original title, supplied PDF, folder and title/author search.');

// Original title page from the supplied Combahee River Collective PDF.
const combahee=negros.books.find(book=>book.key==='negros-combahee-statement');
assert.equal(combahee.author,'Combahee River Collective');
assert.equal(combahee.year,1977);
assert.equal(fs.statSync('public'+combahee.files[0].src).size,51191);
assert.equal(fs.readFileSync('public'+combahee.files[0].src).subarray(0,5).toString(),'%PDF-');
assert.equal(fs.readFileSync('public'+combahee.cover).subarray(1,4).toString(),'PNG');
for(const query of ['The Combahee River Collective Statement']){
 nodes['lib-q'].value=query;nodes['lib-negros-folder'].onclick();
 assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].children[1].src,combahee.cover);
 assert.equal(card.children[1].children.at(-1).children[0].href,combahee.files[0].src);
}
console.log('PASS Combahee: original title page, supplied PDF, metadata and folder/search.');

// Original cover and unchanged PDF from Patricia Hill Collins.
const collins=negros.books.find(book=>book.key==='negros-pensamento-feminista-negro');
assert.equal(collins.author,'Patricia Hill Collins');
assert.equal(collins.year,2019);
assert.equal(collins.translator,'Jamille Pinheiro Dias');
assert.equal(fs.statSync('public'+collins.files[0].src).size,3738998);
assert.equal(fs.readFileSync('public'+collins.files[0].src).subarray(0,5).toString(),'%PDF-');
assert.equal(fs.readFileSync('public'+collins.cover).subarray(1,4).toString(),'PNG');
nodes['lib-lang'].value='pt';nodes['lib-format'].value='pdf';
for(const query of ['Pensamento feminista negro','política do empoderamento']){
 nodes['lib-q'].value=query;nodes['lib-negros-folder'].onclick();
 assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].children[1].src,collins.cover);
 assert.equal(card.children[1].children.at(-1).children[0].href,collins.files[0].src);
}
console.log('PASS Collins: original cover, supplied PDF, confirmed metadata, folder/search and Portuguese/PDF filters.');

// Original cover from the supplied Convergences PDF.
const convergences=negros.books.find(book=>book.key==='negros-convergences');
assert.equal(convergences.year,2010);
assert.ok(convergences.author.includes('Donna-Dale L. Marcano'));
assert.equal(fs.statSync('public'+convergences.files[0].src).size,1426204);
assert.equal(fs.readFileSync('public'+convergences.files[0].src).subarray(0,5).toString(),'%PDF-');
assert.equal(fs.readFileSync('public'+convergences.cover).subarray(1,4).toString(),'PNG');
nodes['lib-lang'].value='en';nodes['lib-format'].value='pdf';
for(const query of ['Convergences','Continental Philosophy','Maria del Guadalupe Davidson','Kathryn T. Gines','Donna-Dale L. Marcano']){
 nodes['lib-q'].value=query;nodes['lib-negros-folder'].onclick();
 assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].children[1].src,convergences.cover);
 assert.equal(card.children[1].children.at(-1).children[0].href,convergences.files[0].src);
}
console.log('PASS Convergences: original cover, supplied PDF, confirmed metadata, folder/search and English/PDF filters.');

// The supplied article uses its own first page, not a newly designed cover.
const mulherismo=negros.books.find(book=>book.key==='negros-o-que-e-um-nome');
assert.equal(mulherismo.author,'Patricia Hill Collins');
assert.equal(mulherismo.year,2017);
assert.equal(mulherismo.translator,'Angela Figueiredo e Jesse Ferrell');
assert.equal(fs.statSync('public'+mulherismo.files[0].src).size,134149);
assert.equal(fs.readFileSync('public'+mulherismo.files[0].src).subarray(0,5).toString(),'%PDF-');
assert.equal(fs.readFileSync('public'+mulherismo.cover).subarray(1,4).toString(),'PNG');
nodes['lib-lang'].value='pt';nodes['lib-format'].value='pdf';
for(const query of ['O que é um nome?','Mulherismo','além disso']){
 nodes['lib-q'].value=query;nodes['lib-negros-folder'].onclick();
 assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].children[1].src,mulherismo.cover);
 assert.equal(card.children[1].children.at(-1).children[0].href,mulherismo.files[0].src);
}
nodes['lib-q'].value='Patricia Hill Collins';nodes['lib-negros-folder'].onclick();
assert.equal(nodes['lib-grid'].children.length,2);
console.log('PASS Mulherismo: original first page, supplied PDF, confirmed metadata, search/filters and distinct Collins works.');

// Portuguese Jones edition remains separate from the English document.
const jonesPt=negros.books.find(book=>book.key==='negros-um-fim-a-negligencia');
assert.equal(jonesPt.author,'Claudia Jones');
assert.equal(jonesPt.year,2017);
assert.equal(jonesPt.translator,'Edilza Sotero e Keisha-Khan Y. Perry');
assert.equal(fs.statSync('public'+jonesPt.files[0].src).size,85848);
assert.equal(fs.readFileSync('public'+jonesPt.files[0].src).subarray(0,5).toString(),'%PDF-');
assert.equal(fs.readFileSync('public'+jonesPt.cover).subarray(1,4).toString(),'PNG');
nodes['lib-lang'].value='pt';nodes['lib-format'].value='pdf';
for(const query of ['Um fim à negligência','Claudia Jones']){
 nodes['lib-q'].value=query;nodes['lib-negros-folder'].onclick();
 assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].children[1].src,jonesPt.cover);
 assert.equal(card.children[1].children.at(-1).children[0].href,jonesPt.files[0].src);
}
nodes['lib-lang'].value='';nodes['lib-negros-folder'].onclick();
assert.equal(nodes['lib-grid'].children.length,2);
console.log('PASS Jones Portuguese: original page, PDF, metadata, filters and both language editions preserved.');

// Replacement bell hooks cover supplied separately; PDF stays unchanged.
const hooks=negros.books.find(book=>book.key==='negros-e-eu-nao-sou-uma-mulher');
assert.equal(hooks.author,'bell hooks');
assert.equal(hooks.coverFit,'cover');
assert.equal(createHash('sha256').update(fs.readFileSync('public'+hooks.cover)).digest('hex'),'647be7ea462ec7219ab3fd4d8ef47cfdfcb4d648a909a5c5ed1c5711bc2d4271');
assert.equal(createHash('sha256').update(fs.readFileSync('public'+hooks.files[0].src)).digest('hex'),'3947e35ad3f5d4a59fdb36b125adbf240d1ab7609c034a04c08c81a3ad684713');
assert.equal(negros.merge([{...hooks,key:'managed-hooks',coverFit:undefined}])[0].coverFit,'cover');
assert.equal(hooks.year,2019);
assert.equal(hooks.translator,'Bhuvi Libanio');
assert.equal(fs.statSync('public'+hooks.files[0].src).size,1571529);
assert.equal(fs.readFileSync('public'+hooks.files[0].src).subarray(0,5).toString(),'%PDF-');
assert.equal(fs.readFileSync('public'+hooks.cover).subarray(1,4).toString(),'PNG');
nodes['lib-lang'].value='pt';nodes['lib-format'].value='pdf';
for(const query of ['bell hooks','E eu não sou uma mulher?']){
 nodes['lib-q'].value=query;nodes['lib-negros-folder'].onclick();
 assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].children[1].src,hooks.cover);
 assert.equal(card.children[0].children[1].attrs.style,'object-fit:cover');
 assert.equal(card.children[1].children.at(-1).children[0].href,hooks.files[0].src);
}
console.log('PASS bell hooks: exact uploaded cover fills frame, fit survives merge, PDF unchanged, folder/search/filters preserved.');

// The anthology has its own original cover and is distinct from the statement.
const free=negros.books.find(book=>book.key==='negros-how-we-get-free');
assert.equal(free.author,'Keeanga-Yamahtta Taylor (org.)');
assert.equal(free.year,2017);
assert.equal(fs.statSync('public'+free.files[0].src).size,975618);
assert.equal(fs.readFileSync('public'+free.files[0].src).subarray(0,5).toString(),'%PDF-');
assert.equal(fs.readFileSync('public'+free.cover).subarray(1,4).toString(),'PNG');
nodes['lib-lang'].value='en';nodes['lib-format'].value='pdf';
for(const query of ['How We Get Free','Keeanga-Yamahtta Taylor']){
 nodes['lib-q'].value=query;nodes['lib-negros-folder'].onclick();
 assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].children[1].src,free.cover);
 assert.equal(card.children[1].children.at(-1).children[0].href,free.files[0].src);
}
nodes['lib-q'].value='Combahee River Collective';nodes['lib-negros-folder'].onclick();
assert.equal(nodes['lib-grid'].children.length,2);
console.log('PASS How We Get Free: original cover, supplied PDF, confirmed metadata, filters and anthology distinct from statement.');

// Original cover and unchanged PDF for Carla Akotirene.
const akotirene=negros.books.find(book=>book.key==='negros-interseccionalidade');
assert.equal(akotirene.author,'Carla Akotirene');
assert.equal(akotirene.year,2019);
assert.equal(fs.statSync('public'+akotirene.files[0].src).size,1245914);
assert.equal(fs.readFileSync('public'+akotirene.files[0].src).subarray(0,5).toString(),'%PDF-');
assert.equal(fs.readFileSync('public'+akotirene.cover).subarray(1,4).toString(),'PNG');
nodes['lib-lang'].value='pt';nodes['lib-format'].value='pdf';
for(const query of ['Carla Akotirene','Interseccionalidade']){
 nodes['lib-q'].value=query;nodes['lib-negros-folder'].onclick();
 assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].children[1].src,akotirene.cover);
 assert.equal(card.children[1].children.at(-1).children[0].href,akotirene.files[0].src);
}
console.log('PASS Akotirene: original cover, supplied PDF, catalog year and folder/search/filters.');

nodes['lib-q'].value='Sueli Carneiro';nodes['lib-negros-folder'].onclick();
assert.equal(nodes['lib-grid'].children.length,2); // Author and publishing imprint both searchable.

// Original Audre Lorde cover and unchanged supplied PDF.
const lorde=negros.books.find(book=>book.key==='negros-irma-outsider');
assert.equal(lorde.author,'Audre Lorde');
assert.equal(lorde.year,2019);
assert.equal(lorde.translator,'Stephanie Borges');
assert.equal(fs.statSync('public'+lorde.files[0].src).size,1760461);
assert.equal(fs.readFileSync('public'+lorde.files[0].src).subarray(0,5).toString(),'%PDF-');
assert.equal(fs.readFileSync('public'+lorde.cover).subarray(1,4).toString(),'PNG');
nodes['lib-lang'].value='pt';nodes['lib-format'].value='pdf';
for(const query of ['Audre Lorde','Irmã outsider','ensaios e conferências']){
 nodes['lib-q'].value=query;nodes['lib-negros-folder'].onclick();
 assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].children[1].src,lorde.cover);
 assert.equal(card.children[1].children.at(-1).children[0].href,lorde.files[0].src);
}
console.log('PASS Audre Lorde: original cover, supplied PDF, edition/translator metadata and folder/search/filters.');

// Portuguese translation has its own original article page and separate PDF.
const manifestoPt=negros.books.find(book=>book.key==='negros-manifesto-combahee-pt');
assert.equal(manifestoPt.author,'Coletivo Combahee River');
assert.equal(manifestoPt.year,2019);
assert.equal(manifestoPt.translator,'Stefania Pereira e Letícia Simões Gomes');
assert.equal(fs.statSync('public'+manifestoPt.files[0].src).size,578550);
assert.equal(fs.readFileSync('public'+manifestoPt.files[0].src).subarray(0,5).toString(),'%PDF-');
assert.equal(fs.readFileSync('public'+manifestoPt.cover).subarray(1,4).toString(),'PNG');
nodes['lib-lang'].value='pt';nodes['lib-format'].value='pdf';
for(const query of ['Manifesto do Coletivo','Combahee River']){
 nodes['lib-q'].value=query;nodes['lib-negros-folder'].onclick();
 assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].children[1].src,manifestoPt.cover);
 assert.equal(card.children[1].children.at(-1).children[0].href,manifestoPt.files[0].src);
}
nodes['lib-lang'].value='';nodes['lib-negros-folder'].onclick();
assert.equal(nodes['lib-grid'].children.length,3); // English statement, anthology, Portuguese translation.
console.log('PASS Combahee Portuguese: original article page, PDF, translators, filters and three distinct publications.');

// Original cover from the supplied Moya Bailey PDF.
const bailey=negros.books.find(book=>book.key==='negros-misogynoir-transformed');
assert.equal(bailey.author,'Moya Bailey');
assert.equal(bailey.year,2021);
assert.equal(fs.statSync('public'+bailey.files[0].src).size,2205202);
assert.equal(fs.readFileSync('public'+bailey.files[0].src).subarray(0,5).toString(),'%PDF-');
assert.equal(fs.readFileSync('public'+bailey.cover).subarray(1,4).toString(),'PNG');
nodes['lib-lang'].value='en';nodes['lib-format'].value='pdf';
for(const query of ['Moya Bailey','Misogynoir Transformed','Digital Resistance']){
 nodes['lib-q'].value=query;nodes['lib-negros-folder'].onclick();
 assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].children[1].src,bailey.cover);
 assert.equal(card.children[1].children.at(-1).children[0].href,bailey.files[0].src);
}
console.log('PASS Moya Bailey: original cover, supplied PDF, confirmed metadata and folder/search/filters.');

// Original title page from the supplied Saidiya Hartman essay.
const hartman=negros.books.find(book=>book.key==='negros-anarchy-colored-girls');
assert.equal(hartman.author,'Saidiya Hartman');
assert.equal(hartman.year,2018);
assert.equal(fs.statSync('public'+hartman.files[0].src).size,119322);
assert.equal(fs.readFileSync('public'+hartman.files[0].src).subarray(0,5).toString(),'%PDF-');
assert.equal(fs.readFileSync('public'+hartman.cover).subarray(1,4).toString(),'PNG');
nodes['lib-lang'].value='en';nodes['lib-format'].value='pdf';
for(const query of ['Saidiya Hartman','The Anarchy of Colored Girls','Riotous Manner']){
 nodes['lib-q'].value=query;nodes['lib-negros-folder'].onclick();
 assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].children[1].src,hartman.cover);
 assert.equal(card.children[1].children.at(-1).children[0].href,hartman.files[0].src);
}
console.log('PASS Hartman: original title page, supplied PDF, confirmed metadata and folder/search/filters.');

// Original Angela Davis cover and unchanged supplied PDF.
const davis=negros.books.find(book=>book.key==='negros-mulheres-raca-classe');
assert.equal(davis.author,'Angela Davis');
assert.equal(davis.year,2016);
assert.equal(davis.translator,'Heci Regina Candiani');
assert.equal(fs.statSync('public'+davis.files[0].src).size,3971050);
assert.equal(fs.readFileSync('public'+davis.files[0].src).subarray(0,5).toString(),'%PDF-');
assert.equal(fs.readFileSync('public'+davis.cover).subarray(1,4).toString(),'PNG');
nodes['lib-lang'].value='pt';nodes['lib-format'].value='pdf';
for(const query of ['Angela Davis','Mulheres, raça e classe']){
 nodes['lib-q'].value=query;nodes['lib-negros-folder'].onclick();
 assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].children[1].src,davis.cover);
 assert.equal(card.children[1].children.at(-1).children[0].href,davis.files[0].src);
}
console.log('PASS Angela Davis: original cover, supplied PDF, edition/translator metadata and folder/search/filters.');

// Original cover from the supplied Erik S. McDuffie PDF.
const mcduffie=negros.books.find(book=>book.key==='negros-sojourning-for-freedom');
assert.equal(mcduffie.author,'Erik S. McDuffie');
assert.equal(mcduffie.year,2011);
assert.equal(fs.statSync('public'+mcduffie.files[0].src).size,2301710);
assert.equal(fs.readFileSync('public'+mcduffie.files[0].src).subarray(0,5).toString(),'%PDF-');
assert.equal(fs.readFileSync('public'+mcduffie.cover).subarray(1,4).toString(),'PNG');
nodes['lib-lang'].value='en';nodes['lib-format'].value='pdf';
for(const query of ['Erik S. McDuffie','Sojourning for Freedom','Making of Black Left Feminism']){
 nodes['lib-q'].value=query;nodes['lib-negros-folder'].onclick();
 assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].children[1].src,mcduffie.cover);
 assert.equal(card.children[1].children.at(-1).children[0].href,mcduffie.files[0].src);
}
console.log('PASS McDuffie: original cover, supplied PDF, confirmed metadata and folder/search/filters.');

// Original cover and unchanged supplied Alys Eve Weinbaum PDF.
const weinbaum=negros.books.find(book=>book.key==='negros-afterlife-reproductive-slavery');
assert.equal(weinbaum.author,'Alys Eve Weinbaum');
assert.equal(weinbaum.year,2019);
assert.equal(fs.statSync('public'+weinbaum.files[0].src).size,2855699);
assert.equal(fs.readFileSync('public'+weinbaum.files[0].src).subarray(0,5).toString(),'%PDF-');
assert.equal(fs.readFileSync('public'+weinbaum.cover).subarray(1,4).toString(),'PNG');
nodes['lib-lang'].value='en';nodes['lib-format'].value='pdf';
for(const query of ['Alys Eve Weinbaum','The Afterlife of Reproductive Slavery','Biocapitalism']){
 nodes['lib-q'].value=query;nodes['lib-negros-folder'].onclick();
 assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].children[1].src,weinbaum.cover);
 assert.equal(card.children[1].children.at(-1).children[0].href,weinbaum.files[0].src);
}
console.log('PASS Weinbaum: original cover, supplied PDF, confirmed metadata and folder/search/filters.');

// Actual thesis title page, not the repository wrapper or invented artwork.
const fischer=negros.books.find(book=>book.key==='negros-white-womanhood');
assert.equal(fischer.author,'Hannah Joy Fischer');
assert.equal(fischer.year,2023);
assert.equal(fs.statSync('public'+fischer.files[0].src).size,981618);
assert.equal(fs.readFileSync('public'+fischer.files[0].src).subarray(0,5).toString(),'%PDF-');
assert.equal(fs.readFileSync('public'+fischer.cover).subarray(1,4).toString(),'PNG');
nodes['lib-lang'].value='en';nodes['lib-format'].value='pdf';
for(const query of ['Hannah Joy Fischer','White Womanhood','Oppositional Epistemologies']){
 nodes['lib-q'].value=query;nodes['lib-negros-folder'].onclick();
 assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].children[1].src,fischer.cover);
 assert.equal(card.children[1].children.at(-1).children[0].href,fischer.files[0].src);
}
console.log('PASS Fischer: original thesis title page, supplied PDF, metadata and folder/search/filters.');

assert.equal(negros.name,'Feminismos Negros: História, Perspectiva e Crítica');
for(const book of negros.books)assert.ok(book.tags.includes(negros.name));
for(const page of generatedPages)assert.ok(fs.readFileSync(page,'utf8').includes('>📁 Feminismos Negros: História, Perspectiva e Crítica</button>'));

// Legacy per-book overrides remain valid; the CSS default now fills every library cover.
const fillKeys=new Set(['negros-e-eu-nao-sou-uma-mulher','negros-interseccionalidade','negros-pensamento-feminista-negro','negros-irma-outsider']);
assert.equal(negros.books.filter(book=>book.coverFit==='cover').length,fillKeys.size);
const expectedNegrosBackgrounds={"/assets/library-covers/feminismos-negros/afterlife-reproductive-slavery.png": "#efefef", "/assets/library-covers/feminismos-negros/anarchy-of-colored-girls.png": "#ffffff", "/assets/library-covers/feminismos-negros/black-feminism-reimagined.png": "#baacba", "/assets/library-covers/feminismos-negros/claudia-jones-color-collective.png": "#ffffff", "/assets/library-covers/feminismos-negros/combahee-river-collective-statement.png": "#ffffff", "/assets/library-covers/feminismos-negros/convergences.png": "#ffffff", "/assets/library-covers/feminismos-negros/e-eu-nao-sou-uma-mulher-v2.png": "#ffffff", "/assets/library-covers/feminismos-negros/enegrecer-o-feminismo.png": "#ffffff", "/assets/library-covers/feminismos-negros/how-we-get-free.png": "#fcf5db", "/assets/library-covers/feminismos-negros/interseccionalidade.png": "#243581", "/assets/library-covers/feminismos-negros/irma-outsider.png": "#231f3c", "/assets/library-covers/feminismos-negros/manifesto-combahee-river-pt.png": "#ffffff", "/assets/library-covers/feminismos-negros/misogynoir-transformed.png": "#e9ce1b", "/assets/library-covers/feminismos-negros/mulheres-raca-e-classe.png": "#000000", "/assets/library-covers/feminismos-negros/o-que-e-um-nome.png": "#ffffff", "/assets/library-covers/feminismos-negros/pensamento-feminista-negro.png": "#bebcc5", "/assets/library-covers/feminismos-negros/sojourning-for-freedom.png": "#432614", "/assets/library-covers/feminismos-negros/um-fim-a-negligencia.png": "#ffffff", "/assets/library-covers/feminismos-negros/white-womanhood.png": "#ffffff"};
for(const book of negros.books){
 assert.equal(book.coverBackground,expectedNegrosBackgrounds[book.cover]);
 const combined=negros.merge([{...book,key:'managed-'+book.key,coverBackground:'#123456',files:[{format:'epub',src:'/keep.epub'}]}]);
 assert.equal(combined[0].coverBackground,book.coverBackground);
 assert.equal(book.coverFit,fillKeys.has(book.key)?'cover':undefined);
 assert.equal(negros.merge([{...book,coverFit:undefined}])[0].coverFit,book.coverFit);
 assert.equal(combined[0].files[0].src,'/keep.epub');
 nodes['lib-q'].value=book.title;nodes['lib-lang'].value='';nodes['lib-format'].value='';nodes['lib-negros-folder'].onclick();
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].attrs.style,book.coverAspect?'aspect-ratio:'+book.coverAspect:'background-color:'+book.coverBackground);
 assert.equal(card.children[0].children[1].src,book.cover);
 assert.equal(card.children[0].children[1].attrs.style,fillKeys.has(book.key)?'object-fit:cover':undefined);
}
assert.match(html,/\.lib-cover img\{[^}]*object-fit:cover;object-position:center/);
console.log('PASS all 19 collection covers: individual border colors in real renderer and managed merges, backgrounds/PDFs preserved, all library covers use fill sizing by default.');

// The shared rule covers managed, local and future books, at every responsive width.
const fillRule=/\.lib-cover img\{[^}]*position:absolute;[^}]*width:100%;height:100%;object-fit:cover;object-position:center/;
for(const page of ['src/pages/index.html',...generatedPages]){
 const markup=fs.readFileSync(page,'utf8');
 assert.match(markup,fillRule,page);
 assert.doesNotMatch(markup,/\.lib-cover img\{[^}]*object-fit:contain/,page);
 assert.match(markup,/\.lib-cover\{[^}]*aspect-ratio:2\/3;[^}]*overflow:hidden/,page);
}
console.log('PASS default fill: every generated library page uses centered, undistorted cover sizing in its clipped 2:3 frame; no per-book opt-in required.');

// Keep the top title/author block of this tall cover, without introducing bands.
const enfranchisement=covers.find(book=>book.author==='Harriet Taylor Mill');
assert.equal(enfranchisement.coverPosition,'center top');
assert.equal(covers.filter(book=>book.coverPosition).length,1);
const managedEnfranchisement={key:'managed-enfranchisement',title:'The Enfranchisement of Women',author:'Harriet Taylor Mill',tags:['Original'],files:[{format:'pdf',src:'/original-enfranchisement.pdf'}]};
const positionedEnfranchisement=apply(managedEnfranchisement);
assert.equal(positionedEnfranchisement.coverPosition,'center top');
assert.equal(positionedEnfranchisement.files,managedEnfranchisement.files);
assert.equal(managedEnfranchisement.coverPosition,undefined);
context.fetch=async url=>({ok:true,json:async()=>url.includes('transfeminismos-data')?[]:{library:[managedEnfranchisement]}});
nodes['lib-q'].value='';nodes['lib-lang'].value='';nodes['lib-format'].value='';
vm.runInContext(inline,context);callbacks.at(-1)();await new Promise(resolve=>setImmediate(resolve));
nodes['lib-liberal-folder'].onclick();
assert.equal(nodes['lib-grid'].children.length,1);
const enfranchisementCard=nodes['lib-grid'].children[0].children[0];
assert.equal(enfranchisementCard.children[0].children[1].attrs.style,'object-fit:cover;object-position:center top');
assert.equal(enfranchisementCard.children[0].children[1].src,enfranchisement.cover);
assert.equal(enfranchisementCard.children[1].children.at(-1).children[0].href,managedEnfranchisement.files[0].src);
// Original PNG: 171 x 300. OCR bounds include the complete title (y=42..60)
// and author (y=15..26); top alignment keeps both in view at every card width.
const enfranchisementPng=fs.readFileSync('public'+enfranchisement.cover);
assert.equal(enfranchisementPng.readUInt32BE(16),171);assert.equal(enfranchisementPng.readUInt32BE(20),300);
for(const width of [140,220,360]){
 const height=width*1.5,scale=Math.max(width/171,height/300);
 assert.ok(171*scale>=width&&300*scale>=height);
 assert.ok(15*scale>=0&&60*scale<height);
}
console.log('PASS Enfranchisement: top title/author visible in fill geometry, real renderer, immutable catalog enrichment and download preserved.');


// Exact native image ratio: no blank bands, distortion or cropping.
assert.equal(createHash('sha256').update(fs.readFileSync('public'+jones.files[0].src)).digest('hex'),'a49466eaf9108db190e4d947af33585b8e0a7476690ca582a26a697e90350b76');
const jonesCover=fs.readFileSync('public'+jones.cover);
assert.equal(createHash('sha256').update(jonesCover).digest('hex'),'e916f10c4d5a837c0392b19dcadb0fe571b019a39429cc1b519f5862617fb259');
assert.equal(jonesCover.readUInt32BE(16),351);assert.equal(jonesCover.readUInt32BE(20),569);
assert.equal(jones.coverAspect,'351/569');
for(const width of [140,220,360]){
 const height=width*569/351,scale=width/351;
 assert.ok(Math.abs(569*scale-height)<1e-9);
}
const originalJones={...jones,key:'managed-jones',cover:'/old.png',coverAspect:'2/3'};
const mergedJones=negros.merge([originalJones])[0];
assert.equal(mergedJones.cover,jones.cover);assert.equal(mergedJones.coverAspect,'351/569');
assert.equal(originalJones.cover,'/old.png');assert.equal(originalJones.coverAspect,'2/3');
assert.equal(mergedJones.key,originalJones.key);
assert.equal(negros.books.filter(book=>book.coverAspect).length,1);
console.log('PASS supplied Jones cover: identical uploaded bytes, native aspect ratio, no crop or bands, managed merge, original PDF unchanged.');


// New empty folder must not misclassify or remove existing works.
nodes['lib-q'].value='';nodes['lib-format'].value='';nodes['lib-lang'].value='';nodes['lib-all'].onclick();
const beforeRadical=nodes['lib-grid'].children.length;
nodes['lib-radical-folder'].onclick();
assert.equal(nodes['lib-radical-folder'].attrs['aria-pressed'],'true');
assert.equal(nodes['lib-folder-title'].textContent,'Feminismo Radical: História, Perspectiva e Crítica a Corrente');
assert.match(nodes['lib-grid'].children[0].textContent,/Nenhuma obra/);
nodes['lib-all'].onclick();assert.equal(nodes['lib-radical-folder'].attrs['aria-pressed'],'false');assert.equal(nodes['lib-grid'].children.length,beforeRadical);
for(const page of ['src/pages/index.html',...generatedPages])assert.ok(fs.readFileSync(page,'utf8').includes('id="lib-radical-folder"'));
console.log('PASS Radical folder: exact requested label, selectable empty state, selection reset, existing collection preserved, all generated pages.');


// Existing managed Scapegoat is classified, never recreated or stripped of metadata.
const radicalHelper=html.slice(html.indexOf(' const RADICAL_FOLDER='),html.indexOf(' let items=[],folderOpen=false;'));
const radicalContext=vm.createContext({norm:v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()});
vm.runInContext(radicalHelper+';globalThis.classify=withRadicalFolder;',radicalContext);
const scapegoat={key:'existing-scapegoat',title:'Scapegoat: The Jews, Israel, and Women’s Liberation',author:'Andrea Dworkin',cover:'/existing-cover.png',files:[{format:'pdf',src:'/existing.pdf'}],tags:['Original']};
const classified=radicalContext.classify(scapegoat);
assert.equal(classified.tags[0],'Feminismo Radical: História, Perspectiva e Crítica a Corrente');
assert.equal(classified.files,scapegoat.files);assert.equal(classified.cover,'/assets/library-covers/scapegoat-andrea-dworkin.png');assert.equal(scapegoat.cover,'/existing-cover.png');assert.equal(classified.key,scapegoat.key);
assert.deepEqual(scapegoat.tags,['Original']);assert.ok(classified.tags.includes('Original'));
assert.equal(radicalContext.classify(classified).tags.filter(x=>x===classified.tags[0]).length,1);
for(const other of [{...scapegoat,author:'Outra autora'},{...scapegoat,title:'Whipping Girl: Scapegoating of Femininity'}])assert.equal(radicalContext.classify(other),other);
console.log('PASS Scapegoat: exact book/author matching, Radical folder tag, PDF/key/tags preserved, requested cover applied, no duplicate classification.');


const scapegoatImage=fs.readFileSync('public/assets/library-covers/scapegoat-andrea-dworkin.png');
assert.equal(createHash('sha256').update(scapegoatImage).digest('hex'),'70fd3544ffd930df7d1bb8fdf4c52a1e1796daed4b955f4ce62b418e2d7cd508');
assert.equal(classified.coverAspect,scapegoatImage.readUInt32BE(16)+'/'+scapegoatImage.readUInt32BE(20));
console.log('PASS Scapegoat cover: supplied bytes unchanged, native image aspect, existing PDF and catalog identity retained.');


const schottenHelper=html.slice(html.indexOf(' function withSchottenCover('),html.indexOf(' let items=[],folderOpen=false;'));
const schottenContext=vm.createContext({RADICAL_FOLDER:'Feminismo Radical: História, Perspectiva e Crítica a Corrente',norm:v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()});
vm.runInContext(schottenHelper+';globalThis.apply=withSchottenCover;',schottenContext);
const article={key:'existing-schotten',title:'TERFism, Zionism, and Right-Wing Annihilationism: Toward an Internationalist Genealogy of Extinction Phobia',author:'C. Heike Schotten',files:[{format:'pdf',src:'/existing-article.pdf'}],tags:['Original'],cover:'/old.jpg'};
const covered=schottenContext.apply(article);
assert.equal(covered.cover,'/assets/library-covers/terfism-zionism-first-page.png');assert.equal(covered.coverAspect,'1008/1440');
assert.equal(covered.files,article.files);assert.equal(covered.tags[0],'Feminismo Radical: História, Perspectiva e Crítica a Corrente');assert.ok(covered.tags.includes('Original'));assert.deepEqual(article.tags,['Original']);assert.equal(schottenContext.apply(covered).tags.filter(tag=>tag===covered.tags[0]).length,1);assert.equal(covered.key,article.key);assert.equal(article.cover,'/old.jpg');
assert.equal(schottenContext.apply({...article,title:'Outro artigo'}).cover,'/old.jpg');
const schottenPng=fs.readFileSync('public'+covered.cover);assert.equal(schottenPng.readUInt32BE(16),1008);assert.equal(schottenPng.readUInt32BE(20),1440);
console.log('PASS Schotten: first-page cover with native ratio, exact title, original PDF/tags/identity preserved.');


const scumHelper=html.slice(html.indexOf(' function withScumFolder('),html.indexOf(' let items=[],folderOpen=false;'));
const scumContext=vm.createContext({RADICAL_FOLDER:'Feminismo Radical: História, Perspectiva e Crítica a Corrente',norm:v=>String(v||'').toLowerCase()});
vm.runInContext(scumHelper+';globalThis.apply=withScumFolder;',scumContext);
for(const title of ['SCUM Manifesto','Manifesto SCUM','SCUM Manifesto: Valerie Solanas']){
 const original={key:'existing-scum',title,author:'Valerie Solanas',cover:'/existing.png',files:[{format:'pdf',src:'/existing.pdf'}],tags:['Original']};
 const result=scumContext.apply(original);
 assert.equal(result.tags[0],'Feminismo Radical: História, Perspectiva e Crítica a Corrente');assert.ok(result.tags.includes('Original'));
 for(const key of ['key','cover','files','author'])assert.equal(result[key],original[key]);
 assert.deepEqual(original.tags,['Original']);assert.equal(scumContext.apply(result).tags.filter(t=>t===result.tags[0]).length,1);
}
const otherScum={title:'Uma crítica ao SCUM Manifesto',tags:['Original']};assert.equal(scumContext.apply(otherScum),otherScum);
console.log('PASS SCUM Manifesto: Radical classification, title variants, PDF/cover/identity/tags preserved, unrelated works untouched.');

// Supplied Amal Amireh article: local fallback, original PDF and first-page cover.
vm.runInContext(fs.readFileSync('public/assets/feminismo-radical-library.js','utf8'),context);
const radical=context.window.acervoFeminismoRadical;
const amireh=radical.books[0];
assert.equal(radical.books.length,3);
assert.equal(amireh.author,'Amal Amireh');
assert.equal(amireh.tags[0],radical.name);
assert.equal(createHash('sha256').update(fs.readFileSync('public'+amireh.files[0].src)).digest('hex'),'575eca4a2b0d87831e32b1e347f8b0d1a031ddbea59f36f61c479eb411f77bd5');
assert.equal(fs.statSync('public'+amireh.files[0].src).size,amireh.files[0].size);
const amirehCover=fs.readFileSync('public'+amireh.cover);
assert.equal(amireh.coverAspect,amirehCover.readUInt32BE(16)+'/'+amirehCover.readUInt32BE(20));
const managedAmireh={...amireh,key:'managed-amireh',title:amireh.title.replace('’',"'"),cover:'/old.png',tags:['Original'],files:[{format:'epub',src:'/original.epub'},{format:'pdf',src:'/old.pdf'}]};
const mergedAmireh=radical.merge([managedAmireh]);
assert.equal(mergedAmireh.length,3);assert.equal(mergedAmireh[0].key,'managed-amireh');
assert.ok(mergedAmireh[0].tags.includes('Original'));assert.equal(mergedAmireh[0].files[0].src,'/original.epub');
assert.equal(mergedAmireh[0].files[1].src,amireh.files[0].src);assert.equal(managedAmireh.cover,'/old.png');
assert.equal(radical.merge(mergedAmireh).length,3);
assert.equal(radical.merge([{...managedAmireh,author:'Outra autora'}]).length,4);
context.fetch=async()=>{throw new Error('offline')};
nodes['lib-q'].value='';nodes['lib-format'].value='';nodes['lib-lang'].value='';
vm.runInContext(inline,context);callbacks.at(-1)();await new Promise(resolve=>setImmediate(resolve));
nodes['lib-radical-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,3);
for(const query of ['Palestinian','Amal Amireh']){
 nodes['lib-q'].value=query;nodes['lib-format'].value='pdf';nodes['lib-lang'].value='en';nodes['lib-radical-folder'].onclick();
 assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].children[1].src,amireh.cover);
 assert.equal(card.children[0].attrs.style,'aspect-ratio:'+amireh.coverAspect);
 assert.equal(card.children[1].children.at(-1).children[0].href,amireh.files[0].src);
}
nodes['lib-lang'].value='pt';nodes['lib-radical-folder'].onclick();assert.match(nodes['lib-grid'].children[0].textContent,/Nenhuma obra/);
for(const page of ['src/pages/index.html',...generatedPages])assert.ok(fs.readFileSync(page,'utf8').includes('/assets/feminismo-radical-library.js?v=4'));
console.log('PASS Amal Amireh: identical uploaded PDF, native cover ratio, immutable deduplication, Radical folder/title/author/PDF/English filters, offline fallback and generated pages.');

// Existing Mary Daly letter: classify and cover without creating a new record/PDF.
const maryHelper=html.slice(html.indexOf(' function withMaryDalyLetter('),html.indexOf(' let items=[],folderOpen=false;'));
const maryContext=vm.createContext({RADICAL_FOLDER:radical.name,norm:v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()});
vm.runInContext(maryHelper+';globalThis.apply=withMaryDalyLetter;',maryContext);
const maryLetter={key:'existing-letter',title:'Carta aberta a Mary Daly',author:'Audre Lorde',language:'Português',tags:['Original'],cover:'/old.jpg',files:[{format:'pdf',src:'/original-letter.pdf'}]};
for(const title of ['Carta aberta a Mary Daly','CARTA ABERTA À MARY DALY','Uma carta aberta a Mary Daly','Carta aberta para Mary Daly']){
 const original={...maryLetter,title};const applied=maryContext.apply(original);
 assert.equal(applied.tags[0],radical.name);assert.ok(applied.tags.includes('Original'));
 for(const key of ['key','title','author','language','files'])assert.equal(applied[key],original[key]);
 assert.equal(applied.coverAspect,'615/875');assert.equal(original.cover,'/old.jpg');
 assert.equal(maryContext.apply(applied).tags.filter(t=>t===radical.name).length,1);
}
for(const title of ['Mary Daly','Gyn/Ecology','Uma crítica à carta aberta a Mary Daly']){
 const other={...maryLetter,title};assert.equal(maryContext.apply(other),other);
}
assert.equal(createHash('sha256').update(fs.readFileSync('public/assets/library-covers/carta-aberta-mary-daly-first-page.jpg')).digest('hex'),'aea6eec463ae5adc3b27ce852e2198073651c88f7b93f4c0afaf450181c746ec');
context.fetch=async url=>({ok:true,json:async()=>url.includes('transfeminismos-data')?[]:{library:[maryLetter]}});
nodes['lib-q'].value='';nodes['lib-format'].value='pdf';nodes['lib-lang'].value='pt';
vm.runInContext(inline,context);callbacks.at(-1)();await new Promise(resolve=>setImmediate(resolve));
nodes['lib-radical-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
for(const query of ['Mary Daly','Audre Lorde']){
 nodes['lib-q'].value=query;nodes['lib-radical-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].children[1].src,'/assets/library-covers/carta-aberta-mary-daly-first-page.jpg');
 assert.equal(card.children[0].attrs.style,'aspect-ratio:615/875');
 assert.equal(card.children[1].children.at(-1).children[0].href,'/original-letter.pdf');
}
for(const page of ['src/pages/index.html',...generatedPages])assert.ok(fs.readFileSync(page,'utf8').includes('.map(withMaryDalyLetter)'));
console.log('PASS Mary Daly letter: exact supplied cover, native ratio, title variants, original PDF/identity/tags preserved, no new record, Radical folder/search/Portuguese/PDF filters and generated pages.');

// Gyn/Ecology: supplied cover only; never reclassify or change the managed PDF.
const gynHelper=html.slice(html.indexOf(' function withGynEcologyCover('),html.indexOf(' let items=[],folderOpen=false;'));
const gynContext=vm.createContext({norm:v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()});
vm.runInContext(gynHelper+';globalThis.apply=withGynEcologyCover;',gynContext);
const gyn={key:'existing-gyn',title:'Gyn/Ecology: The Metaethics of Radical Feminism',author:'Mary Daly',language:'English',cover:'/old.png',tags:['Original'],files:[{format:'pdf',src:'/existing-gyn.pdf'}]};
for(const title of ['Gyn/Ecology','Gyn Ecology','GYN/ECOLOGY: The Metaethics of Radical Feminism']){
 const original={...gyn,title};const result=gynContext.apply(original);
 assert.equal(result.cover,'/assets/library-covers/gyn-ecology-mary-daly.png');assert.equal(result.coverAspect,'185/273');
 for(const key of ['key','title','author','files','tags','language'])assert.equal(result[key],original[key]);
 assert.equal(original.cover,'/old.png');
}
for(const original of [{...gyn,author:'Outra autora'},{...gyn,title:'An Open Letter to Mary Daly'},{...gyn,title:'Uma crítica de Gyn/Ecology'}])assert.equal(gynContext.apply(original),original);
assert.equal(createHash('sha256').update(fs.readFileSync('public/assets/library-covers/gyn-ecology-mary-daly.png')).digest('hex'),'421dbab32864e8ea8298e28978acbde69edb30f8302afd76f78fafb6dbad8167');
context.fetch=async url=>({ok:true,json:async()=>url.includes('transfeminismos-data')?[]:{library:[gyn]}});
nodes['lib-q'].value='Gyn/Ecology';nodes['lib-lang'].value='en';nodes['lib-format'].value='pdf';
vm.runInContext(inline,context);callbacks.at(-1)();await new Promise(resolve=>setImmediate(resolve));nodes['lib-all'].onclick();
assert.equal(nodes['lib-grid'].children.length,1);
const gynCard=nodes['lib-grid'].children[0].children[0];
assert.equal(gynCard.children[0].children[1].src,'/assets/library-covers/gyn-ecology-mary-daly.png');
assert.equal(gynCard.children[0].attrs.style,'aspect-ratio:185/273');
assert.equal(gynCard.children[1].children.at(-1).children[0].href,'/existing-gyn.pdf');
for(const page of ['src/pages/index.html',...generatedPages])assert.ok(fs.readFileSync(page,'utf8').includes('.map(withGynEcologyCover)'));
console.log('PASS Gyn/Ecology: supplied image unchanged, native ratio, title/author matching, original PDF/tags/key preserved and real renderer with PDF/English/search filters.');

// Uploaded Alison Edwards pamphlet is available even without the managed API.
const rrwwm=radical.books.find(book=>book.author==='Alison Edwards');
assert.equal(rrwwm.year,1979);assert.equal(rrwwm.language,'English');assert.equal(rrwwm.tags[0],radical.name);
const rrwwmPdf=fs.readFileSync('public'+rrwwm.files[0].src);
assert.equal(createHash('sha256').update(rrwwmPdf).digest('hex'),'9bf7d55db092f313ff0dea9f4023efa170ebadd7a8e7ea4fb716b4e10dac4d21');
assert.equal(rrwwmPdf.length,rrwwm.files[0].size);
const rrwwmImage=fs.readFileSync('public'+rrwwm.cover);
assert.equal(rrwwm.coverAspect,rrwwmImage.readUInt32BE(16)+'/'+rrwwmImage.readUInt32BE(20));
const managedRrwwm={...rrwwm,key:'managed-rrwwm',title:rrwwm.title.replace("'",'’'),tags:['Existing'],files:[{format:'epub',src:'/existing.epub'}]};
const mergedRrwwm=radical.merge([managedRrwwm]);
assert.equal(mergedRrwwm.length,3);assert.equal(mergedRrwwm[0].key,'managed-rrwwm');assert.ok(mergedRrwwm[0].tags.includes('Existing'));assert.equal(mergedRrwwm[0].files[0].src,'/existing.epub');
assert.equal(radical.merge(mergedRrwwm).length,3);
context.fetch=async()=>{throw new Error('offline')};
nodes['lib-format'].value='pdf';nodes['lib-lang'].value='en';nodes['lib-q'].value='';
vm.runInContext(inline,context);callbacks.at(-1)();await new Promise(resolve=>setImmediate(resolve));
for(const query of [rrwwm.title,'Alison Edwards']){
 nodes['lib-q'].value=query;nodes['lib-radical-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];assert.equal(card.children[0].children[1].src,rrwwm.cover);
 assert.equal(card.children[0].attrs.style,'aspect-ratio:'+rrwwm.coverAspect);
 assert.equal(card.children[1].children.at(-1).children[0].href,rrwwm.files[0].src);
}
console.log('PASS Rape/Racism: original PDF SHA-256, first-page dimensions, metadata, immutable deduplication, local fallback and real folder/title/author/English/PDF rendering.');

assert.equal(createHash('sha256').update(rrwwmImage).digest('hex'),'9a22b362201d44d1a78b81e4997294cceb9521408962a4a38d72e2ae18e700f4');
assert.equal(rrwwm.coverAspect,'183/275');
console.log('PASS replacement Rape/Racism cover: exact supplied image, native ratio, original PDF unchanged.');

// Brownmiller: only classify the existing work; preserve files, cover and identity.
const brownmillerHelper=html.slice(html.indexOf(' function withBrownmillerFolder('),html.indexOf(' let items=[],folderOpen=false;'));
const brownmillerContext=vm.createContext({RADICAL_FOLDER:radical.name,norm:v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()});
vm.runInContext(brownmillerHelper+';globalThis.apply=withBrownmillerFolder;',brownmillerContext);
const brownmiller={key:'existing-brownmiller',title:'Against Our Will: Men, Women and Rape',author:'Susan Brownmiller',language:'English',cover:'/existing-cover.jpg',tags:['Original'],files:[{format:'pdf',src:'/existing-brownmiller.pdf'}]};
for(const title of ['Against Our Will','AGAINST OUR WILL: Men, Women, and Rape']){
 const original={...brownmiller,title};const result=brownmillerContext.apply(original);
 assert.equal(result.tags[0],radical.name);assert.ok(result.tags.includes('Original'));
 for(const key of ['key','title','author','cover','files','language'])assert.equal(result[key],original[key]);
 assert.deepEqual(original.tags,['Original']);assert.equal(brownmillerContext.apply(result).tags.filter(t=>t===radical.name).length,1);
}
for(const original of [{...brownmiller,author:'Outra pessoa'},{...brownmiller,title:'Uma crítica a Against Our Will'},{...brownmiller,title:'Rape, Racism, and the White Women\'s Movement'}])assert.equal(brownmillerContext.apply(original),original);
context.fetch=async url=>({ok:true,json:async()=>url.includes('transfeminismos-data')?[]:{library:[brownmiller]}});
nodes['lib-q'].value='';nodes['lib-lang'].value='en';nodes['lib-format'].value='pdf';
vm.runInContext(inline,context);callbacks.at(-1)();await new Promise(resolve=>setImmediate(resolve));
for(const query of ['Against Our Will','Susan Brownmiller']){
 nodes['lib-q'].value=query;nodes['lib-radical-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];assert.equal(card.children[0].children[1].src,brownmiller.cover);
 assert.equal(card.children[1].children.at(-1).children[0].href,brownmiller.files[0].src);
}
for(const page of ['src/pages/index.html',...generatedPages])assert.ok(fs.readFileSync(page,'utf8').includes('.map(withBrownmillerFolder)'));
console.log('PASS Brownmiller: Radical classification, title/author safety, immutable tags, original cover/PDF/key preserved and actual folder/search/PDF/English renderer.');

// Sandy Stone: include only the requested English work, preserving its existing collection.
const stone=localBooks.find(book=>book.key==='trans-empire-strikes-back-en');
const stoneBefore=JSON.stringify(stone);
for(const managed of [[],[{...stone,key:'managed-stone',tags:['Original']}]] ){
 context.fetch=async url=>({ok:true,json:async()=>url.includes('transfeminismos-data')?localBooks:{library:managed}});
 nodes['lib-q'].value=stone.title;nodes['lib-lang'].value='en';nodes['lib-format'].value='pdf';
 vm.runInContext(inline,context);callbacks.at(-1)();await new Promise(resolve=>setImmediate(resolve));
 for(const folder of ['lib-radical-folder','lib-trans-folder','lib-all']){
  nodes[folder].onclick();
  assert.equal(nodes['lib-grid'].children.length,1);
  const card=nodes['lib-grid'].children[0].children[0];
  assert.equal(card.children[1].children[1].textContent,stone.title);
  assert.equal(card.children[0].children[1].src,stone.cover);
  assert.equal(card.children[1].children.at(-1).children[0].href,stone.files[0].src);
 }
}
assert.equal(JSON.stringify(stone),stoneBefore);
console.log('PASS Sandy Stone: English work visible in Radical and Transfeminismos, no duplicate with managed catalog, original cover/PDF preserved.');
vm.runInContext('globalThis.classifyStone=withStoneFolder;',radicalContext);
const classifiedStone=radicalContext.classifyStone(stone);
assert.equal(classifiedStone.files,stone.files);assert.equal(classifiedStone.key,stone.key);
assert.ok(classifiedStone.tags.includes(context.window.acervoTransfeminismos.name));
assert.equal(radicalContext.classifyStone(classifiedStone).tags.filter(tag=>tag===radical.name).length,1);
for(const other of [{...stone,author:'Outra pessoa'},{...stone,title:'O Império contra-ataca: um manifesto pós-transexual'}, {...stone,title:'Uma crítica a '+stone.title}])assert.equal(radicalContext.classifyStone(other),other);
for(const page of ['src/pages/index.html',...generatedPages])assert.ok(fs.readFileSync(page,'utf8').includes('.map(withStoneFolder)'));

// Janice Raymond: classify the existing book without changing files or other collections.
const raymond={key:'existing-raymond',title:'The Transsexual Empire: The Making of the She-Male',author:'Janice G. Raymond',language:'English',cover:'/existing-raymond.jpg',tags:['Original'],files:[{format:'pdf',src:'/existing-raymond.pdf'}]};
context.fetch=async url=>({ok:true,json:async()=>url.includes('transfeminismos-data')?localBooks:{library:[raymond]}});
nodes['lib-lang'].value='en';nodes['lib-format'].value='pdf';nodes['lib-q'].value=raymond.title;
vm.runInContext(inline,context);callbacks.at(-1)();await new Promise(resolve=>setImmediate(resolve));
nodes['lib-radical-folder'].onclick();
assert.equal(nodes['lib-grid'].children.length,1);
const raymondCard=nodes['lib-grid'].children[0].children[0];
assert.ok(raymondCard,'Raymond must render as a book in the Radical folder, not an empty state');
assert.equal(raymondCard.children[1].children[1].textContent,raymond.title);
assert.equal(raymondCard.children[0].children[1].src,raymond.cover);
assert.equal(raymondCard.children[1].children.at(-1).children[0].href,raymond.files[0].src);
vm.runInContext('globalThis.classifyRaymond=withRaymondFolder;',radicalContext);
for(const title of ['The Transsexual Empire',raymond.title,'The Transexual Empire']){
 for(const author of ['Janice Raymond','Janice G. Raymond']){
  const original={...raymond,title,author};const result=radicalContext.classifyRaymond(original);
  assert.equal(result.tags[0],radical.name);assert.ok(result.tags.includes('Original'));
  for(const key of ['key','title','author','cover','files','language'])assert.equal(result[key],original[key]);
  assert.deepEqual(original.tags,['Original']);assert.equal(radicalContext.classifyRaymond(result).tags.filter(t=>t===radical.name).length,1);
 }
}
for(const other of [{...raymond,author:'Outra pessoa'},{...raymond,title:stone.title,author:stone.author},{...raymond,title:'Uma crítica a The Transsexual Empire'}])assert.equal(radicalContext.classifyRaymond(other),other);
for(const page of ['src/pages/index.html',...generatedPages])assert.ok(fs.readFileSync(page,'utf8').includes('.map(withRaymondFolder)'));
console.log('PASS Raymond: Radical classification, title/author safety, immutable tags, original cover/PDF/key preserved and actual folder/search/PDF/English renderer.');

// Lesbian Nation: exact supplied cover, native ratio, existing downloads/tags unchanged.
const lesbianCover=fs.readFileSync('public/assets/library-covers/lesbian-nation.png');
assert.equal(createHash('sha256').update(lesbianCover).digest('hex'),'6cb8e70914d7a9762197999bcd3a22003ec4cc1b573c91aa3c95e7a41b1f42f7');
assert.equal(lesbianCover.readUInt32BE(16),324);assert.equal(lesbianCover.readUInt32BE(20),500);
vm.runInContext('globalThis.coverLesbianNation=withLesbianNationCover;',radicalContext);
const lesbianNation={key:'existing-lesbian-nation',title:'Lesbian Nation: The Feminist Solution',author:'Jill Johnston',language:'English',cover:'/old-cover.jpg',tags:['Original'],files:[{format:'pdf',src:'/original-lesbian-nation.pdf'}]};
for(const title of ['Lesbian Nation',lesbianNation.title]){
 const original={...lesbianNation,title};const result=radicalContext.coverLesbianNation(original);
 assert.equal(result.cover,'/assets/library-covers/lesbian-nation.png');assert.equal(result.coverAspect,'324/500');
 for(const key of ['key','title','author','files','tags','language'])assert.equal(result[key],original[key]);
 assert.equal(original.cover,'/old-cover.jpg');
}
for(const other of [{...lesbianNation,author:'Outra pessoa'},{...lesbianNation,title:'Uma crítica a Lesbian Nation'}])assert.equal(radicalContext.coverLesbianNation(other),other);
context.fetch=async url=>({ok:true,json:async()=>url.includes('transfeminismos-data')?[]:{library:[lesbianNation]}});
nodes['lib-q'].value='Lesbian Nation';nodes['lib-lang'].value='en';nodes['lib-format'].value='pdf';
vm.runInContext(inline,context);callbacks.at(-1)();await new Promise(resolve=>setImmediate(resolve));nodes['lib-all'].onclick();
const lesbianCard=nodes['lib-grid'].children[0].children[0];
assert.equal(lesbianCard.children[0].children[1].src,'/assets/library-covers/lesbian-nation.png');
assert.equal(lesbianCard.children[0].attrs.style,'aspect-ratio:auto');
assert.equal(lesbianCard.children[1].children.at(-1).children[0].href,lesbianNation.files[0].src);
for(const page of ['src/pages/index.html',...generatedPages])assert.ok(fs.readFileSync(page,'utf8').includes('.map(withLesbianNationCover)'));
console.log('PASS Lesbian Nation: identical supplied cover, native ratio, title/author safety, immutable metadata and original PDF in actual renderer.');

// Amazon Odyssey: natural image height removes frame cropping and letterboxing.
vm.runInContext('globalThis.fitAmazon=withAmazonOdysseyCover;',radicalContext);
const amazon={key:'amazon',title:'Amazon Odyssey',author:'Ti-Grace Atkinson',language:'English',cover:'/original-amazon.jpg',tags:['Original'],files:[{format:'pdf',src:'/original-amazon.pdf'}]};
const fittedAmazon=radicalContext.fitAmazon(amazon);
assert.equal(fittedAmazon.coverNatural,true);
for(const key of ['key','title','author','cover','tags','files'])assert.equal(fittedAmazon[key],amazon[key]);
assert.equal(amazon.coverNatural,undefined);
for(const other of [{...amazon,title:'Another Odyssey'},{...amazon,author:'Outra pessoa'}])assert.equal(radicalContext.fitAmazon(other),other);
context.fetch=async url=>({ok:true,json:async()=>url.includes('transfeminismos-data')?[]:{library:[amazon]}});
nodes['lib-q'].value='Amazon Odyssey';nodes['lib-lang'].value='en';nodes['lib-format'].value='pdf';
vm.runInContext(inline,context);callbacks.at(-1)();await new Promise(resolve=>setImmediate(resolve));nodes['lib-all'].onclick();
const amazonCard=nodes['lib-grid'].children[0].children[0];
assert.equal(amazonCard.children[0].attrs.style,'aspect-ratio:auto');
assert.equal(amazonCard.children[0].children[1].attrs.style,'position:relative;height:auto;object-fit:contain;object-position:center');
assert.equal(amazonCard.children[0].children[1].src,amazon.cover);
assert.equal(amazonCard.children[1].children.at(-1).children[0].href,amazon.files[0].src);
for(const page of ['src/pages/index.html',...generatedPages])assert.ok(fs.readFileSync(page,'utf8').includes('.map(withAmazonOdysseyCover)'));
console.log('PASS Amazon Odyssey: natural aspect, no fixed-height crop/letterbox, original cover/PDF/tags retained, unrelated works untouched.');

// Fifteen visible works from the user's screenshots; preserve existing collections and files.
vm.runInContext('globalThis.recentWorks=RECENT_RADICAL_WORKS;globalThis.classifyRecent=withRecentRadicalWorks;',radicalContext);
for(const [title,author] of radicalContext.recentWorks){
 const original={key:'existing',title,author,tags:['Original'],cover:'/original.jpg',files:[{format:'pdf',src:'/original.pdf'}]};
 const result=radicalContext.classifyRecent(original);
 assert.equal(result.tags[0],radical.name);assert.ok(result.tags.includes('Original'));assert.equal(result.coverNatural,true);
 assert.equal(result.files,original.files);assert.equal(result.cover,original.cover);assert.equal(result.key,original.key);
 assert.deepEqual(original.tags,['Original']);assert.equal(radicalContext.classifyRecent(result).tags.filter(t=>t===radical.name).length,1);
 assert.equal(radicalContext.classifyRecent({...original,author:'Outra pessoa'}).coverNatural,undefined);
}
for(const page of ['src/pages/index.html',...generatedPages])assert.ok(fs.readFileSync(page,'utf8').includes('.map(withRecentRadicalWorks)'));
console.log('PASS screenshot works: Radical classification, original tags/files/covers preserved, natural cover sizing, all generated pages.');

vm.runInContext('globalThis.missingCover=withSuppliedMissingCovers;',radicalContext);
for(const [title,author,file,sha] of [
 ['Rape Redefined','Catharine A. MacKinnon','rape-redefined-first-page.png','913d597a69a79b14793d13390414c8b9c88dc16f1503d5c86b7491b8715f1a71'],
 ['The Essential Ellen Willis','Ellen Willis','essential-ellen-willis.png','dd05c3621bdd55a1a926bb78b3637b073c97616c2c8d76ea90eee55e1d33c020'],
 ['O Império Contra Ataca: um manifesto pós-transexual','Sandy Stone','imperio-contra-ataca-enviada.png','e4ce21b96e716b449addd9494676076f3a9eabcf75e3651e6027b0baa92b61db'],
 ['Toward a Feminist Theory of the State','Catharine A. MacKinnon','toward-feminist-theory-state.png','5c296c677bb420ea33025807455eb97b99f0ecb71ecdf1d287846681ff25b4b3'],
 ['Unpacking Queer Politics','Sheila Jeffreys','unpacking-queer-politics.png','88f4a2e03ce1cd1157805b73ce297710885fc0705f8905caa173fc3c91601e68']
]){
 assert.equal(createHash('sha256').update(fs.readFileSync('public/assets/library-covers/'+file)).digest('hex'),sha);
 const original={title,author,key:'original',cover:'/broken.jpg',files:[{format:'pdf',src:'/original.pdf'}],tags:['Original']};
 const result=radicalContext.missingCover(original);
 assert.equal(result.cover,'/assets/library-covers/'+file);assert.equal(result.coverNatural,true);
 assert.equal(result.files,original.files);assert.equal(result.tags,original.tags);assert.equal(original.cover,'/broken.jpg');
 assert.equal(radicalContext.missingCover({...original,author:'Outra pessoa'}).cover,'/broken.jpg');
}
console.log('PASS three supplied covers: exact image bytes, title/author matching, natural ratio, original PDFs/tags/identity preserved.');

const willisArticle=radical.books.find(book=>book.key==='radical-feminism-feminist-radicalism-willis');
assert.ok(willisArticle);assert.equal(willisArticle.tags[0],radical.name);
assert.equal(createHash('sha256').update(fs.readFileSync('public'+willisArticle.files[0].src)).digest('hex'),'74c06633e6a08e42b2a14635d95f2eeef8e2fb86ce4e7f8414b508b4488a3ccb');
assert.equal(fs.statSync('public'+willisArticle.files[0].src).size,willisArticle.files[0].size);
const willisImage=fs.readFileSync('public'+willisArticle.cover);
assert.equal(willisArticle.coverAspect,willisImage.readUInt32BE(16)+'/'+willisImage.readUInt32BE(20));
context.fetch=async()=>{throw new Error('offline')};
nodes['lib-q'].value=willisArticle.title;nodes['lib-lang'].value='en';nodes['lib-format'].value='pdf';
vm.runInContext(inline,context);callbacks.at(-1)();await new Promise(resolve=>setImmediate(resolve));nodes['lib-radical-folder'].onclick();
assert.equal(nodes['lib-grid'].children.length,1);
const willisCard=nodes['lib-grid'].children[0].children[0];
assert.equal(willisCard.children[0].children[1].src,willisArticle.cover);
assert.equal(willisCard.children[0].attrs.style,'aspect-ratio:'+willisArticle.coverAspect);
assert.equal(willisCard.children[1].children.at(-1).children[0].href,willisArticle.files[0].src);
console.log('PASS Willis article: original PDF hash/size, full first-page ratio, Radical folder/search/English/PDF rendering even offline.');
const enemy={title:'Enemy Feminisms',author:'Sophie Lewis',key:'existing-enemy',cover:'/original.jpg',tags:['Original'],files:[{format:'pdf',src:'/original.pdf'}]};
const enemyClassified=radicalContext.classify(enemy);
assert.equal(enemyClassified.tags[0],radical.name);assert.ok(enemyClassified.tags.includes('Original'));
for(const key of ['key','cover','files'])assert.equal(enemyClassified[key],enemy[key]);
assert.equal(enemyClassified.coverNatural,undefined);assert.deepEqual(enemy.tags,['Original']);
assert.equal(radicalContext.classify({...enemy,author:'Outra pessoa'}).tags,enemy.tags);
console.log('PASS Enemy Feminisms: Radical folder, original cover/PDF/identity and previous collections preserved.');
