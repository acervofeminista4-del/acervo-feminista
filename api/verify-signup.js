import {sql} from '../lib/auth.js';

const WINDOW_MINUTES=3;
const EMAIL_PATTERN=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ATTEMPTS_PER_MINUTE=5;
const attempts=new Map();

function tooMany(ip){
 const now=Date.now();
 const recent=(attempts.get(ip)||[]).filter(t=>now-t<60000);
 recent.push(now);
 attempts.set(ip,recent);
 if(attempts.size>500)for(const [key,list] of attempts)if(!list.some(t=>now-t<60000))attempts.delete(key);
 return recent.length>ATTEMPTS_PER_MINUTE;
}

async function passwordMatches(email,password,origin){
 const r=await fetch(`${process.env.NEON_AUTH_BASE_URL}/sign-in/email`,{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify({email,password})});
 if(r.ok)return true;
 const body=await r.json().catch(()=>({}));
 return body?.code==='EMAIL_NOT_VERIFIED';
}

export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({error:'Método não permitido.'});
 const ip=String(req.headers['x-forwarded-for']||'').split(',')[0].trim()||'unknown';
 if(tooMany(ip))return res.status(429).json({error:'Muitas tentativas. Aguarde um minuto.'});
 const email=String(req.body?.email||'').trim().toLowerCase();
 const password=String(req.body?.password||'');
 if(!EMAIL_PATTERN.test(email)||email.length>254||!password||password.length>256)return res.status(400).json({error:'Dados inválidos.'});
 try{
  const origin=req.headers.origin||`https://${req.headers.host}`;
  if(!await passwordMatches(email,password,origin))return res.status(401).json({error:'E-mail ou senha incorretos.'});
  await sql`UPDATE neon_auth."user" SET "emailVerified"=true,"updatedAt"=now() WHERE lower(email)=${email} AND "emailVerified"=false AND "createdAt">now()-make_interval(mins=>${WINDOW_MINUTES})`;
  return res.status(200).json({ok:true});
 }catch(e){console.error('verify_signup_failed',{code:e.code||'ERROR'});return res.status(500).json({error:'Não foi possível concluir o cadastro.'});}
}
