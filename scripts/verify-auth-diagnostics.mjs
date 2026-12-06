import assert from 'node:assert/strict';
import handler from '../api/auth-proxy.js';
const previous={fetch:globalThis.fetch,warn:console.warn,base:process.env.NEON_AUTH_BASE_URL};
const records=[];
process.env.NEON_AUTH_BASE_URL='https://auth.example.invalid/neondb/auth';
console.warn=(...args)=>records.push(args);
const raw=JSON.stringify({code:'INVALID_REDIRECT_URL',message:'sensitive-fixture'});
globalThis.fetch=async()=>({status:403,headers:{get:()=>null,getSetCookie:()=>[]},arrayBuffer:async()=>Buffer.from(raw)});
const response=()=>({status(code){this.code=code;return this;},json(data){this.data=data;},send(data){this.data=data;},setHeader(){}});
try{
 const res=response();
 await handler({method:'POST',headers:{origin:'https://acervofeminista.org'},query:{p:'request-password-reset'},body:{email:'private@example.invalid',password:'private-fixture',redirectTo:'https://acervofeminista.org/senha.html?token=private-fixture'}},res);
 assert.equal(res.code,403);assert.equal(res.data.toString(),raw);
 const detail=records[0][1];assert.equal(detail.stage,'upstream');assert.equal(detail.code,'INVALID_REDIRECT_URL');assert.equal(detail.returnTarget,'https://acervofeminista.org/senha.html');assert.equal(detail.authHost,'auth.example.invalid');
 assert.doesNotMatch(JSON.stringify(records),/private|sensitive|token=/);
 const local=response();await handler({method:'POST',headers:{origin:'https://evil.invalid'},query:{p:'request-password-reset'}},local);assert.equal(local.code,403);assert.equal(records.at(-1)[1].stage,'proxy-origin');
}finally{globalThis.fetch=previous.fetch;console.warn=previous.warn;if(previous.base===undefined)delete process.env.NEON_AUTH_BASE_URL;else process.env.NEON_AUTH_BASE_URL=previous.base;}
console.log('PASS denial diagnostics: distinguishes proxy/upstream, safe code and destinations, unchanged response, no credentials or query tokens logged.');
