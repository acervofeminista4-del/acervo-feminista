
import { createAuthClient } from '@neon/auth';
import { upload } from '@vercel/blob/client';
import { validateUpload, fileType, formatBytes, mergeFiles } from './upload-utils.js';
import { initCatalogAdmin } from './catalog-admin.js';
import { initInitiativesAdmin } from './initiatives-admin.js';
import { attachListSearch } from './list-search.js';
const auth=createAuthClient(location.origin+'/api/auth');
let bearer='';let entryMetadata={};const $=id=>document.getElementById(id);
function message(id,text,kind='ok'){const el=$(id);el.textContent=text;el.className='status '+(kind==='error'?'error':kind==='ok'?'ok':'');el.classList.remove('hidden');}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
async function token(){const r=await auth.token();if(r.error||!(r.data?.token||r.data?.session?.token))throw new Error(r.error?.message||'Sessão expirada. Entre novamente.');bearer=(r.data?.token||r.data?.session?.token);return bearer;}
async function api(url,options={}){await token();const res=await fetch(url,{...options,headers:{'Content-Type':'application/json','Authorization':'Bearer '+bearer,...(options.headers||{})}});const data=await res.json().catch(()=>({}));if(!res.ok)throw new Error(res.status===401?'Sua sessão não foi autorizada como administradora. Saia e entre novamente; se persistir, informe esta mensagem.':data.error||'Falha na operação ('+res.status+').');return data;}
async function showPanel(user){await api('/api/admin?kind=entries');$('login').classList.add('hidden');$('panel').classList.remove('hidden');$('signed-user').textContent=user?.email||'Administradora';loadAll();}
function showLogin(){$('panel').classList.add('hidden');$('login').classList.remove('hidden');}
const AUTH_ERRORS={'Invalid email or password':'E-mail ou senha incorretos.','Email not verified':'Confirme seu e-mail antes de entrar.','Too many requests':'Muitas tentativas. Aguarde alguns minutos e tente de novo.','Password too short':'A senha é curta demais.','Invalid token':'Link inválido ou expirado. Peça um novo link.','Failed to fetch':'Sem conexão com o servidor. Verifique sua internet.','Invalid origin':'O serviço de autenticação configurado no site não autorizou este domínio. Confira os domínios confiáveis na branch correspondente do Neon.'};
const authError=msg=>AUTH_ERRORS[msg]||Object.entries(AUTH_ERRORS).find(([k])=>String(msg).toLowerCase().includes(k.toLowerCase()))?.[1]||msg;
$('login-form').addEventListener('submit',async e=>{e.preventDefault();const btn=e.submitter;if(btn)btn.disabled=true;try{const r=await auth.signIn.email({email:$('email').value.trim(),password:$('password').value});if(r.error)throw new Error(r.error.message);await token();await showPanel(r.data?.user);}catch(err){await auth.signOut().catch(()=>{});bearer='';message('auth-message',authError(err.message),'error');}finally{if(btn)btn.disabled=false;}});
$('forgot').addEventListener('click',async()=>{$('forgot').disabled=true;message('auth-message','Solicitando link de recuperação…');try{const r=await auth.requestPasswordReset({email:$('email').value.trim(),redirectTo:'https://acervofeminista.org/senha.html'});if(r.error)throw new Error(r.error.message);message('auth-message','Se o endereço estiver cadastrado, será enviado um link seguro para definir ou redefinir a senha.','ok');}catch(err){message('auth-message',err.message==='Invalid redirectURL'?'O serviço de autenticação precisa autorizar o endereço de recuperação do Acervo.':authError(err.message),'error');}finally{$('forgot').disabled=false;}});
if(new URLSearchParams(location.search).has('reset'))$('reset-box').classList.remove('hidden');
$('reset-form').addEventListener('submit',async e=>{e.preventDefault();try{const t=new URLSearchParams(location.search).get('token');if(!t)throw new Error('Token ausente. Abra o link recebido por e-mail.');const r=await auth.resetPassword({newPassword:$('new-password').value,token:t});if(r.error)throw new Error(r.error.message);message('auth-message','Senha definida. Entre com seu e-mail e a nova senha.','ok');$('reset-box').classList.add('hidden');history.replaceState({},'',location.pathname);}catch(err){message('auth-message',authError(err.message),'error');}});
$('logout').addEventListener('click',async()=>{await auth.signOut();bearer='';showLogin();});
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));b.classList.add('active');['entries','articles','av','library','files','backups','donations','tribunes'].forEach(k=>$('tab-'+k).classList.toggle('hidden',k!==b.dataset.tab));}));
[['entries-list','Buscar verbetes e textos por título, seção ou chave…'],['articles-list','Buscar artigos por título, status ou slug…'],['av-list','Buscar produções audiovisuais…'],['lib-list','Buscar obras da biblioteca por título ou autora…'],['files-list','Buscar arquivos por nome…'],['backups-list','Buscar backups por nome ou data…']].forEach(([id,label])=>attachListSearch(id,{label}));
const loadInitiatives=initInitiativesAdmin({$,api,message});
let loadCatalog=null;
async function loadAll(){try{loadCatalog??=initCatalogAdmin({$,api,token,message,esc});}catch(e){message('panel-message',e.message,'error');return;}const labels=['Verbetes','Artigos','Arquivos','Backups','Catálogo','Doações, pastas e tribunas'];const results=await Promise.allSettled([loadEntries(),loadArticles(),loadFiles(),loadBackups(),loadCatalog(),loadInitiatives()]);const failed=results.map((r,i)=>r.status==='rejected'?labels[i]+': '+r.reason.message:null).filter(Boolean);if(failed.length)message('panel-message','Algumas seções não carregaram — '+failed.join(' · '),'error');}
let pendingEdit=new URLSearchParams(location.search).get('edit');
async function loadEntries(){const d=await api('/api/admin?kind=entries');if(pendingEdit){const key=pendingEdit;pendingEdit=null;const found=d.entries.find(x=>x.entry_key===key);if(found){editEntry(found);$('entry-form').scrollIntoView();}else{try{const raw=JSON.parse(localStorage.getItem('acervo_feminista_entries_v3')||'[]');const item=raw.find(x=>x.id===key);if(item)editEntry({entry_key:item.id,title:item.title,body:item.body,section:item.category,metadata:item});}catch{}}}const list=$('entries-list');list.innerHTML='';d.entries.forEach(x=>{const div=document.createElement('div');div.className='item';div.innerHTML='<div><strong>'+esc(x.title)+'</strong><small>'+esc(x.section)+' · '+esc(x.entry_key)+' · '+esc(x.metadata?.type||'entry')+'</small></div><div class="actions"><button class="btn light" data-edit="'+esc(x.entry_key)+'">Editar</button><button class="btn danger" data-delete="'+esc(x.entry_key)+'">Excluir</button></div>';list.appendChild(div);});list.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>editEntry(d.entries.find(x=>x.entry_key===b.dataset.edit)));list.querySelectorAll('[data-delete]').forEach(b=>b.onclick=async()=>{if(confirm('Excluir este registro? O histórico será preservado.')){await api('/api/admin',{method:'POST',body:JSON.stringify({action:'deleteEntry',entry_key:b.dataset.delete})});await loadEntries();}});}
function editEntry(x){entryMetadata=x?.metadata||{};$('entry-id').value=x?.id||'';$('entry-key').value=x?.entry_key||'';$('entry-key').readOnly=!!x;$('entry-title').value=x?.title||'';$('entry-section').value=x?.section||'';$('entry-body').value=x?.body||'';$('entry-type').value=x?.metadata?.type||'entry';$('entry-author').value=x?.metadata?.author||'';$('entry-year').value=x?.metadata?.year||'';$('entry-summary').value=x?.metadata?.summary||'';$('entry-axes').value=(x?.metadata?.axes||[]).join(', ');$('entry-selector').value=x?.metadata?.selector||'';$('entry-image').value=x?.metadata?.image||'';$('entry-image-alt').value=x?.metadata?.imageAlt||'';$('entry-image-status').textContent='';updateCoverPreview();$('entry-form-title').textContent=x?'Editar registro':'Novo registro';}
$('new-entry').onclick=()=>editEntry(null);$('clear-entry').onclick=()=>editEntry(null);
$('entry-form').addEventListener('submit',async e=>{e.preventDefault();try{await api('/api/admin',{method:'POST',body:JSON.stringify({action:'saveEntry',entry_key:$('entry-key').value.trim(),title:$('entry-title').value,section:$('entry-section').value,body:$('entry-body').value,metadata:{...entryMetadata,type:$('entry-type').value,author:$('entry-author').value,year:$('entry-year').value?Number($('entry-year').value):null,summary:$('entry-summary').value,axes:$('entry-axes').value.split(',').map(x=>x.trim()).filter(Boolean),selector:$('entry-selector').value,image:$('entry-image').value.trim(),imageAlt:$('entry-image-alt').value.trim()}})});message('panel-message','Registro salvo na nuvem.');await loadEntries();}catch(err){message('panel-message',err.message,'error');}});
$('import-local').onclick=async()=>{try{const raw=localStorage.getItem('acervo_feminista_entries_v3');const entries=raw?JSON.parse(raw):[];if(!entries.length)throw new Error('Não encontrei catálogo local. Abra primeiro o site público neste navegador.');if(!confirm('Importar '+entries.length+' registros do catálogo deste navegador para a nuvem?'))return;const d=await api('/api/admin',{method:'POST',body:JSON.stringify({action:'importEntries',entries})});message('panel-message',d.imported+' verbetes importados/atualizados.');await loadEntries();}catch(err){message('panel-message',err.message,'error');}};
async function loadArticles(){const d=await api('/api/admin?kind=articles');const list=$('articles-list');list.innerHTML='';d.articles.forEach(x=>{const div=document.createElement('div');div.className='item';div.innerHTML='<div><strong>'+esc(x.title)+'</strong><small>'+esc(x.status)+' · '+esc(x.slug)+'</small></div><div class="actions"><button class="btn light" data-edit="'+x.id+'">Editar</button><button class="btn danger" data-delete="'+x.id+'">Excluir</button></div>';list.appendChild(div);});list.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>editArticle(d.articles.find(x=>String(x.id)===b.dataset.edit)));list.querySelectorAll('[data-delete]').forEach(b=>b.onclick=async()=>{if(confirm('Excluir artigo?')){await api('/api/admin',{method:'POST',body:JSON.stringify({action:'deleteArticle',id:b.dataset.delete})});await loadArticles();}});}
function editArticle(x){$('article-id').value=x?.id||'';$('article-title').value=x?.title||'';$('article-slug').value=x?.slug||'';$('article-author').value=x?.author||'';$('article-year').value=x?.year||'';$('article-category').value=x?.category||'';$('article-excerpt').value=x?.excerpt||'';$('article-body').value=x?.body||'';$('article-status').value=x?.status||'draft';$('article-form-title').textContent=x?'Editar artigo':'Novo artigo';}
$('new-article').onclick=()=>editArticle(null);$('clear-article').onclick=()=>editArticle(null);
$('article-form').addEventListener('submit',async e=>{e.preventDefault();try{await api('/api/admin',{method:'POST',body:JSON.stringify({action:'saveArticle',id:$('article-id').value||null,title:$('article-title').value,slug:$('article-slug').value,author:$('article-author').value,year:$('article-year').value?Number($('article-year').value):null,category:$('article-category').value,excerpt:$('article-excerpt').value,body:$('article-body').value,status:$('article-status').value})});message('panel-message','Artigo salvo.');await loadArticles();}catch(err){message('panel-message',err.message,'error');}});
const IMAGE_TYPES=['image/jpeg','image/png','image/webp','image/gif','image/avif'];
const publicUrl=p=>'/api/media?p='+encodeURIComponent(p);
const isPublicImage=x=>x.storage_key.startsWith('media/public/')&&IMAGE_TYPES.includes(x.content_type);
let allFiles=[];let fileFilter='all';let selectedFiles=[];
function safeName(name){return name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9._-]+/g,'-').replace(/-+/g,'-').toLowerCase()||'arquivo';}
let uploading = false;
const queueErrors = new Map();
const pendingRegistration = new WeakMap();
async function uploadOne(f,{makePublic,alt,onUploadProgress}) {
  const contentType = validateUpload(f);
  const pub = makePublic && IMAGE_TYPES.includes(contentType);
  const prefix = pub ? 'media/public/' : 'media/';
  let blob = pendingRegistration.get(f);
  if (!blob || !blob.pathname.startsWith(prefix) || (!pub && blob.pathname.startsWith('media/public/'))) {
    blob = await upload(prefix + safeName(f.name), f, {
      access:'private', contentType, clientPayload:JSON.stringify({contentType}), multipart:f.size > 50 * 1024 * 1024,
      handleUploadUrl:'/api/upload-token', headers:{Authorization:'Bearer '+await token()}, onUploadProgress,
    });
    pendingRegistration.set(f, blob);
  }
  await api('/api/admin',{method:'POST',body:JSON.stringify({action:'registerFile',pathname:blob.pathname,name:f.name,alt})});
  pendingRegistration.delete(f);
  return {pathname:blob.pathname,url:pub?publicUrl(blob.pathname):null};
}
function renderQueue() {
  const q = $('upload-queue'); q.replaceChildren();
  selectedFiles.forEach(f => {
    const fig = document.createElement('figure');
    if (fileType(f).startsWith('image/')) {
      const img = document.createElement('img'); const url = URL.createObjectURL(f);
      img.src = url; img.alt = ''; img.onload = img.onerror = () => URL.revokeObjectURL(url); fig.append(img);
    } else {
      const d = document.createElement('div'); d.className = 'doc'; d.textContent = (f.name.split('.').pop() || 'Arquivo').toUpperCase(); fig.append(d);
    }
    const c = document.createElement('figcaption'); c.textContent = f.name;
    const size = document.createElement('small'); size.textContent = formatBytes(f.size);
    fig.append(c, size);
    if (queueErrors.has(f)) { const error = document.createElement('small'); error.textContent = queueErrors.get(f); error.className = 'status error'; fig.append(error); }
    const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'btn light'; remove.textContent = 'Remover';
    remove.disabled = uploading; remove.setAttribute('aria-label', 'Remover ' + f.name);
    remove.onclick = () => { selectedFiles = selectedFiles.filter(item => item !== f); queueErrors.delete(f); renderQueue(); };
    fig.append(remove); q.append(fig);
  });
  $('upload-files').textContent = queueErrors.size ? 'Tentar enviar arquivos pendentes' : `Enviar arquivos selecionados (${selectedFiles.length})`;
}
function addFiles(files) {
  if (uploading) return;
  const valid = []; const errors = [];
  for (const f of files) { try { validateUpload(f); valid.push(f); } catch (err) { errors.push(`${f.name}: ${err.message}`); } }
  selectedFiles = mergeFiles(selectedFiles, valid); renderQueue();
  if (errors.length) message('upload-progress', errors.join(' · '), 'error');
}
$('file-input').addEventListener('change', () => { addFiles($('file-input').files); $('file-input').value = ''; });
const dz = $('dropzone');
['dragenter','dragover'].forEach(t => dz.addEventListener(t,e => { e.preventDefault(); dz.classList.add('over'); }));
['dragleave','drop'].forEach(t => dz.addEventListener(t,e => { e.preventDefault(); dz.classList.remove('over'); }));
dz.addEventListener('drop', e => addFiles(e.dataTransfer.files));
async function openPrivate(x){try{const w=window.open('','_blank');const res=await fetch('/api/file?pathname='+encodeURIComponent(x.storage_key),{headers:{Authorization:'Bearer '+await token()}});if(!res.ok)throw new Error('Arquivo indisponível.');const url=URL.createObjectURL(await res.blob());if(w)w.location=url;else location.href=url;}catch(err){message('panel-message',err.message,'error');}}
function tile(x,{pick}={}){const pub=isPublicImage(x);const div=document.createElement('div');div.className='tile';const thumb=document.createElement('div');thumb.className='thumb';if(pub){const img=document.createElement('img');img.src=publicUrl(x.storage_key);img.alt=x.alt_text||'';img.loading='lazy';thumb.append(img);}else thumb.textContent=(x.content_type||'arquivo').split('/').pop().toUpperCase();const meta=document.createElement('div');meta.className='meta';meta.innerHTML='<strong title="'+esc(x.original_filename)+'">'+esc(x.original_filename)+'</strong><small>'+Math.round((x.size_bytes||0)/1024)+' KB · '+new Date(x.uploaded_at).toLocaleDateString('pt-BR')+'</small><span class="badge'+(pub?'':' private')+'">'+(pub?'Pública':'Privado')+'</span>';const actions=document.createElement('div');actions.className='actions';const btn=(label,fn,cls='light')=>{const b=document.createElement('button');b.type='button';b.className='btn '+cls;b.textContent=label;b.onclick=fn;actions.append(b);};
 if(pick){btn('Usar esta',()=>pick(x),'pink');}else{if(pub){btn('Copiar link',async()=>{await navigator.clipboard.writeText(location.origin+publicUrl(x.storage_key));message('panel-message','Link da imagem copiado.');});btn('Usar como capa',()=>{setCover(publicUrl(x.storage_key),x.alt_text);document.querySelector('[data-tab="entries"]').click();$('entry-image').scrollIntoView({block:'center'});message('panel-message','Imagem aplicada ao registro em edição. Lembre de salvar.');});}else btn('Abrir',()=>openPrivate(x));btn('Excluir',async()=>{if(!confirm('Excluir "'+x.original_filename+'"? Se a imagem estiver em uso no site, ela deixará de aparecer.'))return;try{await api('/api/admin',{method:'POST',body:JSON.stringify({action:'deleteFile',pathname:x.storage_key})});await loadFiles();}catch(err){message('panel-message',err.message,'error');}},'danger');}
 div.append(thumb,meta,actions);return div;}
