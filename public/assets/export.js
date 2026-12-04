(function () {
  var SITE = location.origin;

  function stripDiacritics(v) {
    return String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function slug(v) {
    return stripDiacritics(v).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'acervo';
  }

  function bibEscape(v) {
    return String(v == null ? '' : v)
      .replace(/\\/g, '\\textbackslash{}')
      .replace(/([&%$#_{}])/g, '\\$1')
      .replace(/~/g, '\\textasciitilde{}')
      .replace(/\^/g, '\\textasciicircum{}')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function langName(code) {
    var c = String(code || 'pt').toLowerCase().slice(0, 2);
    return ({ pt: 'portuguese', en: 'english', es: 'spanish', fr: 'french', de: 'german', it: 'italian' })[c] || 'portuguese';
  }

  function entryType(entry) {
    if (entry.category === 'Literatura Feminista') return 'book';
    if (entry.category === 'Ensaios & Artigos' || entry.category === 'Críticas Internas') return 'misc';
    return 'misc';
  }

  function authorField(author) {
    var parts = String(author || '').split(/\s*(?:;|\be\b|\band\b|\by\b|&)\s*/i).filter(Boolean);
    return parts.map(function (name) {
      name = name.trim();
      if (name.indexOf(',') > -1) return name;
      var words = name.split(/\s+/);
      if (words.length < 2) return name;
      var last = words.pop();
      return last + ', ' + words.join(' ');
    }).join(' and ');
  }

  function citeKey(entry, used) {
    var first = authorField(entry.author).split(',')[0] || entry.author || 'anon';
    var titleWord = stripDiacritics(entry.title || '').split(/\s+/).filter(function (w) { return w.length > 3; })[0] || 'obra';
    var base = slug(first).replace(/-/g, '') + (entry.year || 'nd') + slug(titleWord).replace(/-/g, '');
    var key = base;
    var n = 2;
    while (used && used[key]) key = base + (n++);
    if (used) used[key] = true;
    return key;
  }

  function bibtexFor(entry, used) {
    var fields = [];
    function add(name, value) {
      if (value === undefined || value === null || String(value).trim() === '') return;
      var text = name === 'url' ? String(value) : bibEscape(value);
      fields.push('  ' + name + ' = {' + text + '}');
    }
    add('author', authorField(entry.author));
    add('title', entry.title);
    add('year', entry.year);
    if (entry.translator) add('translator', entry.translator);
    add('langid', langName(entry.language));
    add('keywords', [entry.category].concat(entry.axes || []).filter(Boolean).join(', '));
    add('abstract', entry.summary);
    add('howpublished', 'Acervo Feminista');
    add('url', SITE + '/#' + encodeURIComponent(entry.id || ''));
    add('urldate', new Date().toISOString().slice(0, 10));
    add('note', 'Categoria: ' + (entry.category || '') + (entry.translator ? '. Tradução: ' + entry.translator : ''));
    var key = citeKey(entry, used);
    return '@' + entryType(entry) + '{' + key + ',\n' + fields.join(',\n') + '\n}';
  }

  function bibtexFile(entries) {
    var used = {};
    var head = '% Acervo Feminista - exportado em ' + new Date().toISOString() + '\n% ' + entries.length + ' registro(s). Codificação UTF-8 (compatível com biblatex/Zotero/Mendeley).\n\n';
    return head + entries.map(function (e) { return bibtexFor(e, used); }).join('\n\n') + '\n';
  }

  function plainText(entry) {
    return [
      entry.title,
      '='.repeat(Math.min(String(entry.title || '').length, 72)),
      '',
      [entry.author, entry.translator ? 'Tradução: ' + entry.translator : '', entry.year].filter(Boolean).join(' · '),
      'Categoria: ' + (entry.category || ''),
      '',
      'Síntese: ' + (entry.summary || ''),
      '',
      String(entry.body || '').replace(/^#{1,6}\s*/gm, '').replace(/[*_`]/g, ''),
      '',
      'Fonte: Acervo Feminista · ' + SITE,
    ].join('\n');
  }

  function save(name, content, type) {
    var blob = new Blob(['\ufeff' + content], { type: type });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  function toast(msg) {
    if (typeof window.showToast === 'function') window.showToast(msg, 'success');
  }

  function entries() {
    return (typeof state !== 'undefined' && state.entries) || [];
  }

  function find(id) {
    return entries().filter(function (e) { return e.id === id; })[0];
  }

  window.downloadEntryAs = function (id, format, ev) {
    if (ev) { ev.stopPropagation(); ev.preventDefault(); }
    var entry = find(id);
    if (!entry) return;
    var name = slug(entry.title);
    if (format === 'bib') {
      save(name + '.bib', bibtexFile([entry]), 'application/x-bibtex;charset=utf-8');
      toast('BibTeX baixado: ' + name + '.bib');
    } else if (format === 'md' && typeof buildMarkdownWithFrontmatter === 'function') {
      save(name + '.md', buildMarkdownWithFrontmatter(entry), 'text/markdown;charset=utf-8');
      toast('Texto baixado: ' + name + '.md');
    } else {
      save(name + '.txt', plainText(entry), 'text/plain;charset=utf-8');
      toast('Texto baixado: ' + name + '.txt');
    }
  };

  window.downloadCurrentEntryAs = function (format) {
    if (typeof currentReaderEntryId === 'undefined' || !currentReaderEntryId) return;
    window.downloadEntryAs(currentReaderEntryId, format);
  };

  window.downloadBibliography = function (scope) {
    var all = entries();
    var list = scope === 'all' ? all : all.filter(function (e) {
      return typeof state === 'undefined' || state.category === 'all' || e.category === state.category;
    });
    if (!list.length) {
      toast('Nenhum registro para exportar.');
      return;
    }
    var label = scope === 'all' || state.category === 'all' ? 'acervo-feminista' : 'acervo-' + slug(state.category);
    save(label + '.bib', bibtexFile(list), 'application/x-bibtex;charset=utf-8');
    toast(list.length + ' referência(s) exportada(s) em ' + label + '.bib');
  };

  window.downloadBibliographyList = function () {
    var list = entries().filter(function (e) { return e.category === 'Bibliografias'; });
    var all = list.length ? list : entries();
    save('bibliografia-acervo-feminista.bib', bibtexFile(all), 'application/x-bibtex;charset=utf-8');
    toast(all.length + ' referência(s) exportada(s).');
  };

  window.AcervoExport = { bibtexFor: bibtexFor, bibtexFile: bibtexFile, plainText: plainText };
})();
