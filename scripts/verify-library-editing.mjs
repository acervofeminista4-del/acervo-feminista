import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {isSafeAsset,SUBTITLE_LANGS} from '../lib/files.js';
const context=vm.createContext({window:{}});
for(const file of ['library-collection','transfeminismos-library','feminismos-negros-library','feminismos-socialistas-library','feminismo-radical-library','library-edits','admin-library-catalog'])vm.runInContext(fs.readFileSync(`public/assets/${file}.js`,'utf8'),context);
const supplied=JSON.parse(fs.readFileSync('public/assets/transfeminismos-data.json','utf8'));
const merge=context.window.acervoAdminLibrary.merge;
const base=merge([],supplied);
assert.ok(base.length>50,'all local collections visible to administrators');
for(const original of [base.find(x=>x.key==='trans-empire-strikes-back-en'),base.find(x=>x.key.startsWith('negros-')),base.find(x=>x.key.startsWith('socialistas-'))]){
 assert.ok(original);
 const edit={...original,key:'lib-11111111-1111-4111-8111-111111111111',title:'Título editado',author:'Autora editada',cover:'',tags:['Pasta, com vírgula'],editorOverride:true,editorSource:{key:original.key,title:original.title,author:original.author},coverNatural:false};
 const result=merge([edit],supplied);
 assert.equal(result.length,base.length);
 assert.equal(result.filter(x=>x.key===edit.key).length,1);
 const saved=result.find(x=>x.key===edit.key);
 assert.equal(saved,edit);assert.equal(saved.cover,'');assert.deepEqual(saved.tags,['Pasta, com vírgula']);assert.equal(saved.files,original.files);
 assert.equal(result.some(x=>x.key===original.key),false);
 const again=merge([{...edit,title:'Segunda edição'}],supplied);
 assert.equal(again.length,base.length);assert.equal(again.find(x=>x.key===edit.key).title,'Segunda edição');
}
const existing={key:'lib-22222222-2222-4222-8222-222222222222',title:'Lesbian Nation',author:'Jill Johnston',cover:'/old.png',tags:[],files:[{format:'pdf',src:'/old.pdf'}]};
const custom={...existing,cover:'/manual.png',tags:[],editorOverride:true,editorSource:existing};
assert.equal(merge([custom],supplied).find(x=>x.key===custom.key).cover,'/manual.png');
assert.deepEqual(merge([custom],supplied).find(x=>x.key===custom.key).tags,[]);
console.log('PASS unified catalog: all local collections, renamed edits, deduplication, empty cover/tags, repeated edits, manual priority and original files.');
let values;
const server=vm.createContext({isSafeAsset,SUBTITLE_LANGS,sql:async(strings,...v)=>{values=v;return[];},crypto:{randomUUID:()=> '11111111-1111-4111-8111-111111111111'},URL});
vm.runInContext(fs.readFileSync('lib/catalog.js','utf8').replace(/^import .*;\n/gm,'').replace(/export /g,''),server);
const original=base.find(x=>x.key==='trans-empire-strikes-back-en');
const response=await server.saveLibraryItem({...original,key:undefined,editorSource:{key:original.key,title:original.title,author:original.author},title:'Título revisado',tags:['Pasta, inteira'],coverNatural:true});
assert.ok(response.ok);const metadata=JSON.parse(values.find(v=>typeof v==='string'&&v.startsWith('{')));
assert.equal(metadata.editorOverride,true);assert.equal(metadata.editorSource.key,original.key);assert.deepEqual(metadata.tags,['Pasta, inteira']);assert.equal(metadata.coverNatural,true);
const mapped=server.mapLibrary({entry_key:response.key,title:'Título revisado',metadata});
assert.equal(mapped.editorOverride,true);assert.equal(mapped.editorSource.key,original.key);assert.equal(mapped.files[0].src,original.files[0].src);
assert.ok((await server.saveLibraryItem({...original,files:[{format:'pdf',src:'javascript:alert(1)'}]})).error);
console.log('PASS persistence: original identity, editable flags, local PDFs, full folder labels and unsafe-file rejection.');
const html=fs.readFileSync('src/pages/index.html','utf8');
assert.ok(html.indexOf('acervoLibraryEdits.apply')>html.indexOf('items=items.map(withRadicalFolder)'));
const admin=fs.readFileSync('client/catalog-admin.js','utf8');
assert.match(admin,/libSource=x\?\.editorSource/);assert.match(admin,/lib-tags'\)\.value\.split\('\\n'\)/);
console.log('PASS public override ordering and admin edit identity/tag handling.');
// Exercise the actual library form handlers with a minimal DOM and authenticated API mock.
class Element {
 constructor(){this.value='';this.checked=false;this.children=[];this.handlers={};}
 append(...children){this.children.push(...children);}
 replaceChildren(...children){this.children=children;}
 addEventListener(event,handler){this.handlers[event]=handler;}
 scrollIntoView(){}
}
const nodes=new Map();const $=id=>{if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id);};
let payload;
const ui=vm.createContext({window:context.window,document:{createElement:()=>new Element()},$,esc:String,libFiles:[],fetch:async()=>({ok:true,json:async()=>supplied}),message:()=>{},api:async(url,options)=>{if(options){payload=JSON.parse(options.body);return{key:'lib-33333333-3333-4333-8333-333333333333'};}return{items:[]};}});
const form=admin.slice(admin.indexOf('  let libSource=null;'),admin.indexOf('  editAv(null);'));
const renderFiles=admin.slice(admin.indexOf('  function renderLibFiles()'),admin.indexOf('  let libSource=null;'));
vm.runInContext(renderFiles+form+';globalThis.loadLib=loadLib;',ui);
await ui.loadLib();
const localRow=$('lib-list').children.find(row=>row.innerHTML.includes('The Empire Strikes Back'));
assert.ok(localRow);localRow.children[0].children[0].onclick();
assert.equal($('lib-title').value,original.title);assert.equal($('lib-key').value,'');
$('lib-title').value='Título revisado no painel';$('lib-tags').value='Minha pasta, inteira\nOutra pasta';$('lib-cover').value='';
await $('lib-form').handlers.submit({preventDefault(){}});
assert.equal(payload.action,'saveLibrary');assert.equal(payload.item.title,'Título revisado no painel');assert.equal(payload.item.editorSource.key,original.key);
assert.deepEqual(payload.item.tags,['Minha pasta, inteira','Outra pasta']);assert.equal(payload.item.files[0].src,original.files[0].src);
assert.equal($('lib-key').value,'lib-33333333-3333-4333-8333-333333333333');
console.log('PASS actual admin form: local book listed, Edit preloads it, Save retains PDF/source and full comma-containing folder names.');
