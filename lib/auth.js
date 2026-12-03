import { neon } from '@neondatabase/serverless';
import { createRemoteJWKSet, jwtVerify } from 'jose';
export const sql = neon(process.env.DATABASE_URL);
const issuer = new URL(process.env.NEON_AUTH_BASE_URL).origin;
const jwks = createRemoteJWKSet(new URL(process.env.NEON_AUTH_JWKS_URL));
export async function requireAdmin(req) {
 const header=req.headers.authorization||'';const token=header.startsWith('Bearer ')?header.slice(7):'';if(!token)return null;
 try{const {payload}=await jwtVerify(token,jwks,{issuer});const rows=await sql`SELECT id,email,role FROM neon_auth."user" WHERE id=${payload.sub} LIMIT 1`;const u=rows[0];if(!u||u.role!=='admin'||u.email.toLowerCase()!=='acervofeminista4@gmail.com')return null;return u;}catch(e){console.error('admin_auth_failed',{code:e.code||'AUTH_ERROR'});return null;}
}
export async function requireUser(req){const header=req.headers.authorization||'';if(!header.startsWith('Bearer '))return null;try{const {payload}=await jwtVerify(header.slice(7),jwks,{issuer});if(!payload.sub)return null;return {id:String(payload.sub)};}catch{return null;}}
