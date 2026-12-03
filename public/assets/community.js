import {createAuthClient} from 'https://esm.sh/@neon/auth';
const auth=createAuthClient('https://ep-floral-mode-bdo78d85.neonauth.c-8.us-east-2.aws.neon.tech/neondb/auth');

const css=`
#community{margin:48px auto;max-width:1180px;padding:0 16px}
#community *{box-sizing:border-box}
#community,#community *:not(i){font-size:16px!important;line-height:1.5}
#community .cm-intro h2{font-size:34px!important;line-height:1.15;margin:0 0 6px;color:#090507}
#community .cm-intro p{color:#5c4a53;margin:0 0 18px;max-width:70ch}
#community .cm-app{display:flex;height:640px;border:2px solid #090507;border-radius:18px;overflow:hidden;box-shadow:6px 6px 0 #ff2a85;background:#fff4f9}
#community .cm-side{width:260px;flex-shrink:0;background:#090507;color:#fff4f9;display:flex;flex-direction:column}
#community .cm-server{padding:16px;border-bottom:1px solid #2a1f25;display:flex;flex-direction:column}
#community .cm-server strong{font-size:18px!important}
#community .cm-server span{color:#c9b6bf;font-size:14px!important}
#community .cm-cat{display:flex;align-items:center;justify-content:space-between;padding:16px 12px 6px 16px;color:#c9b6bf;text-transform:uppercase;letter-spacing:.06em}
#community .cm-cat span{font-size:13px!important;font-weight:bold}
#community .cm-icon{background:none;border:0;color:#fff4f9;cursor:pointer;width:30px;height:30px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:22px!important;line-height:1}
#community .cm-icon:hover,#community .cm-icon:focus-visible{background:#2a1f25;outline:none}
#community .cm-channels{flex:1;overflow-y:auto;padding:0 8px 8px;display:flex;flex-direction:column;gap:2px}
#community .cm-channel{display:flex;align-items:center;gap:8px;width:100%;text-align:left;background:none;border:0;color:#c9b6bf;padding:7px 10px;border-radius:8px;cursor:pointer}
#community .cm-channel:hover{background:#1c1318;color:#fff4f9}
#community .cm-channel[aria-current="true"]{background:#2e2128;color:#fff4f9}
#community .cm-channel .hash{color:#8c7782;font-size:20px!important;line-height:1}
#community .cm-channel .name{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#community .cm-channel .count{font-size:12px!important;background:#ff2a85;color:#090507;border-radius:99px;padding:0 7px;font-weight:bold}
#community .cm-channel .pending{width:8px;height:8px;border-radius:50%;background:#f5b041;flex-shrink:0}
#community .cm-empty-side{color:#8c7782;padding:8px 10px;font-size:14px!important}
#community .cm-user{display:flex;align-items:center;gap:10px;padding:10px 12px;background:#140d11;border-top:1px solid #2a1f25}
#community .cm-user[hidden]{display:none}
#community .sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
#community .cm-user .who{flex:1;min-width:0;display:flex;flex-direction:column}
#community .cm-user input{background:transparent;border:0;border-bottom:1px dashed #5c4a53;color:#fff4f9;width:100%;padding:0;font-weight:bold}
#community .cm-user input:focus{outline:none;border-bottom-color:#ff2a85}
#community .cm-user small{color:#c9b6bf;font-size:12px!important}
#community .cm-avatar{width:38px;height:38px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-weight:bold;color:#090507;font-size:16px!important}
#community .cm-main{flex:1;min-width:0;display:flex;flex-direction:column}
#community .cm-head{display:flex;align-items:center;gap:10px;padding:12px 18px;border-bottom:2px solid #f0d4e1;min-height:58px}
#community .cm-head .hash{color:#ff2a85;font-size:24px!important;line-height:1}
#community .cm-head h3{margin:0;font-size:18px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#community .cm-head .desc{color:#786b72;font-size:14px!important;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border-left:1px solid #e3c2d2;padding-left:10px}
#community .cm-head .cm-icon{color:#090507}
#community .cm-head .cm-icon:hover{background:#f7e1eb}
#community .cm-messages{flex:1;overflow-y:auto;padding:8px 0 16px}
#community .cm-welcome{padding:24px 18px 16px;border-bottom:1px solid #f0d4e1;margin-bottom:8px}
#community .cm-welcome .big{width:64px;height:64px;border-radius:50%;background:#090507;color:#ff2a85;display:flex;align-items:center;justify-content:center;font-size:36px!important;margin-bottom:10px}
#community .cm-welcome h4{font-size:26px!important;margin:0 0 4px;line-height:1.2}
#community .cm-welcome p{margin:0;color:#5c4a53;white-space:pre-wrap}
#community .cm-msg{display:flex;gap:14px;padding:6px 18px;position:relative}
#community .cm-msg.first{margin-top:12px}
#community .cm-msg:hover{background:#fbe6f0}
#community .cm-msg .gutter{width:40px;flex-shrink:0;display:flex;justify-content:center}
#community .cm-msg .gutter time{font-size:11px!important;color:#a3909a;opacity:0;padding-top:3px}
#community .cm-msg:hover .gutter time{opacity:1}
#community .cm-msg .cm-avatar{width:40px;height:40px}
#community .cm-msg .content{flex:1;min-width:0}
#community .cm-msg .line{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
#community .cm-msg .author{font-weight:bold;color:#090507}
#community .cm-msg .line time{font-size:12px!important;color:#8c7782}
#community .cm-msg .text{margin:2px 0 0;white-space:pre-wrap;overflow-wrap:anywhere;color:#2a1f25}
#community .cm-msg.is-pending .text,#community .cm-msg.is-rejected .text{color:#8c7782}
#community .cm-tag{font-size:11px!important;padding:1px 7px;border-radius:5px;font-weight:bold;text-transform:uppercase;letter-spacing:.04em}
#community .cm-tag.pending{background:#fdebd0;color:#7a4a05}
#community .cm-tag.rejected{background:#f4d6d6;color:#7d1f1f}
#community .cm-tag.mod{background:#ff2a85;color:#090507}
#community .cm-mod{position:absolute;right:16px;top:-14px;display:none;gap:2px;background:#fff4f9;border:1px solid #e3c2d2;border-radius:8px;padding:2px;box-shadow:0 2px 6px #09050722}
#community .cm-msg:hover .cm-mod,#community .cm-msg:focus-within .cm-mod{display:flex}
#community .cm-mod button{background:none;border:0;padding:4px 9px;border-radius:6px;cursor:pointer;font-size:13px!important}
#community .cm-mod button:hover{background:#f7e1eb}
#community .cm-mod .ok{color:#165d34}
#community .cm-mod .no{color:#9b1c1c}
#community .cm-composer{padding:0 18px 18px}
#community .cm-box{display:flex;align-items:flex-end;gap:8px;background:#f7e1eb;border-radius:12px;padding:8px 8px 8px 14px}
#community .cm-box textarea{flex:1;background:transparent;border:0;resize:none;max-height:160px;padding:6px 0;color:#090507}
#community .cm-box textarea:focus{outline:none}
#community .cm-box:focus-within{box-shadow:0 0 0 2px #ff2a85}
#community .cm-send{background:#090507;color:#fff4f9;border:0;border-radius:9px;padding:7px 14px;cursor:pointer;font-weight:bold}
#community .cm-send:hover{background:#ff2a85;color:#090507}
#community .cm-send:disabled{opacity:.5;cursor:not-allowed}
#community .cm-hint{font-size:12px!important;color:#8c7782;margin:6px 2px 0}
#community .cm-center{flex:1;display:flex;align-items:center;justify-content:center;padding:24px;overflow-y:auto}
#community .cm-card{width:100%;max-width:420px;display:flex;flex-direction:column;gap:12px}
#community .cm-card h4{font-size:24px!important;margin:0;line-height:1.2}
#community .cm-card p{margin:0;color:#5c4a53}
#community .cm-card label{display:flex;flex-direction:column;gap:4px;font-weight:bold;font-size:14px!important;color:#2a1f25}
#community .cm-card input,#community .cm-card textarea{border:2px solid #e3c2d2;border-radius:10px;padding:9px 12px;background:#fff;font-weight:normal;color:#090507;width:100%}
#community .cm-card textarea{min-height:140px;resize:vertical}
#community .cm-card input:focus,#community .cm-card textarea:focus{outline:none;border-color:#ff2a85}
#community .cm-row{display:flex;gap:8px;flex-wrap:wrap}
#community .cm-btn{border:2px solid #090507;border-radius:10px;padding:8px 16px;cursor:pointer;font-weight:bold;background:#090507;color:#fff4f9}
#community .cm-btn:hover{background:#ff2a85;color:#090507;border-color:#ff2a85}
#community .cm-btn.ghost{background:transparent;color:#090507}
#community .cm-btn.ghost:hover{background:#f7e1eb}
#community .cm-btn:disabled{opacity:.5}
#community #community-status{margin:10px 0 0;color:#5c4a53;min-height:1.5em}
#community .cm-menu{display:none}
#community .cm-attach{background:none;border:0;color:#5c4a53;cursor:pointer;width:34px;height:34px;border-radius:9px;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:18px!important}
#community .cm-attach:hover,#community .cm-attach:focus-visible{background:#f0d4e1;color:#090507;outline:none}
#community .cm-attach:disabled{opacity:.4;cursor:not-allowed}
#community .cm-pending-imgs{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:8px}
#community .cm-pending-imgs:empty{display:none}
#community .cm-thumb{position:relative;width:150px;display:flex;flex-direction:column;gap:4px;background:#f7e1eb;border-radius:10px;padding:6px}
#community .cm-thumb img{width:100%;height:96px;object-fit:cover;border-radius:6px;display:block}
#community .cm-thumb input{border:1px solid #e3c2d2;border-radius:6px;padding:3px 6px;font-size:13px!important;background:#fff;color:#090507;width:100%}
#community .cm-thumb .rm{position:absolute;top:-8px;right:-8px;width:26px;height:26px;border-radius:50%;border:2px solid #fff4f9;background:#090507;color:#fff4f9;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:13px!important}
#community .cm-thumb .rm:hover{background:#9b1c1c}
#community .cm-gallery{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}
#community .cm-gallery button{padding:0;border:0;background:#f7e1eb;border-radius:10px;overflow:hidden;cursor:zoom-in;max-width:min(360px,100%);display:block}
#community .cm-gallery button:focus-visible{outline:2px solid #ff2a85;outline-offset:2px}
#community .cm-gallery img{display:block;max-width:100%;max-height:280px;object-fit:contain}
#community .cm-gallery .loading{width:200px;height:140px;display:flex;align-items:center;justify-content:center;color:#8c7782;font-size:13px!important}
#cm-lightbox{border:0;padding:0;background:transparent;max-width:94vw;max-height:94vh}
#cm-lightbox::backdrop{background:#090507e6}
#cm-lightbox img{display:block;max-width:94vw;max-height:84vh;object-fit:contain;border-radius:8px}
#cm-lightbox p{color:#fff4f9;margin:8px 0 0;font-size:15px}
#cm-lightbox button{position:fixed;top:16px;right:16px;width:40px;height:40px;border-radius:50%;border:0;background:#fff4f9;color:#090507;cursor:pointer;font-size:18px}
@media (max-width:760px){
 #community .cm-app{height:78vh;min-height:520px;position:relative}
 #community .cm-side{position:absolute;inset:0 auto 0 0;z-index:5;width:82%;max-width:300px;transform:translateX(-102%);transition:transform .2s}
 #community .cm-app.side-open .cm-side{transform:none;box-shadow:8px 0 0 #09050733}
 #community .cm-menu{display:flex}
 #community .cm-head .desc{display:none}
 #community .cm-msg{padding:6px 12px;gap:10px}
 #community .cm-composer{padding:0 12px 12px}
}`;
document.head.append(Object.assign(document.createElement('style'),{id:'community-style',textContent:css}));

