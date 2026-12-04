(function () {
  var KEY = 'acervo_hue';
  var PALETTE = [
    { id: 'rosa', name: 'Rosa', hue: 0 },
    { id: 'roxo', name: 'Roxo', hue: -60 },
    { id: 'azul', name: 'Azul', hue: -120 },
    { id: 'turquesa', name: 'Turquesa', hue: -165 },
    { id: 'verde', name: 'Verde', hue: 155 },
    { id: 'laranja', name: 'Laranja', hue: 50 }
  ];
  var root = document.documentElement;

  function read() {
    try {
      var id = localStorage.getItem(KEY);
      for (var i = 0; i < PALETTE.length; i++) if (PALETTE[i].id === id) return PALETTE[i];
    } catch (e) {}
    return PALETTE[0];
  }

  function apply(p) {
    root.style.setProperty('--acervo-hue', p.hue + 'deg');
    root.setAttribute('data-acervo-cor', p.id);
  }

  var style = document.createElement('style');
  style.id = 'acervo-theme-style';
  style.textContent =
    'html[data-acervo-cor]:not([data-acervo-cor="rosa"]){filter:hue-rotate(var(--acervo-hue))}' +
    'html[data-acervo-cor]:not([data-acervo-cor="rosa"]) :is(img,video,canvas,iframe,picture){filter:hue-rotate(calc(-1 * var(--acervo-hue)))}' +
    '#site-tools .cor-btn{display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:4px 16px;border-radius:999px;border:1px solid #ff7bb3;background:transparent;color:#fff4f9;font:600 16px "Times New Roman",Times,serif;cursor:pointer;white-space:nowrap}' +
    '#site-tools .cor-btn:hover,#site-tools .cor-btn:focus-visible{background:#ff2a85;color:#090507;outline:none}' +
    '.cor-dot{display:inline-block;width:16px;height:16px;border-radius:50%;background:#ff2a85;border:2px solid #fff4f9;flex:none}' +
    '#cor-panel{position:absolute;bottom:calc(100% + 8px);left:16px;z-index:100;width:min(320px,calc(100vw - 32px));padding:16px;border-radius:16px;background:#090507;color:#fff4f9;border:1px solid #ff2a85;box-shadow:0 12px 32px rgba(0,0,0,.45)}' +
    '#cor-panel[hidden]{display:none}' +
    '#cor-panel h2{margin:0 0 12px;font:700 16px "Times New Roman",Times,serif;letter-spacing:.08em;text-transform:uppercase;color:#ff7bb3}' +
    '#cor-panel .cor-list{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0;padding:0;list-style:none}' +
    '#cor-panel .cor-opt{display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;padding:8px 4px;border-radius:12px;border:2px solid transparent;background:rgba(255,244,249,.06);color:#fff4f9;font:600 15px "Times New Roman",Times,serif;cursor:pointer}' +
    '#cor-panel .cor-opt[aria-pressed="true"]{border-color:#fff4f9}' +
    '#cor-panel .cor-opt:focus-visible{outline:2px solid #ff7bb3;outline-offset:2px}' +
    '#cor-panel .cor-swatch{width:36px;height:36px;border-radius:50%;background:#ff2a85;border:2px solid #fff4f9}' +
    '@media (max-width:640px){#cor-panel{left:8px;right:8px;width:auto}}';
  document.head.appendChild(style);

  var current = read();
  apply(current);

  function swatchFilter(p) {
    return 'hue-rotate(calc(' + p.hue + 'deg - var(--acervo-hue)))';
  }

  function buildUi() {
    var host = document.querySelector('#site-tools .tools-inner');
    var bar = document.getElementById('site-tools');
    if (!host || !bar || document.getElementById('cor-toggle')) return;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'cor-toggle';
    btn.className = 'cor-btn';
    btn.setAttribute('aria-haspopup', 'true');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'cor-panel');
    var dot = document.createElement('span');
    dot.className = 'cor-dot';
    dot.setAttribute('aria-hidden', 'true');
    btn.appendChild(dot);
    btn.appendChild(document.createTextNode('Cor do site'));

    var panel = document.createElement('div');
    panel.id = 'cor-panel';
    panel.hidden = true;
    panel.setAttribute('role', 'group');
    panel.setAttribute('aria-label', 'Escolher a cor do site');
    var title = document.createElement('h2');
    title.textContent = 'Cor do site';
    var list = document.createElement('ul');
    list.className = 'cor-list';

    function refresh() {
      dot.style.filter = swatchFilter(current);
      list.querySelectorAll('.cor-opt').forEach(function (b) {
        b.setAttribute('aria-pressed', b.dataset.id === current.id ? 'true' : 'false');
      });
    }

    PALETTE.forEach(function (p) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cor-opt';
      b.dataset.id = p.id;
      var sw = document.createElement('span');
      sw.className = 'cor-swatch';
      sw.setAttribute('aria-hidden', 'true');
      sw.style.filter = swatchFilter(p);
      b.appendChild(sw);
      b.appendChild(document.createTextNode(p.name));
      b.addEventListener('click', function () {
        current = p;
        apply(p);
        try { localStorage.setItem(KEY, p.id); } catch (e) {}
        refresh();
      });
      li.appendChild(b);
      list.appendChild(li);
    });

    panel.appendChild(title);
    panel.appendChild(list);

    function setOpen(open) {
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    btn.addEventListener('click', function () { setOpen(panel.hidden); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) { setOpen(false); btn.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) setOpen(false);
    });

    host.appendChild(btn);
    bar.appendChild(panel);
    refresh();
  }

  function start() {
    buildUi();
    if (!document.getElementById('cor-toggle')) {
      new MutationObserver(function (_, obs) {
        buildUi();
        if (document.getElementById('cor-toggle')) obs.disconnect();
      }).observe(document.body, { childList: true, subtree: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
