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
const enc=encodeURIComponent;
const httpsUrl=u=>{try{const x=new URL(u);return x.protocol==='https:'?x.href:'';}catch{return '';}};
const clip=(s,n=350)=>text(String(s||'')).slice(0,n);
async function getJson(url,fetcher,headers={}){const r=await fetcher(url,{signal:AbortSignal.timeout(8000),headers:{Accept:'application/json',...headers}});if(!r.ok)throw new Error('upstream '+r.status);return r.json();}
const FAIL='Não foi possível consultar esta base agora. Nenhum resultado foi inventado; continue a busca diretamente no site.';

// Bases sem API aberta e gratuita (ou que bloqueiam consultas automatizadas): entregamos a busca já preenchida.
const linkOnly=(name,searchUrl,message)=>({name,searchUrl,results:[],status:'link',message});
export const academicLinks=[
 {name:'Google Acadêmico',url:q=>`https://scholar.google.com/scholar?hl=pt-BR&q=${enc(q)}`,message:'O Google Acadêmico não tem API e bloqueia consultas automatizadas. Abra a busca já preenchida.'},
 {name:'BASE (Bielefeld)',url:q=>`https://www.base-search.net/Search/Results?lookfor=${enc(q)}&type=all&l=pt`,message:'A API do BASE exige cadastro prévio de IP. Abra a busca já preenchida no site.'},
 {name:'SciELO',url:q=>`https://search.scielo.org/?lang=pt&q=${enc(q)}`,message:'O portal de busca do SciELO bloqueia consultas automatizadas. Abra a busca já preenchida.'},
 {name:'Scite',url:q=>`https://scite.ai/search?q=${enc(q)}`,message:'O Scite exige conta para a API. Abra a busca já preenchida no site.'},
 {name:'SPELL',url:q=>`https://www.spell.org.br/documentos/resultadobusca/?eIdBusca=${enc(q)}`,message:'A SPELL (Scientific Periodicals Electronic Library) não oferece API pública. Abra a busca no site.'},
 {name:'Portal de Periódicos CAPES',url:q=>`https://www-periodicos-capes-gov-br.ezl.periodicos.capes.gov.br/index.php/buscador-primo.html?q=${enc(q)}`,message:'O Portal CAPES exige login institucional (CAFe). Abra o buscador no site.'},
];

export async function searchPubMed(q,fetcher=fetch){
 const searchUrl=`https://pubmed.ncbi.nlm.nih.gov/?term=${enc(q)}`;
 try{
  const base='https://eutils.ncbi.nlm.nih.gov/entrez/eutils/';
  const s=await getJson(`${base}esearch.fcgi?db=pubmed&retmode=json&retmax=12&term=${enc(q)}`,fetcher);
  const ids=(s.esearchresult?.idlist||[]).filter(i=>/^\d+$/.test(i));
  if(!ids.length)return {name:'PubMed / PubMed Central',searchUrl,results:[],status:'unavailable',message:'Nenhum resultado no PubMed para esta busca.'};
  const d=await getJson(`${base}esummary.fcgi?db=pubmed&retmode=json&id=${ids.join(',')}`,fetcher);
  const results=ids.map(id=>d.result?.[id]).filter(Boolean).map(a=>({title:clip([a.title,a.source&&`(${a.source}, ${String(a.pubdate||'').slice(0,4)})`].filter(Boolean).join(' ')),url:`https://pubmed.ncbi.nlm.nih.gov/${a.uid}/`}));
  return {name:'PubMed / PubMed Central',searchUrl,results,status:results.length?'ok':'unavailable',message:'Artigos indexados no PubMed. Os que estão no PubMed Central têm texto completo gratuito na página do registro.'};
 }catch{return {name:'PubMed / PubMed Central',searchUrl,results:[],status:'unavailable',message:FAIL};}
}

export async function searchDoaj(q,fetcher=fetch){
 const searchUrl=`https://doaj.org/search/articles?ref=homepage-box&source=${enc(JSON.stringify({query:{query_string:{query:q,default_operator:'AND'}}}))}`;
 try{
  const d=await getJson(`https://doaj.org/api/search/articles/${enc(q)}?pageSize=12`,fetcher);
  const results=(d.results||[]).map(r=>{const b=r.bibjson||{};const link=(b.link||[]).find(l=>l.type==='fulltext')?.url;const doi=(b.identifier||[]).find(i=>i.type==='doi')?.id;const url=httpsUrl(link)||(doi?`https://doi.org/${doi}`:`https://doaj.org/article/${r.id}`);return {title:clip([b.title,b.journal?.title&&`(${b.journal.title}, ${b.year||''})`].filter(Boolean).join(' ')),url};}).filter(x=>x.title&&httpsUrl(x.url));
  return {name:'DOAJ',searchUrl,results,status:results.length?'ok':'unavailable',message:results.length?'Artigos de periódicos de acesso aberto indexados no DOAJ.':'Nenhum resultado no DOAJ para esta busca.'};
 }catch{return {name:'DOAJ',searchUrl,results:[],status:'unavailable',message:FAIL};}
}

export async function searchCore(q,fetcher=fetch,key=process.env.CORE_API_KEY){
 const searchUrl=`https://core.ac.uk/search?q=${enc(q)}`;
 if(!key)return linkOnly('CORE',searchUrl,'A busca integrada do CORE precisa de uma chave de API gratuita, ainda não configurada. Abra a busca já preenchida no site.');
 try{
  const d=await getJson(`https://api.core.ac.uk/v3/search/works/?q=${enc(q)}&limit=12`,fetcher,{Authorization:'Bearer '+key});
  const results=(d.results||[]).map(w=>({title:clip(w.title+(w.yearPublished?` (${w.yearPublished})`:'')),url:httpsUrl(w.downloadUrl)||httpsUrl((w.links||[]).find(l=>l.type==='display')?.url)||`https://core.ac.uk/works/${w.id}`})).filter(x=>x.title);
  return {name:'CORE',searchUrl,results,status:results.length?'ok':'unavailable',message:results.length?'Artigos de repositórios de acesso aberto agregados pelo CORE.':'Nenhum resultado no CORE para esta busca.'};
 }catch{return {name:'CORE',searchUrl,results:[],status:'unavailable',message:FAIL};}
}

export async function searchAcademic(q,fetcher=fetch){
 const live=await Promise.all([searchPubMed(q,fetcher),searchDoaj(q,fetcher),searchCore(q,fetcher)]);
 return [...live,...academicLinks.map(l=>linkOnly(l.name,l.url(q),l.message))];
}

export default async function handler(req,res){if(req.method!=='GET')return res.status(405).json({error:'Método não permitido.'});const q=typeof req.query.q==='string'?req.query.q.trim():'';if(q.length<2||q.length>200)return res.status(400).json({error:'Digite entre 2 e 200 caracteres.'});const group=req.query.group==='academic'?'academic':'books';res.setHeader('Cache-Control','public, s-maxage=300');return res.status(200).json({sources:group==='academic'?await searchAcademic(q):await Promise.all(sources.map(s=>searchSource(s,q)))});}
