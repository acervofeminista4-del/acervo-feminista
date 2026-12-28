import { head, del } from '@vercel/blob';
import { sql, requireAdmin } from '../lib/auth.js';
import { mirrorBlob, deleteMirror } from '../lib/mirror.js';
import { saveAudiovisual, saveLibraryItem, deleteTyped, mapAudiovisual, mapLibrary } from '../lib/catalog.js';
const send=(res,status,data)=>res.status(status).json(data);
export default async function handler(req,res){
 if(req.method==='OPTIONS')return res.status(204).end();const user=await requireAdmin(req);if(req.method==='GET'&&req.query.kind==='whoami')return send(res,200,{admin:!!user});if(!user)return send(res,401,{error:'Acesso administrativo não autorizado.'});
 try{
  if(req.method==='GET'){
   if(req.query.kind==='entries')return send(res,200,{entries:await sql`SELECT id,entry_key,title,body,section,metadata,updated_at FROM public.content_entries WHERE COALESCE(metadata->>'type','entry') NOT IN ('tribune','donation-settings','library-folder','discussion-topic','discussion-comment','audiovisual','library') ORDER BY updated_at DESC`});
   if(req.query.kind==='articles')return send(res,200,{articles:await sql`SELECT * FROM public.articles ORDER BY updated_at DESC`});
   if(req.query.kind==='audiovisual')return send(res,200,{items:(await sql`SELECT entry_key,title,body,section,metadata FROM public.content_entries WHERE metadata->>'type'='audiovisual' ORDER BY updated_at DESC`).map(mapAudiovisual)});
   if(req.query.kind==='library')return send(res,200,{items:(await sql`SELECT entry_key,title,body,section,metadata FROM public.content_entries WHERE metadata->>'type'='library' ORDER BY updated_at DESC`).map(mapLibrary)});
   if(req.query.kind==='files')return send(res,200,{files:await sql`SELECT * FROM public.media_assets ORDER BY uploaded_at DESC`});
   return send(res,400,{error:'Tipo de consulta inválido.'});
  }
  if(req.method!=='POST')return send(res,405,{error:'Método não permitido.'});const b=req.body||{};
  if(b.action==='registerFile'){
   const pathname=String(b.pathname||'');if(!pathname.startsWith('media/')||pathname.includes('..'))return send(res,400,{error:'Caminho inválido.'});
   const info=await head(pathname);
   await sql`INSERT INTO public.media_assets(storage_key,original_filename,content_type,size_bytes,alt_text) VALUES(${pathname},${String(b.name||pathname.split('/').pop()).slice(0,255)},${info.contentType||'application/octet-stream'},${info.size||0},${String(b.alt||'').slice(0,500)}) ON CONFLICT(storage_key) DO UPDATE SET alt_text=COALESCE(NULLIF(EXCLUDED.alt_text,''),media_assets.alt_text)`;
   const mirror=await mirrorBlob(pathname,info.contentType,info.size);
   return send(res,200,{ok:true,contentType:info.contentType,mirrored:mirror.mirrored});
  }
  if(b.action==='deleteFile'){
   const pathname=String(b.pathname||'');if(!pathname.startsWith('media/'))return send(res,400,{error:'Caminho inválido.'});
   await del(pathname).catch(e=>console.error('blob_delete_failed',e.message));
   await deleteMirror(pathname);
   await sql`DELETE FROM public.media_assets WHERE storage_key=${pathname}`;
   return send(res,200,{ok:true});
  }
  if(b.action==='saveAudiovisual'){const r=await saveAudiovisual(b.item);return send(res,r.error?400:200,r);}
  if(b.action==='deleteAudiovisual'){const r=await deleteTyped(b.key,'av','audiovisual');return send(res,r.error?400:200,r);}
  if(b.action==='saveLibrary'){const r=await saveLibraryItem(b.item);return send(res,r.error?400:200,r);}
  if(b.action==='deleteLibrary'){const r=await deleteTyped(b.key,'lib','library');return send(res,r.error?400:200,r);}
  if(b.action==='importEntries'){
   if(!Array.isArray(b.entries))return send(res,400,{error:'Lista inválida.'});if(b.entries.length>500)return send(res,400,{error:'Importe no máximo 500 registros por vez.'});let imported=0;
   for(const e of b.entries){if(!e?.id||!e?.title)continue;const metadata={...e,type:'entry'};const old=await sql`SELECT id FROM public.content_entries WHERE entry_key=${String(e.id)} LIMIT 1`;
    if(old[0]){const n=await sql`SELECT COALESCE(MAX(revision_number),0)+1 AS n FROM public.revision_history WHERE entity_type='content_entry' AND entity_id=${old[0].id}`;await sql`INSERT INTO public.revision_history(entity_type,entity_id,revision_number,snapshot,changed_by,change_note) SELECT 'content_entry',id,${n[0].n},to_jsonb(content_entries),${user.email},'Importação/atualização do catálogo local' FROM public.content_entries WHERE id=${old[0].id}`;}
    await sql`INSERT INTO public.content_entries(entry_key,title,body,section,metadata,updated_at) VALUES(${String(e.id)},${String(e.title)},${String(e.body||'')},${String(e.category||'')},${JSON.stringify(metadata)}::jsonb,now()) ON CONFLICT(entry_key) DO UPDATE SET title=EXCLUDED.title,body=EXCLUDED.body,section=EXCLUDED.section,metadata=EXCLUDED.metadata,updated_at=now()`;imported++;
   }return send(res,200,{imported});
  }
  if(b.action==='saveEntry'){
   if(!b.entry_key||!b.title)return send(res,400,{error:'Chave e título são obrigatórios.'});
   if(String(b.entry_key).length>200||String(b.title).length>300)return send(res,400,{error:'Chave (máx. 200) ou título (máx. 300 caracteres) longo demais.'});
   const old=await sql`SELECT * FROM public.content_entries WHERE entry_key=${b.entry_key} LIMIT 1`;
   if(old[0]){const n=await sql`SELECT COALESCE(MAX(revision_number),0)+1 AS n FROM public.revision_history WHERE entity_type='content_entry' AND entity_id=${old[0].id}`;await sql`INSERT INTO public.revision_history(entity_type,entity_id,revision_number,snapshot,changed_by,change_note) VALUES('content_entry',${old[0].id},${n[0].n},${JSON.stringify(old[0])}::jsonb,${user.email},'Edição pelo painel administrativo')`;}
   const m={...(b.metadata||{}),type:b.metadata?.type||'entry'};await sql`INSERT INTO public.content_entries(entry_key,title,body,section,metadata,updated_at) VALUES(${b.entry_key},${b.title},${b.body||''},${b.section||''},${JSON.stringify(m)}::jsonb,now()) ON CONFLICT(entry_key) DO UPDATE SET title=EXCLUDED.title,body=EXCLUDED.body,section=EXCLUDED.section,metadata=EXCLUDED.metadata,updated_at=now()`;return send(res,200,{ok:true});
  }
  if(b.action==='deleteEntry'){
   const old=await sql`SELECT * FROM public.content_entries WHERE entry_key=${b.entry_key} LIMIT 1`;if(!old[0])return send(res,404,{error:'Registro não encontrado.'});const n=await sql`SELECT COALESCE(MAX(revision_number),0)+1 AS n FROM public.revision_history WHERE entity_type='content_entry' AND entity_id=${old[0].id}`;await sql`INSERT INTO public.revision_history(entity_type,entity_id,revision_number,snapshot,changed_by,change_note) VALUES('content_entry',${old[0].id},${n[0].n},${JSON.stringify(old[0])}::jsonb,${user.email},'Exclusão pelo painel administrativo')`;await sql`DELETE FROM public.content_entries WHERE entry_key=${b.entry_key}`;return send(res,200,{ok:true});
  }
  if(b.action==='saveArticle'){
   if(!b.title||!b.slug)return send(res,400,{error:'Título e slug são obrigatórios.'});
   if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(b.slug))||String(b.slug).length>160)return send(res,400,{error:'O slug deve ter apenas letras minúsculas sem acento, números e hífens (ex.: greve-de-mulheres).'});
   if(String(b.title).length>300)return send(res,400,{error:'O título pode ter no máximo 300 caracteres.'});
   if(b.status&&!['draft','published'].includes(b.status))return send(res,400,{error:'Status inválido.'});
   if(b.year!=null&&b.year!==''&&(!Number.isInteger(Number(b.year))||Number(b.year)<0||Number(b.year)>2100))return send(res,400,{error:'Ano inválido.'});
   if(b.id){const old=await sql`SELECT * FROM public.articles WHERE id=${b.id} LIMIT 1`;if(old[0]){const n=await sql`SELECT COALESCE(MAX(revision_number),0)+1 AS n FROM public.revision_history WHERE entity_type='article' AND entity_id=${old[0].id}`;await sql`INSERT INTO public.revision_history(entity_type,entity_id,revision_number,snapshot,changed_by,change_note) VALUES('article',${old[0].id},${n[0].n},${JSON.stringify(old[0])}::jsonb,${user.email},'Edição pelo painel administrativo')`;}
    await sql`UPDATE public.articles SET slug=${b.slug},title=${b.title},excerpt=${b.excerpt||''},body=${b.body||''},category=${b.category||''},author=${b.author||''},year=${b.year||null},status=${b.status||'draft'},updated_at=now(),published_at=CASE WHEN ${b.status||'draft'}='published' THEN COALESCE(published_at,now()) ELSE published_at END WHERE id=${b.id}`;
   }else{await sql`INSERT INTO public.articles(slug,title,excerpt,body,category,author,year,status,published_at) VALUES(${b.slug},${b.title},${b.excerpt||''},${b.body||''},${b.category||''},${b.author||''},${b.year||null},${b.status||'draft'},CASE WHEN ${b.status||'draft'}='published' THEN now() ELSE NULL END)`;}
   return send(res,200,{ok:true});
  }
  if(b.action==='deleteArticle'){
   const old=await sql`SELECT * FROM public.articles WHERE id=${b.id} LIMIT 1`;if(!old[0])return send(res,404,{error:'Artigo não encontrado.'});const n=await sql`SELECT COALESCE(MAX(revision_number),0)+1 AS n FROM public.revision_history WHERE entity_type='article' AND entity_id=${old[0].id}`;await sql`INSERT INTO public.revision_history(entity_type,entity_id,revision_number,snapshot,changed_by,change_note) VALUES('article',${old[0].id},${n[0].n},${JSON.stringify(old[0])}::jsonb,${user.email},'Exclusão pelo painel administrativo')`;await sql`DELETE FROM public.articles WHERE id=${b.id}`;return send(res,200,{ok:true});
  }
  return send(res,400,{error:'Ação inválida.'});
 }catch(e){console.error(e);if(e?.code==='23505')return send(res,409,{error:'Já existe um registro com este slug ou chave. Escolha outro.'});return send(res,500,{error:'Erro interno ao salvar dados.'});}
}
