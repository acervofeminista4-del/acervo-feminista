import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { SITE, ROUTES, routePath } from './seo-routes.mjs';

const origin = 'https://acervofeminista.org';
const paths = ['/', ...ROUTES.map(routePath), '/apoie/', '/tribunas-de-debates/'];
assert.equal(SITE, origin);
for (const pathname of paths) {
  const html = readFileSync(`src/pages${pathname}index.html`, 'utf8');
  const canonicals = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
  assert.equal(canonicals.length, 1, pathname);
  assert.equal(canonicals[0][1], origin + pathname, pathname);
  assert.doesNotMatch(html, /<meta name="robots" content="[^"]*noindex/i, pathname);
  assert.ok(!html.includes('https://www.acervofeminista.site'), pathname);
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    assert.ok(JSON.parse(json)['@graph'].some(node => node.url === origin + pathname), pathname);
  }
}
const sitemap = readFileSync('public/sitemap.xml', 'utf8');
const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
assert.deepEqual(locations.sort(), paths.map(pathname => origin + pathname).sort());
const robots = readFileSync('public/robots.txt', 'utf8');
assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`));
assert.ok(robots.includes('Allow: /'));
for (const pathname of ['/admin', '/admin.html', '/senha', '/senha.html', '/api/']) {
  assert.ok(robots.includes(`Disallow: ${pathname}\n`));
}

// Run both the editable router and the published asset: route navigation and
// browser history must not restore the old canonical, including on previews.
for (const file of ['scripts/routes-client.js', 'public/assets/routes.js']) {
  const listeners = {};
  let canonical;
  const context = {
    location: { pathname: '/', origin: 'https://preview.example.invalid' },
    history: { pushState() {} },
    document: {
      documentElement: { getAttribute: () => 'Home', setAttribute() {} },
      querySelector(selector) {
        if (selector === 'link[rel="canonical"]') return { setAttribute: (_name, value) => { canonical = value; } };
        return null;
      },
      addEventListener() {},
    },
    addEventListener: (name, callback) => { listeners[name] = callback; },
    scrollTo() {},
    jumpToCategory() {},
  };
  context.window = context;
  context.__ACERVO_ROUTES = ROUTES.map(route => ({ ...route, path: routePath(route) }));
  vm.runInNewContext(readFileSync(file, 'utf8'), context);
  context.window.jumpToCategory(ROUTES[0].category);
  assert.equal(canonical, origin + routePath(ROUTES[0]), file);
  context.location.pathname = routePath(ROUTES[1]);
  listeners.popstate();
  assert.equal(canonical, origin + routePath(ROUTES[1]), file);
  context.location.pathname = '/';
  listeners.popstate();
  assert.equal(canonical, origin + '/', file);
}
console.log(`PASS SEO domain: ${paths.length} public canonicals, sitemap, robots, structured data and client navigation use ${origin}.`);
