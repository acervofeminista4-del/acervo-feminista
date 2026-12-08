import { parseSubtitle, subtitleCues } from './subtitle-format.js';

// Scope these rules to this player; native fullscreen excludes all site chrome.
const playerCss = `
.av-youtube-stage{position:relative;background:#000}
.av-youtube-stage iframe{display:block;width:100%;aspect-ratio:16/9;border:0}
.av-youtube-caption{white-space:pre-line;text-align:center;padding:12px 16px;min-height:4em;background:#000;color:#fff;line-height:1.5}
#av-player-wrap.av-youtube-player:fullscreen{position:relative;display:block!important;background:#000;width:100vw;height:100vh;padding:0}
#av-player-wrap.av-youtube-player:fullscreen>.av-youtube-stage{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(100vw,177.777778vh);height:min(56.25vw,100vh);aspect-ratio:16/9!important}
#av-player-wrap.av-youtube-player:fullscreen iframe{height:100%}
#av-player-wrap.av-youtube-player:fullscreen .av-youtube-caption{position:absolute;left:5%;right:5%;bottom:var(--caption-bottom,24%);min-height:0;padding:8px 12px;background:rgba(0,0,0,.88);font-size:clamp(20px,3vw,42px)!important;font-weight:bold;line-height:1.35;pointer-events:none}
#av-player-wrap.av-youtube-player:fullscreen .av-youtube-caption:empty{display:none}
#av-player-wrap.av-youtube-player:fullscreen .av-youtube-tools{position:absolute;inset:0 0 auto;z-index:2;background:rgba(0,0,0,.9);opacity:0;transition:opacity .2s;max-height:35vh;overflow:auto}
#av-player-wrap.av-youtube-player:fullscreen .av-youtube-tools:hover,#av-player-wrap.av-youtube-player:fullscreen .av-youtube-tools:focus-within,#av-player-wrap.av-youtube-player:fullscreen.av-youtube-tools-visible .av-youtube-tools{opacity:1}
#av-player-wrap.av-youtube-player:fullscreen>.av-youtube-status{display:none}
`;

let apiPromise;
function youtubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const previous = window.onYouTubeIframeAPIReady;
    const fail = () => {
      clearTimeout(timeout);
      script.remove();
      apiPromise = null;
      reject(new Error('Não foi possível carregar a sincronização do YouTube.'));
    };
    const timeout = setTimeout(fail, 15000);
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = fail;
    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(timeout);
      previous?.();
      resolve(window.YT);
    };
    document.head.append(script);
  });
  return apiPromise;
}

