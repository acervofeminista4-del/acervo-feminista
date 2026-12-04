import { put,list,get,del } from '@vercel/blob';
import { sql,requireAdmin } from '../lib/auth.js';

const MEDIA_STORE='backups/media/';
const RETENTION_DAYS=365;
const TIME_BUDGET_MS=240000;

async function listAll(prefix){
 const blobs=[];let cursor;
 do{const page=await list({prefix,cursor,limit:1000});blobs.push(...page.blobs);cursor=page.hasMore?page.cursor:undefined;}while(cursor);
 return blobs;
}

async function copyNewMedia(startedAt){
 const existing=new Map((await listAll(MEDIA_STORE)).map(b=>[b.pathname.slice(MEDIA_STORE.length),b.size]));
 const source=await listAll('media/');
 let copied=0,skipped=0,pending=0;
 for(const blob of source){
  if(existing.get(blob.pathname)===blob.size){skipped++;continue;}
  if(Date.now()-startedAt>TIME_BUDGET_MS){pending++;continue;}
  const original=await get(blob.pathname,{access:'private'});
  if(!original){pending++;continue;}
  await put(MEDIA_STORE+blob.pathname,original.stream,{access:'private',addRandomSuffix:false,allowOverwrite:true,contentType:original.blob.contentType||'application/octet-stream',cacheControlMaxAge:0});
  copied++;
 }
 return {copied,skipped,pending};
}

async function removeExpired(){
 const cutoff=Date.now()-RETENTION_DAYS*86400000;
 const isExpired=(date)=>Date.parse(date+'T00:00:00Z')<cutoff;
 const snapshots=await listAll('backups/backup-');
 const legacyMedia=await listAll('backups/20');
 let removed=0;
 for(const b of snapshots){const m=b.pathname.match(/^backups\/backup-(\d{4}-\d{2}-\d{2})/);if(m&&isExpired(m[1])){await del(b.pathname,{access:'private'});removed++;}}
 for(const b of legacyMedia){const m=b.pathname.match(/^backups\/(\d{4}-\d{2}-\d{2})[^/]*\//);if(m&&isExpired(m[1])){await del(b.pathname,{access:'private'});removed++;}}
 return removed;
}

async function createBackup(){
 const startedAt=Date.now();
 const stamp=new Date().toISOString().replace(/[:.]/g,'-');
 const [articles,entries,mediaAssets,revisions]=await Promise.all([sql`SELECT * FROM public.articles ORDER BY created_at`,sql`SELECT * FROM public.content_entries ORDER BY entry_key`,sql`SELECT * FROM public.media_assets ORDER BY uploaded_at`,sql`SELECT * FROM public.revision_history ORDER BY created_at`]);
 const snapshot={format:'acervo-feminista-cloud-backup',version:1,createdAt:new Date().toISOString(),articles,entries,mediaAssets,revisions};
 const root='backups/backup-'+stamp+'.json';
 await put(root,JSON.stringify(snapshot),{access:'private',addRandomSuffix:false,contentType:'application/json',cacheControlMaxAge:0});
 const media=await copyNewMedia(startedAt);
 const expiredRemoved=await removeExpired();
 return {pathname:root,mediaCopied:media.copied,mediaAlreadyBackedUp:media.skipped,mediaPending:media.pending,expiredRemoved,retentionDays:RETENTION_DAYS};
}

export const config={maxDuration:300};

export default async function handler(req,res){
 const cronSecret=process.env.CRON_SECRET;
 const cron=!!cronSecret&&req.headers.authorization==='Bearer '+cronSecret;
 if(!cron){const user=await requireAdmin(req);if(!user)return res.status(401).json({error:'Não autorizado.'});}
 try{
  if(req.method==='GET'&&!cron){
   const blobs=await listAll('backups/backup-');
   return res.status(200).json({backups:blobs.filter(x=>x.pathname.endsWith('.json')).sort((a,b)=>new Date(b.uploadedAt)-new Date(a.uploadedAt)).slice(0,200).map(x=>({pathname:x.pathname,size:x.size,uploadedAt:x.uploadedAt}))});
  }
  if(req.method!=='GET'&&req.method!=='POST')return res.status(405).end();
  return res.status(200).json({ok:true,...await createBackup()});
 }catch(e){console.error('backup_failed',e?.message);return res.status(500).json({error:'Falha ao criar backup.'});}
}
