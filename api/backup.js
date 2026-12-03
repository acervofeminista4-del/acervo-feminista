import { put,list,get,del } from '@vercel/blob';
import { sql,requireAdmin } from '../lib/auth.js';
async function createBackup(){
 const stamp=new Date().toISOString().replace(/[:.]/g,'-');
 const [articles,entries,mediaAssets,revisions]=await Promise.all([sql`SELECT * FROM public.articles ORDER BY created_at`,sql`SELECT * FROM public.content_entries ORDER BY entry_key`,sql`SELECT * FROM public.media_assets ORDER BY uploaded_at`,sql`SELECT * FROM public.revision_history ORDER BY created_at`]);
 const snapshot={format:'acervo-feminista-cloud-backup',version:1,createdAt:new Date().toISOString(),articles,entries,mediaAssets,revisions};
 const root='backups/backup-'+stamp+'.json';await put(root,JSON.stringify(snapshot),{access:'private',addRandomSuffix:false,contentType:'application/json',cacheControlMaxAge:0});
 let cursor,copied=0;do{const page=await list({prefix:'media/',cursor,limit:100});for(const blob of page.blobs){const original=await get(blob.pathname,{access:'private'});if(original){await put('backups/'+stamp+'/media/'+blob.pathname,original.stream,{access:'private',addRandomSuffix:false,contentType:original.blob.contentType||'application/octet-stream',cacheControlMaxAge:0});copied++;}}cursor=page.cursor;}while(cursor);
 const all=await list({prefix:'backups/',limit:1000});const cutoff=Date.now()-365*86400000;const expired=new Set();for(const b of all.blobs){const m=b.pathname.match(/^backups\/backup-(\d{4}-\d{2}-\d{2})/);if(m&&Date.parse(m[1]+'T00:00:00Z')<cutoff)expired.add(m[1]);}
 for(const date of expired){for(const b of all.blobs.filter(x=>x.pathname.startsWith('backups/backup-'+date)||x.pathname.startsWith('backups/'+date+'/')))await del(b.pathname,{access:'private'});}
 return {pathname:root,mediaCopied:copied,retentionDays:365};
}
export default async function handler(req,res){const cronSecret=process.env.CRON_SECRET;const cron=!!cronSecret&&req.headers.authorization==='Bearer '+cronSecret;if(!cron){const user=await requireAdmin(req);if(!user)return res.status(401).json({error:'Não autorizado.'});}try{
 if(req.method==='GET'&&!cron){const p=await list({prefix:'backups/backup-',limit:200});return res.status(200).json({backups:p.blobs.filter(x=>x.pathname.endsWith('.json')).sort((a,b)=>new Date(b.uploadedAt)-new Date(a.uploadedAt)).map(x=>({pathname:x.pathname,size:x.size,uploadedAt:x.uploadedAt}))});}
 if(req.method!=='GET'&&req.method!=='POST')return res.status(405).end();return res.status(200).json({ok:true,...await createBackup()});
 }catch(e){console.error(e);return res.status(500).json({error:'Falha ao criar backup.'});}}
