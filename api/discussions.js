import {randomUUID} from 'node:crypto';
import {sql,requireUser,requireAdmin} from '../lib/auth.js';
export default async function handler(req,res){res.setHeader('Cache-Control','no-store');try{
 if(req.method==='GET'){
  const user=await requireUser(req);if(!user)return res.status(401).json({error:'Entre para participar das discussões.'});
  const admin=await requireAdmin(req);
  const rows=await sql`SELECT entry_key AS id,title,body,metadata,updated_at FROM public.content_entries WHERE metadata->>'type' IN ('discussion-topic','discussion-comment') AND (metadata->>'status'='approved' OR metadata->>'authorId'=${user.id} OR ${!!admin}) ORDER BY updated_at DESC LIMIT 300`;
  return res.status(200).json({items:rows.map(r=>({id:r.id,title:r.title,body:r.body,type:r.metadata.type,status:r.metadata.status,parentId:r.metadata.parentId||'',author:r.metadata.authorName||'Participante',updatedAt:r.updated_at})),moderator:!!admin});
 }
 if(req.method!=='POST')return res.status(405).end();const user=await requireUser(req);if(!user)return res.status(401).json({error:'Login obrigatório.'});const b=req.body||{};
 if(b.action==='moderate'){
  if(!await requireAdmin(req))return res.status(403).json({error:'Moderação restrita à administradora.'});
  if(!['approved','rejected'].includes(b.status)||typeof b.id!=='string')return res.status(400).json({error:'Decisão inválida.'});
  const rows=await sql`UPDATE public.content_entries SET metadata=jsonb_set(metadata,'{status}',${JSON.stringify(b.status)}::jsonb),updated_at=now() WHERE entry_key=${b.id} AND metadata->>'type' IN ('discussion-topic','discussion-comment') RETURNING entry_key`;
  return res.status(rows.length?200:404).json({ok:!!rows.length});
 }
 const title=String(b.title||'').trim(),body=String(b.body||'').trim(),parent=String(b.parentId||'');
 if(!body||body.length>10000||(!parent&&(!title||title.length>180)))return res.status(400).json({error:'Informe título (até 180 caracteres) e texto (até 10.000 caracteres).'});
 if(parent){const p=await sql`SELECT entry_key FROM public.content_entries WHERE entry_key=${parent} AND metadata->>'type'='discussion-topic' AND metadata->>'status'='approved'`;if(!p.length)return res.status(400).json({error:'Tópico não disponível.'});}
 const id='discussion-'+randomUUID();const metadata={type:parent?'discussion-comment':'discussion-topic',status:'pending',parentId:parent,authorId:user.id,authorName:String(b.authorName||'Participante').trim().slice(0,80)||'Participante'};
 const saved=await sql`INSERT INTO public.content_entries(entry_key,title,body,section,metadata,updated_at) SELECT ${id},${parent?'Comentário':title},${body},'Discussões',${JSON.stringify(metadata)}::jsonb,now() WHERE (SELECT count(*) FROM public.content_entries WHERE metadata->>'authorId'=${user.id} AND metadata->>'type' IN ('discussion-topic','discussion-comment') AND updated_at>now()-interval '1 minute')<5 RETURNING entry_key`;
 return res.status(saved.length?201:429).json(saved.length?{ok:true,message:'Enviado para aprovação da administradora.'}:{error:'Aguarde um minuto antes de enviar novamente.'});
 }catch(e){console.error(e);return res.status(500).json({error:'Discussões indisponíveis no momento.'});}}
