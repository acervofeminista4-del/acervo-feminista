// Local collection supplied by the administrator. Remains available if the managed catalog fails.
(function () {
  const name = 'Transfeminismos: História, Perspectiva e Crítica';
  const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  function merge(managed, supplied) {
    const result = [...managed];
    for (const book of supplied) {
      const index = result.findIndex(item => normalize(item.title) === normalize(book.title) && normalize(item.author) === normalize(book.author));
      if (index < 0) result.push(book);
      else {
        const item = result[index];
        result[index] = { ...item, cover: book.cover, coverAlt: book.coverAlt,
          tags: [name, ...(item.tags || []).filter(tag => tag !== name)],
          files: [...(item.files || []).filter(file => file.format !== 'pdf'), ...book.files] };
      }
    }
    return result;
  }
  window.acervoTransfeminismos = { name, merge };
})();
