import { get,put } from '@vercel/blob';
import { sql,requireAdmin } from '../lib/auth.js';
import { readMirror } from '../lib/mirror.js';

const asArray=(v)=>Array.isArray(v)?v:[];
const validKey=(k)=>typeof k==='string'&&k.length<=300&&/^media\/[\w.-]+(\/[\w.-]+)*$/.test(k)&&!k.split('/').some(part=>part==='..'||part==='.');

async function restoreFile(x,stamp){
 const stored=await get('backups/media/'+x.storage_key,{access:'private'}).catch(()=>null)||await get('backups/'+stamp+'/media/'+x.storage_key,{access:'private'}).catch(()=>null);
 if(stored){await put(x.storage_key,stored.stream,{access:'private',addRandomSuffix:false,allowOverwrite:true,contentType:x.content_type||'application/octet-stream'});return 'ok';}
 const copy=await readMirror(x.storage_key);
 if(!copy)return 'missing';
 await put(x.storage_key,copy.buffer,{access:'private',addRandomSuffix:false,allowOverwrite:true,contentType:x.content_type||copy.contentType});
 return 'ok';
}

export default async function handler(req,res){
 if(req.method!=='POST')return res.status(405).end();
 const user=await requireAdmin(req);if(!user)return res.status(401).json({error:'Não autorizado.'});
 const pathname=String(req.body?.pathname||'');
 if(!/^backups\/backup-\d{4}-\d{2}-\d{2}[\w.-]*\.json$/.test(pathname))return res.status(400).json({error:'Backup inválido.'});
 try{
  const file=await get(pathname,{access:'private'});if(!file)return res.status(404).json({error:'Backup não encontrado.'});
  const data=await new Response(file.stream).json();
  if(data?.format!=='acervo-feminista-cloud-backup'||data.version!==1)return res.status(400).json({error:'Formato incompatível.'});
  const mediaAssets=asArray(data.mediaAssets),entries=asArray(data.entries),articles=asArray(data.articles),revisions=asArray(data.revisions);
  const invalid=[...mediaAssets,...entries,...articles,...revisions].some(x=>!x||typeof x!=='object'||x.id==null);
  if(invalid||mediaAssets.some(x=>!validKey(x.storage_key)))return res.status(400).json({error:'Backup com dados inválidos.'});

  const queries=[
   sql`DELETE FROM public.revision_history`,sql`DELETE FROM public.articles`,sql`DELETE FROM public.content_entries`,sql`DELETE FROM public.media_assets`,
   ...mediaAssets.map(x=>sql`INSERT INTO public.media_assets(id,storage_key,original_filename,content_type,size_bytes,alt_text,uploaded_at) VALUES(${x.id},${x.storage_key},${x.original_filename},${x.content_type},${x.size_bytes},${x.alt_text||''},${x.uploaded_at})`),
   ...entries.map(x=>sql`INSERT INTO public.content_entries(id,entry_key,title,body,section,metadata,updated_at) VALUES(${x.id},${x.entry_key},${x.title},${x.body},${x.section},${JSON.stringify(x.metadata||{})}::jsonb,${x.updated_at})`),
   ...articles.map(x=>sql`INSERT INTO public.articles(id,slug,title,excerpt,body,category,status,cover_asset_id,created_at,updated_at,published_at,author,year,language,translator,featured,axes) VALUES(${x.id},${x.slug},${x.title},${x.excerpt},${x.body},${x.category},${x.status},${x.cover_asset_id},${x.created_at},${x.updated_at},${x.published_at},${x.author},${x.year},${x.language},${x.translator},${x.featured},${JSON.stringify(x.axes||[])}::jsonb)`),
   ...revisions.map(x=>sql`INSERT INTO public.revision_history(id,entity_type,entity_id,revision_number,snapshot,changed_by,change_note,created_at) VALUES(${x.id},${x.entity_type},${x.entity_id},${x.revision_number},${JSON.stringify(x.snapshot)}::jsonb,${x.changed_by},${x.change_note},${x.created_at})`),
  ];
  try{await sql.transaction(queries);}
  catch(e){console.error('restore_db_failed',e?.message);return res.status(500).json({error:'Não foi possível restaurar este backup. Nenhum dado foi apagado.'});}

  const stamp=pathname.split('/').pop().replace(/^backup-/,'').replace(/\.json$/,'');
  let missing=0,failed=0;
  for(let i=0;i<mediaAssets.length;i+=4){
   const results=await Promise.all(mediaAssets.slice(i,i+4).map(x=>restoreFile(x,stamp).catch(e=>{console.error('restore_media_failed',x.storage_key,e?.message);return 'failed';})));
   for(const r of results){if(r==='missing')missing++;else if(r==='failed')failed++;}
  }
  return res.status(200).json({ok:true,missingFiles:missing+failed,failedFiles:failed});
 }catch(e){console.error('restore_failed',e?.message);return res.status(500).json({error:'Não foi possível ler este backup. Nenhum dado foi alterado.'});}
}
