import { build } from 'esbuild';
import { stat } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
const result = spawnSync('npm', ['run', 'build'], { stdio: 'inherit', shell: process.platform === 'win32' });
if (result.status !== 0) process.exit(result.status || 1);
for (const [entry, output] of Object.entries({
  admin: 'admin.bundle', senha: 'senha.bundle', community: 'community.v6.bundle',
  editor: 'editor.bundle', 'youtube-captions': 'youtube-captions',
})) {
  await build({
    entryPoints: [`client/${entry}.js`], bundle: true, minify: true, format: 'esm',
    outfile: `dist/assets/${output}.js`,
    alias: { '@vercel/blob/client': './cloudflare/client-upload.js' },
  });
}
// Give a useful error before publication for assets above Cloudflare's per-file limit.
import { readdir } from 'node:fs/promises';
async function check(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) await check(path);
    else if ((await stat(path)).size > 25 * 1024 ** 2) throw new Error(`Asset maior que 25 MiB: ${path}. Mova-o para R2 antes do deploy.`);
  }
}
await check('dist');
console.log('Cloudflare: Astro + bundles de upload R2 preparados em dist/.');
