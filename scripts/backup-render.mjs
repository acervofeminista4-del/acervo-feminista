// Run only after explicitly configuring the destination URL and secret.
const base=process.env.RENDER_BACKUP_URL;
const secret=process.env.RENDER_CRON_SECRET;
if(!base||!secret)throw new Error('Configure RENDER_BACKUP_URL e RENDER_CRON_SECRET no ambiente do agendador.');
const url=new URL(base);
if(url.protocol!=='https:'||url.username||url.password||url.pathname!=='/api/backup'||url.search||url.hash)throw new Error('RENDER_BACKUP_URL deve ser uma URL HTTPS exata terminada em /api/backup, sem credenciais ou parâmetros.');
const response=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+secret},redirect:'error',signal:AbortSignal.timeout(9*60*1000)});
if(!response.ok)throw new Error('Falha no backup Render: HTTP '+response.status);
const data=await response.json();
if(!data.ok)throw new Error('Backup não confirmado.');
console.log('Backup concluído.',JSON.stringify({copied:data.mediaCopied,pending:data.mediaPending}));
if(data.mediaPending>0)throw new Error('Há arquivos pendentes. Confira o painel e execute outro backup.');
