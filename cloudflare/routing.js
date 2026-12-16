import config from '../vercel.json' with { type: 'json' };

export function route(url) {
  const path = url.pathname;
  let destination;
  if (path === '/audiovisual/palestras-e-conferencias' || path.startsWith('/audiovisual/palestras-e-conferencias/')) {
    destination = path.replace('/audiovisual/palestras-e-conferencias', '/audiovisual/conferencias-e-debates');
  } else if (/^(www\.)?acervofeminista\.site$/.test(url.hostname) && /^\/admin(?:\/.*|\.html)?$/.test(path)) {
    destination = 'https://acervofeminista.org' + (path === '/admin.html' ? '/admin' : path);
  } else if (/^\/(categoria|secao|audiovisual)\/?$/.test(path) || path === '/index.html') destination = '/';
  if (destination) return { redirect: new URL(destination + url.search, url).href };
  const rewritten = new URL(url);
  if (path === '/favicon.ico') rewritten.pathname = '/favicon.svg';
  if (path === '/admin') rewritten.pathname = '/admin.html';
  if (path === '/senha') rewritten.pathname = '/senha.html';
  if (path === '/api/auth' || path.startsWith('/api/auth/')) {
    rewritten.pathname = '/api/auth-proxy';
    rewritten.searchParams.set('p', path.slice('/api/auth'.length).replace(/^\//, ''));
  }
  return { url: rewritten };
}

const headerRules = [
  /^\/.*$/, /^\/(admin|admin\.html|senha|senha\.html)$/, /^\/api\//,
  /^\/assets\/media\//, /^\/assets\/(fonts|fontawesome)\//,
  /^\/assets\/.*\.(css|js|json)$/, /^\/sw\.js$/, /^\/manifest\.webmanifest$/, /^\/legendas\//,
];
// Keep this table coupled to vercel.json rather than silently omitting new rules.
if (headerRules.length !== config.headers.length) throw new Error('Atualize as regras de headers Cloudflare.');

export function withHeaders(response, pathname) {
  const headers = new Headers(response.headers);
  config.headers.forEach((rule, index) => {
    if (headerRules[index].test(pathname)) for (const { key, value } of rule.headers) {
      // API handlers may intentionally set a stricter CSP or cache policy.
      if (!headers.has(key)) headers.set(key, value);
    }
  });
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
