import {randomUUID} from 'node:crypto';
import {Readable} from 'node:stream';
import {put,get,del} from '@vercel/blob';
import {sql,requireUser,requireAdmin} from '../lib/auth.js';

const MAX_IMAGES=4;
const MAX_IMAGE_BYTES=0.75*1024*1024;
const SIGNATURES={'image/jpeg':[[0xff,0xd8,0xff]],'image/png':[[0x89,0x50,0x4e,0x47]],'image/gif':[[0x47,0x49,0x46,0x38]],'image/webp':[[0x52,0x49,0x46,0x46]]};
const EXT={'image/jpeg':'jpg','image/png':'png','image/gif':'gif','image/webp':'webp'};
const REACTIONS=['apoio','ideia','forca'];

function summarizeReactions(raw,userId){
 const out={};
 for(const key of REACTIONS){const ids=Array.isArray(raw?.[key])?raw[key]:[];if(ids.length)out[key]={count:ids.length,mine:ids.includes(userId)};}
 return out;
}

function detectType(buf){for(const [type,sigs] of Object.entries(SIGNATURES)){if(sigs.some(s=>s.every((b,i)=>buf[i]===b))){if(type==='image/webp'&&buf.subarray(8,12).toString('ascii')!=='WEBP')continue;return type;}}return null;}

function parseImages(list){
 if(list==null)return [];
 if(!Array.isArray(list)||list.length>MAX_IMAGES)throw new Error(`Envie no máximo ${MAX_IMAGES} imagens por mensagem.`);
 return list.map(item=>{
  const m=/^data:image\/[a-z+]+;base64,([A-Za-z0-9+/=]+)$/.exec(String(item?.data||''));
  if(!m)throw new Error('Imagem inválida.');
  const buf=Buffer.from(m[1],'base64');
  if(!buf.length||buf.length>MAX_IMAGE_BYTES)throw new Error('Cada imagem deve ter até 750 KB.');
  const type=detectType(buf);
  if(!type)throw new Error('Use imagens JPG, PNG, WebP ou GIF.');
  return {buf,type,alt:String(item?.alt||'').trim().slice(0,300)};
 });
}

async function serveImage(req,res){
 const id=typeof req.query.image==='string'?req.query.image:'';
 const index=Number.parseInt(String(req.query.i||'0'),10);
 const rows=await sql`SELECT metadata FROM public.content_entries WHERE entry_key=${id} AND metadata->>'type' IN ('discussion-topic','discussion-comment') LIMIT 1`;
 const meta=rows[0]?.metadata;const img=meta?.images?.[index];
 if(!img?.pathname?.startsWith('media/discussions/'))return res.status(404).end();
 const approved=meta.status==='approved';
 if(!approved){const user=await requireUser(req);if(!user)return res.status(404).end();if(meta.authorId!==user.id&&!await requireAdmin(req))return res.status(404).end();}
 const blob=await get(img.pathname,{access:'private'});if(!blob)return res.status(404).end();
 res.setHeader('Content-Type',img.contentType);
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Content-Security-Policy',"default-src 'none'; sandbox");
 res.setHeader('Content-Disposition','inline');
 res.setHeader('Cache-Control',approved?'public, max-age=300, s-maxage=300':'private, no-store');
 Readable.fromWeb(blob.stream).pipe(res);
}

