import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { randomUUID, createHash } from 'node:crypto';
import { donationSettings, folderName, tribuneSubmission, publicTribune, visibleThread } from '../lib/initiatives.js';

assert.deepEqual(donationSettings(), { pix: '', recipient: '', paymentUrl: '' });
assert.deepEqual(donationSettings({pix:' public-pix ',recipient:' Acervo ',paymentUrl:'https://payments.example/donate'}), {pix:'public-pix',recipient:'Acervo',paymentUrl:'https://payments.example/donate'});
for (const paymentUrl of ['javascript:alert(1)', 'http://example.com', 'https://user:password@example.com', 'not a URL']) assert.throws(() => donationSettings({recipient:'Acervo',paymentUrl}));
assert.throws(() => donationSettings({pix:'test'}));
assert.equal(folderName('  Estudos, história  e crítica  '), 'Estudos, história e crítica');
assert.throws(() => folderName(' ')); assert.throws(() => folderName('a'.repeat(101)));
const rootId='tribune-'+randomUUID(), replyId='tribune-'+randomUUID(), nestedId='tribune-'+randomUUID();
const row=(id,parentId='',status='approved')=>({entry_key:id,title:id,body:'Texto de debate',metadata:{type:'tribune',parentId,threadId:rootId,status,authorName:'Autora',authorId:'private-user-id'},updated_at:'2026-12-28T10:00:00Z'});
const root=row(rootId),reply=row(replyId,rootId),nested=row(nestedId,replyId);
assert.equal(visibleThread([nested,reply,root],rootId).length,3);
assert.deepEqual(visibleThread([nested,{...reply,metadata:{...reply.metadata,status:'rejected'}},root],rootId).map(r=>r.id),[rootId]);
assert.deepEqual(visibleThread([reply,{...root,metadata:{...root.metadata,status:'pending'}}],rootId),[]);
assert.doesNotMatch(JSON.stringify(publicTribune(root)),/private-user-id|authorId|metadata|status/);
assert.throws(()=>tribuneSubmission({title:'Test',body:'Text',authorName:'Autora',parentId:'invalid'}));
assert.throws(()=>tribuneSubmission({title:'Test',body:'x'.repeat(30001),authorName:'Autora'}));
assert.equal(tribuneSubmission({title:' Título ',body:' Corpo ',authorName:' Au\u202atora ',status:'approved'}).authorName,'Autora');
console.log('PASS initiatives validation: destinations, lengths, folder labels, public field allowlist and hidden rejected ancestry.');

