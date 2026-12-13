import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { ROUTES, routePath } from './seo-routes.mjs';
const category='Palestras & Debates';
const source=fs.readFileSync('lib/catalog.js','utf8').replace(/^import .*;\n/gm,'').replace(/export /g,'');
const writes=[];
const context=vm.createContext({URL,SUBTITLE_LANGS:[],crypto:{randomUUID:()=> '00000000-0000-0000-0000-000000000000'},isSafeAsset:()=>true,torrentMagnet:()=>false,sql:async(...args)=>{writes.push(args);return[];}});
vm.runInContext(source+';globalThis.normalizeAvCategory=normalizeAvCategory;',context);
assert.equal(context.normalizeAvCategory(category),category);
assert.equal(context.normalizeAvCategory('Conferências & Debates'),category);
assert.equal(context.normalizeAvCategory('Entrevista / Debate'),category);
assert.equal(context.normalizeAvCategory('Palestras & Conferências'),category);
const saved=await context.saveAudiovisual({title:'Debate de teste',category,url:'https://example.invalid/debate.mp4'});
assert.ok(!saved.error);assert.ok(writes.length);assert.ok(writes.some(args=>args.includes(category)));
const html=fs.readFileSync('src/pages/index.html','utf8');
class Element{constructor(){this.children=[];this.attrs={};this.style={};this.listeners={};}append(...x){this.children.push(...x)}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,v){this.listeners[k]=v}}
const list=new Element();let selected;
const ui=vm.createContext({URL,document:{createTextNode:text=>({textContent:text})},window:{addEventListener(){}},requestAnimationFrame(){},el:(t,c,x)=>{const e=new Element();e.textContent=x;e.className=c;return e;},icon:()=>new Element(),$:()=>list,read:()=>[{category:'Conferências & Debates',title:'Debate de teste'}],renderBillboard(){},makeCard:item=>({title:item.title}),openManage:cat=>{selected=cat;}});
const constants=html.slice(html.indexOf(' const AV_CATS='),html.indexOf(' function el(tag,cls,text)'));
vm.runInContext(constants,ui);
const rows=html.slice(html.indexOf(' function makeRow('),html.indexOf(" document.addEventListener('DOMContentLoaded'",html.indexOf(' function makeRow(')));
vm.runInContext(rows,ui);list.children=[];ui.render();
const row=list.children.find(row=>row.attrs['aria-label']===category);assert.ok(row);
assert.equal(row.children[0].children[1].textContent,'1 título');
row.children[1].children[1].children.at(-1).listeners.click();assert.equal(selected,category);
assert.ok(html.includes('<option>Palestras &amp; Debates</option>'));
assert.ok(fs.readFileSync('src/pages/admin.html','utf8').includes('<option>Palestras &amp; Debates</option>'));
const route=ROUTES.find(r=>r.avCategory===category);assert.equal(routePath(route),'/audiovisual/conferencias-e-debates/');
const page=fs.readFileSync('src/pages'+routePath(route)+'index.html','utf8');assert.ok(page.includes('Palestras & Debates'));assert.ok(page.includes("'Palestras & Debates'"));
assert.ok(fs.readFileSync('public/sitemap.xml','utf8').includes('/audiovisual/conferencias-e-debates/'));
console.log('PASS Palestras & Debates: server normalization/save, legacy categories preserved, real row rendering, public/admin selectors, route and sitemap.');

assert.equal(context.normalizeAvCategory('Aulas'),'Aulas & Conferências');
assert.equal(context.normalizeAvCategory('Aula / Conferência'),'Aulas & Conferências');
const aulaRoute=ROUTES.find(r=>r.avCategory==='Aulas & Conferências');assert.equal(routePath(aulaRoute),'/audiovisual/aulas/');
assert.ok(html.includes('<option>Aulas &amp; Conferências</option>'));assert.ok(!html.includes('<option>Aulas</option>'));
assert.ok(fs.readFileSync('src/pages/admin.html','utf8').includes('<option>Aulas &amp; Conferências</option>'));
vm.runInContext("read=()=>[{category:'Aulas',title:'Aula existente'}];",ui);list.children=[];ui.render();
const aulaRow=list.children.find(row=>row.attrs['aria-label']==='Aulas & Conferências');assert.ok(aulaRow);assert.equal(aulaRow.children[0].children[1].textContent,'1 título');
aulaRow.children[1].children[1].children.at(-1).listeners.click();assert.equal(selected,'Aulas & Conferências');
console.log('PASS Aulas & Conferências: existing lessons preserved in renamed row, add button, legacy normalization, public/admin forms and existing URL.');

