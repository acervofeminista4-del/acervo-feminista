import {createHash,createHmac,timingSafeEqual} from 'node:crypto';
import {sql} from '../lib/auth.js';
import {exceeded,clientIp,hashKey} from '../lib/ratelimit.js';

const TOKEN_TTL_MS=24*60*60*1000;
const EMAIL_PATTERN=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ADMIN_EMAIL='acervofeminista4@gmail.com';

const siteUrl=()=>String(process.env.NEXT_PUBLIC_SITE_URL||'https://acervofeminista.site').replace(/\/+$/,'');
const signingKey=()=>{
 const secret=process.env.VERIFY_EMAIL_SECRET||process.env.CRON_SECRET;
 if(!secret||secret.length<16)throw new Error('Segredo de verificação ausente');
 return createHash('sha256').update('verify-email:'+secret).digest();
};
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
 const site=siteUrl();
 return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Confirme seu e-mail</title></head>
<body style="margin:0;padding:0;background:#f4f1f3">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">Falta só um clique para entrar na comunidade do Acervo Feminista.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f1f3;padding:24px 12px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:10px;overflow:hidden;font-family:Georgia,'Times New Roman',serif;color:#1a1a1a">
<tr><td style="background:#0b0709;padding:24px 32px;border-bottom:4px solid #e5338a">
<a href="${site}" style="color:#ffffff;text-decoration:none;font-size:22px;font-weight:bold;letter-spacing:.3px">Acervo Feminista</a>
<div style="color:#f2a6c8;font-size:11px;letter-spacing:2px;text-transform:uppercase;margin-top:6px;font-family:Arial,Helvetica,sans-serif">Repositório enciclopédico &amp; indexação colaborativa</div>
</td></tr>
<tr><td style="padding:32px 32px 8px">
<h1 style="margin:0 0 16px;font-size:24px;line-height:1.3">Bem-vinda à comunidade</h1>
<p style="margin:0 0 12px;font-size:16px;line-height:1.7">Falta só um passo: confirme seu endereço de e-mail para poder comentar, indexar textos e participar das discussões do acervo.</p>
</td></tr>
<tr><td align="center" style="padding:16px 32px 24px">
<a href="${link}" style="background:#e5338a;color:#ffffff;text-decoration:none;padding:14px 28px;border-radius:6px;display:inline-block;font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:bold">Confirmar meu e-mail</a>
</td></tr>
<tr><td style="padding:0 32px 24px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#555555">
<p style="margin:0 0 8px">Se o botão não funcionar, copie e cole este endereço no navegador:</p>
<p style="margin:0;word-break:break-all"><a href="${link}" style="color:#b0125f">${link}</a></p>
</td></tr>
<tr><td style="padding:16px 32px 28px;border-top:1px solid #eee6ea;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#777777">
<p style="margin:0 0 6px"><strong>PT</strong> — O link vale por 24 horas. Se você não criou uma conta, ignore esta mensagem.</p>
<p style="margin:0 0 6px"><strong>EN</strong> — This link is valid for 24 hours. If you did not create an account, you can safely ignore this message.</p>
<p style="margin:0"><strong>ES</strong> — El enlace es válido por 24 horas. Si no creaste una cuenta, ignora este mensaje.</p>
</td></tr>
</table>
<p style="margin:16px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#8a7f85">Acervo Feminista · <a href="${site}" style="color:#8a7f85">${site.replace(/^https?:\/\//,'')}</a></p>
</td></tr>
</table>
</body></html>`;
}

async function sendVerificationEmail(email){
 const link=`${siteUrl()}/api/verify-signup?token=${encodeURIComponent(createToken(email))}`;
 const r=await fetch('https://api.resend.com/emails',{
  method:'POST',
  headers:{Authorization:`Bearer ${process.env.RESEND_API_KEY}`,'Content-Type':'application/json'},
  body:JSON.stringify({
   from:`Acervo Feminista <no-reply@${process.env.RESEND_EMAIL_DOMAIN}>`,
   to:[email],
   reply_to:ADMIN_EMAIL,
   subject:'Confirme seu e-mail para entrar no Acervo Feminista',
   html:emailHtml(link),
   text:`Bem-vinda ao Acervo Feminista!\n\nConfirme seu e-mail para participar da comunidade: ${link}\n\nPT: O link vale por 24 horas. Se você não criou uma conta, ignore esta mensagem.\nEN: This link is valid for 24 hours. If you did not create an account, ignore this message.\nES: El enlace es válido por 24 horas. Si no creaste una cuenta, ignora este mensaje.`,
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