// Captions stay outside the YouTube iframe: no video download or re-upload.
// A synchronous disposer lets callers cancel even while the API/VTT is loading.
export function mountYoutubeCaptions(container, item, embedUrl) {
  const subtitle = item.subtitles?.find(sub => sub.lang === 'pt');
  let disposed = false;
  let failed = false;
  let player;
  let interval;
  let cues = [];
  let toolsTimer;
  if (!document.getElementById('av-youtube-player-style')) {
    const style = document.createElement('style');
    style.id = 'av-youtube-player-style';
    style.textContent = playerCss;
    document.head.append(style);
  }
  const controller = new AbortController();
  const make = (tag, text) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    return node;
  };
  container.className = 'av-youtube-player w-full bg-plum rounded-xl overflow-hidden flex flex-col items-stretch text-paper';
  container.style.aspectRatio = 'auto';
  container.style.height = '';
  container.style.padding = '';
  const stage = make('div');
  stage.className = 'av-youtube-stage';
  const iframe = make('iframe');
  const url = new URL(embedUrl);
  url.searchParams.set('enablejsapi', '1');
  url.searchParams.set('origin', location.origin);
  url.searchParams.set('playsinline', '1');
  // Use the existing corrected YouTube track for this production only.
  if (url.pathname === '/embed/9MlqEoCFtPM') {
    url.searchParams.set('cc_load_policy', '1');
    url.searchParams.set('cc_lang_pref', 'pt');
  }
  // Native iframe fullscreen would lose the external Portuguese captions.
  url.searchParams.set('fs', '0');
  iframe.src = url.href;
  iframe.title = item.title || 'Documentário';
  iframe.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  const caption = make('div');
  caption.className = 'av-youtube-caption';
  caption.dir = 'auto';
  caption.setAttribute('aria-label', 'Legenda em português');
  // Not an aria-live region: rapidly changing cues would interrupt screen readers.
  const controls = make('div');
  controls.className = 'av-youtube-tools flex flex-wrap items-center gap-3 px-4 py-3';
  const label = make('label', 'Legendas ');
  const select = make('select');
  select.id = 'av-youtube-subtitles';
  select.className = 'rounded-md bg-paper text-plum px-3 py-2';
  label.htmlFor = select.id;
  for (const [value, text] of [['pt', 'Português'], ['off', 'Desativadas']]) {
    const option = make('option', text);
    option.value = value;
    select.append(option);
  }
  select.value = 'pt';
  label.append(select);
  const fullscreen = make('button', subtitle ? 'Tela cheia com legendas' : 'Tela cheia');
  fullscreen.type = 'button';
  fullscreen.className = 'rounded-md bg-paper text-plum px-3 py-2';
  fullscreen.onclick = async () => {
    try {
      if (document.fullscreenElement === container) await document.exitFullscreen();
      else if (container.requestFullscreen) await container.requestFullscreen();
      else throw new Error('Fullscreen unavailable');
    } catch {
      status.textContent = 'Tela cheia indisponível neste navegador.' + (subtitle ? ' As legendas continuam abaixo do vídeo.' : '');
    }
  };
  function revealTools() {
    clearTimeout(toolsTimer);
    container.classList.add('av-youtube-tools-visible');
    toolsTimer = setTimeout(() => container.classList.remove('av-youtube-tools-visible'), 2500);
  }
  function syncFullscreen() {
    const active = document.fullscreenElement === container;
    fullscreen.textContent = active ? 'Sair da tela cheia' : (subtitle ? 'Tela cheia com legendas' : 'Tela cheia');
    fullscreen.setAttribute('aria-pressed', String(active));
    if (active) revealTools();
  }
  document.addEventListener('fullscreenchange', syncFullscreen);
  container.addEventListener('pointermove', revealTools);
  const positionLabel = make('label', 'Altura da legenda em tela cheia ');
  const position = make('input');
  position.type = 'range';
  position.min = '10';
  position.max = '45';
  position.value = '24';
  position.setAttribute('aria-label', 'Altura da legenda em tela cheia');
  position.oninput = () => {
    container.style.setProperty('--caption-bottom', position.value + '%');
    position.setAttribute('aria-valuetext', position.value + '% acima da base do vídeo');
  };
  position.oninput();
  positionLabel.append(position);
  const download = make('a', 'Abrir legenda em português (VTT)');
  download.href = subtitle?.src || '';
  label.hidden = download.hidden = positionLabel.hidden = caption.hidden = !subtitle;
  download.target = '_blank';
  download.rel = 'noopener noreferrer';
  download.className = 'underline';
  const status = make('p', subtitle ? 'Carregando legenda em português…' : 'Carregando player…');
  status.setAttribute('role', 'status');
  status.className = 'av-youtube-status px-4 pb-3 text-sm';
  controls.append(label, fullscreen, download, positionLabel);
  const rateLabel = make('label', 'Velocidade ');
  const rate = make('select');
  rate.id = 'av-youtube-rate';
  rate.className = 'rounded-md bg-paper text-plum px-3 py-2';
  rateLabel.htmlFor = rate.id;
  rate.disabled = true;
  rateLabel.append(rate);
  controls.append(rateLabel);
  function syncRate() {
    if (disposed || failed || !player) return;
    const rates = player.getAvailablePlaybackRates();
    const current = player.getPlaybackRate();
    rate.replaceChildren();
    for (const value of rates) {
      const option = make('option', value === 1 ? '1× (Normal)' : value + '×');
      option.value = String(value);
      rate.append(option);
    }
    rate.value = String(current);
    rate.disabled = rates.length < 2;
  }
  rate.onchange = () => {
    if (disposed || failed || rate.disabled) return;
    player.setPlaybackRate(Number(rate.value));
    // A request is only a suggestion; display the actual rate until YouTube confirms it.
    rate.value = String(player.getPlaybackRate());
  };
  stage.append(iframe, caption);
  container.append(stage, controls, status);
  function update() {
    if (disposed || failed) return;
    const time = player?.getCurrentTime?.() ?? 0;
    const active = select.value === 'off' ? [] : cues.filter(cue => cue.start <= time && time < cue.end);
    // Strip subtitle markup and assign textContent: imported captions are never HTML.
    const text = active.map(cue => cue.text.replace(/<[^>]*>/g, '')).join('\n');
    if (caption.textContent !== text) caption.textContent = text;
  }
  select.onchange = update;
  async function load() {
    try {
      const [YT, text] = await Promise.all([
        youtubeApi(),
        subtitle ? fetch(download.href, { signal: controller.signal }).then(response => {
          if (!response.ok) throw new Error('Não foi possível carregar o arquivo de legenda.');
          return response.text();
        }) : Promise.resolve(null),
      ]);
      if (disposed) return;
      cues = text ? subtitleCues(parseSubtitle(text)) : [];
      player = new YT.Player(iframe, {
        events: {
          onReady() {
            if (disposed) return;
            status.textContent = subtitle ? 'Português disponível. As legendas acompanham o vídeo na faixa abaixo. Use “Tela cheia com legendas” para sobrepô-las acima da legenda embutida, sem os elementos do site. Ajuste a altura se necessário; controles no topo e Esc para sair.' : 'Use Velocidade para ajustar a reprodução. As opções disponíveis dependem do vídeo.';
            syncRate();
            update();
            interval = setInterval(update, 100);
          },
          onStateChange() { update(); syncRate(); },
          onPlaybackRateChange() { syncRate(); update(); },
          onError() {
            if (disposed) return;
            failed = true;
            rate.disabled = true;
            clearInterval(interval);
            caption.textContent = '';
            status.textContent = 'O YouTube não permitiu a reprodução.' + (subtitle ? ' O arquivo de legenda continua disponível no link acima.' : '');
          },
        },
      });
    } catch (error) {
      if (!disposed) status.textContent = error.message + (subtitle ? ' Você ainda pode abrir a legenda pelo link acima.' : '');
    }
  }
  load();
  return () => {
    disposed = true;
    controller.abort();
    clearTimeout(toolsTimer);
    document.removeEventListener('fullscreenchange', syncFullscreen);
    container.removeEventListener('pointermove', revealTools);
    container.classList.remove('av-youtube-player', 'av-youtube-tools-visible');
    container.style.removeProperty('--caption-bottom');
    clearInterval(interval);
    player?.destroy();
    caption.textContent = '';
  };
}