vm.runInContext("read=()=>['Palestras & Conferências','Entrevista / Debate','Palestras & Debates'].map((category,i)=>({category,title:'Preservado '+i}));",ui);list.children=[];ui.render();
assert.equal(list.children.filter(row=>row.attrs['aria-label']===category).length,1);
assert.equal(list.children.find(row=>row.attrs['aria-label']===category).children[0].children[1].textContent,'3 títulos');
assert.ok(!list.children.some(row=>row.attrs['aria-label']==='Palestras e conferências'));
for(const path of ['src/pages/index.html','src/pages/admin.html'])assert.ok(!fs.readFileSync(path,'utf8').includes('<option>Palestras &amp; Conferências</option>'));
assert.ok(!ROUTES.some(r=>r.slug==='palestras-e-conferencias'));
const redirect=JSON.parse(fs.readFileSync('vercel.json','utf8')).redirects.find(r=>r.source==='/audiovisual/palestras-e-conferencias/:path*');
assert.equal(redirect.destination,'/audiovisual/conferencias-e-debates/:path*');assert.equal(redirect.permanent,true);
console.log('PASS consolidation: old and current videos share one row; old category removed from selectors/navigation; old URL redirects without deleting productions.');

assert.equal(context.normalizeAvCategory('Palestras e Debates'),'Palestras & Debates');
assert.equal(context.normalizeAvCategory('Aulas e Conferências'),'Aulas & Conferências');
vm.runInContext("read=()=>[{category:'Palestras e Debates',title:'Debate antigo'},{category:'Aulas e Conferências',title:'Aula antiga'}];",ui);list.children=[];ui.render();
for(const label of ['Palestras & Debates','Aulas & Conferências'])assert.equal(list.children.find(row=>row.attrs['aria-label']===label).children[0].children[1].textContent,'1 título');
for(const row of list.children)assert.ok(!/ e /i.test(row.attrs['aria-label']),row.attrs['aria-label']);
console.log('PASS ampersands: all audiovisual row names standardized; previous names preserve their videos.');

const expectedRowNames=['Filmes & Documentários','Palestras & Debates','Entrevistas','Aulas & Conferências','Seminário','Áudios & Podcasts','Registros de Manifestações','Galeria de Imagens'];
assert.deepEqual(list.children.map(row=>row.attrs['aria-label']).filter(name=>name!=='Adicionados recentemente'),expectedRowNames);
for(const path of ['src/pages/index.html','src/pages/admin.html'])assert.ok(fs.readFileSync(path,'utf8').includes('<option value="Galeria de imagens">Galeria de Imagens</option>'));
console.log('PASS title capitalization: every audiovisual row uses capitalized main words, public/admin gallery label capitalized without changing stored category.');

const videoId='TQa0La1YlFw';
for(const url of ['youtube.com/watch?v='+videoId,'https://www.youtube.com/watch?v='+videoId,'https://youtu.be/'+videoId,'https://www.youtube.com/embed/'+videoId]){
 const original={entry_key:'av-existing',title:'Movimento feminista negro no Brasil | Núbia Moreira',section:'Filmes & Documentários',body:'Descrição preservada',metadata:{url,poster:'/poster.png',subtitles:[{lang:'pt',src:'/legenda.vtt'}]}};
 const mapped=context.mapAudiovisual(original);assert.equal(mapped.category,'Palestras & Debates');assert.equal(mapped.url,url);assert.equal(mapped.poster,'/assets/audiovisual/nubia-moreira-movimento-feminista-negro-16-9.png');assert.equal(mapped.subtitles,original.metadata.subtitles);assert.equal(original.section,'Filmes & Documentários');
 await context.saveAudiovisual({title:original.title,category:'Filmes & Documentários',url});assert.ok(writes.at(-1).includes('Palestras & Debates'));
}
for(const url of ['https://www.youtube.com/watch?v=other-id','https://example.invalid/watch?v='+videoId])assert.equal(context.mapAudiovisual({section:'Filmes & Documentários',metadata:{url}}).category,'Filmes & Documentários');
console.log('PASS Núbia Moreira: exact YouTube video classified in Palestras & Debates on catalog read/save; links, subtitles and other productions preserved; supplied poster applied.');

ui.read=()=>[{category:'Filmes & Documentários',title:'Núbia Moreira',url:'youtube.com/watch?v=TQa0La1YlFw'}];list.children=[];ui.render();
assert.equal(list.children.find(row=>row.attrs['aria-label']==='Palestras & Debates').children[0].children[1].textContent,'1 título');
assert.equal(list.children.find(row=>row.attrs['aria-label']==='Filmes & Documentários').children[0].children[1].textContent,'0 títulos');
console.log('PASS reported no-protocol URL: server mapping/save and actual frontend place the video exclusively in Palestras & Debates, including stale catalog categories.');