const section=document.createElement('section');section.id='community';section.setAttribute('aria-labelledby','community-title');
section.innerHTML=`<div class="cm-intro"><h2 id="community-title">Grupos de discussão</h2><p>Converse com outras leitoras do acervo. Toda mensagem passa pela aprovação da administradora antes de ficar visível. Não publique dados pessoais sensíveis.</p></div>
<div class="cm-app" id="cm-app">
 <aside class="cm-side" aria-label="Tópicos de discussão">
  <div class="cm-server"><strong>Acervo Feminista</strong><span>Discussões moderadas</span></div>
  <div class="cm-cat"><span>Tópicos</span><button class="cm-icon" id="cm-new" type="button" aria-label="Criar novo tópico" title="Criar novo tópico">+</button></div>
  <nav class="cm-channels" id="cm-channels"></nav>
  <div class="cm-user" id="cm-user" hidden><div class="cm-avatar" id="cm-me-avatar" aria-hidden="true"></div><div class="who"><label class="sr-only" for="cm-name">Seu nome público</label><input id="cm-name" maxlength="80" autocomplete="nickname"><small id="cm-role">Participante</small></div><button class="cm-icon" id="community-logout" type="button" aria-label="Sair" title="Sair"><i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i></button></div>
 </aside>
 <div class="cm-main">
  <div class="cm-head"><button class="cm-icon cm-menu" id="cm-menu" type="button" aria-label="Mostrar tópicos"><i class="fa-solid fa-bars" aria-hidden="true"></i></button><span class="hash" aria-hidden="true">#</span><h3 id="cm-title">discussões</h3><span class="desc" id="cm-desc"></span><button class="cm-icon" id="community-refresh" type="button" aria-label="Atualizar mensagens" title="Atualizar"><i class="fa-solid fa-rotate-right" aria-hidden="true"></i></button></div>
  <div id="cm-view" class="cm-main" style="min-height:0"></div>
 </div>
</div>
<p id="community-status" role="status"></p>`;
document.getElementById('external-search').before(section);