// Exercise the actual endpoint with controlled auth and SQL responses (no credentials or live mutations).
let admin=false,user=null,answers=[],queries=[];
const sql=(strings,...values)=>{queries.push({query:strings.join('?'),values});return Promise.resolve(answers.shift()||[]);};
sql.transaction=async pending=>Promise.all(pending);
const context=vm.createContext({sql,requireAdmin:async()=>admin?{id:'admin'}:null,requireUser:async()=>user,randomUUID,createHash,donationSettings,folderName,tribuneSubmission,publicTribune,visibleThread,console,URL});
vm.runInContext(fs.readFileSync('api/initiatives.js','utf8').replace(/^import .*;\n/gm,'').replace('export default async function handler','async function handler'),context);
async function call({method='GET',query={},body={}}={}){
 const res={statusCode:200,setHeader(){},status(n){this.statusCode=n;return this;},json(data){this.data=data;return this;}};
 await context.handler({method,query,body,headers:{}},res);return res;
}
for(const action of ['saveDonations','createFolder','moderateTribune']) { const n=queries.length;assert.equal((await call({method:'POST',body:{action}})).statusCode,403);assert.equal(queries.length,n); }
assert.equal((await call({query:{kind:'moderation'}})).statusCode,403);
assert.equal((await call({method:'POST',body:{action:'submitTribune'}})).statusCode,401);
admin=true;
assert.equal((await call({method:'POST',body:{action:'saveDonations',paymentUrl:'javascript:alert(1)'}})).statusCode,400);
assert.equal((await call({method:'POST',body:{action:'createFolder',name:'Título '.repeat(12)}})).statusCode,200);
assert.ok(queries.at(-1).values[0].length<200);
assert.equal((await call({method:'POST',body:{action:'moderateTribune',id:rootId,status:'other'}})).statusCode,400);
answers=[[{entry_key:rootId}]];assert.equal((await call({method:'POST',body:{action:'moderateTribune',id:rootId,status:'approved'}})).statusCode,200);
assert.match(queries.at(-1).query,/metadata->>'type'='tribune'/);
admin=false;user={id:'private-user-id'};
const submit={action:'submitTribune',title:'Uma crítica',authorName:'Autora',body:'Texto da contribuição',status:'approved'};
answers=[[],[{entry_key:rootId}]];
assert.equal((await call({method:'POST',body:submit})).statusCode,201);
const metadata=JSON.parse(queries.at(-1).values.find(v=>typeof v==='string'&&v.startsWith('{')));
assert.equal(metadata.status,'pending');assert.equal(metadata.authorId,user.id);
assert.match(queries.at(-2).query,/pg_advisory_xact_lock/);
answers=[[],[]];assert.equal((await call({method:'POST',body:submit})).statusCode,429);
answers=[[]];assert.equal((await call({method:'POST',body:{...submit,parentId:rootId}})).statusCode,400);
answers=[[reply],[root,reply],[],[{entry_key:nestedId}]];
assert.equal((await call({method:'POST',body:{...submit,parentId:replyId}})).statusCode,201);
const replyMetadata=JSON.parse(queries.at(-1).values.find(v=>typeof v==='string'&&v.startsWith('{')));
assert.equal(replyMetadata.threadId,rootId);assert.equal(replyMetadata.parentId,replyId);assert.equal(replyMetadata.status,'pending');
answers=[[reply],[{...root,metadata:{...root.metadata,status:'rejected'}},reply]];
assert.equal((await call({method:'POST',body:{...submit,parentId:replyId}})).statusCode,400);
answers=[[root,reply,nested],[root,reply,nested]];
let response=await call({query:{kind:'tribunes',id:rootId}});assert.equal(response.statusCode,200);assert.equal(response.data.items.length,3);assert.doesNotMatch(JSON.stringify(response.data),/private-user-id|authorId/);
answers=[[{...root,metadata:{...root.metadata,status:'rejected'}},reply]];
assert.equal((await call({query:{kind:'tribunes',id:rootId}})).statusCode,404);
const many=[root,...Array.from({length:55},()=>row('tribune-'+randomUUID(),rootId))];
answers=[many,many.slice(0,50)];response=await call({query:{kind:'tribunes',id:rootId}});assert.equal(response.data.nextOffset,50);assert.equal(response.data.items.length,50);
assert.equal((await call({method:'DELETE'})).statusCode,405);
console.log('PASS actual endpoint: admin-only writes/moderation, login, forced pending, reply/treply linkage, unavailable parents, rate-limit response, paginated public reading without identity leaks.');

class Element {
 constructor(){this.value='';this.hidden=false;this.children=[];this.handlers={};this.dataset={};this.attributes={};}
 append(...children){this.children.push(...children);}
 replaceChildren(...children){this.children=children;}
 addEventListener(event,handler){this.handlers[event]=handler;}
 setAttribute(name,value){this.attributes[name]=value;}
}
const nodes=new Map(),$=id=>{if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id);};
let saved=[],messages=[];
const settings={donations:{pix:'public-pix',recipient:'Acervo',paymentUrl:'https://payments.example/donate'},folders:[{id:'folder-test',name:'Minha pasta, inteira'}]};
const ui=vm.createContext({$,document:{createElement:()=>new Element()},Option:class extends Element{constructor(label,value){super();this.textContent=label;this.value=value;}},confirm:()=>true,api:async(url,options)=>{if(options){saved.push(JSON.parse(options.body));return{ok:true};}return url.includes('moderation')?{items:[],nextOffset:null}:settings;},message:(...args)=>messages.push(args)});
vm.runInContext(fs.readFileSync('client/initiatives-admin.js','utf8').replace('export ',''),ui);
const load=ui.initInitiativesAdmin({$,api:ui.api,message:ui.message});await load();
assert.equal($('donation-pix').value,'public-pix');assert.equal($('folders-list').children[0].textContent,'Minha pasta, inteira');
$('donation-pix').value='Rascunho Pix';$('donation-link').value='https://payments.example/rascunho';
$('folder-name').value='Nova pasta';await $('folder-form').handlers.submit({preventDefault(){}});assert.equal(saved.at(-1).action,'createFolder');
assert.equal($('donation-pix').value,'Rascunho Pix','Criar uma pasta não pode sobrescrever os destinos ainda não salvos.');
assert.equal($('donation-link').value,'https://payments.example/rascunho');
$('folder-pick').value='Minha pasta, inteira';$('lib-tags').value='Outra pasta';$('folder-add-book').onclick();$('folder-add-book').onclick();assert.equal($('lib-tags').value,'Outra pasta\nMinha pasta, inteira');
await $('donations-form').handlers.submit({preventDefault(){}});assert.equal(saved.at(-1).paymentUrl,'https://payments.example/rascunho');
console.log('PASS actual admin controls: settings load, empty folder creation, comma-preserving membership with deduplication, donation destination save.');

