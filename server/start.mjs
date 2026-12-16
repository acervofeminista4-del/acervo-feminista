import { createApp } from './app.mjs';
const required=['DATABASE_URL','NEON_AUTH_BASE_URL','NEON_AUTH_JWKS_URL','BLOB_READ_WRITE_TOKEN','CRON_SECRET'];
const missing=required.filter(key=>!process.env[key]);
if(missing.length)throw new Error('Configure as variáveis no Render: '+missing.join(', '));
const port=Number(process.env.PORT||10000);
const server=createApp();
server.listen(port,'0.0.0.0',()=>console.log('Acervo Feminista: servidor iniciado na porta '+port));
process.on('SIGTERM',()=>{server.close(()=>process.exit(0));setTimeout(()=>process.exit(0),10000).unref();});
