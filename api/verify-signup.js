import {createHash,createHmac,timingSafeEqual} from 'node:crypto';
import {sql} from '../lib/auth.js';
import {exceeded,clientIp,hashKey} from '../lib/ratelimit.js';

const TOKEN_TTL_MS=24*60*60*1000;
const EMAIL_PATTERN=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ADMIN_EMAIL='acervofeminista4@gmail.com';

const siteUrl=()=>String(process.env.NEXT_PUBLIC_SITE_URL||'https://acervofeminista.site').replace(/\/+$/,'');
const signingKey=()=>createHash('sha256').update('verify-email:'+(process.env.CRON_SECRET||process.env.RESEND_API_KEY||'')).digest();
const sign=(data)=>createHmac('sha256',signingKey()).update(data).digest('base64url');

function createToken(email){
 const data=Buffer.from(JSON.stringify({e:email,x:Date.now()+TOKEN_TTL_MS})).toString('base64url');
 return `${data}.${sign(data)}`;
}

function readToken(token){
 const [data,mac]=String(token||'').split('.');
 if(!data||!mac)return null;
 const expected=Buffer.from(sign(data));
 const given=Buffer.from(mac);
 if(expected.length!==given.length||!timingSafeEqual(expected,given))return null;
 try{
  const {e,x}=JSON.parse(Buffer.from(data,'base64url').toString());
  return typeof e==='string'&&Number(x)>Date.now()?e:null;
 }catch{return null;}
}

async function passwordMatches(email,password,origin){
 const r=await fetch(`${process.env.NEON_AUTH_BASE_URL}/sign-in/email`,{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify({email,password})});
 if(r.ok)return true;
 const body=await r.json().catch(()=>({}));
 return body?.code==='EMAIL_NOT_VERIFIED';
}

function emailHtml(link){
 return `<div style="font-family:Georgia,serif;max-width:480px;margin:0 auto;padding:24px;color:#1a1a1a">
<h2 style="margin:0 0 12px">Confirme seu e-mail</h2>
<p style="line-height:1.6">Para participar da comunidade do Acervo Feminista, confirme seu endereço de e-mail clicando no botão abaixo.</p>
<p style="margin:24px 0"><a href="${link}" style="background:#e5338a;color:#fff;text-decoration:none;padding:12px 20px;border-radius:6px;display:inline-block">Confirmar e-mail</a></p>
<p style="font-size:13px;line-height:1.5;color:#555">O link vale por 24 horas. Se você não criou uma conta, ignore esta mensagem.</p>
</div>`;
}

async function sendVerificationEmail(email){
 const link=`${siteUrl()}/api/verify-signup?token=${encodeURIComponent(createToken(email))}`;
 const r=await fetch('https://api.resend.com/emails',{
  method:'POST',
  headers:{Authorization:`Bearer ${process.env.RESEND_API_KEY}`,'Content-Type':'application/json'},
  body:JSON.stringify({
   from:`Acervo Feminista <no-reply@${process.env.RESEND_EMAIL_DOMAIN}>`,
   to:[email],
   subject:'Confirme seu e-mail — Acervo Feminista',
   html:emailHtml(link),
   text:`Confirme seu e-mail para participar da comunidade do Acervo Feminista: ${link}\n\nO link vale por 24 horas. Se você não criou uma conta, ignore esta mensagem.`,
  }),
 });
 if(!r.ok){
  const body=await r.json().catch(()=>({}));
  console.error('resend_failed',{status:r.status,name:body?.name});
  throw Error('RESEND_FAILED');
 }
}

async function confirm(req,res){
 const email=readToken(req.query?.token);
 if(!email||email===ADMIN_EMAIL)return res.redirect(302,'/?email=invalido#community');
 try{
  await sql`UPDATE neon_auth."user" SET "emailVerified"=true,"updatedAt"=now() WHERE lower(email)=${email} AND role IS DISTINCT FROM 'admin'`;
  return res.redirect(302,'/?email=verificado#community');
 }catch(e){console.error('verify_confirm_failed',{code:e.code||'ERROR'});return res.redirect(302,'/?email=erro#community');}
}

async function send(req,res){
 const email=String(req.body?.email||'').trim().toLowerCase();
 const password=String(req.body?.password||'');
 if(!EMAIL_PATTERN.test(email)||email.length>254||!password||password.length>256)return res.status(400).json({error:'Dados inválidos.'});
 try{
  const limited=await Promise.all([
   exceeded('verify-signup:ip:'+hashKey(clientIp(req)),10,60),
   exceeded('verify-signup:email:'+hashKey(email),3,600),
  ]);
  if(limited.some(Boolean))return res.status(429).json({error:'Muitas tentativas. Aguarde alguns minutos.'});
  if(email===ADMIN_EMAIL)return res.status(403).json({error:'Esta conta não precisa de confirmação.'});
  const origin=req.headers.origin||`https://${req.headers.host}`;
  if(!await passwordMatches(email,password,origin))return res.status(401).json({error:'E-mail ou senha incorretos.'});
  const rows=await sql`SELECT "emailVerified" AS verified FROM neon_auth."user" WHERE lower(email)=${email} LIMIT 1`;
  if(rows[0]?.verified)return res.status(200).json({ok:true,verified:true});
  await sendVerificationEmail(email);
  return res.status(200).json({ok:true,verified:false});
 }catch(e){
  console.error('verify_signup_failed',{code:e.code||e.message||'ERROR'});
  return res.status(500).json({error:'Não foi possível enviar o e-mail de confirmação. Tente novamente em instantes.'});
 }
}

export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method==='GET')return confirm(req,res);
 if(req.method==='POST')return send(req,res);
 return res.status(405).json({error:'Método não permitido.'});
}
