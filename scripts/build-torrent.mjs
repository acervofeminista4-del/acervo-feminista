// Reproduce the pinned upstream browser distribution without installing its Node-only dependency tree.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { build } from 'esbuild';

const version = '3.0.21';
const integrity = 'PFgLphma0dsUWmbWrZ016Cja+j+3D3DXuhk09A5u9qVAzH1T4Vj1VZd8j+zb8sDwPv7NA7+qgPtDEN4iFd6wdw==';
const root = new URL('../', import.meta.url);
const destination = new URL('../public/torrent/', import.meta.url);
const temp = await mkdtemp(path.join(tmpdir(), 'acervo-webtorrent-'));
try {
  execFileSync('npm', ['pack', `webtorrent@${version}`, '--ignore-scripts', '--pack-destination', temp], { cwd: temp, stdio: ['ignore', 'pipe', 'pipe'] });
  const archive = path.join(temp, `webtorrent-${version}.tgz`);
  const digest = createHash('sha512').update(await readFile(archive)).digest('base64');
  if (digest !== integrity) throw new Error('A integridade do pacote WebTorrent não corresponde à versão fixada.');
  await mkdir(new URL('vendor/', destination), { recursive: true });
  for (const [source, target] of [['dist/webtorrent.min.js', 'vendor/webtorrent.min.js'], ['LICENSE', 'vendor/LICENSE-WebTorrent.txt']]) {
    const contents = execFileSync('tar', ['-xOf', archive, 'package/' + source], { maxBuffer: 10 * 1024 * 1024 }).toString();
    await writeFile(new URL(target, destination), contents.replace(/^\/\/# sourceMappingURL=.*$/gm, ''));
  }
  await build({ absWorkingDir: root.pathname, entryPoints: ['client/torrent.js'], outfile: 'public/torrent/player.js', bundle: true, minify: true, format: 'esm', external: ['/torrent/vendor/webtorrent.min.js'] });
  const workerSource = path.join(temp, 'worker-server.js');
  await writeFile(workerSource, execFileSync('tar', ['-xOf', archive, 'package/lib/worker-server.js']));
  await build({ absWorkingDir: root.pathname, entryPoints: ['client/torrent-worker.js'], outfile: 'public/torrent/sw.js', bundle: true, minify: true, plugins: [{ name: 'pinned-worker', setup(builder) { builder.onResolve({ filter: /^webtorrent-worker-server$/ }, () => ({ path: workerSource })); } }] });
  console.log(`Player e worker WebTorrent ${version} gerados com integridade SHA-512 verificada.`);
} finally { await rm(temp, { recursive: true, force: true }); }
