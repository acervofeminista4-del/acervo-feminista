import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
const result=spawnSync('npm',['run','build'],{stdio:'inherit',shell:process.platform==='win32'});
if(result.status!==0)process.exit(result.status||1);
for(const [entry,output] of Object.entries({admin:'admin.bundle',senha:'senha.bundle',community:'community.v6.bundle',editor:'editor.bundle','youtube-captions':'youtube-captions'})) {
  // Unlike Cloudflare, Render uses the original Blob upload client.
  await build({entryPoints:[`client/${entry}.js`],bundle:true,minify:true,format:'esm',outfile:`dist/assets/${output}.js`});
}
console.log('Render: Astro e clientes Blob preparados em dist/.');
