import assert from 'node:assert/strict';
import handler from '../api/auth-proxy.js';
const savedFetch = globalThis.fetch;
const savedBase = process.env.NEON_AUTH_BASE_URL;
process.env.NEON_AUTH_BASE_URL = 'https://auth.example.invalid/neondb/auth';
let calls = [];
globalThis.fetch = async (url, options) => {
  calls.push({url, ...options});
  return {
    status: 200,
    headers: {
      get: name => name === 'content-type' ? 'application/json' : null,
      getSetCookie: () => ['session=test; Domain=auth.example.invalid; Path=/; HttpOnly; Secure; SameSite=None'],
    },
    arrayBuffer: async () => new TextEncoder().encode('{"ok":true}').buffer,
  };
};
function response() {
  return { headers: {}, status(code) { this.code = code; return this; }, json(data) { this.data = data; return this; }, send(data) { this.data = data; return this; }, setHeader(name, value) { this.headers[name] = value; } };
}
const request = origin => ({method:'POST',query:{p:'sign-in/email'},headers:{origin,'content-type':'application/json'},body:{email:'test@example.invalid',password:'fixture-only'}});
try {
  for (const origin of ['https://acervofeminista.org','https://www.acervofeminista.org','https://acervofeminista.site','https://www.acervofeminista.site']) {
    const res = response(); await handler(request(origin), res);
    assert.equal(res.code, 200);
    assert.equal(calls.at(-1).Origin, undefined);
    assert.equal(calls.at(-1).headers.Origin, origin);
    assert.equal(calls.at(-1).url, 'https://auth.example.invalid/neondb/auth/sign-in/email');
    assert.equal(calls.at(-1).redirect, 'manual');
    assert.match(res.headers['Set-Cookie'][0], /SameSite=Lax/);
    assert.doesNotMatch(res.headers['Set-Cookie'][0], /Domain=|SameSite=None/);
  }
  const before = calls.length;
  for (const origin of ['https://evil.invalid','https://acervofeminista.org.evil.invalid','null','http://acervofeminista.org']) {
    const res = response(); await handler(request(origin), res); assert.equal(res.code, 403);
  }
  assert.equal(calls.length, before);
  const req = {method:'GET',query:{p:'get-session'},headers:{cookie:'session=test'}};
  const res = response(); await handler(req, res);
  assert.equal(calls.at(-1).headers.Origin, 'https://acervofeminista.org');
  assert.equal(calls.at(-1).headers.Cookie, 'session=test');
  assert.equal(res.headers['Cache-Control'], 'no-store');
  console.log('PASS auth proxy: exact .org and legacy origins preserved; unknown origins blocked before fetch; session/cookie behavior retained.');
} finally {
  globalThis.fetch = savedFetch;
  if (savedBase === undefined) delete process.env.NEON_AUTH_BASE_URL; else process.env.NEON_AUTH_BASE_URL = savedBase;
}