export default async function handler(req,res){try{
 if(req.method==='GET'&&req.query?.image)return await serveImage(req,res);
 res.setHeader('Cache-Control','no-store');
 if(req.method==='GET'){
  const user=await requireUser(req);if(!user)return res.status(401).json({error:'Entre para participar das discussões.'});
  const admin=await requireAdmin(req);
  const rows=await sql`SELECT entry_key AS id,title,body,metadata,updated_at FROM public.content_entries WHERE metadata->>'type' IN ('discussion-topic','discussion-comment') AND (metadata->>'status'='approved' OR metadata->>'authorId'=${user.id} OR ${!!admin}) ORDER BY updated_at DESC LIMIT 300`;
  return res.status(200).json({items:rows.map(r=>({id:r.id,title:r.title,body:r.body,type:r.metadata.type,status:r.metadata.status,parentId:r.metadata.parentId||'',replyTo:r.metadata.replyTo||'',pinned:!!r.metadata.pinned,mine:r.metadata.authorId===user.id,reactions:summarizeReactions(r.metadata.reactions,user.id),author:r.metadata.authorName||'Participante',images:(r.metadata.images||[]).map(i=>({alt:i.alt||''})),updatedAt:r.updated_at})),moderator:!!admin});
 }
 if(req.method!=='POST')return res.status(405).end();const user=await requireUser(req);if(!user)return res.status(401).json({error:'Login obrigatório.'});const b=req.body||{};
 if(b.action==='moderate'){
  if(!await requireAdmin(req))return res.status(403).json({error:'Moderação restrita à administradora.'});
  if(!['approved','rejected'].includes(b.status)||typeof b.id!=='string')return res.status(400).json({error:'Decisão inválida.'});
  const rows=await sql`UPDATE public.content_entries SET metadata=jsonb_set(metadata,'{status}',${JSON.stringify(b.status)}::jsonb),updated_at=now() WHERE entry_key=${b.id} AND metadata->>'type' IN ('discussion-topic','discussion-comment') RETURNING entry_key`;
  return res.status(rows.length?200:404).json({ok:!!rows.length});
 }
 if(b.action==='react'){
  const key=String(b.key||''),id=String(b.id||'');
  if(!REACTIONS.includes(key)||!id)return res.status(400).json({error:'Reação inválida.'});
  const rows=await sql`UPDATE public.content_entries SET metadata=jsonb_set(metadata,'{reactions}',COALESCE(metadata->'reactions','{}'::jsonb)||jsonb_build_object(${key}::text,CASE WHEN COALESCE(metadata->'reactions'->(${key}::text),'[]'::jsonb) @> to_jsonb(${user.id}::text) THEN COALESCE((SELECT jsonb_agg(v) FROM jsonb_array_elements(COALESCE(metadata->'reactions'->(${key}::text),'[]'::jsonb)) v WHERE v<>to_jsonb(${user.id}::text)),'[]'::jsonb) ELSE COALESCE(metadata->'reactions'->(${key}::text),'[]'::jsonb)||to_jsonb(${user.id}::text) END)) WHERE entry_key=${id} AND metadata->>'type' IN ('discussion-topic','discussion-comment') AND metadata->>'status'='approved' RETURNING entry_key`;
  return res.status(rows.length?200:404).json({ok:!!rows.length});
 }
 if(b.action==='pin'){
  if(!await requireAdmin(req))return res.status(403).json({error:'Somente a administradora pode fixar tópicos.'});
  const rows=await sql`UPDATE public.content_entries SET metadata=jsonb_set(metadata,'{pinned}',${JSON.stringify(!!b.pinned)}::jsonb) WHERE entry_key=${String(b.id||'')} AND metadata->>'type'='discussion-topic' RETURNING entry_key`;
  return res.status(rows.length?200:404).json({ok:!!rows.length});
 }
 if(b.action==='delete'){
  const id=String(b.id||'');
  const found=await sql`SELECT metadata FROM public.content_entries WHERE entry_key=${id} AND metadata->>'type' IN ('discussion-topic','discussion-comment')`;
  if(!found.length)return res.status(404).json({error:'Mensagem não encontrada.'});
  if(found[0].metadata.authorId!==user.id&&!await requireAdmin(req))return res.status(403).json({error:'Você só pode apagar as suas próprias mensagens.'});
  const removed=await sql`DELETE FROM public.content_entries WHERE metadata->>'type' IN ('discussion-topic','discussion-comment') AND (entry_key=${id} OR metadata->>'parentId'=${id}) RETURNING metadata`;
  const paths=removed.flatMap(r=>(r.metadata.images||[]).map(i=>i.pathname)).filter(p=>p?.startsWith('media/discussions/'));
  if(paths.length)await del(paths).catch(e=>console.error(e));
  return res.status(200).json({ok:true,removed:removed.length});
 }
 const title=String(b.title||'').trim(),body=String(b.body||'').trim(),parent=String(b.parentId||''),replyTo=parent?String(b.replyTo||''):'';
 let images;try{images=parseImages(b.images);}catch(e){return res.status(400).json({error:e.message});}
 if((!body&&!images.length)||body.length>10000||(!parent&&(!title||title.length>180)))return res.status(400).json({error:'Informe título (até 180 caracteres) e texto (até 10.000 caracteres) ou uma imagem.'});
 if(parent){const p=await sql`SELECT entry_key FROM public.content_entries WHERE entry_key=${parent} AND metadata->>'type'='discussion-topic' AND metadata->>'status'='approved'`;if(!p.length)return res.status(400).json({error:'Tópico não disponível.'});}
 if(replyTo){const q=await sql`SELECT entry_key FROM public.content_entries WHERE entry_key=${replyTo} AND metadata->>'type'='discussion-comment' AND metadata->>'parentId'=${parent} AND metadata->>'status'='approved'`;if(!q.length)return res.status(400).json({error:'A mensagem respondida não está mais disponível.'});}
 const id='discussion-'+randomUUID();
 const isModerator=!!await requireAdmin(req);
 const requestedName=String(b.authorName||'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim().slice(0,80);
 const reservedName=/modera|admin|acervo\s*feminista|equipe|oficial/i.test(requestedName.normalize('NFD').replace(/[\u0300-\u036f]/g,''));
 const authorName=isModerator?(requestedName||'Moderação'):(!requestedName||reservedName?'Participante':requestedName);
 const metadata={type:parent?'discussion-comment':'discussion-topic',status:images.length?'uploading':'pending',parentId:parent,...(replyTo?{replyTo}:{}),authorId:user.id,authorName,images:[]};
 // Lock + counted insert run in one transaction so simultaneous requests cannot all pass the 5-per-minute check.
 const [,reserved]=await sql.transaction([
  sql`SELECT pg_advisory_xact_lock(hashtext(${'discussions:'+user.id}))`,
  sql`INSERT INTO public.content_entries(entry_key,title,body,section,metadata,updated_at) SELECT ${id},${parent?'Comentário':title},${body},'Discussões',${JSON.stringify(metadata)}::jsonb,now() WHERE (SELECT count(*) FROM public.content_entries WHERE metadata->>'authorId'=${user.id} AND metadata->>'type' IN ('discussion-topic','discussion-comment') AND updated_at>now()-interval '1 minute')<5 RETURNING entry_key`,
 ]);
 if(!reserved.length)return res.status(429).json({error:'Aguarde um minuto antes de enviar novamente.'});
 if(images.length){
  const stored=[];
  try{
   for(const img of images){
    const blob=await put(`media/discussions/${user.id}/${id}.${EXT[img.type]}`,img.buf,{access:'private',contentType:img.type,addRandomSuffix:true});
    stored.push({pathname:blob.pathname,contentType:img.type,alt:img.alt});
   }
  }catch(e){await sql`DELETE FROM public.content_entries WHERE entry_key=${id}`;throw e;}
  await sql`UPDATE public.content_entries SET metadata=metadata||${JSON.stringify({images:stored,status:'pending'})}::jsonb WHERE entry_key=${id}`;
 }
 return res.status(201).json({ok:true,id,message:'Enviado para aprovação da administradora.'});
 }catch(e){console.error(e);return res.status(500).json({error:'Discussões indisponíveis no momento.'});}}
