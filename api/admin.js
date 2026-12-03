import { head, del } from '@vercel/blob';
import { sql, requireAdmin } from '../lib/auth.js';
const send=(res,status,data)=>res.status(status).json(data);
export default async function handler(req,res){
 if(req.method==='OPTIONS')return res.status(204).end();const user=await requireAdmin(req);if(!user)return send(res,401,{error:'Acesso administrativo não autorizado.'});
 try{
  if(req.method==='GET'){
   if(req.query.kind==='entries')return send(res,200,{entries:await sql`SELECT id,entry_key,title,body,section,metadata,updated_at FROM public.content_entries WHERE COALESCE(metadata->>'type','entry') NOT IN ('discussion-topic','discussion-comment','audiovisual') ORDER BY updated_at DESC`});
   if(req.query.kind==='articles')return send(res,200,{articles:await sql`SELECT * FROM public.articles ORDER BY updated_at DESC`});
   if(req.query.kind==='files')return send(res,200,{files:await sql`SELECT * FROM public.media_assets ORDER BY uploaded_at DESC`});
   return send(res,400,{error:'Tipo de consulta inválido.'});
  }
  if(req.method!=='POST')return send(res,405,{error:'Método não permitido.'});const b=req.body||{};
  if(b.action==='registerFile'){
   const pathname=String(b.pathname||'');if(!pathname.startsWith('media/')||pathname.includes('..'))return send(res,400,{error:'Caminho inválido.'});
   const info=await head(pathname);
   await sql`INSERT INTO public.media_assets(storage_key,original_filename,content_type,size_bytes,alt_text) VALUES(${pathname},${String(b.name||pathname.split('/').pop()).slice(0,255)},${info.contentType||'application/octet-stream'},${info.size||0},${String(b.alt||'').slice(0,500)}) ON CONFLICT(storage_key) DO UPDATE SET alt_text=COALESCE(NULLIF(EXCLUDED.alt_text,''),media_assets.alt_text)`;
   return send(res,200,{ok:true,contentType:info.contentType});
  }
  if(b.action==='deleteFile'){
   const pathname=String(b.pathname||'');if(!pathname.startsWith('media/'))return send(res,400,{error:'Caminho inválido.'});
   await del(pathname).catch(e=>console.error('blob_delete_failed',e.message));
   await sql`DELETE FROM public.media_assets WHERE storage_key=${pathname}`;
   return send(res,200,{ok:true});
  }
  if(b.action==='saveAudiovisual'){
   const it=b.item||{};const title=String(it.title||'').trim().slice(0,300);const url=String(it.url||'').trim().slice(0,2000);
   const okUrl=v=>{try{const u=new URL(v);return u.protocol==='https:'||u.protocol==='http:'}catch{return false}};
   const okAsset=v=>!v||v.startsWith('/')&&!v.startsWith('//')||okUrl(v);
   const poster=String(it.poster||'').trim().slice(0,2000);const subtitle=String(it.subtitle||'').trim().slice(0,2000);
   if(!title||!okUrl(url))return send(res,400,{error:'Informe um título e um link de vídeo válido.'});
   if(!okAsset(poster)||!okAsset(subtitle))return send(res,400,{error:'Link de pôster ou legenda inválido.'});
   const CATS=['Filme / Curta','Documentário','Entrevista / Debate','Aula / Conferência','Memória / Registro histórico'];
   const category=CATS.includes(it.category)?it.category:'Filme / Curta';
   const key=typeof it.key==='string'&&/^av-[a-f0-9-]{36}$/.test(it.key)?it.key:'av-'+crypto.randomUUID();
   const metadata={type:'audiovisual',url,poster,subtitle};
   await sql`INSERT INTO public.content_entries(entry_key,title,body,section,metadata,updated_at) VALUES(${key},${title},${String(it.description||'').slice(0,4000)},${category},${JSON.stringify(metadata)}::jsonb,now()) ON CONFLICT(entry_key) DO UPDATE SET title=EXCLUDED.title,body=EXCLUDED.body,section=EXCLUDED.section,metadata=EXCLUDED.metadata,updated_at=now()`;
   return send(res,200,{ok:true,key});
  }
  if(b.action==='deleteAudiovisual'){
   const key=String(b.key||'');if(!/^av-[a-f0-9-]{36}$/.test(key))return send(res,400,{error:'Item inválido.'});
   await sql`DELETE FROM public.content_entries WHERE entry_key=${key} AND metadata->>'type'='audiovisual'`;
   return send(res,200,{ok:true});
  }
  if(b.action==='importEntries'){
   if(!Array.isArray(b.entries))return send(res,400,{error:'Lista inválida.'});let imported=0;
   for(const e of b.entries){if(!e?.id||!e?.title)continue;const metadata={...e,type:'entry'};const old=await sql`SELECT id FROM public.content_entries WHERE entry_key=${String(e.id)} LIMIT 1`;
    if(old[0]){const n=await sql`SELECT COALESCE(MAX(revision_number),0)+1 AS n FROM public.revision_history WHERE entity_type='content_entry' AND entity_id=${old[0].id}`;await sql`INSERT INTO public.revision_history(entity_type,entity_id,revision_number,snapshot,changed_by,change_note) SELECT 'content_entry',id,${n[0].n},to_jsonb(content_entries),${user.email},'Importação/atualização do catálogo local' FROM public.content_entries WHERE id=${old[0].id}`;}
    await sql`INSERT INTO public.content_entries(entry_key,title,body,section,metadata,updated_at) VALUES(${String(e.id)},${String(e.title)},${String(e.body||'')},${String(e.category||'')},${JSON.stringify(metadata)}::jsonb,now()) ON CONFLICT(entry_key) DO UPDATE SET title=EXCLUDED.title,body=EXCLUDED.body,section=EXCLUDED.section,metadata=EXCLUDED.metadata,updated_at=now()`;imported++;
   }return send(res,200,{imported});
  }
  if(b.action==='saveEntry'){
   if(!b.entry_key||!b.title)return send(res,400,{error:'Chave e título são obrigatórios.'});
   const old=await sql`SELECT * FROM public.content_entries WHERE entry_key=${b.entry_key} LIMIT 1`;
   if(old[0]){const n=await sql`SELECT COALESCE(MAX(revision_number),0)+1 AS n FROM public.revision_history WHERE entity_type='content_entry' AND entity_id=${old[0].id}`;await sql`INSERT INTO public.revision_history(entity_type,entity_id,revision_number,snapshot,changed_by,change_note) VALUES('content_entry',${old[0].id},${n[0].n},${JSON.stringify(old[0])}::jsonb,${user.email},'Edição pelo painel administrativo')`;}
   const m={...(b.metadata||{}),type:b.metadata?.type||'entry'};await sql`INSERT INTO public.content_entries(entry_key,title,body,section,metadata,updated_at) VALUES(${b.entry_key},${b.title},${b.body||''},${b.section||''},${JSON.stringify(m)}::jsonb,now()) ON CONFLICT(entry_key) DO UPDATE SET title=EXCLUDED.title,body=EXCLUDED.body,section=EXCLUDED.section,metadata=EXCLUDED.metadata,updated_at=now()`;return send(res,200,{ok:true});
  }
  if(b.action==='deleteEntry'){
   const old=await sql`SELECT * FROM public.content_entries WHERE entry_key=${b.entry_key} LIMIT 1`;if(!old[0])return send(res,404,{error:'Registro não encontrado.'});const n=await sql`SELECT COALESCE(MAX(revision_number),0)+1 AS n FROM public.revision_history WHERE entity_type='content_entry' AND entity_id=${old[0].id}`;await sql`INSERT INTO public.revision_history(entity_type,entity_id,revision_number,snapshot,changed_by,change_note) VALUES('content_entry',${old[0].id},${n[0].n},${JSON.stringify(old[0])}::jsonb,${user.email},'Exclusão pelo painel administrativo')`;await sql`DELETE FROM public.content_entries WHERE entry_key=${b.entry_key}`;return send(res,200,{ok:true});
  }
  if(b.action==='saveArticle'){
   if(!b.title||!b.slug)return send(res,400,{error:'Título e slug são obrigatórios.'});
   if(b.id){const old=await sql`SELECT * FROM public.articles WHERE id=${b.id} LIMIT 1`;if(old[0]){const n=await sql`SELECT COALESCE(MAX(revision_number),0)+1 AS n FROM public.revision_history WHERE entity_type='article' AND entity_id=${old[0].id}`;await sql`INSERT INTO public.revision_history(entity_type,entity_id,revision_number,snapshot,changed_by,change_note) VALUES('article',${old[0].id},${n[0].n},${JSON.stringify(old[0])}::jsonb,${user.email},'Edição pelo painel administrativo')`;}
    await sql`UPDATE public.articles SET slug=${b.slug},title=${b.title},excerpt=${b.excerpt||''},body=${b.body||''},category=${b.category||''},author=${b.author||''},year=${b.year||null},status=${b.status||'draft'},updated_at=now(),published_at=CASE WHEN ${b.status||'draft'}='published' THEN COALESCE(published_at,now()) ELSE published_at END WHERE id=${b.id}`;
   }else{await sql`INSERT INTO public.articles(slug,title,excerpt,body,category,author,year,status,published_at) VALUES(${b.slug},${b.title},${b.excerpt||''},${b.body||''},${b.category||''},${b.author||''},${b.year||null},${b.status||'draft'},CASE WHEN ${b.status||'draft'}='published' THEN now() ELSE NULL END)`;}
   return send(res,200,{ok:true});
  }
  if(b.action==='deleteArticle'){
   const old=await sql`SELECT * FROM public.articles WHERE id=${b.id} LIMIT 1`;if(!old[0])return send(res,404,{error:'Artigo não encontrado.'});const n=await sql`SELECT COALESCE(MAX(revision_number),0)+1 AS n FROM public.revision_history WHERE entity_type='article' AND entity_id=${old[0].id}`;await sql`INSERT INTO public.revision_history(entity_type,entity_id,revision_number,snapshot,changed_by,change_note) VALUES('article',${old[0].id},${n[0].n},${JSON.stringify(old[0])}::jsonb,${user.email},'Exclusão pelo painel administrativo')`;await sql`DELETE FROM public.articles WHERE id=${b.id}`;return send(res,200,{ok:true});
  }
  return send(res,400,{error:'Ação inválida.'});
 }catch(e){console.error(e);return send(res,500,{error:'Erro interno ao salvar dados.'});}
}