// Both forms keep every existing option and submit the new category unchanged.
const existingCategories=['Filmes & Documentários','Palestras & Debates','Entrevistas','Aulas & Conferências','Áudios','Registros de Manifestações','Galeria de imagens'];
const categories=[...existingCategories.slice(0,4),'Seminário',...existingCategories.slice(4)];
function optionValues(page,id){
 const select=page.match(new RegExp('<select[^>]*id="'+id+'"[^>]*>([\\s\\S]*?)</select>'));
 assert.ok(select, id);
 return [...select[1].matchAll(/<option(?: value="([^"]*)")?>([^<]*)<\/option>/g)].map(m=>(m[1]||m[2]).replaceAll('&amp;','&'));
}
assert.deepEqual(optionValues(html,'av-category'),categories);
assert.deepEqual(optionValues(fs.readFileSync('src/pages/admin.html','utf8'),'av-form-category'),categories);
for(const r of ROUTES)assert.deepEqual(optionValues(fs.readFileSync('src/pages'+routePath(r)+'index.html','utf8'),'av-category'),categories);
for(const c of categories){
 assert.equal(context.normalizeAvCategory(c),c);
 const url='https://example.invalid/seminario.mp4';
 assert.equal((await context.saveAudiovisual({title:'Teste de categoria',category:c,url,images:[{src:'/teste.png',alt:'Imagem de teste'}]})).ok,true);
 assert.ok(writes.at(-1).includes(c));
 assert.equal(context.mapAudiovisual({section:c,metadata:{url}}).category,c);
}
vm.runInContext("read=()=>[{category:'Seminário',title:'Seminário de teste'}];",ui);list.children=[];ui.render();
const seminarRow=list.children.find(row=>row.attrs['aria-label']==='Seminário');
assert.equal(seminarRow.children[0].children[1].textContent,'1 título');
seminarRow.children[1].children[1].children.at(-1).listeners.click();assert.equal(selected,'Seminário');

let publicItem;
const publicFields={'av-title':{value:'Seminário de teste'},'av-category':{value:'Seminário'},'av-url':{value:'https://example.invalid/seminario.mp4'},'av-description':{value:'Descrição preservada'}};
const publicSubmit=vm.createContext({$:id=>publicFields[id],videoSource:()=>true,window:{acervoAdmin:{saveAudiovisual:async item=>{publicItem=item;return{key:'av-test'};}}},cloudItems:[],render(){},play(){},alert:msg=>assert.fail(msg)});
const publicHandler=html.slice(html.indexOf("  $('av-add-form')?.addEventListener"),html.indexOf("  $('av-file')?.addEventListener('change',e=>"));
let onPublicSubmit;
publicFields['av-add-form']={addEventListener:(type,fn)=>{onPublicSubmit=fn;}};
vm.runInContext(publicHandler,publicSubmit);
onPublicSubmit({preventDefault(){},target:{querySelector:()=>null,reset(){}}});
await new Promise(resolve=>setImmediate(resolve));
assert.equal(publicItem.category,'Seminário');assert.equal(publicItem.title,'Seminário de teste');

const adminFields={};let onAdminSubmit,adminPayload;
const adminSource=fs.readFileSync('client/catalog-admin.js','utf8');
const adminHandler=adminSource.slice(adminSource.indexOf("  $('av-form').addEventListener('submit'"),adminSource.indexOf('  /* ---------- Biblioteca'));
const adminSubmit=vm.createContext({
 $:id=>adminFields[id]??={value:'',addEventListener:(type,fn)=>{onAdminSubmit=fn;}},
 mediaUploader:{isBusy:()=>false,hasSelection:()=>false},avImages:[],avSubs:{},
 api:async(path,options)=>{adminPayload=JSON.parse(options.body);return{key:'av-test'};},
 message:(id,msg,kind)=>{assert.notEqual(kind,'error',msg);},loadAv(){},
});
vm.runInContext(adminHandler,adminSubmit);
adminFields['av-form-category']={value:'Seminário'};
adminFields['av-form-title']={value:'Seminário de teste'};
adminFields['av-form-url']={value:'https://example.invalid/seminario.mp4'};
await onAdminSubmit({preventDefault(){}});
assert.equal(adminPayload.action,'saveAudiovisual');assert.equal(adminPayload.item.category,'Seminário');
assert.equal(adminPayload.item.title,'Seminário de teste');
console.log('PASS Seminário: all seven existing options preserved in both forms and generated pages; real public/admin submit handlers retain the category; server save/read and new audiovisual row verified with mocked persistence.');


const amandaOriginal={entry_key:'av-amanda',title:'O movimento LGBT e o fim da família | AMANDA PALHA',section:'Seminário',metadata:{url:'https://example.invalid/amanda.mp4',poster:'/old.png',subtitles:[{lang:'pt',src:'/keep.vtt'}]}};
const amandaMapped=context.mapAudiovisual(amandaOriginal);
assert.equal(amandaMapped.poster,'/assets/audiovisual/amanda-palha-fim-da-familia-16-9.png');
assert.equal(amandaMapped.category,'Seminário');assert.equal(amandaMapped.url,amandaOriginal.metadata.url);
assert.equal(amandaMapped.subtitles,amandaOriginal.metadata.subtitles);assert.equal(amandaOriginal.metadata.poster,'/old.png');
console.log('PASS Amanda Palha server mapping: supplied poster visible to public/admin without altering stored record, category, video or subtitles.');

assert.equal(amandaMapped.posterAspect,'16/9');


for(const url of ['youtube.com/watch?v=TQa0La1YlFw','https://youtu.be/TQa0La1YlFw','https://www.youtube.com/embed/TQa0La1YlFw']){
 const original={entry_key:'nubia',title:'Movimento Feminista Negro no Brasil | Núbia Moreira',section:'Palestras & Debates',metadata:{url,poster:'/original.jpg',subtitles:[{lang:'pt',src:'/keep.vtt'}]}};
 const mapped=context.mapAudiovisual(original);
 assert.equal(mapped.posterAspect,'16/9');assert.equal(mapped.posterFit,'contain');assert.equal(mapped.poster,'/assets/audiovisual/nubia-moreira-movimento-feminista-negro-16-9.png');
 assert.equal(mapped.url,url);assert.equal(mapped.category,'Palestras & Debates');assert.equal(mapped.subtitles,original.metadata.subtitles);
 assert.equal(original.metadata.posterAspect,undefined);
}
assert.equal(context.mapAudiovisual({section:'Entrevistas',metadata:{url:'https://youtu.be/other-video'}}).posterAspect,undefined);
console.log('PASS Núbia server mapping: 16:9 presentation only, supplied poster applied and video metadata intact.');

const uploadedNubia={"key": "av-d43d994c-0b96-444d-aa26-c32e61bb430b", "title": "Movimento Feminista Negro no Brasil | Núbia Moreira", "description": "", "category": "Palestras & Debates", "url": "/api/media?p=media%2Fpublic%2Fytsave.to_youtube_media_tqa0la1ylfw_movimento-feminista-negro-no-brasil-nubia-moreira_001_720p-VhqHlLWmyz8SqBRcPSYztc29JU689E.mp4", "jellyfinUrl": "", "poster": "/api/media?p=media%2Fpublic%2Fmaxresdefault-YFeWIguOSwklGegOkm6fhSUsJ4mScb.jpg", "posterAlt": "", "subtitles": [], "transcript": "", "year": 2016, "author": "", "language": "Português", "images": []};

const uploadedMapped=context.mapAudiovisual({entry_key:uploadedNubia.key,title:uploadedNubia.title,section:uploadedNubia.category,metadata:{url:uploadedNubia.url,poster:uploadedNubia.poster,subtitles:uploadedNubia.subtitles}});
assert.equal(uploadedMapped.posterAspect,'16/9');assert.equal(uploadedMapped.poster,'/assets/audiovisual/nubia-moreira-movimento-feminista-negro-16-9.png');
assert.equal(uploadedMapped.url,uploadedNubia.url);assert.equal(uploadedMapped.category,uploadedNubia.category);assert.equal(uploadedMapped.subtitles,uploadedNubia.subtitles);
console.log('PASS actual uploaded MP4 mapping: exact record key matches without a YouTube URL.');

const metalOriginal={entry_key:'metal-test',title:'Trabalhadoras Metalúrgicas',section:'Filmes & Documentários',metadata:{url:'/api/media?p=media%2Fpublic%2Fdocumentario.mp4',poster:'/old.jpg',subtitles:[]}};
const metalMapped=context.mapAudiovisual(metalOriginal);
assert.equal(metalMapped.poster,'/assets/audiovisual/trabalhadoras-metalurgicas.png');assert.equal(metalMapped.posterFit,'contain');
assert.equal(metalMapped.url,metalOriginal.metadata.url);assert.equal(metalMapped.category,metalOriginal.section);assert.equal(metalOriginal.metadata.poster,'/old.jpg');
