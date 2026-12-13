import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

let failed = false;
for (const file of readdirSync('scripts').filter(name => /^verify-.*\.mjs$/.test(name) && !['verify-all.mjs', 'verify-astro.mjs'].includes(name)).sort()) {
  const result = spawnSync(process.execPath, [`scripts/${file}`], { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) failed = true;
}
if (failed) process.exit(1);
