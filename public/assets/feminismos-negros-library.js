// Only the PDF supplied by the administrator is included; this is not a Drive import.
(function () {
  const name = 'Feminismos Negros';
  const books = [{
    key: 'negros-enegrecer-o-feminismo',
    title: 'Enegrecer o feminismo: a situação da mulher negra na América Latina a partir de uma perspectiva de gênero',
    author: 'Sueli Carneiro',
    language: 'Português',
    description: 'Artigo de Sueli Carneiro. Capa tipográfica criada para o Acervo Feminista; PDF original preservado.',
    cover: '/assets/library-covers/feminismos-negros/enegrecer-o-feminismo.png',
    coverAlt: 'Capa tipográfica de Enegrecer o feminismo — Sueli Carneiro, criada para o Acervo Feminista',
    coverBackground: '#f3e9db',
    tags: [name],
    files: [{ format: 'pdf', src: '/livros/feminismos-negros/enegrecer-o-feminismo.pdf', size: 73008 }]
  }];
  const norm = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  function merge(managed) {
    const result = [...managed];
    for (const book of books) {
      const index = result.findIndex(item => norm(item.title) === norm(book.title) && norm(item.author) === norm(book.author));
      if (index < 0) result.push(book);
      else {
        const item = result[index];
        result[index] = { ...item, cover: book.cover, coverAlt: book.coverAlt, coverBackground: book.coverBackground,
          tags: [name, ...(item.tags || []).filter(tag => tag !== name)],
          files: [...(item.files || []).filter(file => file.format !== 'pdf'), ...book.files] };
      }
    }
    return result;
  }
  window.acervoFeminismosNegros = { name, books, merge };
})();
