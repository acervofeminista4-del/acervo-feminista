import { sql } from '../lib/auth.js';
export default async function handler(req,res){res.setHeader('Cache-Control','no-store');if(req.method!=='GET')return res.status(405).json({error:'Método não permitido.'});try{
 const rows=await sql`SELECT entry_key,title,body,section,metadata FROM public.content_entries WHERE COALESCE(metadata->>'type','entry') NOT IN ('discussion-topic','discussion-comment') ORDER BY updated_at DESC`;
 const avRows=rows.filter(x=>x.metadata?.type==='audiovisual');
 const entries=rows.filter(x=>x.metadata?.type!=='site-text'&&x.metadata?.type!=='audiovisual').map(x=>({...x.metadata,id:x.entry_key,title:x.title,body:x.body,category:x.section}));
 const audiovisual=avRows.map(x=>({key:x.entry_key,title:x.title,description:x.body,category:x.section,url:x.metadata?.url||'',poster:x.metadata?.poster||'',subtitle:x.metadata?.subtitle||''})).filter(x=>x.url);
 const blocks=rows.filter(x=>x.metadata?.type==='site-text').map(x=>({selector:x.metadata?.selector,body:x.body}));
 const articles=await sql`SELECT id,title,excerpt,body,category,author,year,language,translator,featured,axes FROM public.articles WHERE status='published' ORDER BY published_at DESC NULLS LAST`;
 const mapped=articles.map(x=>({id:'article-'+x.id,title:x.title,author:x.author,year:x.year,category:x.category,language:x.language,translator:x.translator,featured:x.featured,axes:x.axes||[],summary:x.excerpt,body:x.body}));
 return res.status(200).json({entries,blocks,articles:mapped,audiovisual});
 }catch(e){console.error(e);return res.status(500).json({error:'Conteúdo indisponível.'});}}