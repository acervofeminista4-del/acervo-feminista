import { parseSubtitle, subtitleCues } from './subtitle-format.js';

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
  let disposed = false;
  let failed = false;
  let player;
  let interval;
  let cues = [];
  const controller = new AbortController();
  const make = (tag, text) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    return node;
  };
  container.className = 'w-full bg-plum rounded-xl overflow-hidden flex flex-col items-stretch text-paper';
  container.style.aspectRatio = 'auto';
  const iframe = make('iframe');
  const url = new URL(embedUrl);
  url.searchParams.set('enablejsapi', '1');
  url.searchParams.set('origin', location.origin);
  url.searchParams.set('playsinline', '1');
  iframe.src = url.href;
  iframe.title = item.title || 'Documentário';
  iframe.style.cssText = 'width:100%;aspect-ratio:16/9;border:0;flex-shrink:1;min-height:0';
  iframe.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  const caption = make('div');
  caption.className = 'av-youtube-caption';
  caption.dir = 'auto';
  caption.style.cssText = 'white-space:pre-line;text-align:center;padding:12px 16px;min-height:4em;background:#000;color:#fff;line-height:1.5';
  caption.setAttribute('aria-label', 'Legenda em português');
  // Not an aria-live region: rapidly changing cues would interrupt screen readers.
  const controls = make('div');
  controls.className = 'flex flex-wrap items-center gap-3 px-4 py-3';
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
  const fullscreen = make('button', 'Tela cheia com legendas');
  fullscreen.type = 'button';
  fullscreen.className = 'rounded-md bg-paper text-plum px-3 py-2';
  fullscreen.onclick = () => {
    const result = document.fullscreenElement ? document.exitFullscreen?.() : container.requestFullscreen?.();
    result?.catch(() => { status.textContent = 'Tela cheia indisponível neste navegador. As legendas continuam abaixo do vídeo.'; });
  };
  const download = make('a', 'Abrir legenda em português (VTT)');
  download.href = item.subtitles.find(sub => sub.lang === 'pt').src;
  download.target = '_blank';
  download.rel = 'noopener noreferrer';
  download.className = 'underline';
  const status = make('p', 'Carregando legenda em português…');
  status.setAttribute('role', 'status');
  status.className = 'px-4 pb-3 text-sm';
  controls.append(label, fullscreen, download);
  container.append(iframe, caption, controls, status);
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
        fetch(download.href, { signal: controller.signal }).then(response => {
          if (!response.ok) throw new Error('Não foi possível carregar o arquivo de legenda.');
          return response.text();
        }),
      ]);
      if (disposed) return;
      cues = subtitleCues(parseSubtitle(text));
      player = new YT.Player(iframe, {
        events: {
          onReady() {
            if (disposed) return;
            status.textContent = 'Português disponível. As legendas acompanham o vídeo na faixa abaixo. Para mantê-las em tela cheia, use “Tela cheia com legendas”.';
            update();
            interval = setInterval(update, 100);
          },
          onStateChange: update,
          onError() {
            if (disposed) return;
            failed = true;
            clearInterval(interval);
            caption.textContent = '';
            status.textContent = 'O YouTube não permitiu a reprodução. O arquivo de legenda continua disponível no link acima.';
          },
        },
      });
    } catch (error) {
      if (!disposed) status.textContent = error.message + ' Você ainda pode abrir a legenda pelo link acima.';
    }
  }
  load();
  return () => {
    disposed = true;
    controller.abort();
    clearInterval(interval);
    player?.destroy();
    caption.textContent = '';
  };
}
