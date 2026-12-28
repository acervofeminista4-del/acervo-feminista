import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
const context={window:{}};vm.createContext(context);
for(const file of ['library-collection','transfeminismos-library','feminismos-negros-library','feminismos-socialistas-library'])vm.runInContext(fs.readFileSync('public/assets/'+file+'.js','utf8'),context);
const {name,books,merge}=context.window.acervoFeminismosSocialistas;
assert.equal(name,'Feminismos Comunistas/Socialistas:História, Perspectiva e Crítica');assert.equal(books.length,21);
const book=books[0],pdf=fs.readFileSync('public'+book.files[0].src),cover=fs.readFileSync('public'+book.cover);
assert.equal(createHash('sha256').update(pdf).digest('hex'),'55507ca921e25bda2707d461f88264ce303072b4717b90bf634e7c4ed8028274');
assert.equal(pdf.length,book.files[0].size);assert.equal(book.year,2016);assert.equal(book.author,'Reagrupamento Revolucionário');
assert.equal(book.coverAspect,cover.readUInt32BE(16)+'/'+cover.readUInt32BE(20));
const managed={...book,key:'managed',cover:'/old.png',coverAspect:undefined,tags:['Original'],files:[{format:'epub',src:'/keep.epub'}]};
const combined=merge([managed]);assert.equal(combined.length,21);assert.equal(combined[0].key,'managed');assert.equal(combined[0].coverAspect,book.coverAspect);assert.equal(combined[0].files[0].src,'/keep.epub');assert.ok(combined[0].tags.includes('Original'));assert.equal(managed.cover,'/old.png');
class Element {
 constructor(){this.dataset={};this.children=[];this.value='';this.attrs={};this.hidden=false;}
 append(...children){this.children.push(...children)}replaceChildren(...children){this.children=children}setAttribute(k,v){this.attrs[k]=v}addEventListener(){}
}
const nodes=Object.fromEntries(['lib-grid','lib-count','lib-q','lib-format','lib-lang','lib-all','lib-liberal-folder','lib-trans-folder','lib-negros-folder','lib-socialistas-folder','lib-folder-title'].map(id=>[id,new Element()]));
nodes['lib-all'].parentElement=new Element();
const callbacks=[];context.document={querySelectorAll:()=>[],getElementById:id=>nodes[id],addEventListener:(event,cb)=>{if(event==='DOMContentLoaded')callbacks.push(cb)},createElement:()=>new Element(),createTextNode:text=>({textContent:text})};context.localStorage={getItem:()=>null};
context.fetch=async()=>{throw new Error('offline')};
const html=fs.readFileSync('src/pages/index.html','utf8');vm.runInContext(html.match(/<script id="acervo-library-a11y">([\s\S]*?)<\/script>/)[1],context);callbacks.at(-1)();await new Promise(resolve=>setImmediate(resolve));
nodes['lib-socialistas-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,21);assert.equal(nodes['lib-socialistas-folder'].attrs['aria-pressed'],'true');assert.equal(nodes['lib-folder-title'].textContent,name);
const card=nodes['lib-grid'].children[0].children[0];assert.equal(card.children[0].attrs.style,'aspect-ratio:'+book.coverAspect);assert.equal(card.children[0].children[1].src,book.cover);assert.equal(card.children[1].children.at(-1).children[0].href,book.files[0].src);
nodes['lib-q'].value='emancipação';nodes['lib-lang'].value='pt';nodes['lib-format'].value='pdf';nodes['lib-socialistas-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
nodes['lib-q'].value='inexistente';nodes['lib-socialistas-folder'].onclick();assert.match(nodes['lib-grid'].children[0].textContent,/Nenhuma obra/);
nodes['lib-q'].value='';nodes['lib-all'].onclick();assert.equal(nodes['lib-socialistas-folder'].attrs['aria-pressed'],'false');assert.ok(nodes['lib-grid'].children.length>1);
for(const base of ['secao','categoria','audiovisual'])for(const dir of fs.readdirSync('src/pages/'+base)){const p=`src/pages/${base}/${dir}/index.html`;if(fs.existsSync(p)){const s=fs.readFileSync(p,'utf8');assert.ok(s.includes('id="lib-socialistas-folder"'));assert.ok(s.includes('/assets/feminismos-socialistas-library.js?v=22'));}}
console.log('PASS socialistas: original PDF hash, cover aspect, immutable deduplication, offline folder/search/language/format, downloads, all generated pages.');

const saff=books.find(book=>book.key==='socialistas-genero-patriarcado-violencia');
assert.equal(saff.author,'Heleieth Saffioti');assert.equal(saff.year,2015);
assert.equal(createHash('sha256').update(fs.readFileSync('public'+saff.files[0].src)).digest('hex'),'29c7899dca76e361b28283eb20cd97e7092953956135f38632becb851a20287b');
const saffCover=fs.readFileSync('public'+saff.cover);assert.equal(saff.coverAspect,saffCover.readUInt32BE(16)+'/'+saffCover.readUInt32BE(20));
for(const query of ['Saffioti','Gênero, patriarcado, violência']){
 nodes['lib-q'].value=query;nodes['lib-socialistas-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].attrs.style,'aspect-ratio:'+saff.coverAspect);
 assert.equal(card.children[0].children[1].src,saff.cover);
 assert.equal(card.children[1].children.at(-1).children[0].href,saff.files[0].src);
}
console.log('PASS Saffioti: supplied PDF unchanged, original cover exact aspect, metadata, folder/title/author filters and download.');

const desafios=books.find(book=>book.key==='socialistas-desafios-feminismo-marxista');
assert.equal(desafios.author,'Danilo Enrico Martuscelli (org.)');assert.equal(desafios.year,2020);
assert.equal(createHash('sha256').update(fs.readFileSync('public'+desafios.files[0].src)).digest('hex'),'9e214e9ca48586820615659479b340181bf6d31e65f965ea647f6662f5b6505b');
const desafiosCover=fs.readFileSync('public'+desafios.cover);assert.equal(desafios.coverAspect,desafiosCover.readUInt32BE(16)+'/'+desafiosCover.readUInt32BE(20));
for(const query of ['Os desafios do feminismo marxista na atualidade','Martuscelli']){
 nodes['lib-q'].value=query;nodes['lib-socialistas-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].attrs.style,'aspect-ratio:'+desafios.coverAspect);
 assert.equal(card.children[0].children[1].src,desafios.cover);
 assert.equal(card.children[1].children.at(-1).children[0].href,desafios.files[0].src);
}
console.log('PASS Desafios: original PDF hash, full first-page cover aspect, metadata, folder/title/author search and download.');

const caliba=books.find(book=>book.key==='socialistas-caliba-historia-na-fogueira-parte-1');
assert.equal(caliba.author,'Yann Kindo e Christophe Darmangeat');assert.equal(caliba.year,2024);
assert.equal(createHash('sha256').update(fs.readFileSync('public'+caliba.files[0].src)).digest('hex'),'00ef9e5dfe46cb6a200490c753f4dfef60786b15a4d9e84ad4719bf238c05387');
const calibaCover=fs.readFileSync('public'+caliba.cover);assert.equal(caliba.coverAspect,calibaCover.readUInt32BE(16)+'/'+calibaCover.readUInt32BE(20));
for(const query of ['História na fogueira','Yann Kindo','Christophe Darmangeat']){
 nodes['lib-q'].value=query;nodes['lib-socialistas-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].attrs.style,'aspect-ratio:'+caliba.coverAspect);
 assert.equal(card.children[0].children[1].src,caliba.cover);
 assert.equal(card.children[1].children.at(-1).children[0].href,caliba.files[0].src);
}
console.log('PASS Calibã critique: unchanged PDF, complete original article page, authorship, publication year, folder/search/filters and download.');

const transgender=books.find(book=>book.key==='socialistas-transgender-marxism');
assert.equal(transgender.author,'Jules Joanne Gleeson e Elle O’Rourke (orgs.)');assert.equal(transgender.year,2021);
assert.equal(createHash('sha256').update(fs.readFileSync('public'+transgender.files[0].src)).digest('hex'),'1c80dd20b083e0eee940a786aefc3ed076142924784482550622f4459160439d');
const transgenderCover=fs.readFileSync('public'+transgender.cover);assert.equal(transgender.coverAspect,transgenderCover.readUInt32BE(16)+'/'+transgenderCover.readUInt32BE(20));
nodes['lib-lang'].value='en';
for(const query of ['Transgender Marxism','Gleeson','Elle O’Rourke']){
 nodes['lib-q'].value=query;nodes['lib-socialistas-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].attrs.style,'aspect-ratio:'+transgender.coverAspect);
 assert.equal(card.children[0].children[1].src,transgender.cover);
 assert.equal(card.children[1].children.at(-1).children[0].href,transgender.files[0].src);
}
console.log('PASS Transgender Marxism: original PDF hash, full cover aspect, editors/year and folder/search/English/PDF filters.');

const revolutionary=books.find(book=>book.key==='socialistas-revolutionary-feminism');
assert.equal(revolutionary.author,'Communist Research Cluster');assert.equal(revolutionary.year,2016);
assert.equal(createHash('sha256').update(fs.readFileSync('public'+revolutionary.files[0].src)).digest('hex'),'9c4c4d861bdf38da56bb0429ee3fd3be4f0ff2a67697682505937eda82284694');
const revolutionaryCover=fs.readFileSync('public'+revolutionary.cover);assert.equal(revolutionary.coverAspect,revolutionaryCover.readUInt32BE(16)+'/'+revolutionaryCover.readUInt32BE(20));
for(const query of ['Revolutionary Feminism','Communist Research Cluster','Volume III']){
 nodes['lib-q'].value=query;nodes['lib-socialistas-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].attrs.style,'aspect-ratio:'+revolutionary.coverAspect);
 assert.equal(card.children[0].children[1].src,revolutionary.cover);
 assert.equal(card.children[1].children.at(-1).children[0].href,revolutionary.files[0].src);
}
console.log('PASS Revolutionary Feminism: original PDF hash, complete cover aspect, volume/author/year and folder/search/English/PDF filters.');

const critica=books.find(book=>book.key==='socialistas-critica-feminismo-liberal');
assert.equal(critica.author,'Taylisi Leite');assert.equal(critica.year,2020);
assert.equal(createHash('sha256').update(fs.readFileSync('public'+critica.files[0].src)).digest('hex'),'8ccbfc0da294af65b9f28fda9efdea26ca3c32b7a3a840f3da71d723874244c8');
const criticaCover=fs.readFileSync('public'+critica.cover);assert.equal(critica.coverAspect,criticaCover.readUInt32BE(16)+'/'+criticaCover.readUInt32BE(20));
for(const title of ['Crítica ao feminismo liberal',critica.title])for(const author of ['Taylisi Leite','Taylisi de Souza Corrêa Leite']){
 const managed={key:'managed-critica',title,author,tags:['Original'],files:[{format:'epub',src:'/keep.epub'}]};
 const result=merge([managed]);assert.equal(result.length,21);const entry=result.find(book=>book.key==='managed-critica');
 assert.equal(entry.cover,critica.cover);assert.equal(entry.files[0].src,'/keep.epub');assert.ok(entry.tags.includes('Original'));assert.ok(entry.tags.includes(critica.tags[1]));assert.equal(managed.files.length,1);
}
assert.equal(merge([{title:'Crítica ao feminismo liberal',author:'Outra pessoa'}]).length,22);
nodes['lib-lang'].value='pt';
for(const query of ['Taylisi','valor-clivagem']){
 nodes['lib-q'].value=query;nodes['lib-socialistas-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].attrs.style,'aspect-ratio:'+critica.coverAspect);assert.equal(card.children[0].children[1].src,critica.cover);assert.equal(card.children[1].children.at(-1).children[0].href,critica.files[0].src);
 nodes['lib-liberal-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
}
console.log('PASS Taylisi: original PDF hash, complete cover, short/full title-author deduplication, two folders and existing formats/tags preserved.');

const cuninghame=books.find(book=>book.key==='socialistas-italian-feminism-workerism-autonomy');
assert.equal(cuninghame.author,'Patrick Cuninghame');assert.equal(cuninghame.year,undefined);
assert.equal(createHash('sha256').update(fs.readFileSync('public'+cuninghame.files[0].src)).digest('hex'),'4ca890a21ec387969408e95eda34abe1442124cb2b1d60a5dd1f4b50ef5c9f4c');
const cuninghameCover=fs.readFileSync('public'+cuninghame.cover);assert.equal(cuninghame.coverAspect,cuninghameCover.readUInt32BE(16)+'/'+cuninghameCover.readUInt32BE(20));
nodes['lib-lang'].value='en';
for(const query of ['Italian feminism','Patrick Cuninghame','unpaid reproductive labour']){
 nodes['lib-q'].value=query;nodes['lib-socialistas-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].attrs.style,'aspect-ratio:'+cuninghame.coverAspect);assert.equal(card.children[0].children[1].src,cuninghame.cover);assert.equal(card.children[1].children.at(-1).children[0].href,cuninghame.files[0].src);
}
console.log('PASS Cuninghame: original PDF hash, complete article page aspect, confirmed author/title, no inferred year, folder/search/English/PDF filters.');

const women=books.find(book=>book.key==='socialistas-women-subversion-community');
assert.equal(women.author,'Mariarosa Dalla Costa e Selma James');
assert.equal(createHash('sha256').update(fs.readFileSync('public'+women.files[0].src)).digest('hex'),'04829a76a90b051cac8cdb906157db09ae7878092ed126a1e508dfc1e4839d10');
const womenCover=fs.readFileSync('public'+women.cover);assert.equal(women.coverAspect,womenCover.readUInt32BE(16)+'/'+womenCover.readUInt32BE(20));
for(const query of ['Women and the Subversion of the Community','Mariarosa Dalla Costa','Selma James']){
 nodes['lib-q'].value=query;nodes['lib-socialistas-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].attrs.style,'aspect-ratio:'+women.coverAspect);assert.equal(card.children[0].children[1].src,women.cover);assert.equal(card.children[1].children.at(-1).children[0].href,women.files[0].src);
}
console.log('PASS Dalla Costa/James: original PDF hash, full first-page aspect, confirmed title/authors, folder/search/English/PDF filters.');

const pankhurst=books.find(book=>book.key==='socialistas-dossie-sylvia-pankhurst');
assert.equal(pankhurst.year,2021);assert.equal(pankhurst.translator,'Helena Barbosa e Maria Teresa Mhereb');
assert.equal(createHash('sha256').update(fs.readFileSync('public'+pankhurst.files[0].src)).digest('hex'),'4a7b71777c2fc9b819d307542341f55f7075e3d4f53f04123795bf3ab2de0742');
const pankhurstCover=fs.readFileSync('public'+pankhurst.cover);assert.equal(pankhurst.coverAspect,pankhurstCover.readUInt32BE(16)+'/'+pankhurstCover.readUInt32BE(20));
nodes['lib-lang'].value='pt';
for(const query of ['Dossiê Sylvia Pankhurst','Maria Teresa Mhereb','Helena Barbosa']){
 nodes['lib-q'].value=query;nodes['lib-socialistas-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].attrs.style,'aspect-ratio:'+pankhurst.coverAspect);assert.equal(card.children[0].children[1].src,pankhurst.cover);assert.equal(card.children[1].children.at(-1).children[0].href,pankhurst.files[0].src);
}
console.log('PASS Pankhurst: original PDF hash, full original page aspect, edition/translation metadata, folder/search/Portuguese/PDF filters.');

const endnotes=books.find(book=>book.key==='socialistas-logica-genero-comunizacion');
assert.equal(endnotes.year,2018);assert.equal(endnotes.translator,'JM—2&3Dorm');assert.equal(endnotes.author,'Endnotes collective');
assert.equal(createHash('sha256').update(fs.readFileSync('public'+endnotes.files[0].src)).digest('hex'),'5d82bea9c0e3d0ed239c01ee0256076d789bcb056bbcebdd87d85233bff46976');
const endnotesCover=fs.readFileSync('public'+endnotes.cover);assert.equal(endnotes.coverAspect,endnotesCover.readUInt32BE(16)+'/'+endnotesCover.readUInt32BE(20));
nodes['lib-lang'].value='es';
for(const query of ['La lógica del género y la comunización','Endnotes','JM—2&3Dorm']){
 nodes['lib-q'].value=query;nodes['lib-socialistas-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].attrs.style,'aspect-ratio:'+endnotes.coverAspect);assert.equal(card.children[0].children[1].src,endnotes.cover);assert.equal(card.children[1].children.at(-1).children[0].href,endnotes.files[0].src);
}
console.log('PASS Endnotes: original PDF hash, full cover aspect, original title/edition/translation, folder/search/Spanish/PDF filters.');

const manifesto=books.find(book=>book.key==='socialistas-feminismo-para-os-99');
assert.equal(manifesto.year,2019);assert.equal(manifesto.translator,'Heci Regina Candiani');
assert.equal(createHash('sha256').update(fs.readFileSync('public'+manifesto.files[0].src)).digest('hex'),'afbfd203196a0a4fe842e6edc98d9778735820732517c1e1223cca2c18fcdaaf');
const manifestoCover=fs.readFileSync('public'+manifesto.cover);assert.equal(manifesto.coverAspect,manifestoCover.readUInt32BE(16)+'/'+manifestoCover.readUInt32BE(20));
nodes['lib-lang'].value='pt';
for(const query of ['Feminismo para os 99%','Cinzia Arruzza']){
 nodes['lib-q'].value=query;nodes['lib-socialistas-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].attrs.style,'aspect-ratio:'+manifesto.coverAspect);assert.equal(card.children[0].children[1].src,manifesto.cover);assert.equal(card.children[1].children.at(-1).children[0].href,manifesto.files[0].src);
}
console.log('PASS Feminismo 99%: original PDF hash, complete cover aspect, three authors/edition/translation and folder/search/Portuguese/PDF filters.');

const familia=books.find(book=>book.key==='socialistas-comunismo-e-familia');
assert.equal(familia.year,1920);assert.equal(familia.translator,'Carlos Henrique');assert.equal(familia.author,'Alexandra Kollontai');
assert.equal(createHash('sha256').update(fs.readFileSync('public'+familia.files[0].src)).digest('hex'),'f7f1ed2c6922085a5367d5c8e462e1582c6951128e3944733a5a7f39d4b0ee9e');
const familiaCover=fs.readFileSync('public'+familia.cover);assert.equal(familia.coverAspect,familiaCover.readUInt32BE(16)+'/'+familiaCover.readUInt32BE(20));
for(const query of ['O Comunismo e a Família','Alexandra Kollontai','Carlos Henrique']){
 nodes['lib-q'].value=query;nodes['lib-socialistas-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].attrs.style,'aspect-ratio:'+familia.coverAspect);assert.equal(card.children[0].children[1].src,familia.cover);assert.equal(card.children[1].children.at(-1).children[0].href,familia.files[0].src);
}
console.log('PASS Kollontai: original PDF hash, complete first-page aspect, author/year/translator and folder/search/Portuguese/PDF filters.');

const bruxas=books.find(book=>book.key==='socialistas-mulheres-caca-bruxas');
assert.equal(bruxas.year,2019);assert.equal(bruxas.translator,'Heci Regina Candiani');assert.equal(bruxas.author,'Silvia Federici');
assert.equal(createHash('sha256').update(fs.readFileSync('public'+bruxas.files[0].src)).digest('hex'),'49b8a201ffa2beb3cc0ee355289997427da6ecf503d6d4929771d8626bfc921f');
const bruxasCover=fs.readFileSync('public'+bruxas.cover);assert.equal(bruxas.coverAspect,bruxasCover.readUInt32BE(16)+'/'+bruxasCover.readUInt32BE(20));
for(const query of ['Mulheres e caça às bruxas','da Idade Média aos dias atuais']){
 nodes['lib-q'].value=query;nodes['lib-socialistas-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].attrs.style,'aspect-ratio:'+bruxas.coverAspect);assert.equal(card.children[0].children[1].src,bruxas.cover);assert.equal(card.children[1].children.at(-1).children[0].href,bruxas.files[0].src);
}
console.log('PASS Federici: original PDF hash, complete cover aspect, edition/author/translator and folder/search/Portuguese/PDF filters.');

const sexuality=books.find(book=>book.key==='socialistas-on-sexuality-as-work');
assert.equal(sexuality.year,1975);assert.equal(sexuality.author,'Silvia Federici');
assert.equal(createHash('sha256').update(fs.readFileSync('public'+sexuality.files[0].src)).digest('hex'),'c24a0c98cb2b1767afafe659c9a2f340bb8eb395e9f17ac72bd10d05f313d051');
const sexualityCover=fs.readFileSync('public'+sexuality.cover);assert.equal(sexuality.coverAspect,sexualityCover.readUInt32BE(16)+'/'+sexualityCover.readUInt32BE(20));
nodes['lib-lang'].value='en';
for(const query of ['On Sexuality as Work','Silvia Federici']){
 nodes['lib-q'].value=query;nodes['lib-socialistas-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].attrs.style,'aspect-ratio:'+sexuality.coverAspect);assert.equal(card.children[0].children[1].src,sexuality.cover);assert.equal(card.children[1].children.at(-1).children[0].href,sexuality.files[0].src);
}
console.log('PASS On Sexuality as Work: original PDF hash, full page aspect, author/year, distinct Federici works and folder/search/English/PDF filters.');

const varela=books.find(book=>book.key==='socialistas-reproducao-social-em-disputa');
assert.equal(varela.year,2023);assert.equal(varela.author,'Paula Varela');assert.equal(varela.translator,'Camila Carduz Rocha e María Josefina Mastropaolo');
assert.equal(createHash('sha256').update(fs.readFileSync('public'+varela.files[0].src)).digest('hex'),'6407edb9d4d9e00153ce8c4a203b01f40dfa4629e9984ba61641e7109c832e64');
const varelaCover=fs.readFileSync('public'+varela.cover);assert.equal(varela.coverAspect,varelaCover.readUInt32BE(16)+'/'+varelaCover.readUInt32BE(20));
nodes['lib-lang'].value='pt';
for(const query of ['Reprodução social em disputa','Paula Varela','Camila Carduz Rocha']){
 nodes['lib-q'].value=query;nodes['lib-socialistas-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].attrs.style,'aspect-ratio:'+varela.coverAspect);assert.equal(card.children[0].children[1].src,varela.cover);assert.equal(card.children[1].children.at(-1).children[0].href,varela.files[0].src);
}
console.log('PASS Paula Varela: original PDF hash, complete page aspect, Portuguese edition/year/translators and folder/search/PDF filters.');

const rhaysa=books.find(book=>book.key==='socialistas-teoria-reproducao-social-rhaysa-ruas');
assert.equal(rhaysa.author,'Rhaysa Ruas');assert.equal(rhaysa.year,2020);
assert.equal(createHash('sha256').update(fs.readFileSync('public'+rhaysa.files[0].src)).digest('hex'),'4ae41e88a7a8ee42b3705371a344b7a4a5addcf2c22d26b5e16ec5a0422aa777');
const rhaysaCover=fs.readFileSync('public'+rhaysa.cover);assert.equal(rhaysa.coverAspect,rhaysaCover.readUInt32BE(16)+'/'+rhaysaCover.readUInt32BE(20));
for(const query of ['perspectiva unitária','Rhaysa Ruas','relações sociais capitalistas']){
 nodes['lib-q'].value=query;nodes['lib-socialistas-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].attrs.style,'aspect-ratio:'+rhaysa.coverAspect);assert.equal(card.children[0].children[1].src,rhaysa.cover);assert.equal(card.children[1].children.at(-1).children[0].href,rhaysa.files[0].src);
}
console.log('PASS Rhaysa Ruas: original PDF hash, complete page aspect, confirmed metadata and folder/search/Portuguese/PDF filters.');

const trs=books.find(book=>book.key==='socialistas-teoria-reproducao-social-bhattacharya');
assert.equal(trs.year,2023);assert.equal(trs.translator,'Juliana Penna');
assert.equal(createHash('sha256').update(fs.readFileSync('public'+trs.files[0].src)).digest('hex'),'4dfdf2f2acb5ac0e127791ac5e491ae7bf191b3d4866b055fdfe15c1b4ead984');
const trsCover=fs.readFileSync('public'+trs.cover);assert.equal(trs.coverAspect,trsCover.readUInt32BE(16)+'/'+trsCover.readUInt32BE(20));
for(const query of ['remapear a classe','Juliana Penna']){
 nodes['lib-q'].value=query;nodes['lib-socialistas-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].attrs.style,'aspect-ratio:'+trs.coverAspect);assert.equal(card.children[0].children[1].src,trs.cover);assert.equal(card.children[1].children.at(-1).children[0].href,trs.files[0].src);
}
for(const query of ['Tithi Bhattacharya','Nancy Fraser']){nodes['lib-q'].value=query;nodes['lib-socialistas-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,2);}
console.log('PASS Bhattacharya: original PDF hash, full cover aspect, edition/translator, distinct shared-author works and folder/search/Portuguese/PDF filters.');

const lewis=books.find(book=>book.key==='socialistas-politics-of-everybody');
assert.equal(lewis.author,'Holly Lewis');assert.equal(lewis.year,2016);
assert.equal(createHash('sha256').update(fs.readFileSync('public'+lewis.files[0].src)).digest('hex'),'89c79d6e3b8c3288567e0f16d02ad9b26a99a82317ed320411a911d4108edbfb');
const lewisCover=fs.readFileSync('public'+lewis.cover);assert.equal(lewis.coverAspect,lewisCover.readUInt32BE(16)+'/'+lewisCover.readUInt32BE(20));
nodes['lib-lang'].value='en';
for(const query of ['The Politics of Everybody','Holly Lewis','Marxism at the Intersection']){
 nodes['lib-q'].value=query;nodes['lib-socialistas-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].attrs.style,'aspect-ratio:'+lewis.coverAspect);assert.equal(card.children[0].children[1].src,lewis.cover);assert.equal(card.children[1].children.at(-1).children[0].href,lewis.files[0].src);
}
console.log('PASS Holly Lewis: original PDF hash, full cover aspect, author/year and folder/search/English/PDF filters.');

const weeks=books.find(book=>book.key==='socialistas-problem-with-work');
assert.equal(weeks.author,'Kathi Weeks');assert.equal(weeks.year,2011);
assert.equal(createHash('sha256').update(fs.readFileSync('public'+weeks.files[0].src)).digest('hex'),'f361b8d694b119364db38749854787544a76e5c4d16fc198517560b1c631477f');
const weeksCover=fs.readFileSync('public'+weeks.cover);assert.equal(weeks.coverAspect,weeksCover.readUInt32BE(16)+'/'+weeksCover.readUInt32BE(20));
for(const query of ['The Problem with Work','Kathi Weeks','Postwork Imaginaries']){
 nodes['lib-q'].value=query;nodes['lib-socialistas-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].attrs.style,'aspect-ratio:'+weeks.coverAspect);assert.equal(card.children[0].children[1].src,weeks.cover);assert.equal(card.children[1].children.at(-1).children[0].href,weeks.files[0].src);
}
console.log('PASS Kathi Weeks: original PDF hash, full cover aspect, author/year and folder/search/English/PDF filters.');

const zetkin=books.find(book=>book.key==='socialistas-questao-feminina-zetkin');
assert.equal(zetkin.author,'Clara Zetkin');assert.equal(zetkin.year,2019);assert.equal(zetkin.translator,'Elaine Calça');
assert.equal(createHash('sha256').update(fs.readFileSync('public'+zetkin.files[0].src)).digest('hex'),'b41af1ffcad9d0ceead42dac98e1bc6afa90d69b08bde05fd5b5b0584acc87cc');
const zetkinCover=fs.readFileSync('public'+zetkin.cover);assert.equal(zetkin.coverAspect,zetkinCover.readUInt32BE(16)+'/'+zetkinCover.readUInt32BE(20));
nodes['lib-lang'].value='pt';
for(const query of ['A Questão Feminina','Clara Zetkin','Elaine Calça']){
 nodes['lib-q'].value=query;nodes['lib-socialistas-folder'].onclick();assert.equal(nodes['lib-grid'].children.length,1);
 const card=nodes['lib-grid'].children[0].children[0];
 assert.equal(card.children[0].attrs.style,'aspect-ratio:'+zetkin.coverAspect);assert.equal(card.children[0].children[1].src,zetkin.cover);assert.equal(card.children[1].children.at(-1).children[0].href,zetkin.files[0].src);
}
console.log('PASS Clara Zetkin: original PDF hash, full cover aspect, edition/translator and folder/search/Portuguese/PDF filters.');

// Existing managed book: classification only, without duplicating or replacing assets.
const sexo={key:'lib-existing-sexo',title:'O Sexo do Capitalismo',author:'Autoria do catálogo',cover:'/existing-cover.png',tags:['Original'],files:[{format:'pdf',src:'/existing.pdf'}]};
for(const title of [sexo.title,'O Sexo do Capitalismo: uma análise']){
 const original={...sexo,title};const result=merge([original]).find(item=>item.key===original.key);
 assert.equal(result.tags[0],name);assert.ok(result.tags.includes('Original'));
 for(const key of ['key','title','author','cover','files'])assert.equal(result[key],original[key]);
 assert.deepEqual(original.tags,['Original']);assert.equal(merge([result]).find(item=>item.key===result.key).tags.filter(tag=>tag===name).length,1);
}
const other={...sexo,title:'Uma crítica a O Sexo do Capitalismo'};
assert.equal(merge([other])[0],other);
console.log('PASS O Sexo do Capitalismo: classification only, original cover/PDF/tags/key preserved, idempotent, unrelated titles untouched.');
