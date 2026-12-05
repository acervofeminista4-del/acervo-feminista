import { torrentMagnet } from '../lib/torrent-link.js';

const $ = id => document.getElementById(id);
const video = $('torrent-video');
const rate = $('torrent-rate');
const applyRate = () => { video.playbackRate = Number(rate.value); };
rate.onchange = applyRate;
video.addEventListener('loadedmetadata', applyRate);
video.addEventListener('ratechange', () => { rate.value = String(video.playbackRate); });
const files = $('torrent-files');
const input = $('torrent-magnet');
const status = $('torrent-status');
const external = $('torrent-external');
let client = null;
let torrent = null;
let interval = null;
let generation = 0;
let timer = null;
let selectedFile = null;
let library;
let lastDownloaded = 0;
let lastProgress = 0;

function message(text) { status.textContent = text; }
function setMagnet(value) {
  const magnet = torrentMagnet(value);
  external.hidden = !magnet;
  if (magnet) external.href = magnet;
  else external.removeAttribute('href');
  $('torrent-copy').disabled = !magnet;
}
function stop(note = 'Sessão encerrada. Nenhuma transferência P2P permanece ativa nesta página.') {
  generation++;
  clearInterval(interval); clearTimeout(timer);
  interval = timer = null;
  video.pause(); video.removeAttribute('src'); video.load();
  video.hidden = true;
  files.replaceChildren(); files.disabled = true;
  torrent = null; selectedFile = null;
  if (client) {
    const old = client; client = null;
    old.destroy(error => { if (error) console.warn('torrent_cleanup_failed'); });
  }
  $('torrent-start').disabled = false;
  $('torrent-stop').disabled = true;
  $('torrent-stats').textContent = '';
  if (note) message(note);
}
async function workerReady() {
  if (!navigator.serviceWorker || !window.isSecureContext) throw new Error('A reprodução requer HTTPS e suporte a Service Worker. Use o aplicativo externo neste navegador.');
  // A separate, narrow scope avoids replacing the site's offline service worker.
  const registration = await navigator.serviceWorker.register('/torrent/sw.js', { scope: '/torrent/' });
  if (registration.active?.state !== 'activated') {
    await new Promise((resolve, reject) => {
      const worker = registration.installing || registration.waiting || registration.active;
      if (!worker) return reject(new Error('Service Worker indisponível. Recarregue e tente novamente.'));
      const timeout = setTimeout(() => { cleanup(); reject(new Error('O player demorou a preparar o streaming. Tente novamente.')); }, 15000);
      const change = () => {
        if (worker.state === 'activated') { cleanup(); resolve(); }
        else if (worker.state === 'redundant') { cleanup(); reject(new Error('Não foi possível ativar o streaming.')); }
      };
      const cleanup = () => { clearTimeout(timeout); worker.removeEventListener('statechange', change); };
      worker.addEventListener('statechange', change); change();
    });
  }
  if (navigator.serviceWorker.controller?.scriptURL !== registration.active?.scriptURL) {
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => { cleanup(); reject(new Error('Recarregue o player para ativar o streaming neste navegador.')); }, 10000);
      const change = () => {
        if (navigator.serviceWorker.controller?.scriptURL === registration.active?.scriptURL) { cleanup(); resolve(); }
      };
      const cleanup = () => { clearTimeout(timeout); navigator.serviceWorker.removeEventListener('controllerchange', change); };
      navigator.serviceWorker.addEventListener('controllerchange', change); change();
    });
  }
  return registration;
}
function renderFile() {
  if (!torrent) return;
  const file = torrent.files[Number(files.value)];
  if (!file) return;
  selectedFile = file;
  video.pause(); video.removeAttribute('src'); video.load();
  video.hidden = false;
  file.streamTo(video);
  message('Arquivo selecionado: ' + file.name + '. Aguarde o buffer e use os controles para reproduzir.');
}
files.onchange = renderFile;
video.onerror = () => {
  if (!torrent) return;
  message('O navegador não conseguiu reproduzir este formato ou codec. Pare a sessão e use “Abrir em aplicativo externo”.');
};
input.addEventListener('input', () => setMagnet(input.value.trim()));
$('torrent-copy').onclick = async () => {
  try { await navigator.clipboard.writeText(external.href); message('Link magnet copiado. Cole em um cliente torrent compatível.'); }
  catch { message('Não foi possível copiar. Selecione e copie o link do campo Magnet.'); }
};
$('torrent-stop').onclick = () => stop();
$('torrent-form').onsubmit = async event => {
  event.preventDefault();
  const local = $('torrent-local').files[0];
  const magnet = torrentMagnet(input.value.trim());
  if (!local && !magnet) return message('Informe um link magnet válido com info-hash BitTorrent v1 ou selecione um arquivo .torrent.');
  if (local && (!/\.torrent$/i.test(local.name) || local.size > 2 * 1024 * 1024)) return message('Selecione um arquivo .torrent de até 2 MB.');
  if (!$('torrent-consent').checked) return message('Confirme o uso da conexão P2P antes de iniciar.');
  stop('Preparando reprodução P2P…');
  const revision = generation;
  $('torrent-start').disabled = true;
  $('torrent-stop').disabled = false;
  let session;
  try {
    library ||= import('/torrent/vendor/webtorrent.min.js');
    const [{ default: WebTorrent }, registration, id] = await Promise.all([
      library.catch(error => { library = null; throw error; }), workerReady(), local ? local.arrayBuffer().then(buffer => new Uint8Array(buffer)) : magnet,
    ]);
    if (revision !== generation) return;
    if (!WebTorrent.WEBRTC_SUPPORT) throw new Error('WebRTC indisponível neste navegador. Use o aplicativo externo.');
    session = client = new WebTorrent({ dht: false, lsd: false, natUpnp: false, natPmp: false, maxConns: 30 });
    session.on('error', () => {
      if (revision === generation) stop('Falha na conexão torrent. Verifique o link e tente novamente ou use um aplicativo externo.');
    });
    session.createServer({ controller: registration, origin: false });
    message('Buscando metadados e peers WebRTC. Isso pode levar algum tempo…');
    timer = setTimeout(() => {
      if (revision === generation && !torrent) message('Ainda sem metadados. É necessário um seed WebRTC ou web seed HTTPS acessível; torrents só com peers TCP/UDP podem não funcionar no navegador. Você pode parar ou abrir no aplicativo externo.');
    }, 30000);
    session.add(id, { deselect: true, destroyStoreOnDestroy: true }, result => {
      if (revision !== generation) return;
      clearTimeout(timer);
      torrent = result;
      setMagnet(result.magnetURI.length <= 2000 ? result.magnetURI : 'magnet:?xt=urn:btih:' + result.infoHash);
      input.value = result.magnetURI.length <= 2000 ? result.magnetURI : input.value;
      const options = result.files.map((file, index) => ({ file, index })).filter(({ file }) => /\.(mp4|webm|ogv|ogg|m4v|mov|mkv|mp3|m4a|opus|wav|flac)$/i.test(file.name));
      if (!options.length) {
        stop('O torrent não contém um arquivo de vídeo/áudio reconhecido. Use o aplicativo externo.');
        return;
      }
      files.replaceChildren(...options.map(({ file, index }) => {
        const option = document.createElement('option');
        option.value = index; option.textContent = `${file.name} (${(file.length / 1048576).toFixed(1)} MB)`;
        return option;
      }));
      files.disabled = false;
      files.value = options[0].index;
      renderFile();
      lastDownloaded = result.downloaded; lastProgress = Date.now();
      interval = setInterval(() => {
        if (revision !== generation) return;
        if (result.downloaded !== lastDownloaded) { lastDownloaded = result.downloaded; lastProgress = Date.now(); }
        $('torrent-stats').textContent = `${result.numPeers} peers · ↓ ${(session.downloadSpeed / 1024).toFixed(0)} KB/s · ↑ ${(session.uploadSpeed / 1024).toFixed(0)} KB/s · ${(result.downloaded / 1048576).toFixed(1)} MB recebidos`;
        if (Date.now() - lastProgress > 30000 && selectedFile?.progress < 1) message('Sem novos dados há mais de 30 segundos. Aguarde peers WebRTC/web seeds, selecione outro arquivo ou abra no aplicativo externo.');
      }, 1000);
    });
  } catch (error) {
    if (revision === generation) stop(error.message || 'Não foi possível iniciar o player. Tente novamente.');
  }
};
$('torrent-local').onchange = () => {
  if ($('torrent-local').files.length) { input.value = ''; setMagnet(''); message('Arquivo .torrent selecionado. Inicie para obter o magnet e escolher o vídeo.'); }
};
window.addEventListener('pagehide', () => stop(''));
window.addEventListener('beforeunload', () => stop(''));
try {
  const magnet = torrentMagnet(decodeURIComponent(location.hash.slice(1)));
  if (magnet) { input.value = magnet; setMagnet(magnet); }
} catch {}
