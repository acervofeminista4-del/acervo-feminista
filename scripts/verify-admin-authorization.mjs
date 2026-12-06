import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync('lib/auth.js','utf8').replace(/^import .*;\n/gm,'').replace(/export /g,'');
let rows=[], jwtError=null, dbError=null, payload={sub:'private-user-id'};
const records=[];
const context=vm.createContext({process:{env:{DATABASE_URL:'private-connection',NEON_AUTH_BASE_URL:'https://auth.example.invalid/auth',NEON_AUTH_JWKS_URL:'https://auth.example.invalid/jwks'}},URL,
 neon:()=>async()=>{if(dbError)throw dbError;return rows;},createRemoteJWKSet:()=>({}),jwtVerify:async()=>{if(jwtError)throw jwtError;return{payload};},console:{warn:(name,data)=>records.push({name,...data})}});
vm.runInContext(source,context);
const req={headers:{authorization:'Bearer private-token'}};
async function denied(reason,request=req){assert.equal(await context.requireAdmin(request),null);assert.equal(records.at(-1).reason,reason);}
await denied('missing_bearer',{headers:{}});
jwtError={code:'ERR_JWT_EXPIRED',message:'private-message'};await denied('token_verification_failed');assert.equal(records.at(-1).code,'ERR_JWT_EXPIRED');jwtError=null;
payload={};await denied('missing_subject');payload={sub:'private-user-id'};
dbError={code:'42P01',message:'private-sql'};await denied('user_lookup_failed');dbError=null;
await denied('user_not_found');
rows=[{email:'private@example.invalid',role:'user'}];await denied('role_not_admin');
rows=[{email:'private@example.invalid',role:'admin'}];await denied('email_not_allowed');
rows=[{id:'private-user-id',email:'ACERVOFEMINISTA4@GMAIL.COM',role:'admin'}];const before=records.length;assert.equal(await context.requireAdmin(req),rows[0]);assert.equal(records.length,before);
jwtError={code:'private-arbitrary-code'};await denied('token_verification_failed');assert.equal(records.at(-1).code,'UNCLASSIFIED');
assert.doesNotMatch(JSON.stringify(records),/private|@|Bearer|postgres|https/);
console.log('PASS admin authorization: denial stages, fixed error codes, admin rules unchanged, success not logged, no account or credential data.');