function renderFiles(){const list=$('files-list');list.replaceChildren();const items=allFiles.filter(x=>fileFilter==='all'||(fileFilter==='public')===isPublicImage(x));if(!items.length){const p=document.createElement('p');p.className='muted';p.textContent='Nenhum arquivo aqui ainda.';list.append(p);}items.forEach(x=>list.append(tile(x)));}
document.querySelectorAll('.filter').forEach(b=>b.onclick=()=>{document.querySelectorAll('.filter').forEach(x=>x.classList.toggle('active',x===b));fileFilter=b.dataset.filter;renderFiles();});
async function loadFiles(){const d=await api('/api/admin?kind=files');allFiles=d.files;renderFiles();}
$('upload-files').onclick = async () => {
  if (uploading) return;
  const files = [...selectedFiles];
  if (!files.length) return message('upload-progress','Selecione ao menos um arquivo.','error');
  uploading = true;
  const controls = ['upload-files', 'file-input', 'upload-public', 'upload-alt'].map($);
  controls.forEach(control => { control.disabled = true; });
  const makePublic = $('upload-public').checked, alt = $('upload-alt').value.trim();
  const meter = $('upload-meter'); meter.classList.remove('hidden');
  let done = 0;
  try {
    renderQueue();
    for (const [i, f] of files.entries()) {
      meter.value = 0; queueErrors.delete(f);
      const label = `Arquivo ${i + 1} de ${files.length}: ${f.name}`;
      message('upload-progress', label + ' — preparando…', 'info');
      try {
        await uploadOne(f, { makePublic, alt, onUploadProgress({percentage}) {
          meter.value = percentage;
          message('upload-progress', label + ` — ${Math.round(percentage)}%` + (percentage >= 100 ? ' — finalizando registro…' : ''), 'info');
        } });
        done++;
        selectedFiles = selectedFiles.filter(item => item !== f);
      } catch (err) { queueErrors.set(f, err.message); }
      renderQueue();
    }
    message('upload-progress', `${done} de ${files.length} arquivo(s) enviado(s).` + (selectedFiles.length ? ' Os arquivos com falha continuam na fila; tente novamente.' : ''), selectedFiles.length ? 'error' : 'ok');
    if (!selectedFiles.length) $('upload-alt').value = '';
    try { await loadFiles(); } catch (err) { message('panel-message', 'Envio processado, mas não foi possível atualizar a galeria: ' + err.message, 'error'); }
  } finally {
    uploading = false; controls.forEach(control => { control.disabled = false; });
    meter.classList.add('hidden'); renderQueue();
  }
};
function setCover(url,alt){$('entry-image').value=url||'';if(alt!==undefined&&!$('entry-image-alt').value)$('entry-image-alt').value=alt||'';updateCoverPreview();}
function updateCoverPreview(){const url=$('entry-image').value.trim();const img=$('entry-image-preview');img.classList.toggle('hidden',!url);if(url)img.src=url;else img.removeAttribute('src');}
$('entry-image').addEventListener('input',updateCoverPreview);
$('entry-image-clear').onclick=()=>{setCover('');$('entry-image-alt').value='';};
$('entry-image-file').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;$('entry-image-status').textContent='Enviando '+f.name+'…';try{const r=await uploadOne(f,{makePublic:true,alt:$('entry-image-alt').value.trim()});setCover(r.url);$('entry-image-status').textContent='Imagem enviada. Salve o registro para publicar.';loadFiles();}catch(err){$('entry-image-status').textContent=err.message;}finally{e.target.value='';}});
$('entry-image-gallery').onclick=async()=>{const dlg=$('gallery-dialog');const box=$('gallery-picker');box.replaceChildren();try{await loadFiles();}catch{}const imgs=allFiles.filter(isPublicImage);if(!imgs.length){const p=document.createElement('p');p.className='muted';p.textContent='Nenhuma imagem pública ainda. Envie uma na aba Arquivos ou pelo botão "Enviar imagem".';box.append(p);}imgs.forEach(x=>box.append(tile(x,{pick:y=>{setCover(publicUrl(y.storage_key),y.alt_text);dlg.close();}})));dlg.showModal();};
$('gallery-close').onclick=()=>$('gallery-dialog').close();
async function loadBackups(){const d=await api('/api/backup');const list=$('backups-list');list.innerHTML='';d.backups.forEach(x=>{const div=document.createElement('div');div.className='item';div.innerHTML='<div><strong>'+esc(x.pathname)+'</strong><small>'+new Date(x.uploadedAt).toLocaleString('pt-BR')+' · '+Math.round((x.size||0)/1024)+' KB</small></div><button class="btn danger" data-restore="'+esc(x.pathname)+'">Restaurar</button>';list.appendChild(div);});list.querySelectorAll('[data-restore]').forEach(b=>b.onclick=async()=>{if(!confirm('A restauração substituirá artigos, verbetes, textos e histórico atuais pelos dados do backup. Deseja continuar?'))return;try{await api('/api/restore',{method:'POST',body:JSON.stringify({pathname:b.dataset.restore})});message('panel-message','Backup restaurado.');await loadAll();}catch(err){message('panel-message',err.message,'error');}});}
$('create-backup').onclick=async()=>{try{message('panel-message','Criando cópia do banco e dos arquivos…');await api('/api/backup',{method:'POST',body:'{}'});message('panel-message','Backup criado com sucesso.');await loadBackups();}catch(err){message('panel-message',err.message,'error');}};
try{const session=await auth.getSession();if(session.data?.user){await token();await showPanel(session.data.user);}}catch(e){}
