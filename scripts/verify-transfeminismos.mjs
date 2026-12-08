import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const data=JSON.parse(fs.readFileSync('public/assets/transfeminismos-data.json','utf8'));
assert.equal(data.length,21);assert.equal(new Set(data.map(b=>b.key)).size,21);
for(const book of data){
 assert.ok(book.title&&book.author&&book.language);assert.equal(book.tags[0],'Transfeminismos: História, Perspectiva e Crítica');
 assert.ok(fs.statSync('public'+book.cover).size>0);
 const file=book.files[0];assert.equal(file.size,fs.statSync('public'+file.src).size);assert.equal(fs.readFileSync('public'+file.src).subarray(0,5).toString(),'%PDF-');
}
const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync('public/assets/transfeminismos-library.js','utf8'),c);
const merge=c.window.acervoTransfeminismos.merge;
assert.equal(merge([],data).length,21);
const managed={...data[0],key:'managed',files:[{format:'epub',src:'/existing.epub'}],tags:['existing'],cover:'/old.png'};
const mixed=merge([managed],data);assert.equal(mixed.length,21);assert.equal(mixed[0].key,'managed');assert.equal(mixed[0].files.length,2);assert.ok(mixed[0].tags.includes('existing'));assert.equal(managed.cover,'/old.png');
console.log('PASS collection: 21 individual PDFs/covers present, size/signatures, merging preserves other formats, tags and source objects.');

// The separately supplied cover must enrich only the Jaqueline Gomes de Jesus book.
const coverPath='/assets/library-covers/transfeminismos/transfeminismo-teorias-praticas.png';
assert.equal(fs.readFileSync('public'+coverPath).subarray(0,8).toString('hex'),'89504e470d0a1a0a');
for(const title of ['Transfeminismo: teorias e práticas','TRANSFEMINISMOS: TEORIAS E PRÁTICAS','Transfeminismo: teorias & práticas']){
 const book={key:'managed-jaqueline',title,author:'Jaqueline Gomes de Jesus (org.)',cover:'/old.png',tags:['Original'],files:[{format:'pdf',src:'/original.pdf'},{format:'epub',src:'/original.epub'}]};
 const [result]=merge([book],data);
 assert.equal(result.cover,coverPath);assert.ok(result.coverAlt.includes('Jaqueline Gomes de Jesus'));
 for(const key of ['key','title','author','tags','files'])assert.equal(result[key],book[key]);
 assert.equal(book.cover,'/old.png');assert.equal(merge([book],[]).length,1);
}
for(const book of [
 {title:'Transfeminismo',author:'Letícia Nascimento'},
 {title:'Transfeminismo: teorias e práticas',author:'Outra pessoa'},
 {title:'Outro livro',author:'Jaqueline Gomes de Jesus'},
 {title:'Feminismo transgênero e movimentos de mulheres transexuais',author:'Jaqueline Gomes de Jesus e Hailey Alves'}
])assert.equal(merge([book],[])[0],book);
assert.equal(merge([],[]).length,0);
console.log('PASS supplied cover: title/author matching including ampersand, immutable enrichment, original files/tags preserved, other books unchanged, no placeholder records.');

const degeneradas=data.find(book=>book.key==='trans-las-degeneradas-trans');
assert.equal(degeneradas.coverBackground,'#000');
assert.equal(data.filter(book=>book.coverBackground==='#000').length,2);
const managedDegeneradas={...degeneradas,key:'managed-degeneradas',coverBackground:undefined,files:[{format:'epub',src:'/original.epub'}]};
const enrichedDegeneradas=merge([managedDegeneradas],[degeneradas])[0];
assert.equal(enrichedDegeneradas.coverBackground,'#000');
assert.equal(enrichedDegeneradas.key,'managed-degeneradas');
assert.equal(enrichedDegeneradas.files[0].src,'/original.epub');
assert.equal(managedDegeneradas.coverBackground,undefined);
console.log('PASS Las degeneradas: requested cover has black background, including merged managed record.');

const barbarie=data.find(book=>book.key==='trans-transfeminismo-o-barbarie');
assert.equal(barbarie.coverBackground,'#000');
assert.equal(merge([{...barbarie,coverBackground:undefined}],[barbarie])[0].coverBackground,'#000');
console.log('PASS Transfeminismo o barbarie: black cover background also survives managed-record merge.');