const $=id=>document.getElementById(id);
const status=m=>$('community-status').textContent=m;
const el=(tag,props={},...kids)=>{const n=Object.assign(document.createElement(tag),props);n.append(...kids);return n;};
const PALETTE=['#ff2a85','#f5b041','#7fd1b9','#a3c4f3','#f4a7c0','#c8b6ff','#ffd6a5'];
const colorFor=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return PALETTE[h%PALETTE.length];};
const initials=s=>String(s||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()||'?';
const avatar=name=>el('div',{className:'cm-avatar',textContent:initials(name),ariaHidden:'true',style:`background:${colorFor(name)}`});
const fmtTime=d=>new Date(d).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
const fmtDate=d=>{const x=new Date(d),t=new Date();const y=new Date(t);y.setDate(t.getDate()-1);const day=x.toDateString()===t.toDateString()?'Hoje':x.toDateString()===y.toDateString()?'Ontem':x.toLocaleDateString('pt-BR');return day+' às '+fmtTime(d);};
const NAME_KEY='acervo_nome_publico';

let data={items:[],moderator:false};let current=null;let me=null;

async function api(body){const t=await auth.token();if(!t.data?.token)throw Error('Entre para participar.');const r=await fetch('/api/discussions',{method:body?'POST':'GET',headers:{Authorization:'Bearer '+t.data.token,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});const d=await r.json();if(!r.ok)throw Error(d.error||'Operação indisponível.');return d;}
function button(label,fn,props={}){const b=el('button',{type:'button',textContent:label,...props});b.onclick=async()=>{b.disabled=true;try{await fn();}catch(e){status(e.message);}finally{b.disabled=false;}};return b;}
const publicName=()=>$('cm-name').value.trim()||'Participante';
const topics=()=>data.items.filter(x=>x.type==='discussion-topic').sort((a,b)=>new Date(b.updatedAt)-new Date(a.updatedAt));
const commentsOf=id=>data.items.filter(x=>x.parentId===id).sort((a,b)=>new Date(a.updatedAt)-new Date(b.updatedAt));
const view=(...nodes)=>$('cm-view').replaceChildren(...nodes);
const closeSide=()=>$('cm-app').classList.remove('side-open');

const MAX_IMAGES=4;const MAX_DIM=1600;const MAX_BYTES=1.5*1024*1024;
const readDataURL=blob=>new Promise((ok,fail)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>fail(Error('Não foi possível ler a imagem.'));r.readAsDataURL(blob);});
async function prepareImage(file){
 if(!/^image\/(jpeg|png|webp|gif)$/.test(file.type))throw Error('Use imagens JPG, PNG, WebP ou GIF.');
 if(file.type==='image/gif'&&file.size<=MAX_BYTES)return readDataURL(file);
 const bmp=await createImageBitmap(file).catch(()=>{throw Error('Não foi possível abrir '+file.name+'.');});
 const scale=Math.min(1,MAX_DIM/Math.max(bmp.width,bmp.height));const c=document.createElement('canvas');c.width=Math.round(bmp.width*scale);c.height=Math.round(bmp.height*scale);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);bmp.close?.();
 for(const q of [0.85,0.7,0.55]){const blob=await new Promise(r=>c.toBlob(r,'image/webp',q));const out=blob&&blob.type==='image/webp'?blob:await new Promise(r=>c.toBlob(r,'image/jpeg',q));if(out&&out.size<=MAX_BYTES)return readDataURL(out);}
 throw Error(file.name+' é grande demais, mesmo após reduzir.');
}
function imagePicker(){
 const list=el('div',{className:'cm-pending-imgs',ariaLabel:'Imagens anexadas',role:'list'});const items=[];
 const input=el('input',{type:'file',accept:'image/jpeg,image/png,image/webp,image/gif',multiple:true,hidden:true});
 const btn=el('button',{type:'button',className:'cm-attach',ariaLabel:'Anexar imagem',title:'Anexar imagem (até '+MAX_IMAGES+')'});btn.innerHTML='<i class="fa-solid fa-image" aria-hidden="true"></i>';
 btn.onclick=()=>input.click();
 const sync=()=>{btn.disabled=items.length>=MAX_IMAGES;};
 input.onchange=async()=>{const files=[...input.files];input.value='';for(const f of files){if(items.length>=MAX_IMAGES){status('Máximo de '+MAX_IMAGES+' imagens por mensagem.');break;}try{const data=await prepareImage(f);const item={data,alt:''};items.push(item);
   const alt=el('input',{placeholder:'Descreva a imagem',maxLength:300,ariaLabel:'Descrição da imagem '+f.name});alt.oninput=()=>item.alt=alt.value;
   const rm=el('button',{type:'button',className:'rm',ariaLabel:'Remover '+f.name,textContent:'×'});
   const card=el('div',{className:'cm-thumb',role:'listitem'},el('img',{src:data,alt:''}),alt,rm);rm.onclick=()=>{items.splice(items.indexOf(item),1);card.remove();sync();btn.focus();};list.append(card);sync();}catch(e){status(e.message);}}};
 return {list,input,btn,items,clear(){items.length=0;list.replaceChildren();sync();},payload(){return items.map(i=>({data:i.data,alt:i.alt.trim()}));}};
}

