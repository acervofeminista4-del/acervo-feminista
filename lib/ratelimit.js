import { createHash } from 'node:crypto';
import { sql } from './auth.js';

let ready;
function ensureTable(){
 ready ??= sql`CREATE TABLE IF NOT EXISTS public.rate_limits(key text NOT NULL,at timestamptz NOT NULL DEFAULT now())`
  .then(()=>sql`CREATE INDEX IF NOT EXISTS rate_limits_key_at_idx ON public.rate_limits(key,at)`)
  .catch(e=>{ready=undefined;throw e;});
 return ready;
}

export const hashKey=(value)=>createHash('sha256').update(String(value)).digest('hex').slice(0,32);

export function clientIp(req){
 const real=String(req.headers['x-real-ip']||req.headers['x-vercel-forwarded-for']||'').trim();
 if(real)return real;
 return String(req.headers['x-forwarded-for']||'').split(',')[0].trim()||'unknown';
}

// Counts this attempt in the shared database so the limit holds across serverless instances.
export async function exceeded(key,limit,windowSeconds){
 await ensureTable();
 const results=await sql.transaction([
  sql`DELETE FROM public.rate_limits WHERE at<now()-interval '1 day'`,
  sql`INSERT INTO public.rate_limits(key) VALUES(${key})`,
  sql`SELECT count(*)::int AS n FROM public.rate_limits WHERE key=${key} AND at>now()-make_interval(secs=>${windowSeconds})`,
 ]);
 return results[2][0].n>limit;
}
