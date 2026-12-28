const SITE_ORIGINS=new Set(['https://acervofeminista.org','https://www.acervofeminista.org','https://acervofeminista.site','https://www.acervofeminista.site']);
const SAFE_PATH=/^[a-zA-Z0-9/_-]{1,80}$/;

// Only Vercel's server-side deployment metadata may add preview origins.
// Never trust Host/X-Forwarded-Host or a wildcard covering other Vercel projects.
const trustedOrigin=(origin)=>{
 if(SITE_ORIGINS.has(origin))return true;
 if(process.env.VERCEL_ENV!=='preview')return false;
 return [process.env.VERCEL_URL,process.env.VERCEL_BRANCH_URL].some(host=>
  typeof host==='string'&&/^[a-z0-9-]+\.vercel\.app$/i.test(host)&&origin===`https://${host}`
 );
};

const siteOrigin=(req)=>{
 const origin=String(req.headers.origin||'');
 if(origin)return trustedOrigin(origin)?origin:null;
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

 const logPath=['request-password-reset','sign-in/email','get-session','reset-password'].includes(path)?path:'other-auth-route';
 const origin=siteOrigin(req);
 if(!origin){
  console.warn('auth_proxy_denied',{stage:'proxy-origin',path:logPath});
  return res.status(403).json({error:'Origem não autorizada.'});
 }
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
  const responseBody=Buffer.from(await upstream.arrayBuffer());
  if(upstream.status>=400){
   // Log only explicitly selected metadata, never credentials, tokens or full URLs.
   let code='UNSPECIFIED';
   try{const data=JSON.parse(responseBody.toString());const candidate=data.code||data.error?.code;if(typeof candidate==='string'&&/^[A-Z][A-Z0-9_]{0,79}$/.test(candidate))code=candidate;}catch{}
   let authHost='invalid';
   try{authHost=new URL(base).hostname;}catch{}
   let returnTarget='none';
   if(path==='request-password-reset'){
    try{const data=typeof req.body==='string'?JSON.parse(req.body):req.body;const url=new URL(data?.redirectTo);returnTarget=SITE_ORIGINS.has(url.origin)?url.origin+(url.pathname==='/senha.html'?'/senha.html':url.pathname==='/senha'?'/senha':url.pathname==='/admin.html'?'/admin.html':'/[other-path]'):'untrusted-origin';}catch{returnTarget='invalid';}
   }
   console.warn('auth_proxy_denied',{stage:'upstream',path:logPath,status:upstream.status,code,origin,authHost,returnTarget});
  }
  res.status(upstream.status).send(responseBody);
 }catch{
  res.status(502).json({error:'Não foi possível falar com o serviço de contas.'});
 }
}