const lightbox=el('dialog',{id:'cm-lightbox',ariaLabel:'Imagem ampliada'});document.body.append(lightbox);
lightbox.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close();});
function openLightbox(src,alt){const close=el('button',{type:'button',ariaLabel:'Fechar imagem',textContent:'×'});close.onclick=()=>lightbox.close();lightbox.replaceChildren(close,el('img',{src,alt}),...(alt?[el('p',{textContent:alt})]:[]));lightbox.showModal();close.focus();}

const blobCache=new Map();
async function imageSrc(item,i){const url='/api/discussions?image='+encodeURIComponent(item.id)+'&i='+i;if(item.status==='approved')return url;if(blobCache.has(url))return blobCache.get(url);const t=await auth.token();const r=await fetch(url,{headers:{Authorization:'Bearer '+t.data?.token}});if(!r.ok)throw Error();const obj=URL.createObjectURL(await r.blob());blobCache.set(url,obj);return obj;}
function gallery(item){if(!item.images?.length)return '';const g=el('div',{className:'cm-gallery'});item.images.forEach((im,i)=>{const alt=im.alt||'Imagem enviada por '+item.author;const b=el('button',{type:'button',ariaLabel:'Ampliar imagem: '+alt},el('span',{className:'loading',textContent:'Carregando imagem…'}));g.append(b);imageSrc(item,i).then(src=>{const img=el('img',{src,alt,loading:'lazy',decoding:'async'});b.replaceChildren(img);b.onclick=()=>openLightbox(src,im.alt);}).catch(()=>b.replaceChildren(el('span',{className:'loading',textContent:'Imagem indisponível'})));});return g;}

