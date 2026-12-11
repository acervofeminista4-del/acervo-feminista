// Local article supplied by the administrator; the original PDF is unchanged.
(function () {
  const name = 'Feminismo Radical: História, Perspectiva e Crítica a Corrente';
  const books = [{
    key: 'radical-palestinian-womens-disappearing-act',
    title: 'Palestinian Women’s Disappearing Act: The Suicide Bomber Through Western Feminist Eyes',
    author: 'Amal Amireh',
    language: 'English',
    description: 'Artigo em inglês sobre representações das mulheres palestinas em escritos feministas ocidentais. PDF original de 15 páginas; capa extraída da primeira página do artigo.',
    cover: '/assets/library-covers/palestinian-womens-disappearing-act-first-page.png',
    coverAlt: 'Primeira página de Palestinian Women’s Disappearing Act — Amal Amireh',
    coverAspect: '918/1188',
    tags: [name],
    files: [{format: 'pdf', src: '/livros/feminismo-radical/palestinian-womens-disappearing-act.pdf', size: 251338}]
  }, {
    key: 'radical-rape-racism-white-womens-movement',
    title: "Rape, Racism, and the White Women's Movement",
    author: 'Alison Edwards',
    year: 1979,
    language: 'English',
    description: 'Sojourner Truth Organization, Chicago. 2ª impressão, 1979. PDF original de 29 páginas.',
    cover: '/assets/library-covers/rape-racism-white-womens-movement-v2.png',
    coverAlt: "Capa de Rape, Racism, and the White Women's Movement — Alison Edwards",
    coverAspect: '183/275',
    tags: [name],
    files: [{format: 'pdf', src: '/livros/feminismo-radical/rape-racism-white-womens-movement.pdf', size: 2000024}]
  }, {
    key: 'radical-feminism-feminist-radicalism-willis',
    title: 'Radical Feminism and Feminist Radicalism',
    author: 'Ellen Willis',
    language: 'English',
    description: 'Artigo em inglês. PDF enviado preservado, com 27 páginas; capa extraída da primeira página integral.',
    cover: '/assets/library-covers/radical-feminism-feminist-radicalism-first-page.png',
    coverAlt: 'Primeira página de Radical Feminism and Feminist Radicalism — Ellen Willis',
    coverAspect: '893/1263',
    tags: [name],
    files: [{format: 'pdf', src: '/livros/feminismo-radical/radical-feminism-feminist-radicalism.pdf', size: 3787038}]
  }];
  const norm = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  function merge(managed) {
    const result = [...managed];
    for (const book of books) {
      const index = result.findIndex(item => norm(item.title) === norm(book.title) && norm(item.author) === norm(book.author));
      if (index < 0) result.push(book);
      else {
        const item = result[index];
        result[index] = {...item, cover: book.cover, coverAlt: book.coverAlt, coverAspect: book.coverAspect,
          tags: [...new Set([...book.tags, ...(item.tags || [])])],
          files: [...(item.files || []).filter(file => file.format !== 'pdf'), ...book.files]};
      }
    }
    return result;
  }
  window.acervoFeminismoRadical = {name, books, merge};
})();
