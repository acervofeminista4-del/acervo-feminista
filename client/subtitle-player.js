import { youtubeVideoUrl } from '../lib/youtube-subtitles.js';

let youtubeApi;
function loadYoutubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (youtubeApi) return youtubeApi;
  youtubeApi = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const previous = window.onYouTubeIframeAPIReady;
    const timer = setTimeout(() => fail(), 15000);
    function fail() {
      clearTimeout(timer);
      script.remove();
      youtubeApi = null;
      reject(new Error('Não foi possível carregar o YouTube. Tente novamente ou confira sua conexão.'));
    }
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = fail;
    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(timer);
      previous?.();
      resolve(window.YT);
    };
    document.head.append(script);
  });
  return youtubeApi;
}

export function subtitleMediaSource(value, base) {
  const url = new URL(value, base);
  if (!value || !['https:', 'http:'].includes(url.protocol) || url.username || url.password) throw new Error('Informe um link de mídia HTTP(S) válido, sem usuário ou senha.');
  const host = url.hostname;
  if (['youtu.be', 'youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(host)) {
    return { kind: 'youtube', id: new URL(youtubeVideoUrl(value)).searchParams.get('v') };
  }
  return { kind: 'file', url: url.href };
}

// No media, iframe or third-party script is loaded until the administrator asks for a preview.
export function initSubtitlePlayer({ $, message, getCues }) {
  const container = $('av-sub-player');
  const caption = $('av-sub-caption');
  const clock = $('av-sub-clock');
  let video = null;
  let youtube = null;
  let ready = false;
  let timer = null;
  let version = 0;
  let source = '';

  function time() { return video?.currentTime || (ready ? youtube?.getCurrentTime?.() : 0) || 0; }
  function update() {
    const now = time();
    clock.textContent = now.toFixed(3) + ' s';
    const active = getCues().filter(cue => cue.start <= now && cue.end > now);
    // Render as text, never HTML. Styling/positioning from VTT is intentionally not simulated here.
    const plain = active.map(cue => cue.text.replace(/<[^>]*>/g, '')).join('\n');
    const decoder = document.createElement('textarea');
    decoder.innerHTML = plain.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    caption.textContent = decoder.value;
    caption.dir = 'auto';
  }
  function destroy() {
    version++;
    clearInterval(timer);
    timer = null;
    ready = false;
    if (video) { video.pause(); video.removeAttribute('src'); video.load(); video = null; }
    youtube?.destroy();
    youtube = null;
    container.replaceChildren();
    caption.textContent = '';
    clock.textContent = '0.000 s';
  }
  $('av-sub-load-video').onclick = async () => {
    destroy();
    const revision = version;
    try {
      const media = subtitleMediaSource(source, location.href);
      if (media.kind === 'youtube') {
        message('av-sub-player-status', 'Carregando YouTube…', 'info');
        const YT = await loadYoutubeApi();
        if (revision !== version) return;
        const target = document.createElement('div');
        container.append(target);
        youtube = new YT.Player(target, {
          width: '100%', height: '100%', videoId: media.id,
          playerVars: { origin: location.origin, playsinline: 1 },
          events: {
            onReady() {
              if (revision !== version) return;
              ready = true;
              timer = setInterval(update, 100);
              message('av-sub-player-status', 'Use o player para assistir e “Ouvir esta fala” para conferir os tempos.');
            },
            onError() { if (revision === version) message('av-sub-player-status', 'O YouTube não permitiu reproduzir este vídeo. A edição e a exportação continuam disponíveis.', 'error'); },
          },
        });
      } else {
        video = document.createElement('video');
        video.controls = true;
        video.playsInline = true;
        video.preload = 'metadata';
        video.src = media.url;
        video.ontimeupdate = video.onseeked = update;
        video.onerror = () => message('av-sub-player-status', 'Não foi possível reproduzir a mídia. Use um link direto de vídeo/áudio compatível; páginas do Jellyfin não são arquivos de mídia.', 'error');
        container.append(video);
        message('av-sub-player-status', 'Use o player para assistir e “Ouvir esta fala” para conferir os tempos.');
      }
    } catch (error) { if (revision === version) message('av-sub-player-status', error.message, 'error'); }
  };
  return {
    setSource(value) { destroy(); source = value.trim(); $('av-sub-player-status').classList.add('hidden'); },
    destroy, update,
    time() {
      if ((!video || video.readyState < 1) && !ready) throw new Error('Carregue a prévia e aguarde o vídeo ficar pronto.');
      return time();
    },
    async seek(seconds) {
      if (video?.readyState >= 1) { video.currentTime = seconds; await video.play(); }
      else if (ready) { youtube.seekTo(seconds, true); youtube.playVideo(); }
      else throw new Error('Carregue a prévia e aguarde o vídeo ficar pronto.');
      update();
    },
  };
}