const html=fs.readFileSync('src/pages/index.html','utf8');
let selected;
const library=vm.createContext({$:id=>$(id),document:{},window:{},RADICAL_FOLDER:'Fixed',Set,items:[{tags:['Tema cadastrado na obra']}],el:()=>new Element(),fetch:async()=>({ok:true,json:async()=>({folders:[{name:'Pasta vazia'}]})}),openFolder:name=>{selected=name;}});
$('lib-all').parentElement=new Element();
vm.runInContext(html.slice(html.indexOf('   // Include empty folders'),html.indexOf("   if(!supplied)$('lib-count')")),library);
await new Promise(resolve=>setTimeout(resolve,0));
const folders=$('lib-all').parentElement.children;assert.equal(folders.length,2);folders.find(x=>x.dataset.libraryFolder==='Pasta vazia').onclick();assert.equal(selected,'Pasta vazia');
for(const file of ['api/public.js','api/admin.js']) assert.match(fs.readFileSync(file,'utf8'),/NOT IN \('tribune','donation-settings','library-folder'/);
console.log('PASS public library: empty custom folders, implicit existing tags, folder selection; configuration and pending texts excluded from generic feeds.');

// The public pages execute their actual browser code, not duplicate implementations.
async function donationPage(data, ok=true) {
 const elements=new Map();const get=id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id);};
 for(const id of ['pix-card','payment-card','donation-options'])get(id).hidden=true;
 const c=vm.createContext({document:{getElementById:get},donationSettings,fetch:async()=>({ok,json:async()=>data}),navigator:{clipboard:{writeText:async value=>{c.copied=value;}}}});
 await vm.runInContext('(async()=>{'+fs.readFileSync('client/donations.js','utf8').replace(/^import .*;\n/gm,'')+'})()',c);
 return {get,c};
}
let page=await donationPage(settings);assert.equal(page.get('pix-card').hidden,false);assert.equal(page.get('payment-card').hidden,false);assert.equal(page.get('payment-link').href,settings.donations.paymentUrl);await page.get('copy-pix').onclick();assert.equal(page.c.copied,settings.donations.pix);
page=await donationPage({donations:{}});assert.equal(page.get('pix-card').hidden,true);assert.equal(page.get('donation-options').hidden,true);assert.match(page.get('donation-status').textContent,/Nenhum pagamento/);
page=await donationPage({},false);assert.match(page.get('donation-status').textContent,/Não foi possível/);
console.log('PASS actual donation page: both channels, public recipient/link, clipboard copy, unconfigured and unavailable states without fabricated destinations.');

