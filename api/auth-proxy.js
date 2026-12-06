const SITE_ORIGINS=new Set(['https://acervofeminista.org','https://www.acervofeminista.org','https://acervofeminista.site','https://www.acervofeminista.site']);
const SAFE_PATH=/^[a-zA-Z0-9/_-]{1,80}$/;

const siteOrigin=(req)=>{
 const origin=String(req.headers.origin||'');
 if(origin)return SITE_ORIGINS.has(origin)?origin:null;
 // Requests without Origin (for example session reads) use the current site.
 return 'https://acervofeminista.org';
};

// Mantém o cookie de sessão no domínio do próprio site para não depender de cookies de terceiros.
const localCookie=(cookie)=>cookie
 .split(';').map(p=>p.trim())
 .filter(p=>p&&!/^domain=/i.test(p)&&!/^samesite=/i.test(p))
 .concat(['SameSite=Lax']).join('; ');

export default async function handler(req,res){
 const base=process.env.NEON_AUTH_BASE_URL;
 if(!base)return res.status(503).json({error:'Autenticação indisponível.'});
 const path=String(req.query.p||'').replace(/^\/+|\/+$/g,'');
 if(!SAFE_PATH.test(path)||path.includes('..'))return res.status(400).json({error:'Caminho inválido.'});
 if(!['GET','POST'].includes(req.method))return res.status(405).json({error:'Método não permitido.'});

 const search=new URLSearchParams(req.query);
 search.delete('p');
 const qs=search.toString();
 const target=`${base.replace(/\/+$/,'')}/${path}${qs?`?${qs}`:''}`;

 const origin=siteOrigin(req);
 if(!origin)return res.status(403).json({error:'Origem não autorizada.'});
 const headers={Origin:origin};
 if(req.headers.cookie)headers.Cookie=req.headers.cookie;
 if(req.headers.authorization)headers.Authorization=req.headers.authorization;
 let body;
 if(req.method==='POST'){
  headers['Content-Type']=req.headers['content-type']||'application/json';
  body=typeof req.body==='string'?req.body:JSON.stringify(req.body??{});
 }

 try{
  const upstream=await fetch(target,{method:req.method,headers,body,redirect:'manual'});
  const cookies=upstream.headers.getSetCookie?.()||[];
  if(cookies.length)res.setHeader('Set-Cookie',cookies.map(localCookie));
  const token=upstream.headers.get('set-auth-token');
  if(token)res.setHeader('set-auth-token',token);
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Content-Type',upstream.headers.get('content-type')||'application/json');
  res.status(upstream.status).send(Buffer.from(await upstream.arrayBuffer()));
 }catch{
  res.status(502).json({error:'Não foi possível falar com o serviço de contas.'});
 }
}
