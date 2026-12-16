import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
// Pure routing/header helpers shared with the existing alternate host adapter.
import { route, withHeaders } from '../cloudflare/routing.js';

const API_NAMES = new Set(['admin','attachment','auth-proxy','backup','discussions','external','file','media','public','restore','search','subtitles','transcribe-video','upload-token','verify-signup']);
const TYPES = {'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.avif':'image/avif','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.vtt':'text/vtt; charset=utf-8','.json':'application/json','.ico':'image/x-icon','.webmanifest':'application/manifest+json','.xml':'application/xml','.txt':'text/plain; charset=utf-8','.bib':'application/x-bibtex','.mp4':'video/mp4','.webm':'video/webm','.mp3':'audio/mpeg','.pdf':'application/pdf'};

function enhance(res, pathname) {
  for (const [key,value] of withHeaders(new Response(),pathname).headers) res.setHeader(key,value);
  res.status = code => { res.statusCode=code; return res; };
  res.json = data => { res.setHeader('Content-Type','application/json; charset=utf-8'); res.end(JSON.stringify(data)); return res; };
  res.send = data => { if(data!==null&&typeof data==='object'&&!Buffer.isBuffer(data)) return res.json(data); res.end(data); return res; };
}
async function body(req, maxBytes) {
  const parts=[]; let size=0;
  for await(const part of req) {
    size+=part.length;
    if(size>maxBytes) { const error=new Error('body_too_large'); error.status=413; throw error; }
    parts.push(part);
  }
  if(!size)return undefined;
  const raw=Buffer.concat(parts).toString();
  try{return JSON.parse(raw);}catch{return raw;}
}

export function createApp({ root=process.cwd(), loadApi, maxBodyBytes=16*1024**2 }={}) {
  const dist=path.resolve(root,'dist');
  loadApi ??= name => import(pathToFileURL(path.join(root,'api',name+'.js')).href);
  const server=http.createServer(async(req,res)=>{
    try {
      const url=new URL(req.url,'https://'+(req.headers.host||'localhost'));
      enhance(res,url.pathname);
      if(url.pathname==='/healthz') {
        res.setHeader('Cache-Control','no-store');
        return res.status(200).json({ok:true});
      }
      const target=route(url);
      if(target.redirect){res.statusCode=308;res.setHeader('Location',target.redirect);return res.end();}
      if(target.url.pathname.startsWith('/api/')) {
        const name=target.url.pathname.slice(5);
        if(!API_NAMES.has(name))return res.status(404).json({error:'Não encontrado.'});
        req.query=Object.fromEntries(target.url.searchParams);
        // A caller must not select its own IP key to evade shared rate limits.
        // The safe default is a shared bucket until the deployment's proxy chain
        // has been verified. Do not trust arbitrary X-Forwarded-For headers.
        req.headers['x-real-ip']='render-unverified-ingress';
        delete req.headers['x-vercel-forwarded-for'];
        req.body=await body(req,maxBodyBytes);
        return await(await loadApi(name)).default(req,res);
      }
      if(!['GET','HEAD'].includes(req.method))return res.status(405).end();
      const decoded=decodeURIComponent(target.url.pathname);
      if(decoded.includes('\0')||decoded.includes('\\')||decoded.split('/').some(p=>p.startsWith('.'))) return res.status(404).end();
      let file=path.resolve(dist,'.'+decoded);
      if(file!==dist&&!file.startsWith(dist+path.sep))return res.status(404).end();
      let info=await stat(file).catch(()=>null);
      if(info?.isDirectory()){file=path.join(file,'index.html');info=await stat(file).catch(()=>null);}
      if(!info?.isFile()) {
        const notFound=path.join(dist,'404.html');
        const missing=await stat(notFound).catch(()=>null);
        res.statusCode=404;res.setHeader('Content-Type','text/html; charset=utf-8');
        if(!missing||req.method==='HEAD')return res.end();
        return createReadStream(notFound).on('error',()=>res.destroy()).pipe(res);
      }
      res.setHeader('Content-Type',TYPES[path.extname(file)]||'application/octet-stream');
      res.setHeader('Accept-Ranges','bytes');
      res.setHeader('Last-Modified',info.mtime.toUTCString());
      let start=0,end=info.size-1;
      if(req.headers.range) {
        const match=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
        if(match&&(match[1]||match[2])) {
          if(match[1]) {start=Number(match[1]);if(match[2])end=Math.min(Number(match[2]),end);}
          else start=Math.max(0,info.size-Number(match[2]));
          if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>end||start>=info.size||(!match[1]&&Number(match[2])===0)) {
            res.setHeader('Content-Range',`bytes */${info.size}`);return res.status(416).end();
          }
          res.statusCode=206;res.setHeader('Content-Range',`bytes ${start}-${end}/${info.size}`);
        }
      }
      res.setHeader('Content-Length',Math.max(0,end-start+1));
      if(req.method==='HEAD'||!info.size)return res.end();
      const stream=createReadStream(file,{start,end});
      stream.on('error',()=>res.destroy());
      res.on('close',()=>stream.destroy());
      return stream.pipe(res);
    } catch(error) {
      console.error('render_request_failed',{code:error.status===413?'body_too_large':'request_failed'});
      if(!res.headersSent){res.statusCode=error.status===413?413:error instanceof URIError?400:503;res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify({error:'Não foi possível atender esta requisição.'}));}
      else res.end();
    }
  });
  server.requestTimeout=300000;
  return server;
}
