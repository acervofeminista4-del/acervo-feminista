import assert from 'node:assert/strict';
import handler from '../api/auth-proxy.js';
const savedFetch = globalThis.fetch;
const savedBase = process.env.NEON_AUTH_BASE_URL;
process.env.NEON_AUTH_BASE_URL = 'https://auth.example.invalid/neondb/auth';
const systemKeys = ['VERCEL_ENV', 'VERCEL_URL', 'VERCEL_BRANCH_URL'];
const savedSystem = Object.fromEntries(systemKeys.map(key => [key, process.env[key]]));
for (const key of systemKeys) delete process.env[key];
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
  process.env.VERCEL_URL = 'own-preview-123.vercel.app';
  process.env.VERCEL_BRANCH_URL = 'own-project-git-test-team.vercel.app';
  const previewOrigins = ['https://own-preview-123.vercel.app', 'https://own-project-git-test-team.vercel.app'];
  for (const environment of ['production', 'development', 'preview']) {
    process.env.VERCEL_ENV = environment;
    for (const origin of previewOrigins) {
      const count = calls.length;
      const result = response(); await handler(request(origin), result);
      assert.equal(result.code, environment === 'preview' ? 200 : 403);
      assert.equal(calls.length, count + (environment === 'preview' ? 1 : 0));
      if (environment === 'preview') assert.equal(calls.at(-1).headers.Origin, origin);
    }
  }
  // Spoofed request headers, other projects, suffixes, ports and paths add no trust.
  for (const origin of ['https://other.vercel.app', 'https://own-preview-123.vercel.app.evil.invalid', 'http://own-preview-123.vercel.app', 'https://own-preview-123.vercel.app:443', 'https://own-preview-123.vercel.app/']) {
    const count = calls.length;
    const result = response(); const spoofed = request(origin);
    spoofed.headers.host = origin.slice(8); spoofed.headers['x-forwarded-host'] = origin.slice(8);
    await handler(spoofed, result); assert.equal(result.code, 403); assert.equal(calls.length, count);
  }
  delete process.env.VERCEL_URL; delete process.env.VERCEL_BRANCH_URL;
  const missing = response(); await handler(request(previewOrigins[0]), missing); assert.equal(missing.code, 403);
  process.env.VERCEL_URL = 'evil.invalid/path';
  const invalid = response(); await handler(request('https://evil.invalid/path'), invalid); assert.equal(invalid.code, 403);
  const req = {method:'GET',query:{p:'get-session'},headers:{cookie:'session=test'}};
  const res = response(); await handler(req, res);
  assert.equal(calls.at(-1).headers.Origin, 'https://acervofeminista.org');
  assert.equal(calls.at(-1).headers.Cookie, 'session=test');
  assert.equal(res.headers['Cache-Control'], 'no-store');
  console.log('PASS auth proxy: only exact own deployment/branch origins accepted in Preview; production unchanged; exact .org and legacy origins preserved; unknown origins blocked before fetch; session/cookie behavior retained.');
} finally {
  for (const key of systemKeys) {
    if (savedSystem[key] === undefined) delete process.env[key]; else process.env[key] = savedSystem[key];
  }
  globalThis.fetch = savedFetch;
  if (savedBase === undefined) delete process.env.NEON_AUTH_BASE_URL; else process.env.NEON_AUTH_BASE_URL = savedBase;
}