function setHeader(title,desc){$('cm-title').textContent=title;$('cm-desc').textContent=desc||'';}

function renderChannels(){const nav=$('cm-channels');nav.replaceChildren();const list=topics();if(!me){nav.append(el('p',{className:'cm-empty-side',textContent:'Entre para ver os tópicos.'}));return;}if(!list.length){nav.append(el('p',{className:'cm-empty-side',textContent:'Nenhum tópico ainda. Use o + para criar o primeiro.'}));return;}
 for(const t of list){const n=commentsOf(t.id).filter(c=>c.status==='approved').length;const pend=t.status!=='approved'||(data.moderator&&commentsOf(t.id).some(c=>c.status==='pending'));const b=el('button',{type:'button',className:'cm-channel'},el('span',{className:'hash',textContent:'#',ariaHidden:'true'}),el('span',{className:'name',textContent:t.title}));if(pend)b.append(el('span',{className:'pending',title:'Aguardando moderação'},el('span',{className:'sr-only',textContent:'aguardando moderação'})));if(n)b.append(el('span',{className:'count',textContent:String(n),ariaLabel:n+' mensagens'}));if(current===t.id)b.setAttribute('aria-current','true');b.onclick=()=>{current=t.id;renderChannels();renderTopic();closeSide();};nav.append(b);}}

