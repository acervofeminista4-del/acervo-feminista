import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

async function files(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (await Promise.all(entries.map(entry => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? files(file) : [file];
  }))).flat();
}

const pages = (await files('src/pages')).filter(file => file.endsWith('.html'));
assert.equal(pages.length, 30);
for (const route of ['apoie', 'tribunas-de-debates']) assert.ok(pages.includes(`src/pages/${route}/index.html`));
for (const page of pages) {
  const relative = path.relative('src/pages', page);
  assert.deepEqual(await readFile(path.join('dist', relative)), await readFile(page), relative);
}
// Every existing static asset (including PDFs, captions and verification files)
// must still be available at the same URL, with no transformation.
const assets = await files('public');
for (const asset of assets) {
  const relative = path.relative('public', asset);
  assert.deepEqual(await readFile(path.join('dist', relative)), await readFile(asset), relative);
}
const config = JSON.parse(await readFile('vercel.json', 'utf8'));
assert.equal(config.buildCommand, 'npm run build');
assert.equal(config.outputDirectory, 'dist');
assert.ok(config.rewrites.some(rule => rule.source === '/admin' && rule.destination === '/admin.html'));
assert.ok(config.rewrites.some(rule => rule.source === '/senha' && rule.destination === '/senha.html'));
assert.ok(config.rewrites.some(rule => rule.source === '/api/auth/:path*'));
assert.ok(config.crons.some(rule => rule.path === '/api/backup'));
assert.equal(config.functions['api/backup.js'].maxDuration, 300);
console.log(`PASS Astro: ${pages.length} pages and ${assets.length} assets preserved byte-for-byte; API rewrites and backup configuration retained.`);
