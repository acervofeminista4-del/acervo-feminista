import { sql } from '../lib/auth.js';
import { mapAudiovisual, mapLibrary } from '../lib/catalog.js';
export default async function handler(req,res){res.setHeader('Cache-Control','public, max-age=0, s-maxage=30, stale-while-revalidate=300');if(req.method!=='GET')return res.status(405).json({error:'Método não permitido.'});try{
 const rows=await sql`SELECT entry_key,title,body,section,metadata FROM public.content_entries WHERE COALESCE(metadata->>'type','entry') NOT IN ('tribune','donation-settings','library-folder','discussion-topic','discussion-comment') ORDER BY updated_at DESC`;
 const avRows=rows.filter(x=>x.metadata?.type==='audiovisual');
 const entries=rows.filter(x=>x.metadata?.type!=='site-text'&&x.metadata?.type!=='audiovisual'&&x.metadata?.type!=='library').map(x=>({...x.metadata,id:x.entry_key,title:x.title,body:x.body,category:x.section}));
 const audiovisual=avRows.map(mapAudiovisual).filter(x=>x.url||x.images.length);const library=rows.filter(x=>x.metadata?.type==='library').map(mapLibrary);
 const blocks=rows.filter(x=>x.metadata?.type==='site-text').map(x=>({selector:x.metadata?.selector,body:x.body}));
 const articles=await sql`SELECT id,title,excerpt,body,category,author,year,language,translator,featured,axes FROM public.articles WHERE status='published' ORDER BY published_at DESC NULLS LAST`;
 const mapped=articles.map(x=>({id:'article-'+x.id,title:x.title,author:x.author,year:x.year,category:x.category,language:x.language,translator:x.translator,featured:x.featured,axes:x.axes||[],summary:x.excerpt,body:x.body}));
 return res.status(200).json({entries,blocks,articles:mapped,audiovisual,library});
 }catch(e){console.error(e);return res.status(500).json({error:'Conteúdo indisponível.'});}}