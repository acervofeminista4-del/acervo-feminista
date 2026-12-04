import {sql} from '../lib/auth.js';

const WINDOW_MINUTES=3;
const EMAIL_PATTERN=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({error:'Método não permitido.'});
 const email=String(req.body?.email||'').trim().toLowerCase();
 if(!EMAIL_PATTERN.test(email)||email.length>254)return res.status(400).json({error:'E-mail inválido.'});
 try{
  await sql`UPDATE neon_auth."user" SET "emailVerified"=true,"updatedAt"=now() WHERE lower(email)=${email} AND "emailVerified"=false AND "createdAt">now()-make_interval(mins=>${WINDOW_MINUTES})`;
  return res.status(200).json({ok:true});
 }catch(e){console.error('verify_signup_failed',{code:e.code||'ERROR'});return res.status(500).json({error:'Não foi possível concluir o cadastro.'});}
}
