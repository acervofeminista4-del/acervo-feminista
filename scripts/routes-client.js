(function () {
  var ROUTES = window.__ACERVO_ROUTES || [];
  var applying = false;

  function norm(p) { return (p || '/').replace(/\/?$/, '/'); }
  function byPath(p) { p = norm(p); for (var i = 0; i < ROUTES.length; i++) if (ROUTES[i].path === p) return ROUTES[i]; return null; }
  function plain(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, 'e').replace(/[^a-z0-9]+/g, ' ').trim(); }

  function waitFor(find, done, tries) {
    var el = find();
    if (el) return done(el);
    if (tries <= 0) return;
    setTimeout(function () { waitFor(find, done, tries - 1); }, 250);
  }

  function scrollToId(id) {
    waitFor(function () { return document.getElementById(id); }, function (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 40);
  }

  function scrollToRow(route) {
    var wanted = [plain(route.label), plain(route.avCategory)];
    waitFor(function () {
      var rows = document.querySelectorAll('#av-library .nf-row');
      for (var i = 0; i < rows.length; i++) {
        var name = plain(rows[i].getAttribute('aria-label'));
        if (wanted.indexOf(name) !== -1) return rows[i];
      }
      return null;
    }, function (row) { row.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 40);
    scrollToId('section-audiovisual');
  }

  function setMeta(route) {
    var title = route ? route.title : document.documentElement.getAttribute('data-home-title');
    var desc = route ? route.description : document.documentElement.getAttribute('data-home-desc');
    var url = 'https://www.acervofeminista.site' + (route ? route.path : '/');
    if (title) document.title = title;
    var d = document.querySelector('meta[name="description"]'); if (d && desc) d.setAttribute('content', desc);
    var c = document.querySelector('link[rel="canonical"]'); if (c) c.setAttribute('href', url);
  }

  function apply(route) {
    if (!route) return;
    applying = true;
    try {
      if (route.kind === 'categoria' && typeof jumpToCategory === 'function') {
        jumpToCategory(route.category);
        if (typeof selectAxis === 'function') selectAxis(route.axis || 'all');
      } else if (route.kind === 'audiovisual') scrollToRow(route);
      else if (route.target) scrollToId(route.target);
    } finally { applying = false; }
  }

  function push(route) {
    if (!route || norm(location.pathname) === route.path) return;
    history.pushState({ route: route.path }, '', route.path);
    setMeta(route);
  }

  var d = document.documentElement;
  var t = document.querySelector('title'); var m = document.querySelector('meta[name="description"]');
  if (!d.getAttribute('data-home-title') && t) d.setAttribute('data-home-title', t.textContent);
  if (!d.getAttribute('data-home-desc') && m) d.setAttribute('data-home-desc', m.getAttribute('content') || '');

  if (typeof window.jumpToCategory === 'function') {
    var original = window.jumpToCategory;
    window.jumpToCategory = function (category) {
      original.apply(this, arguments);
      if (applying) return;
      for (var i = 0; i < ROUTES.length; i++) if (ROUTES[i].kind === 'categoria' && ROUTES[i].category === category && !ROUTES[i].axis) return push(ROUTES[i]);
    };
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('button[onclick*="section-audiovisual"]');
    if (btn) push(byPath('/secao/audiovisual/'));
  });

  window.addEventListener('popstate', function () {
    var route = byPath(location.pathname);
    setMeta(route);
    if (route) apply(route); else window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  var initial = window.__ACERVO_ROUTE && byPath(window.__ACERVO_ROUTE.path);
  if (initial) {
    var run = function () { apply(initial); };
    if (document.readyState === 'complete') setTimeout(run, 300);
    else window.addEventListener('load', function () { setTimeout(run, 300); });
  }
})();