function statusTag(s){if(s==='pending')return el('span',{className:'cm-tag pending',textContent:'Aguardando moderação'});if(s==='rejected')return el('span',{className:'cm-tag rejected',textContent:'Rejeitado'});return '';}
function modBar(item){if(!data.moderator)return '';const bar=el('div',{className:'cm-mod',role:'group',ariaLabel:'Moderação'});if(item.status!=='approved')bar.append(button('Aprovar',()=>moderate(item.id,'approved'),{className:'ok'}));if(item.status!=='rejected')bar.append(button(item.status==='approved'?'Ocultar':'Rejeitar',()=>moderate(item.id,'rejected'),{className:'no'}));return bar;}
async function moderate(id,s){await api({action:'moderate',id,status:s});status(s==='approved'?'Mensagem aprovada.':'Mensagem ocultada.');await load(true);}

function message(item,compact){const row=el('article',{className:'cm-msg'+(compact?'':' first')+(item.status!=='approved'?' is-'+item.status:'')});const content=el('div',{className:'content'});
 if(compact){row.append(el('div',{className:'gutter'},el('time',{dateTime:item.updatedAt,textContent:fmtTime(item.updatedAt)})));const tag=statusTag(item.status);if(tag)content.append(el('div',{className:'line'},tag));}
 else{row.append(el('div',{className:'gutter'},avatar(item.author)));content.append(el('div',{className:'line'},el('span',{className:'author',textContent:item.author}),el('time',{dateTime:item.updatedAt,textContent:fmtDate(item.updatedAt)}),statusTag(item.status)));}
 if(item.body)content.append(el('p',{className:'text',textContent:item.body}));content.append(gallery(item));row.append(content,modBar(item));return row;}

