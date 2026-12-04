import {createAuthClient} from '@neon/auth';
const auth=createAuthClient(location.origin+'/api/auth');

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
}
#community .cm-app{position:relative;height:min(80vh,780px);min-height:560px}
#community .cm-side{width:272px;min-height:0}
#community .cm-server{flex-direction:row;align-items:center;gap:12px;padding:14px 16px}
#community .cm-server div{display:flex;flex-direction:column;min-width:0}
#community .cm-logo{width:40px;height:40px;border-radius:12px;background:#ff2a85;color:#090507;display:flex;align-items:center;justify-content:center;flex-shrink:0}
#community .cm-logo i{font-size:18px!important}
#community .cm-search{position:relative;margin:12px 12px 0}
#community .cm-search i{position:absolute;left:11px;top:50%;transform:translateY(-50%);color:#8c7782;font-size:13px!important;pointer-events:none}
#community .cm-search input{width:100%;background:#1c1318;border:1px solid #2a1f25;border-radius:8px;color:#fff4f9;padding:7px 10px 7px 32px}
#community .cm-search input::placeholder{color:#8c7782}
#community .cm-search input:focus{outline:none;border-color:#ff2a85}
#community .cm-cat.sub{padding-top:10px}
#community .cm-channels{min-height:0}
#community .cm-channel{color:#a8939d}
#community .cm-channel:focus-visible{outline:2px solid #ff2a85;outline-offset:-2px}
#community .cm-channel.unread{color:#fff4f9;font-weight:bold}
#community .cm-channel .pin{color:#8c7782;font-size:12px!important}
#community .cm-channel .new{width:8px;height:8px;border-radius:50%;background:#fff4f9;flex-shrink:0}
#community .cm-backdrop{display:none}
#community .cm-main{min-height:0}
#community #cm-view{position:relative}
#community .cm-head{background:#fff4f9}
#community .cm-head h3{max-width:55%}
#community .cm-messages{min-height:0;scroll-behavior:smooth}
#community .cm-divider{display:flex;align-items:center;gap:12px;margin:16px 18px 4px;color:#8c7782}
#community .cm-divider::before,#community .cm-divider::after{content:"";flex:1;height:1px;background:#e8cbd9}
#community .cm-divider span{font-size:12px!important;font-weight:bold}
#community .cm-msg:hover,#community .cm-msg:focus-within{background:#fbe6f0}
#community .cm-msg.flash{animation:cm-flash 1.6s ease-out}
@keyframes cm-flash{0%,40%{background:#ffd0e3}100%{background:transparent}}
@media (prefers-reduced-motion:reduce){#community .cm-msg.flash{animation:none;background:#ffd0e3}#community .cm-messages{scroll-behavior:auto}#community .cm-side{transition:none!important}}
#community .cm-msg:hover .gutter time,#community .cm-msg:focus-within .gutter time{opacity:1}
#community .cm-quote{display:flex;align-items:center;gap:8px;max-width:100%;background:none;border:0;padding:0 0 2px;cursor:pointer;color:#786b72;text-align:left}
#community .cm-quote::before{content:"";width:22px;height:10px;border-left:2px solid #c9a3b6;border-top:2px solid #c9a3b6;border-top-left-radius:6px;flex-shrink:0;align-self:flex-end;margin-bottom:6px}
#community .cm-quote b{color:#2a1f25;flex-shrink:0}
#community .cm-quote span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px!important}
#community .cm-quote:hover span{text-decoration:underline}
#community .cm-quote:focus-visible{outline:2px solid #ff2a85;outline-offset:2px;border-radius:4px}
#community .cm-tag.pinned{background:#090507;color:#fff4f9}
#community .cm-reacts{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
#community .cm-react{display:inline-flex;align-items:center;gap:6px;border:1px solid #e3c2d2;background:#fff;color:#2a1f25;border-radius:99px;padding:1px 10px;cursor:pointer}
#community .cm-react i{font-size:13px!important}
#community .cm-react:hover{border-color:#ff2a85}
#community .cm-react[aria-pressed="true"]{background:#ffd9e8;border-color:#ff2a85;font-weight:bold}
#community .cm-actions{position:absolute;right:16px;top:-16px;display:none;gap:2px;background:#fff4f9;border:1px solid #e3c2d2;border-radius:8px;padding:2px;box-shadow:0 2px 6px #09050722;z-index:2}
#community .cm-msg:hover .cm-actions,#community .cm-msg:focus-within .cm-actions{display:flex}
#community .cm-actions.static{position:static;display:flex;width:max-content;max-width:100%;flex-wrap:wrap;margin-top:12px;box-shadow:none}
#community .cm-actions button{background:none;border:0;padding:4px 9px;border-radius:6px;cursor:pointer;color:#2a1f25;min-width:32px;min-height:30px;font-size:14px!important}
#community .cm-actions button:hover,#community .cm-actions button:focus-visible{background:#f7e1eb;outline:none}
#community .cm-actions button i{font-size:14px!important}
#community .cm-actions button[aria-pressed="true"]{background:#ffd9e8}
#community .cm-actions .ok{color:#165d34}
#community .cm-actions .no{color:#9b1c1c}
#community .cm-jump{position:absolute;left:50%;bottom:112px;transform:translateX(-50%);z-index:3;background:#090507;color:#fff4f9;border:0;border-radius:99px;padding:6px 16px;cursor:pointer;box-shadow:0 4px 12px #09050744;display:flex;gap:8px;align-items:center}
#community .cm-jump[hidden]{display:none}
#community .cm-jump:hover{background:#ff2a85;color:#090507}
#community .cm-replybar{display:flex;align-items:center;gap:8px;background:#f0d4e1;border-radius:12px 12px 0 0;padding:6px 8px 6px 14px;color:#5c4a53}
#community .cm-replybar[hidden]{display:none}
#community .cm-replybar span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px!important}
#community .cm-replybar button{background:none;border:0;cursor:pointer;width:28px;height:28px;border-radius:50%;color:#090507}
#community .cm-replybar button:hover{background:#e3c2d2}
#community .cm-replybar:not([hidden])+.cm-box{border-top-left-radius:0;border-top-right-radius:0}
@media (hover:none){
 #community .cm-actions{position:static;display:flex;flex-wrap:wrap;width:max-content;max-width:100%;margin-top:4px;background:none;border:0;box-shadow:none;padding:0}
}
@media (max-width:760px){
 #community .cm-side{width:84%;max-width:320px}
 #community .cm-backdrop{display:block;position:absolute;inset:0;z-index:4;background:#090507aa;opacity:0;pointer-events:none;transition:opacity .2s}
 #community .cm-app.side-open .cm-backdrop{opacity:1;pointer-events:auto}
 #community .cm-head h3{max-width:none;flex:1}
 #community .cm-jump{bottom:120px}
}
`;
document.head.append(Object.assign(document.createElement('style'),{id:'community-style',textContent:css}));

const section=document.createElement('section');section.id='community';section.setAttribute('aria-labelledby','community-title');
section.innerHTML=`<div class="cm-intro"><h2 id="community-title">Grupos de discussão</h2><p>Converse com outras leitoras do acervo. Toda mensagem passa pela aprovação da administradora antes de ficar visível. Não publique dados pessoais sensíveis.</p></div>
<div class="cm-app" id="cm-app">
 <div class="cm-backdrop" id="cm-backdrop" aria-hidden="true"></div>
 <aside class="cm-side" aria-label="Tópicos de discussão">
  <div class="cm-server"><span class="cm-logo" aria-hidden="true"><i class="fa-solid fa-venus"></i></span><div><strong>Acervo Feminista</strong><span>Discussões moderadas</span></div></div>
  <div class="cm-search"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><label class="sr-only" for="cm-search">Buscar tópicos</label><input id="cm-search" type="search" placeholder="Buscar tópicos" autocomplete="off"></div>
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
const dayLabel=d=>{const x=new Date(d),t=new Date();const y=new Date(t);y.setDate(t.getDate()-1);return x.toDateString()===t.toDateString()?'Hoje':x.toDateString()===y.toDateString()?'Ontem':x.toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'});};
const fmtDate=d=>{const x=new Date(d),t=new Date();const y=new Date(t);y.setDate(t.getDate()-1);const day=x.toDateString()===t.toDateString()?'Hoje':x.toDateString()===y.toDateString()?'Ontem':x.toLocaleDateString('pt-BR');return day+' às '+fmtTime(d);};
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const NAME_KEY='acervo_nome_publico';const SEEN_KEY='acervo_discussoes_lidas';

let data={items:[],moderator:false};let current=null;let me=null;let mode='login';let replyTarget=null;
const rendered={id:null,open:null,count:0};const drafts=new Map();const pickers=new Map();
const firstVisit=localStorage.getItem(SEEN_KEY)===null;
let seen={};try{seen=JSON.parse(localStorage.getItem(SEEN_KEY)||'{}')||{};}catch{seen={};}
const saveSeen=()=>localStorage.setItem(SEEN_KEY,JSON.stringify(seen));

async function jwt(){const r=await fetch('/api/auth/token',{credentials:'include',cache:'no-store'});const d=await r.json().catch(()=>({}));return r.ok&&typeof d.token==='string'?d.token:'';}
async function api(body){const token=await jwt();if(!token)throw Error('Entre para participar.');const r=await fetch('/api/discussions',{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});const d=await r.json().catch(()=>({}));if(r.status===413)throw Error('As imagens somam mais do que o permitido. Envie menos imagens ou imagens menores.');if(!r.ok)throw Error(d.error||'Operação indisponível.');return d;}
function button(label,fn,props={}){const b=el('button',{type:'button',textContent:label,...props});b.onclick=async()=>{b.disabled=true;try{await fn();}catch(e){status(e.message);}finally{b.disabled=false;}};return b;}
function iconButton(icon,label,fn,props={}){const b=el('button',{type:'button',ariaLabel:label,title:label,...props});b.innerHTML='<i class="fa-solid fa-'+icon+'" aria-hidden="true"></i>';b.onclick=async()=>{try{await fn();}catch(e){status(e.message);}};return b;}
const publicName=()=>$('cm-name').value.trim()||'Participante';
const byId=id=>data.items.find(x=>x.id===id);
const commentsOf=id=>data.items.filter(x=>x.parentId===id).sort((a,b)=>new Date(a.updatedAt)-new Date(b.updatedAt));
const view=(...nodes)=>$('cm-view').replaceChildren(...nodes);
const closeSide=()=>$('cm-app').classList.remove('side-open');

const MAX_IMAGES=4;const MAX_DIM=1600;const MAX_BYTES=0.75*1024*1024;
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
async function imageSrc(item,i){const url='/api/discussions?image='+encodeURIComponent(item.id)+'&i='+i;if(item.status==='approved')return url;if(blobCache.has(url))return blobCache.get(url);const r=await fetch(url,{headers:{Authorization:'Bearer '+await jwt()}});if(!r.ok)throw Error();const obj=URL.createObjectURL(await r.blob());blobCache.set(url,obj);return obj;}
function gallery(item){if(!item.images?.length)return '';const g=el('div',{className:'cm-gallery'});item.images.forEach((im,i)=>{const alt=im.alt||'Imagem enviada por '+item.author;const b=el('button',{type:'button',ariaLabel:'Ampliar imagem: '+alt},el('span',{className:'loading',textContent:'Carregando imagem…'}));g.append(b);imageSrc(item,i).then(src=>{const img=el('img',{src,alt,loading:'lazy',decoding:'async'});b.replaceChildren(img);b.onclick=()=>openLightbox(src,im.alt);}).catch(()=>b.replaceChildren(el('span',{className:'loading',textContent:'Imagem indisponível'})));});return g;}

function setHeader(title,desc){$('cm-title').textContent=title;$('cm-desc').textContent=desc||'';}

const REACTIONS={apoio:['heart','Apoiar'],ideia:['lightbulb','Boa ideia'],forca:['hand-fist','Força']};
const ts=x=>+new Date(x.updatedAt);
const approvedComments=t=>commentsOf(t.id).filter(c=>c.status==='approved');
const lastActivity=t=>Math.max(ts(t),...approvedComments(t).map(ts));
const latestFromOthers=t=>Math.max(t.mine?0:ts(t),...approvedComments(t).filter(c=>!c.mine).map(ts));
const isUnread=t=>t.id!==current&&t.status==='approved'&&latestFromOthers(t)>(seen[t.id]||0);
function markSeen(t){const v=latestFromOthers(t);if(v>(seen[t.id]||0)){seen[t.id]=v;saveSeen();}}
function topics(){const q=norm($('cm-search').value.trim());return data.items.filter(x=>x.type==='discussion-topic'&&(!q||norm(x.title+' '+x.body).includes(q))).sort((a,b)=>(b.pinned-a.pinned)||lastActivity(b)-lastActivity(a));}
function initSeen(){if(!firstVisit)return;for(const t of data.items.filter(x=>x.type==='discussion-topic'))seen[t.id]=latestFromOthers(t);saveSeen();}

function channelButton(t){
 const n=approvedComments(t).length;const awaiting=t.status!=='approved'||(data.moderator&&commentsOf(t.id).some(c=>c.status==='pending'));const unread=isUnread(t);
 const b=el('button',{type:'button',className:'cm-channel'+(unread?' unread':'')},el('span',{className:'hash',textContent:'#',ariaHidden:'true'}),el('span',{className:'name',textContent:t.title}));
 if(t.pinned)b.append(el('i',{className:'fa-solid fa-thumbtack pin',ariaHidden:'true'}),el('span',{className:'sr-only',textContent:'fixado'}));
 if(awaiting)b.append(el('span',{className:'pending',title:'Aguardando moderação'},el('span',{className:'sr-only',textContent:'aguardando moderação'})));
 if(unread)b.append(el('span',{className:'new',title:'Novas mensagens'},el('span',{className:'sr-only',textContent:'novas mensagens'})));
 if(n)b.append(el('span',{className:'count',textContent:String(n),ariaLabel:n+' mensagens'}));
 if(current===t.id)b.setAttribute('aria-current','true');
 b.onclick=()=>{openTopic(t.id);};return b;}
function renderChannels(){
 const nav=$('cm-channels');nav.replaceChildren();
 if(!me){nav.append(el('p',{className:'cm-empty-side',textContent:'Entre para ver os tópicos.'}));return;}
 const all=data.items.some(x=>x.type==='discussion-topic');const list=topics();
 if(!list.length){nav.append(el('p',{className:'cm-empty-side',textContent:all?'Nenhum tópico encontrado.':'Nenhum tópico ainda. Use o + para criar o primeiro.'}));return;}
 const pinned=list.filter(t=>t.pinned),rest=list.filter(t=>!t.pinned);
 if(pinned.length){nav.append(el('div',{className:'cm-cat sub'},el('span',{textContent:'Fixados'})));pinned.forEach(t=>nav.append(channelButton(t)));if(rest.length)nav.append(el('div',{className:'cm-cat sub'},el('span',{textContent:'Mais recentes'})));}
 rest.forEach(t=>nav.append(channelButton(t)));
}
function openTopic(id){current=id;replyTarget=null;mode='topic';renderChannels();renderTopic(true);closeSide();}

function statusTag(s){if(s==='pending')return el('span',{className:'cm-tag pending',textContent:'Aguardando moderação'});if(s==='rejected')return el('span',{className:'cm-tag rejected',textContent:'Rejeitado'});return '';}

async function moderate(id,s){await api({action:'moderate',id,status:s});status(s==='approved'?'Mensagem aprovada.':'Mensagem ocultada.');await load(true);}
async function remove(item){const isTopic=item.type==='discussion-topic';if(!confirm(isTopic?'Apagar este tópico e todas as mensagens dele? Isso não pode ser desfeito.':'Apagar esta mensagem? Isso não pode ser desfeito.'))return;await api({action:'delete',id:item.id});if(isTopic){current=null;mode='home';}status(isTopic?'Tópico apagado.':'Mensagem apagada.');await load(true);}
async function pin(item){await api({action:'pin',id:item.id,pinned:!item.pinned});status(item.pinned?'Tópico desafixado.':'Tópico fixado.');await load(true);}
async function react(item,key){
 const had=!!item.reactions?.[key]?.mine;const cur=item.reactions?.[key]?.count||0;const next=cur+(had?-1:1);
 item.reactions={...item.reactions};if(next>0)item.reactions[key]={count:next,mine:!had};else delete item.reactions[key];
 refreshLog();
 try{await api({action:'react',id:item.id,key});}catch(e){status(e.message);await load(true);}
}
function startReply(item){replyTarget=item;updateReplyBar();$('cm-ta')?.focus();}

function actionsFor(item){
 const isTopic=item.type==='discussion-topic';const approved=item.status==='approved';const bar=el('div',{className:'cm-actions',role:'group',ariaLabel:'Ações da mensagem'});
 if(approved){for(const [key,[icon,label]] of Object.entries(REACTIONS)){const b=iconButton(icon,label,()=>react(item,key));b.setAttribute('aria-pressed',String(!!item.reactions?.[key]?.mine));bar.append(b);}}
 if(approved&&!isTopic&&current)bar.append(iconButton('reply','Responder',async()=>startReply(item)));
 if(data.moderator){
  if(item.status!=='approved')bar.append(button('Aprovar',()=>moderate(item.id,'approved'),{className:'ok'}));
  if(item.status!=='rejected')bar.append(button(approved?'Ocultar':'Rejeitar',()=>moderate(item.id,'rejected'),{className:'no'}));
  if(isTopic)bar.append(iconButton('thumbtack',item.pinned?'Desafixar tópico':'Fixar tópico',()=>pin(item)));
 }
 if(item.mine||data.moderator)bar.append(iconButton('trash',isTopic?'Apagar tópico':'Apagar mensagem',()=>remove(item),{className:'no'}));
 return bar.children.length?bar:'';
}
function reactionRow(item){
 const entries=Object.entries(item.reactions||{});if(!entries.length)return '';
 const row=el('div',{className:'cm-reacts',role:'group',ariaLabel:'Reações'});
 for(const [key,{count,mine}] of entries){const [icon,label]=REACTIONS[key]||['heart',key];const b=el('button',{type:'button',className:'cm-react',ariaLabel:label+': '+count+(count===1?' pessoa':' pessoas')});b.innerHTML='<i class="fa-solid fa-'+icon+'" aria-hidden="true"></i>';b.append(String(count));b.setAttribute('aria-pressed',String(mine));b.onclick=()=>react(item,key).catch(e=>status(e.message));row.append(b);}
 return row;
}
function quoteOf(item){
 if(!item.replyTo)return '';const src=byId(item.replyTo);
 if(!src)return el('p',{className:'cm-hint',style:'margin:0 0 2px',textContent:'Resposta a uma mensagem que foi apagada'});
 const q=el('button',{type:'button',className:'cm-quote',ariaLabel:'Ir para a mensagem de '+src.author},el('b',{textContent:src.author}),el('span',{textContent:src.body||'Imagem'}));
 q.onclick=()=>{const n=$('msg-'+src.id);if(!n)return;n.scrollIntoView({block:'center'});n.classList.remove('flash');void n.offsetWidth;n.classList.add('flash');};return q;
}

function message(item,compact){
 const row=el('article',{id:'msg-'+item.id,className:'cm-msg'+(compact?'':' first')+(item.status!=='approved'?' is-'+item.status:'')});const content=el('div',{className:'content'});
 const quote=quoteOf(item);if(quote)content.append(quote);
 if(compact){row.append(el('div',{className:'gutter'},el('time',{dateTime:item.updatedAt,textContent:fmtTime(item.updatedAt)})));const tag=statusTag(item.status);if(tag)content.append(el('div',{className:'line'},tag));}
 else{row.append(el('div',{className:'gutter'},avatar(item.author)));content.append(el('div',{className:'line'},el('span',{className:'author',textContent:item.author}),el('time',{dateTime:item.updatedAt,textContent:fmtDate(item.updatedAt)}),statusTag(item.status)));}
 if(item.body)content.append(el('p',{className:'text',textContent:item.body}));content.append(gallery(item),reactionRow(item));row.append(content,actionsFor(item));return row;}

function welcomeNode(t){
 const w=el('div',{className:'cm-welcome'},el('div',{className:'big',textContent:'#',ariaHidden:'true'}),el('h4',{textContent:t.title}),...(t.body?[el('p',{textContent:t.body})]:[]),gallery(t),reactionRow(t));
 w.append(el('div',{style:'margin-top:10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap'},el('span',{className:'cm-hint',style:'margin:0',textContent:'Tópico criado por '+t.author+' · '+fmtDate(t.updatedAt)}),statusTag(t.status),...(t.pinned?[el('span',{className:'cm-tag pinned',textContent:'Fixado'})]:[])));
 const bar=actionsFor(t);if(bar){bar.classList.add('static');w.append(bar);}
 return w;}

function renderLog(t,forceBottom){
 const log=$('cm-log');const near=forceBottom||log.scrollHeight-log.scrollTop-log.clientHeight<90;const prevTop=log.scrollTop;
 const list=commentsOf(t.id);const nodes=[welcomeNode(t)];
 if(!list.length)nodes.push(el('p',{className:'cm-hint',style:'padding:0 18px',textContent:t.status==='approved'?'Ainda não há mensagens. Comece a conversa.':'Este tópico ainda aguarda aprovação.'}));
 let prev=null,prevDay='';
 for(const c of list){const day=new Date(c.updatedAt).toDateString();if(day!==prevDay){nodes.push(el('div',{className:'cm-divider',role:'separator'},el('span',{textContent:dayLabel(c.updatedAt)})));prev=null;prevDay=day;}
  const compact=!!prev&&prev.author===c.author&&!c.replyTo&&new Date(c.updatedAt)-new Date(prev.updatedAt)<7*60e3;nodes.push(message(c,compact));prev=c;}
 const wasStick=log.style.scrollBehavior;log.style.scrollBehavior='auto';
 log.replaceChildren(...nodes);
 if(near){log.scrollTop=log.scrollHeight;$('cm-jump').hidden=true;}else{log.scrollTop=prevTop;if(list.length>rendered.count)$('cm-jump').hidden=false;}
 log.style.scrollBehavior=wasStick;
 rendered.count=list.length;markSeen(t);renderChannels();
}
function refreshLog(){const t=byId(current);if(t&&$('cm-log'))renderLog(t,false);}

function updateReplyBar(){const bar=$('cm-replybar');if(!bar)return;bar.replaceChildren();if(!replyTarget){bar.hidden=true;return;}
 const cancel=el('button',{type:'button',ariaLabel:'Cancelar resposta',title:'Cancelar resposta'});cancel.innerHTML='<i class="fa-solid fa-xmark" aria-hidden="true"></i>';cancel.onclick=()=>{replyTarget=null;updateReplyBar();$('cm-ta')?.focus();};
 bar.append(el('span',{},'Respondendo a ',el('b',{textContent:replyTarget.author}),': '+(replyTarget.body||'Imagem').slice(0,120)),cancel);bar.hidden=false;}

function renderTopic(force){
 const t=byId(current);if(!t){renderHome();return;}mode='topic';
 const open=t.status==='approved';setHeader(t.title,'por '+t.author+' · '+approvedComments(t).length+' mensagens');
 if(!force&&rendered.id===t.id&&rendered.open===open&&$('cm-log')){renderLog(t,false);return;}
 rendered.id=t.id;rendered.open=open;rendered.count=0;
 const log=el('div',{id:'cm-log',className:'cm-messages',role:'log',ariaLabel:'Mensagens de '+t.title});
 const jump=el('button',{id:'cm-jump',type:'button',className:'cm-jump',hidden:true},'Novas mensagens ',el('i',{className:'fa-solid fa-arrow-down',ariaHidden:'true'}));jump.onclick=()=>{log.scrollTop=log.scrollHeight;jump.hidden=true;};
 log.addEventListener('scroll',()=>{if(log.scrollHeight-log.scrollTop-log.clientHeight<90)jump.hidden=true;});
 const ta=el('textarea',{id:'cm-ta',rows:1,maxLength:10000,placeholder:open?'Conversar em #'+t.title:'Este tópico aguarda aprovação',disabled:!open,ariaLabel:'Mensagem para '+t.title,value:drafts.get(t.id)||''});
 const send=el('button',{type:'submit',className:'cm-send',textContent:'Enviar',disabled:!open});
 let pick=pickers.get(t.id);if(!pick){pick=imagePicker();pickers.set(t.id,pick);}pick.btn.disabled=!open||pick.items.length>=MAX_IMAGES;
 const bar=el('div',{id:'cm-replybar',className:'cm-replybar',hidden:true});
 const form=el('form',{className:'cm-composer'},pick.list,pick.input,bar,el('div',{className:'cm-box',style:'padding-left:6px'},pick.btn,ta,send),el('p',{className:'cm-hint',textContent:'Enter envia · Shift + Enter quebra a linha · até '+MAX_IMAGES+' imagens · as mensagens passam por moderação'}));
 const grow=()=>{ta.style.height='auto';ta.style.height=Math.min(ta.scrollHeight,160)+'px';};
 ta.addEventListener('input',()=>{drafts.set(t.id,ta.value);grow();});
 ta.addEventListener('keydown',e=>{if(e.key==='Escape'&&replyTarget){replyTarget=null;updateReplyBar();return;}if(e.key==='Enter'&&!e.shiftKey){if(e.isComposing||e.keyCode===229)return;e.preventDefault();form.requestSubmit();}});
 form.onsubmit=async e=>{e.preventDefault();const body=ta.value.trim();const images=pick.payload();if(!body&&!images.length)return;send.disabled=true;if(images.length)status('Enviando imagens…');
  try{await api({body,images,parentId:t.id,replyTo:replyTarget?.id,authorName:publicName()});pick.clear();ta.value='';drafts.delete(t.id);grow();replyTarget=null;status('Mensagem enviada para aprovação.');await load(true,true);}
  catch(err){status(err.message);}finally{send.disabled=!open;}};
 view(log,jump,form);updateReplyBar();grow();renderLog(t,true);
}

function renderHome(){mode='home';rendered.id=null;setHeader('boas-vindas','Escolha um tópico ao lado ou crie um novo');const has=data.items.some(x=>x.type==='discussion-topic');
 const card=el('div',{className:'cm-card'},el('h4',{textContent:'Bem-vinda às discussões'}),el('p',{textContent:has?'Escolha um tópico na lista para ler e conversar.':'Ainda não há tópicos. Que tal abrir o primeiro?'}),el('div',{className:'cm-row'},button('Criar tópico',async()=>renderNewTopic(),{className:'cm-btn'}),...(has?[button('Ver tópicos',async()=>$('cm-app').classList.add('side-open'),{className:'cm-btn ghost cm-menu'})]:[])));view(el('div',{className:'cm-center'},card));}

function renderNewTopic(){if(!me)return renderLogin();current=null;mode='new';rendered.id=null;renderChannels();setHeader('novo-tópico','Será publicado após aprovação');closeSide();
 const form=el('form',{className:'cm-card'});form.innerHTML='<h4>Criar tópico</h4><p>Dê um título claro e conte do que você quer falar.</p><label>Título<input name="title" maxlength="180" required></label><label>Primeira mensagem<textarea name="body" maxlength="10000" required></textarea></label>';
 const pick=imagePicker();pick.btn.className='cm-btn ghost';pick.btn.innerHTML='<i class="fa-solid fa-image" aria-hidden="true"></i> Anexar imagens';
 const row=el('div',{className:'cm-row'},el('button',{type:'submit',className:'cm-btn',textContent:'Enviar para moderação'}),pick.btn,button('Cancelar',async()=>{mode='home';renderHome();},{className:'cm-btn ghost'}));form.append(pick.list,pick.input,row);
 form.onsubmit=async e=>{e.preventDefault();const b=form.querySelector('[type=submit]');b.disabled=true;try{const f=Object.fromEntries(new FormData(form));const images=pick.payload();if(images.length)status('Enviando imagens…');const r=await api({title:f.title,body:f.body,images,authorName:publicName()});status('Tópico enviado para aprovação.');await load(true,false,true);if(byId(r.id))openTopic(r.id);}catch(err){status(err.message);}finally{b.disabled=false;}};
 view(el('div',{className:'cm-center'},form));form.querySelector('input').focus();}

async function sendConfirmation(email,password){
 const r=await fetch('/api/verify-signup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
 const body=await r.json().catch(()=>({}));
 if(!r.ok)throw Error(body.error||'Não foi possível enviar o e-mail de confirmação.');
 if(body.verified){status('E-mail já confirmado. Use Entrar.');return;}
 status('Enviamos um link de confirmação para '+email+'. Abra o e-mail, confirme e depois use Entrar.');}
function emailReturnNotice(){const p=new URLSearchParams(location.search).get('email');if(!p)return;
 const msg={verificado:'E-mail confirmado! Agora você já pode entrar.',invalido:'Link de confirmação inválido ou expirado. Entre com sua senha para receber um novo.',erro:'Não foi possível confirmar agora. Tente novamente em instantes.'}[p];
 if(msg)setTimeout(()=>status(msg),600);history.replaceState(null,'',location.pathname+location.hash);}
function authMessage(error){const m=String(error?.message||error||'').toLowerCase();
 if(m.includes('invalid email or password')||m.includes('invalid password'))return 'E-mail ou senha incorretos.';
 if(m.includes('invalid origin'))return 'Este endereço não está autorizado a entrar. Use o site oficial do Acervo Feminista.';
 if(m.includes('already exists')||m.includes('already registered')||m.includes('use another email'))return 'Já existe uma conta com este e-mail. Use Entrar.';
 if(m.includes('password')&&(m.includes('short')||m.includes('at least')))return 'A senha precisa ter pelo menos 10 caracteres.';
 if(m.includes('password')&&m.includes('long'))return 'A senha é longa demais.';
 if(m.includes('invalid email'))return 'E-mail inválido.';
 if(m.includes('verif'))return 'Confirme seu e-mail antes de entrar.';
 if(m.includes('too many')||m.includes('rate limit'))return 'Muitas tentativas. Aguarde um minuto e tente novamente.';
 if(m.includes('failed to fetch')||m.includes('network'))return 'Sem conexão. Verifique sua internet e tente novamente.';
 return error?.message||'Não foi possível concluir. Tente novamente.';}
function renderLogin(){me=null;current=null;mode='login';rendered.id=null;$('cm-user').hidden=true;renderChannels();setHeader('entrar','Login necessário para participar');
 const form=el('form',{className:'cm-card'});form.innerHTML='<h4>Entre para conversar</h4><p>Use sua conta do Acervo Feminista ou crie uma nova.</p><label>E-mail<input name="email" type="email" autocomplete="username" required></label><label>Senha<input name="password" type="password" autocomplete="current-password" required minlength="10"></label>';
 const signup=button('Criar conta',async()=>{if(!form.reportValidity())return;const f=Object.fromEntries(new FormData(form));const r=await auth.signUp.email({...f,name:f.email.split('@')[0]});if(r.error)throw Error(authMessage(r.error));await sendConfirmation(f.email,f.password);},{className:'cm-btn ghost'});
 form.append(el('div',{className:'cm-row'},el('button',{type:'submit',className:'cm-btn',textContent:'Entrar'}),signup));
 form.onsubmit=async e=>{e.preventDefault();const b=form.querySelector('[type=submit]');b.disabled=true;try{const f=Object.fromEntries(new FormData(form));const r=await auth.signIn.email(f);if(r.error){if(/verif/i.test(String(r.error.message||r.error.code||''))){await sendConfirmation(f.email,f.password);return;}throw Error(authMessage(r.error));}status('Login realizado.');await start();}catch(err){status(authMessage(err));}finally{b.disabled=false;}};
 view(el('div',{className:'cm-center'},form));}

function renderUser(){$('cm-user').hidden=false;const saved=localStorage.getItem(NAME_KEY);$('cm-name').value=saved||me.name||'';$('cm-role').textContent=data.moderator?'Moderadora':'Participante';const a=avatar(publicName());$('cm-me-avatar').replaceWith(Object.assign(a,{id:'cm-me-avatar'}));}
$('cm-name').addEventListener('change',()=>{localStorage.setItem(NAME_KEY,publicName());renderUser();});

async function load(keep,toBottom,skipRender){
 data=await api();if(firstVisitPending){initSeen();firstVisitPending=false;}
 if(!data.items.some(x=>x.id===current))current=null;
 renderUser();renderChannels();if(skipRender)return;
 if(current){if(toBottom){renderTopic(false);renderLog(byId(current),true);}else renderTopic(false);}
 else if(mode==='topic'||mode==='home'||mode==='login'){mode='home';renderHome();}
}
let firstVisitPending=firstVisit;
async function poll(){if(!me||document.hidden||mode==='login'||mode==='new')return;try{data=await api();if(!data.items.some(x=>x.id===current))current=null;renderChannels();if(mode==='topic'&&current)renderTopic(false);else if(mode==='topic'){mode='home';renderHome();}}catch{}}
async function start(){try{const s=await auth.getSession();me=s.data?.user||null;if(!me)return renderLogin();await load();}catch(e){status(e.message);renderLogin();}}

$('cm-new').onclick=()=>renderNewTopic();
$('cm-menu').onclick=()=>$('cm-app').classList.toggle('side-open');
$('cm-backdrop').onclick=closeSide;
$('cm-search').addEventListener('input',()=>renderChannels());
$('community-refresh').onclick=async()=>{if(!me)return;try{await load(true);status('Mensagens atualizadas.');}catch(e){status(e.message);}};
$('community-logout').onclick=async()=>{await auth.signOut();drafts.clear();pickers.clear();status('Sessão encerrada.');renderLogin();};
$('cm-app').addEventListener('keydown',e=>{if(e.key==='Escape')closeSide();});
setInterval(poll,20000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll();});
emailReturnNotice();start();

function bibEscape(value){return String(value||'').replace(/[\\{}%&#_$~^]/g,c=>({'\\':'\\textbackslash{}','{':'\\{','}':'\\}','%':'\\%','&':'\\&','#':'\\#','_':'\\_','$':'\\$','~':'\\textasciitilde{}','^':'\\textasciicircum{}'}[c]));}
window.downloadBibtex=function(entry){const key=String(entry.id||'referencia').replace(/[^a-zA-Z0-9_-]/g,'_');const fields={title:entry.title,author:entry.author,year:entry.year,abstract:entry.summary,note:entry.category,url:location.origin+'/#catalogo-principal'};const bib='@misc{'+key+',\n'+Object.entries(fields).filter(([,v])=>v).map(([k,v])=>'  '+k+' = {'+bibEscape(v)+'}').join(',\n')+'\n}\n';const url=URL.createObjectURL(new Blob([bib],{type:'application/x-bibtex;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=key+'.bib';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
const original=window.openReaderModal;window.openReaderModal=function(id){original(id);const entry=state.entries.find(e=>e.id===id);if(!entry)return;const box=$('reader-content');const bar=document.createElement('div');bar.append(button('Baixar BibTeX (.bib)',()=>window.downloadBibtex(entry)));const a=entry.attachment;if(a?.pathname){const url='/api/attachment?id='+encodeURIComponent(id);if(a.contentType==='application/pdf'){const link=document.createElement('a');link.href=url;link.textContent='Baixar PDF';link.className='download-action';bar.append(link);}else if(['image/jpeg','image/png','image/webp','image/gif'].includes(a.contentType)){const image=document.createElement('img');image.src=url;image.alt=entry.title;image.className='gallery-preview';box.prepend(image);}}if(/^(\/api\/media\?|https:\/\/)/.test(entry.image||'')){const cover=document.createElement('img');cover.src=entry.image;cover.alt=entry.imageAlt||'';cover.style.cssText='display:block;width:100%;max-height:420px;object-fit:cover;border-radius:14px;border:2px solid #090507;margin-bottom:16px';box.prepend(cover);}box.prepend(bar);};
