// Only PDFs supplied by the administrator are included; this is not a Drive import.
(function () {
  const name = 'Feminismos Negros: História, Perspectiva e Crítica';
  const books = [{
    key: 'negros-enegrecer-o-feminismo',
    title: 'Enegrecer o feminismo: a situação da mulher negra na América Latina a partir de uma perspectiva de gênero',
    author: 'Sueli Carneiro',
    language: 'Português',
    description: 'Artigo de Sueli Carneiro. Primeira página original do artigo usada na apresentação; PDF preservado.',
    cover: '/assets/library-covers/feminismos-negros/enegrecer-o-feminismo.png',
    coverAlt: 'Primeira página original do artigo Enegrecer o feminismo — Sueli Carneiro',
    coverBackground: '#ffffff',
    tags: [name],
    files: [{ format: 'pdf', src: '/livros/feminismos-negros/enegrecer-o-feminismo.pdf', size: 73008 }]
  }, {
    key: 'negros-black-feminism-reimagined',
    title: 'Black Feminism Reimagined: After Intersectionality',
    author: 'Jennifer C. Nash',
    year: 2019,
    language: 'English',
    description: 'Duke University Press, 2019. Capa original presente no PDF enviado. Arte da capa: Toyin Ojih Odutola, The Uncertainty Principle (2014).',
    cover: '/assets/library-covers/feminismos-negros/black-feminism-reimagined.png',
    coverAlt: 'Capa original de Black Feminism Reimagined: After Intersectionality — Jennifer C. Nash',
    coverBackground: '#baacba',
    tags: [name],
    files: [{ format: 'pdf', src: '/livros/feminismos-negros/black-feminism-reimagined.pdf', size: 1582761 }]
  }, {
    key: 'negros-claudia-jones',
    title: 'An End to the Neglect of the Problems of the Negro Woman',
    author: 'Claudia Jones',
    language: 'English',
    description: 'Texto digitalizado de Claudia Jones, com apresentação biográfica. Capa enviada pela administradora, exibida integralmente na proporção original; PDF preservado.',
    cover: '/assets/library-covers/feminismos-negros/claudia-jones-color-collective.png',
    coverAlt: 'Capa de An End to the Neglect of the Problems of the Negro Woman — Claudia Jones, Color Collective Press',
    coverAspect: '351/569',
    coverBackground: '#ffffff',
    tags: [name],
    files: [{ format: 'pdf', src: '/livros/feminismos-negros/claudia-jones.pdf', size: 859817 }]
  }, {
    key: 'negros-combahee-statement',
    title: 'The Combahee River Collective Statement',
    author: 'Combahee River Collective',
    year: 1977,
    language: 'English',
    description: 'Declaração do Combahee River Collective. Capa/folha de rosto original do PDF enviado, preservada integralmente.',
    cover: '/assets/library-covers/feminismos-negros/combahee-river-collective-statement.png',
    coverAlt: 'Folha de rosto original de The Combahee River Collective Statement — Combahee River Collective, 1977',
    coverBackground: '#ffffff',
    tags: [name],
    files: [{ format: 'pdf', src: '/livros/feminismos-negros/combahee-river-collective-statement.pdf', size: 51191 }]
  }, {
    key: 'negros-pensamento-feminista-negro',
    title: 'Pensamento feminista negro: conhecimento, consciência e a política do empoderamento',
    author: 'Patricia Hill Collins',
    year: 2019,
    language: 'Português',
    translator: 'Jamille Pinheiro Dias',
    description: 'Boitempo, 1ª edição, 2019. Capa original de Flávia Bomfim, presente no PDF enviado.',
    cover: '/assets/library-covers/feminismos-negros/pensamento-feminista-negro.png',
    coverAlt: 'Capa original de Pensamento feminista negro — Patricia Hill Collins',
    coverFit: 'cover',
    coverBackground: '#bebcc5',
    tags: [name],
    files: [{ format: 'pdf', src: '/livros/feminismos-negros/pensamento-feminista-negro.pdf', size: 3738998 }]
  }, {
    key: 'negros-convergences',
    title: 'Convergences: Black Feminism and Continental Philosophy',
    author: 'Maria del Guadalupe Davidson, Kathryn T. Gines e Donna-Dale L. Marcano (orgs.)',
    year: 2010,
    language: 'English',
    description: 'SUNY Press, 2010. SUNY series in Gender Theory. Capa original do PDF enviado; escultura da capa de Sohail H. Shehada.',
    cover: '/assets/library-covers/feminismos-negros/convergences.png',
    coverAlt: 'Capa original de Convergences: Black Feminism and Continental Philosophy — Maria del Guadalupe Davidson, Kathryn T. Gines e Donna-Dale L. Marcano (orgs.)',
    coverBackground: '#ffffff',
    tags: [name],
    files: [{ format: 'pdf', src: '/livros/feminismos-negros/convergences.pdf', size: 1426204 }]
  }, {
    key: 'negros-o-que-e-um-nome',
    title: 'O que é um nome? Mulherismo, Feminismo Negro e além disso',
    author: 'Patricia Hill Collins',
    year: 2017,
    language: 'Português',
    translator: 'Angela Figueiredo e Jesse Ferrell',
    description: 'Artigo em cadernos pagu (51), 2017, e175118. Original publicado em 1996. Primeira página original do artigo usada como imagem do cartão.',
    cover: '/assets/library-covers/feminismos-negros/o-que-e-um-nome.png',
    coverAlt: 'Primeira página original de O que é um nome? Mulherismo, Feminismo Negro e além disso — Patricia Hill Collins',
    coverBackground: '#ffffff',
    tags: [name],
    files: [{ format: 'pdf', src: '/livros/feminismos-negros/o-que-e-um-nome.pdf', size: 134149 }]
  }, {
    key: 'negros-um-fim-a-negligencia',
    title: 'Um fim à negligência em relação aos problemas da mulher negra!',
    author: 'Claudia Jones',
    year: 2017,
    language: 'Português',
    translator: 'Edilza Sotero e Keisha-Khan Y. Perry',
    description: 'Estudos Feministas, 25(3), 2017, p. 1001–1016. Tradução do ensaio de 1949. Primeira página original do artigo usada como imagem do cartão.',
    cover: '/assets/library-covers/feminismos-negros/um-fim-a-negligencia.png',
    coverAlt: 'Primeira página original de Um fim à negligência em relação aos problemas da mulher negra! — Claudia Jones',
    coverBackground: '#ffffff',
    tags: [name],
    files: [{ format: 'pdf', src: '/livros/feminismos-negros/um-fim-a-negligencia.pdf', size: 85848 }]
  }, {
    key: 'negros-e-eu-nao-sou-uma-mulher',
    title: 'E eu não sou uma mulher? Mulheres negras e feminismo',
    author: 'bell hooks',
    year: 2019,
    language: 'Português',
    translator: 'Bhuvi Libanio',
    description: 'Rosa dos Tempos, 1ª edição, 2019. Capa fornecida pela administradora.',
    cover: '/assets/library-covers/feminismos-negros/e-eu-nao-sou-uma-mulher-v2.png',
    coverAlt: 'Capa de E eu não sou uma mulher? Mulheres negras e feminismo — bell hooks',
    coverFit: 'cover',
    coverBackground: '#ffffff',
    tags: [name],
    files: [{ format: 'pdf', src: '/livros/feminismos-negros/e-eu-nao-sou-uma-mulher.pdf', size: 1571529 }]
  }, {
    key: 'negros-how-we-get-free',
    title: 'How We Get Free: Black Feminism and the Combahee River Collective',
    author: 'Keeanga-Yamahtta Taylor (org.)',
    year: 2017,
    language: 'English',
    description: 'Haymarket Books, 2017. Organização e introdução de Keeanga-Yamahtta Taylor. Capa original de Abby Weintraub, presente no PDF enviado.',
    cover: '/assets/library-covers/feminismos-negros/how-we-get-free.png',
    coverAlt: 'Capa original de How We Get Free: Black Feminism and the Combahee River Collective — Keeanga-Yamahtta Taylor (org.)',
    coverBackground: '#fcf5db',
    tags: [name],
    files: [{ format: 'pdf', src: '/livros/feminismos-negros/how-we-get-free.pdf', size: 975618 }]
  }, {
    key: 'negros-interseccionalidade',
    title: 'Interseccionalidade',
    author: 'Carla Akotirene',
    year: 2019,
    language: 'Português',
    description: 'Sueli Carneiro / Pólen, 2019. Coleção Feminismos Plurais, coordenada por Djamila Ribeiro. Capa original presente no PDF enviado.',
    cover: '/assets/library-covers/feminismos-negros/interseccionalidade.png',
    coverAlt: 'Capa original de Interseccionalidade — Carla Akotirene',
    coverFit: 'cover',
    coverBackground: '#243581',
    tags: [name],
    files: [{ format: 'pdf', src: '/livros/feminismos-negros/interseccionalidade.pdf', size: 1245914 }]
  }, {
    key: 'negros-irma-outsider',
    title: 'Irmã outsider: ensaios e conferências',
    author: 'Audre Lorde',
    year: 2019,
    language: 'Português',
    translator: 'Stephanie Borges',
    description: 'Autêntica Editora, 1ª edição, 2019. Capa original de Diogo Droschi sobre imagem de Jack Mitchell/Getty Images, presente no PDF enviado.',
    cover: '/assets/library-covers/feminismos-negros/irma-outsider.png',
    coverAlt: 'Capa original de Irmã outsider: ensaios e conferências — Audre Lorde',
    coverFit: 'cover',
    coverBackground: '#231f3c',
    tags: [name],
    files: [{ format: 'pdf', src: '/livros/feminismos-negros/irma-outsider.pdf', size: 1760461 }]
  }, {
    key: 'negros-manifesto-combahee-pt',
    title: 'Manifesto do Coletivo Combahee River',
    author: 'Coletivo Combahee River',
    year: 2019,
    language: 'Português',
    translator: 'Stefania Pereira e Letícia Simões Gomes',
    description: 'Plural, v. 26, n. 1, 2019, p. 197–207. Tradução do documento de abril de 1977. Primeira página original do artigo usada como imagem do cartão.',
    cover: '/assets/library-covers/feminismos-negros/manifesto-combahee-river-pt.png',
    coverAlt: 'Primeira página original de Manifesto do Coletivo Combahee River — tradução em português na revista Plural',
    coverBackground: '#ffffff',
    tags: [name],
    files: [{ format: 'pdf', src: '/livros/feminismos-negros/manifesto-combahee-river-pt.pdf', size: 578550 }]
  }, {
    key: 'negros-misogynoir-transformed',
    title: 'Misogynoir Transformed: Black Women’s Digital Resistance',
    author: 'Moya Bailey',
    year: 2021,
    language: 'English',
    description: 'New York University Press, 2021. Capa original presente no PDF enviado.',
    cover: '/assets/library-covers/feminismos-negros/misogynoir-transformed.png',
    coverAlt: 'Capa original de Misogynoir Transformed: Black Women’s Digital Resistance — Moya Bailey',
    coverBackground: '#e9ce1b',
    tags: [name],
    files: [{ format: 'pdf', src: '/livros/feminismos-negros/misogynoir-transformed.pdf', size: 2205202 }]
  }, {
    key: 'negros-anarchy-colored-girls',
    title: 'The Anarchy of Colored Girls Assembled in a Riotous Manner',
    author: 'Saidiya Hartman',
    year: 2018,
    language: 'English',
    description: 'Ensaio de julho de 2018, publicado em South Atlantic Quarterly, 117(3), p. 465–490. Arquivo da The Anarchist Library. Folha de rosto original do PDF usada como imagem do cartão.',
    cover: '/assets/library-covers/feminismos-negros/anarchy-of-colored-girls.png',
    coverAlt: 'Folha de rosto original de The Anarchy of Colored Girls Assembled in a Riotous Manner — Saidiya Hartman',
    coverBackground: '#ffffff',
    tags: [name],
    files: [{ format: 'pdf', src: '/livros/feminismos-negros/anarchy-of-colored-girls.pdf', size: 119322 }]
  }, {
    key: 'negros-mulheres-raca-classe',
    title: 'Mulheres, raça e classe',
    author: 'Angela Davis',
    year: 2016,
    language: 'Português',
    translator: 'Heci Regina Candiani',
    description: 'Boitempo, 1ª edição, 2016. Capa original de Ronaldo Alves, presente no PDF enviado.',
    cover: '/assets/library-covers/feminismos-negros/mulheres-raca-e-classe.png',
    coverAlt: 'Capa original de Mulheres, raça e classe — Angela Davis',
    coverBackground: '#000000',
    tags: [name],
    files: [{ format: 'pdf', src: '/livros/feminismos-negros/mulheres-raca-e-classe.pdf', size: 3971050 }]
  }, {
    key: 'negros-sojourning-for-freedom',
    title: 'Sojourning for Freedom: Black Women, American Communism, and the Making of Black Left Feminism',
    author: 'Erik S. McDuffie',
    year: 2011,
    language: 'English',
    description: 'Duke University Press, 2011. Capa original presente no PDF enviado.',
    cover: '/assets/library-covers/feminismos-negros/sojourning-for-freedom.png',
    coverAlt: 'Capa original de Sojourning for Freedom — Erik S. McDuffie',
    coverBackground: '#432614',
    tags: [name],
    files: [{ format: 'pdf', src: '/livros/feminismos-negros/sojourning-for-freedom.pdf', size: 2301710 }]
  }, {
    key: 'negros-afterlife-reproductive-slavery',
    title: 'The Afterlife of Reproductive Slavery: Biocapitalism and Black Feminism’s Philosophy of History',
    author: 'Alys Eve Weinbaum',
    year: 2019,
    language: 'English',
    description: 'Duke University Press, 2019. Capa original presente no PDF enviado. Arte: Senga Nengudi, Performance Piece (1978); fotografia de Harmon Outlaw.',
    cover: '/assets/library-covers/feminismos-negros/afterlife-reproductive-slavery.png',
    coverAlt: 'Capa original de The Afterlife of Reproductive Slavery — Alys Eve Weinbaum',
    coverBackground: '#efefef',
    tags: [name],
    files: [{ format: 'pdf', src: '/livros/feminismos-negros/afterlife-reproductive-slavery.pdf', size: 2855699 }]
  }, {
    key: 'negros-white-womanhood',
    title: 'White Womanhood: Finding Oppositional Epistemologies and Community at the Intersection of Whiteness and Womanhood',
    author: 'Hannah Joy Fischer',
    year: 2023,
    language: 'English',
    description: 'Tese de doutorado em Educação, University of San Francisco, 2023. Folha de rosto original da tese (segunda página do PDF) usada como imagem do cartão.',
    cover: '/assets/library-covers/feminismos-negros/white-womanhood.png',
    coverAlt: 'Folha de rosto original de White Womanhood — Hannah Joy Fischer, University of San Francisco, 2023',
    coverBackground: '#ffffff',
    tags: [name],
    files: [{ format: 'pdf', src: '/livros/feminismos-negros/white-womanhood.pdf', size: 981618 }]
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
          ...(book.coverFit ? { coverFit: book.coverFit } : {}),
          ...(book.coverAspect ? { coverAspect: book.coverAspect } : {}),
          tags: [name, ...(item.tags || []).filter(tag => tag !== name)],
          files: [...(item.files || []).filter(file => file.format !== 'pdf'), ...book.files] };
      }
    }
    return result;
  }
  window.acervoFeminismosNegros = { name, books, merge };
})();