function renderTopic(){const t=data.items.find(x=>x.id===current);if(!t){renderHome();return;}setHeader(t.title,'por '+t.author);
 const log=el('div',{className:'cm-messages',role:'log',ariaLabel:'Mensagens de '+t.title});
 const welcome=el('div',{className:'cm-welcome'},el('div',{className:'big',textContent:'#',ariaHidden:'true'}),el('h4',{textContent:t.title}),...(t.body?[el('p',{textContent:t.body})]:[]),gallery(t));
 const meta=el('div',{className:'line',style:'margin-top:10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap'},el('span',{className:'cm-hint',style:'margin:0',textContent:'Tópico criado por '+t.author+' · '+fmtDate(t.updatedAt)}),statusTag(t.status));welcome.append(meta);
 if(data.moderator){const m=modBar(t);if(m){m.style.cssText='position:static;display:flex;width:max-content;margin-top:10px';welcome.append(m);}}
 log.append(welcome);
 const list=commentsOf(t.id);if(!list.length)log.append(el('p',{className:'cm-hint',style:'padding:0 18px',textContent:t.status==='approved'?'Ainda não há mensagens. Comece a conversa.':'Este tópico ainda aguarda aprovação.'}));
 let prev=null;for(const c of list){const compact=prev&&prev.author===c.author&&new Date(c.updatedAt)-new Date(prev.updatedAt)<7*60e3;log.append(message(c,compact));prev=c;}
 const open=t.status==='approved';const ta=el('textarea',{rows:1,maxLength:10000,placeholder:open?'Conversar em #'+t.title:'Este tópico aguarda aprovação',disabled:!open,ariaLabel:'Mensagem para '+t.title});
 const send=el('button',{type:'submit',className:'cm-send',textContent:'Enviar',disabled:!open});
 const pick=imagePicker();pick.btn.disabled=!open;
 const form=el('form',{className:'cm-composer'},pick.list,pick.input,el('div',{className:'cm-box',style:'padding-left:6px'},pick.btn,ta,send),el('p',{className:'cm-hint',textContent:'Enter envia · Shift + Enter quebra a linha · até '+MAX_IMAGES+' imagens · as mensagens passam por moderação'}));
 ta.addEventListener('input',()=>{ta.style.height='auto';ta.style.height=Math.min(ta.scrollHeight,160)+'px';});
 ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){if(e.nativeEvent?.isComposing||e.isComposing||e.keyCode===229)return;e.preventDefault();form.requestSubmit();}});
 form.onsubmit=async e=>{e.preventDefault();const body=ta.value.trim();const images=pick.payload();if(!body&&!images.length)return;send.disabled=true;if(images.length)status('Enviando imagens…');try{await api({body,images,parentId:t.id,authorName:publicName()});pick.clear();ta.value='';ta.style.height='auto';status('Mensagem enviada para aprovação.');await load(true);}catch(err){status(err.message);}finally{send.disabled=false;}};
 view(log,form);log.scrollTop=log.scrollHeight;}

function renderHome(){setHeader('boas-vindas','Escolha um tópico ao lado ou crie um novo');const card=el('div',{className:'cm-card'},el('h4',{textContent:'Bem-vinda às discussões'}),el('p',{textContent:topics().length?'Escolha um tópico na lista para ler e conversar.':'Ainda não há tópicos. Que tal abrir o primeiro?'}),el('div',{className:'cm-row'},button('Criar tópico',async()=>renderNewTopic(),{className:'cm-btn'}),...(topics().length?[button('Ver tópicos',async()=>$('cm-app').classList.add('side-open'),{className:'cm-btn ghost cm-menu'})]:[])));view(el('div',{className:'cm-center'},card));}

function renderNewTopic(){if(!me)return renderLogin();current=null;renderChannels();setHeader('novo-tópico','Será publicado após aprovação');closeSide();
 const form=el('form',{className:'cm-card'});form.innerHTML='<h4>Criar tópico</h4><p>Dê um título claro e conte do que você quer falar.</p><label>Título<input name="title" maxlength="180" required></label><label>Primeira mensagem<textarea name="body" maxlength="10000" required></textarea></label>';
 const pick=imagePicker();pick.btn.className='cm-btn ghost';pick.btn.innerHTML='<i class="fa-solid fa-image" aria-hidden="true"></i> Anexar imagens';
 const row=el('div',{className:'cm-row'},el('button',{type:'submit',className:'cm-btn',textContent:'Enviar para moderação'}),pick.btn,button('Cancelar',async()=>renderHome(),{className:'cm-btn ghost'}));form.append(pick.list,pick.input,row);
 form.onsubmit=async e=>{e.preventDefault();const b=form.querySelector('[type=submit]');b.disabled=true;try{const f=Object.fromEntries(new FormData(form));const images=pick.payload();if(images.length)status('Enviando imagens…');await api({title:f.title,body:f.body,images,authorName:publicName()});status('Tópico enviado para aprovação.');await load(true);const mine=topics().find(x=>x.title===f.title.trim());if(mine){current=mine.id;renderChannels();renderTopic();}}catch(err){status(err.message);}finally{b.disabled=false;}};
 view(el('div',{className:'cm-center'},form));form.querySelector('input').focus();}

