// Local collection supplied by the administrator. Remains available if the managed catalog fails.
(function () {
  const name = 'Transfeminismos: História, Perspectiva e Crítica';
  const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  // Cover supplied separately; keep the managed record and its download files intact.
  function applyCover(book) {
    const title = normalize(String(book.title || '').replace(/&/g, ' e '));
    if (!['transfeminismo teorias e praticas', 'transfeminismos teorias e praticas'].includes(title)) return book;
    if (!normalize(book.author).includes('jaqueline gomes de jesus')) return book;
    return { ...book,
      cover: '/assets/library-covers/transfeminismos/transfeminismo-teorias-praticas.png',
      coverAlt: 'Capa de Transfeminismo: teorias & práticas — Jaqueline Gomes de Jesus & colaboradores'
    };
  }
  function merge(managed, supplied) {
    const result = managed.map(applyCover);
    for (const book of supplied) {
      const index = result.findIndex(item => normalize(item.title) === normalize(book.title) && normalize(item.author) === normalize(book.author));
      if (index < 0) result.push(book);
      else {
        const item = result[index];
        result[index] = { ...item, cover: book.cover, coverAlt: book.coverAlt,
          ...(book.coverBackground ? { coverBackground: book.coverBackground } : {}),
          ...(book.coverPosition ? { coverPosition: book.coverPosition } : {}),
          tags: [name, ...(item.tags || []).filter(tag => tag !== name)],
          files: [...(item.files || []).filter(file => file.format !== 'pdf'), ...book.files] };
      }
    }
    return result;
  }
  window.acervoTransfeminismos = { name, merge };
})();