const nascimento=data.find(book=>book.key==='trans-transfeminismo-nascimento');
assert.equal(nascimento.coverBackground,'#100810');
assert.equal(merge([{...nascimento,coverBackground:undefined}],[nascimento])[0].coverBackground,'#100810');
assert.equal(data.filter(book=>book.coverBackground).length,7);
console.log('PASS Transfeminismo Nascimento: dark border-matched background survives managed-record merge.');

const transgenderIssue=data.find(book=>book.key==='trans-the-transgender-issue');
assert.equal(transgenderIssue.coverBackground,'#8c1c06');
assert.equal(merge([{...transgenderIssue,coverBackground:undefined}],[transgenderIssue])[0].coverBackground,'#8c1c06');
console.log('PASS The Transgender Issue: exact border color preserved in managed-record merge.');

const shortHistory=data.find(book=>book.key==='trans-short-history-trans-misogyny');
assert.equal(shortHistory.coverBackground,'#b29a21');
assert.equal(merge([{...shortHistory,coverBackground:undefined}],[shortHistory])[0].coverBackground,'#b29a21');
console.log('PASS A Short History: border-matched background survives managed-record merge.');

const whippingGirl=data.find(book=>book.key==='trans-whipping-girl');
assert.equal(whippingGirl.coverBackground,'#bc0787');
assert.equal(merge([{...whippingGirl,coverBackground:undefined}],[whippingGirl])[0].coverBackground,'#bc0787');
console.log('PASS Whipping Girl: border-matched background survives managed-record merge.');

// TSQ issue supplied as a compressed PDF and a separate editorial cover.
const tsq=data.find(book=>book.key==='trans-trans-exclusionary-feminisms-global-new-right');
assert.equal(tsq.title,'Trans-Exclusionary Feminisms and the Global New Right');
assert.equal(tsq.author,'Serena Bassi e Greta LaFleur (orgs.)');
assert.equal(tsq.year,2022);assert.equal(tsq.language,'English');
assert.match(tsq.description,/TSQ.*volume 9, nº 3/);
assert.equal(tsq.files[0].src,'/livros/transfeminismos/trans-exclusionary-feminisms-global-new-right.pdf');
assert.equal(tsq.files[0].size,1633509);
assert.equal(fs.readFileSync('public'+tsq.cover).subarray(0,8).toString('hex'),'89504e470d0a1a0a');
assert.equal(data.filter(book=>book.title===tsq.title).length,1);
console.log('PASS TSQ: one issue in the requested folder, confirmed metadata, supplied PDF and PNG cover.');

assert.equal(tsq.coverBackground,'#363335');
const managedTsq={...tsq,key:'managed-tsq',coverBackground:undefined,files:[{format:'epub',src:'/existing-tsq.epub'}]};
const mergedTsq=merge([managedTsq],[tsq])[0];
assert.equal(mergedTsq.coverBackground,'#363335');
assert.equal(mergedTsq.key,'managed-tsq');assert.equal(mergedTsq.cover,tsq.cover);
assert.equal(mergedTsq.files[0].src,'/existing-tsq.epub');
assert.equal(mergedTsq.files[1].src,tsq.files[0].src);
assert.equal(managedTsq.coverBackground,undefined);
console.log('PASS TSQ background: border-matched gray survives managed-record merge without changing original record or files.');

// This landscape image includes the back cover; show its right/front panel.
const international=data.find(book=>book.key==='trans-transfeminist-international');
assert.equal(international.coverPosition,'right center');
assert.equal(data.filter(book=>book.coverPosition).length,1);
const managedInternational={...international,key:'managed-international',coverPosition:undefined,files:[{format:'epub',src:'/keep.epub'}],tags:['existing']};
const positioned=merge([managedInternational],[international])[0];
assert.equal(positioned.coverPosition,'right center');
assert.equal(positioned.key,'managed-international');
assert.equal(positioned.files[0].src,'/keep.epub');
assert.equal(positioned.files[1].src,international.files[0].src);
assert.ok(positioned.tags.includes('existing'));
assert.equal(managedInternational.coverPosition,undefined);
console.log('PASS Transfeminist International: right/front panel framing survives managed merge without changing files or source records.');