function renderLogin(){me=null;current=null;$('cm-user').hidden=true;renderChannels();setHeader('entrar','Login necessário para participar');
 const form=el('form',{className:'cm-card'});form.innerHTML='<h4>Entre para conversar</h4><p>Use sua conta do Acervo Feminista ou crie uma nova.</p><label>E-mail<input name="email" type="email" autocomplete="username" required></label><label>Senha<input name="password" type="password" autocomplete="current-password" required minlength="10"></label>';
 const signup=button('Criar conta',async()=>{if(!form.reportValidity())return;const f=Object.fromEntries(new FormData(form));const r=await auth.signUp.email({...f,name:f.email.split('@')[0]});if(r.error)throw Error(r.error.message);status('Conta criada. Verifique seu e-mail, se for pedido, e entre.');},{className:'cm-btn ghost'});
 form.append(el('div',{className:'cm-row'},el('button',{type:'submit',className:'cm-btn',textContent:'Entrar'}),signup));
 form.onsubmit=async e=>{e.preventDefault();const b=form.querySelector('[type=submit]');b.disabled=true;try{const f=Object.fromEntries(new FormData(form));const r=await auth.signIn.email(f);if(r.error)throw Error(r.error.message);status('Login realizado.');await start();}catch(err){status(err.message);}finally{b.disabled=false;}};
 view(el('div',{className:'cm-center'},form));}

function renderUser(){$('cm-user').hidden=false;const saved=localStorage.getItem(NAME_KEY);$('cm-name').value=saved||me.name||'';$('cm-role').textContent=data.moderator?'Moderadora':'Participante';const a=avatar(publicName());$('cm-me-avatar').replaceWith(Object.assign(a,{id:'cm-me-avatar'}));}
$('cm-name').addEventListener('change',()=>{localStorage.setItem(NAME_KEY,publicName());renderUser();});

async function load(keep){data=await api();if(!keep||!data.items.some(x=>x.id===current))current=current&&data.items.some(x=>x.id===current)?current:null;renderUser();renderChannels();current?renderTopic():renderHome();}
async function start(){try{const s=await auth.getSession();me=s.data?.user||null;if(!me)return renderLogin();await load();}catch(e){status(e.message);renderLogin();}}

$('cm-new').onclick=()=>renderNewTopic();
$('cm-menu').onclick=()=>$('cm-app').classList.toggle('side-open');
$('community-refresh').onclick=async()=>{if(!me)return;try{await load(true);status('Mensagens atualizadas.');}catch(e){status(e.message);}};
$('community-logout').onclick=async()=>{await auth.signOut();status('Sessão encerrada.');renderLogin();};
start();

function bibEscape(value){return String(value||'').replace(/[\\{}%&#_$~^]/g,c=>({'\\':'\\textbackslash{}','{':'\\{','}':'\\}','%':'\\%','&':'\\&','#':'\\#','_':'\\_','$':'\\$','~':'\\textasciitilde{}','^':'\\textasciicircum{}'}[c]));}
window.downloadBibtex=function(entry){const key=String(entry.id||'referencia').replace(/[^a-zA-Z0-9_-]/g,'_');const fields={title:entry.title,author:entry.author,year:entry.year,abstract:entry.summary,note:entry.category,url:location.origin+'/#catalogo-principal'};const bib='@misc{'+key+',\n'+Object.entries(fields).filter(([,v])=>v).map(([k,v])=>'  '+k+' = {'+bibEscape(v)+'}').join(',\n')+'\n}\n';const url=URL.createObjectURL(new Blob([bib],{type:'application/x-bibtex;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=key+'.bib';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
const original=window.openReaderModal;window.openReaderModal=function(id){original(id);const entry=state.entries.find(e=>e.id===id);if(!entry)return;const box=$('reader-content');const bar=document.createElement('div');bar.append(button('Baixar BibTeX (.bib)',()=>window.downloadBibtex(entry)));const a=entry.attachment;if(a?.pathname){const url='/api/attachment?id='+encodeURIComponent(id);if(a.contentType==='application/pdf'){const link=document.createElement('a');link.href=url;link.textContent='Baixar PDF';link.className='download-action';bar.append(link);}else if(['image/jpeg','image/png','image/webp','image/gif'].includes(a.contentType)){const image=document.createElement('img');image.src=url;image.alt=entry.title;image.className='gallery-preview';box.prepend(image);}}if(/^(\/api\/media\?|https:\/\/)/.test(entry.image||'')){const cover=document.createElement('img');cover.src=entry.image;cover.alt=entry.imageAlt||'';cover.style.cssText='display:block;width:100%;max-height:420px;object-fit:cover;border-radius:14px;border:2px solid #090507;margin-bottom:16px';box.prepend(cover);}box.prepend(bar);};
