import {sql} from '../lib/auth.js';
import {exceeded,clientIp,hashKey} from '../lib/ratelimit.js';

const WINDOW_MINUTES=3;
const EMAIL_PATTERN=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ADMIN_EMAIL='acervofeminista4@gmail.com';

async function passwordMatches(email,password,origin){
 const r=await fetch(`${process.env.NEON_AUTH_BASE_URL}/sign-in/email`,{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify({email,password})});
 if(r.ok)return true;
 const body=await r.json().catch(()=>({}));
 return body?.code==='EMAIL_NOT_VERIFIED';
}

export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({error:'Método não permitido.'});
 const email=String(req.body?.email||'').trim().toLowerCase();
 const password=String(req.body?.password||'');
 if(!EMAIL_PATTERN.test(email)||email.length>254||!password||password.length>256)return res.status(400).json({error:'Dados inválidos.'});
 try{
  const limited=await Promise.all([
   exceeded('verify-signup:ip:'+hashKey(clientIp(req)),10,60),
   exceeded('verify-signup:email:'+hashKey(email),5,600),
  ]);
  if(limited.some(Boolean))return res.status(429).json({error:'Muitas tentativas. Aguarde alguns minutos.'});
  if(email===ADMIN_EMAIL)return res.status(403).json({error:'Esta conta não pode ser verificada automaticamente.'});
  const origin=req.headers.origin||`https://${req.headers.host}`;
  if(!await passwordMatches(email,password,origin))return res.status(401).json({error:'E-mail ou senha incorretos.'});
  await sql`UPDATE neon_auth."user" SET "emailVerified"=true,"updatedAt"=now() WHERE lower(email)=${email} AND "emailVerified"=false AND role IS DISTINCT FROM 'admin' AND "createdAt">now()-make_interval(mins=>${WINDOW_MINUTES})`;
  return res.status(200).json({ok:true});
 }catch(e){console.error('verify_signup_failed',{code:e.code||'ERROR'});return res.status(500).json({error:'Não foi possível concluir o cadastro.'});}
}
