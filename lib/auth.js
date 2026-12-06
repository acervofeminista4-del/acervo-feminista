import { neon } from '@neondatabase/serverless';
import { createRemoteJWKSet, jwtVerify } from 'jose';
export const sql = neon(process.env.DATABASE_URL);
const issuer = new URL(process.env.NEON_AUTH_BASE_URL).origin;
const jwks = createRemoteJWKSet(new URL(process.env.NEON_AUTH_JWKS_URL));
const ADMIN_ERROR_CODES = new Set([
 'ERR_JWT_EXPIRED', 'ERR_JWT_CLAIM_VALIDATION_FAILED', 'ERR_JWS_SIGNATURE_VERIFICATION_FAILED',
 'ERR_JWKS_NO_MATCHING_KEY', 'ERR_JWKS_TIMEOUT', 'ERR_JWS_INVALID', 'ERR_JWT_INVALID',
 '42P01', '28P01', '3D000', 'ECONNRESET', 'ETIMEDOUT',
]);
function adminDenied(reason, code) {
 const detail = { reason };
 if (code) detail.code = ADMIN_ERROR_CODES.has(code) ? code : 'UNCLASSIFIED';
 console.warn('admin_auth_denied', detail);
 return null;
}
export async function requireAdmin(req) {
 const header = req.headers.authorization || '';
 const token = header.startsWith('Bearer ') ? header.slice(7) : '';
 if (!token) return adminDenied('missing_bearer');
 let payload;
 try { ({ payload } = await jwtVerify(token, jwks, { issuer })); }
 catch (error) { return adminDenied('token_verification_failed', error?.code || 'UNCLASSIFIED'); }
 if (!payload.sub) return adminDenied('missing_subject');
 let rows;
 try { rows = await sql`SELECT id,email,role FROM neon_auth."user" WHERE id=${payload.sub} LIMIT 1`; }
 catch (error) { return adminDenied('user_lookup_failed', error?.code || 'UNCLASSIFIED'); }
 const user = rows[0];
 if (!user) return adminDenied('user_not_found');
 if (user.role !== 'admin') return adminDenied('role_not_admin');
 if (typeof user.email !== 'string' || user.email.toLowerCase() !== 'acervofeminista4@gmail.com') return adminDenied('email_not_allowed');
 return user;
}
export async function requireUser(req){const header=req.headers.authorization||'';if(!header.startsWith('Bearer '))return null;try{const {payload}=await jwtVerify(header.slice(7),jwks,{issuer});if(!payload.sub)return null;return {id:String(payload.sub)};}catch{return null;}}