const publicNodes=new Map(),get=id=>{if(!publicNodes.has(id))publicNodes.set(id,new Element());return publicNodes.get(id);};
for(const id of ['tribune-title','tribune-form']){get(id).scrollIntoView=()=>{};get(id).focus=()=>{};}
get('tribune-form').reset=()=>{get('tribune-title').value='';get('tribune-body').value='';};
let sent,expired=false,rejectedSession=false;
const publicAuth={getSession:async()=>({data:{user:{id:'fixture-user'}}}),token:async()=>expired?{error:{message:'Expired'}}:{data:{token:'fixture-token'}},signIn:{email:async()=>({data:{user:{id:'fixture-user'}}})},signOut:async()=>({})};
const publicUI=vm.createContext({document:{getElementById:get,createElement:()=>new Element()},createAuthClient:()=>publicAuth,location:{origin:'https://site.example',search:'?texto='+rootId},URLSearchParams,Date,Map,fetch:async(url,options)=>{
 if(options?.method==='POST'){if(rejectedSession)return{ok:false,status:401,json:async()=>({error:'Entre na sua conta para enviar um texto.'})};sent=JSON.parse(options.body);return{ok:true,json:async()=>({message:'Enviado para aprovação.'})};}
 return{ok:true,json:async()=>({items:[{...publicTribune(root),title:'<img src=x onerror=alert(1)> '},{...publicTribune(reply)}],nextOffset:null})};
}});
vm.runInContext(fs.readFileSync('client/tribunes.js','utf8').replace(/^import .*;\n/gm,''),publicUI);await new Promise(resolve=>setTimeout(resolve,0));
assert.equal(get('tribune-send').disabled,false);assert.equal(get('debate-texts').children.length,2);
const first=get('debate-texts').children[0];assert.match(first.children[0].textContent,/<img src=x/);assert.equal(first.children[0].innerHTML,undefined);
first.children.at(-1).onclick();assert.match(get('reply-context').textContent,/Réplica a:/);
get('tribune-title').value='Minha réplica';get('tribune-body').value='Corpo da réplica';get('tribune-author').value='Assinatura';
await get('tribune-form').handlers.submit({preventDefault(){}});assert.equal(sent.parentId,rootId);assert.equal(sent.action,'submitTribune');assert.equal(sent.body,'Corpo da réplica');assert.match(get('submission-status').textContent,/aprovação/);assert.equal(get('tribune-body').value,'');
rejectedSession=true;get('tribune-body').value='Rascunho após rejeição do servidor';await get('tribune-form').handlers.submit({preventDefault(){}});assert.equal(get('tribune-body').value,'Rascunho após rejeição do servidor');assert.equal(get('tribune-send').disabled,true,'HTTP 401 deve pedir novo login, mesmo quando auth.token ainda retorna um token.');assert.equal(get('tribune-login').hidden,false);assert.match(get('submission-status').textContent,/Sessão expirada/);
await get('tribune-login').handlers.submit({preventDefault(){},submitter:new Element()});rejectedSession=false;
expired=true;get('tribune-body').value='Rascunho preservado';await get('tribune-form').handlers.submit({preventDefault(){}});assert.equal(get('tribune-body').value,'Rascunho preservado');assert.equal(get('tribune-send').disabled,true);assert.match(get('submission-status').textContent,/Sessão expirada/);
console.log('PASS actual Tribunas page: public thread reading, literal untrusted text, linked reply submission, pending confirmation and expired-session draft preservation.');

// Slow or failed pages must remain retryable without duplicate debates/replies.
for (const isThread of [false,true]) {
 let completePage, pageRequests=0, fail=true;
 const paginationNodes=new Map(),paginationGet=id=>{if(!paginationNodes.has(id))paginationNodes.set(id,new Element());return paginationNodes.get(id);};
 const urls=[];
 const paginationUI=vm.createContext({document:{getElementById:paginationGet,createElement:()=>new Element()},createAuthClient:()=>publicAuth,location:{origin:'https://site.example',search:isThread?'?texto='+rootId:''},URLSearchParams,Date,Map,fetch:async url=>{
  urls.push(url);pageRequests++;
  if(pageRequests===1)return{ok:true,json:async()=>({items:[publicTribune(root)],nextOffset:50})};
  if(fail){fail=false;return{ok:false,status:503,json:async()=>({error:'Indisponível para teste'})};}
  return new Promise(resolve=>{completePage=()=>resolve({ok:true,json:async()=>({items:[publicTribune(reply)],nextOffset:null})});});
 }});
 vm.runInContext(fs.readFileSync('client/tribunes.js','utf8').replace(/^import .*;\n/gm,''),paginationUI);await new Promise(resolve=>setTimeout(resolve,0));
 const button=paginationGet(isThread?'debate-more':'tribune-more');
 await button.onclick();
 assert.equal(button.disabled,false);assert.equal(button.hidden,false);
 assert.match(paginationGet('tribune-status').textContent,/Indisponível/);
 const firstClick=button.onclick(),secondClick=button.onclick();
 assert.equal(pageRequests,3,'Cliques simultâneos não podem solicitar a mesma página duas vezes.');
 assert.equal(button.disabled,true);
 assert.equal(urls[1],urls[2],'A tentativa após erro deve manter o mesmo offset.');
 assert.match(urls[2],/offset=50/);
 completePage();await Promise.all([firstClick,secondClick]);
 assert.equal(paginationGet(isThread?'debate-texts':'tribune-list').children.length,2);
 assert.equal(button.hidden,true);assert.equal(button.disabled,false);
 assert.equal(paginationGet('tribune-status').textContent,'');
}
console.log('PASS debates/replies pagination: single pending request, preserved offset after failure, retry, no duplicates, final hidden control.');
