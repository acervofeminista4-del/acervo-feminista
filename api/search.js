const sources=[{name:'WeLib',origin:'https://welib.gl'},{name:'Anna’s Archive',origin:'https://annas-archive.is'}];
const text=s=>s.replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\s+/g,' ').trim();
export async function searchSource(source,q,fetcher=fetch){
 const searchUrl=source.origin+'/search?q='+encodeURIComponent(q);
 try{
  const response=await fetcher(searchUrl,{signal:AbortSignal.timeout(8000),redirect:'manual',headers:{Accept:'text/html'}});
  if(response.status>=300&&response.status<400&&/captcha/i.test(response.headers.get('location')||''))return {name:source.name,searchUrl,results:[],status:'unavailable',message:'Este catálogo exige verificação humana (captcha) e não pode ser consultado automaticamente. Abra a busca diretamente no site.'};
  if(!response.ok)throw new Error('upstream');
  const html=await response.text();if(html.length>3000000)throw new Error('oversize');
  const results=[],seen=new Set();
  for(const m of html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)){
   let url;try{url=new URL(m[1],source.origin);}catch{continue;}
   if(url.origin!==source.origin||!/^\/(?:book|books|md5)\//.test(url.pathname)||seen.has(url.href))continue;
   const title=text(m[2]);if(title.length<4)continue;
   seen.add(url.href);results.push({title:title.slice(0,350),url:url.href});if(results.length===12)break;
  }
  return {name:source.name,searchUrl,results,status:results.length?'ok':'unavailable',message:results.length?'Resultados do catálogo externo.':'O catálogo não retornou resultados legíveis pela integração. Continue a busca diretamente no site.'};
 }catch{return {name:source.name,searchUrl,results:[],status:'unavailable',message:'Não foi possível consultar este catálogo agora. Nenhum resultado foi inventado; tente diretamente no site.'};}
}
export default async function handler(req,res){if(req.method!=='GET')return res.status(405).json({error:'Método não permitido.'});const q=typeof req.query.q==='string'?req.query.q.trim():'';if(q.length<2||q.length>200)return res.status(400).json({error:'Digite entre 2 e 200 caracteres.'});res.setHeader('Cache-Control','public, s-maxage=300');return res.status(200).json({sources:await Promise.all(sources.map(s=>searchSource(s,q)))});}
