import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const data=JSON.parse(fs.readFileSync('public/assets/transfeminismos-data.json','utf8'));
assert.equal(data.length,20);assert.equal(new Set(data.map(b=>b.key)).size,20);
for(const book of data){
 assert.ok(book.title&&book.author&&book.language);assert.equal(book.tags[0],'Transfeminismos: História, Perspectiva e Crítica');
 assert.ok(fs.statSync('public'+book.cover).size>0);
 const file=book.files[0];assert.equal(file.size,fs.statSync('public'+file.src).size);assert.equal(fs.readFileSync('public'+file.src).subarray(0,5).toString(),'%PDF-');
}
const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync('public/assets/transfeminismos-library.js','utf8'),c);
const merge=c.window.acervoTransfeminismos.merge;
assert.equal(merge([],data).length,20);
const managed={...data[0],key:'managed',files:[{format:'epub',src:'/existing.epub'}],tags:['existing'],cover:'/old.png'};
const mixed=merge([managed],data);assert.equal(mixed.length,20);assert.equal(mixed[0].key,'managed');assert.equal(mixed[0].files.length,2);assert.ok(mixed[0].tags.includes('existing'));assert.equal(managed.cover,'/old.png');
console.log('PASS collection: 20 individual PDFs/covers present, size/signatures, merging preserves other formats, tags and source objects.');
