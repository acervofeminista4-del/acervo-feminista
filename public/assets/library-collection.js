// Curated from the images supplied by the site administrator, never by list position.
(function () {
  const name = 'Feminismos Liberais: Críticas a corrente, Perspectivas e História';
  const covers = [
  {
    "title": "Individualist Feminism of the Nineteenth Century: Collected Writings and Biographical Profiles",
    "author": "Wendy McElroy",
    "aliases": [
      "Individualist Feminism of the Nineteenth Century"
    ],
    "cover": "/assets/library-covers/individualist-feminism-nineteenth-century.png"
  },
  {
    "title": "Enemy Feminisms",
    "author": "Sophie Lewis",
    "aliases": [
      "Enemy Feminisms"
    ],
    "cover": "/assets/library-covers/enemy-feminisms-v2.png"
  },
  {
    "title": "Contra o feminismo branco",
    "author": "Rafia Zakaria",
    "aliases": [
      "Contra o feminismo branco"
    ],
    "cover": "/assets/library-covers/contra-feminismo-branco.png"
  },
  {
    "title": "Ludic Feminism and After",
    "author": "Teresa L. Ebert",
    "aliases": [
      "Ludic Feminism and After"
    ],
    "cover": "/assets/library-covers/ludic-feminism.png"
  },
  {
    "title": "Justice, Gender, and the Family",
    "author": "Susan Moller Okin",
    "aliases": [
      "Justice Gender and the Family"
    ],
    "cover": "/assets/library-covers/justice-gender-family.png"
  },
  {
    "title": "Outrageous Acts and Everyday Rebellions",
    "author": "Gloria Steinem",
    "aliases": [
      "Outrageous Acts and Everyday Rebellions"
    ],
    "cover": "/assets/library-covers/outrageous-acts.png"
  },
  {
    "title": "A Strange Stirring",
    "author": "Stephanie Coontz",
    "aliases": [
      "A Strange Stirring"
    ],
    "cover": "/assets/library-covers/strange-stirring.png"
  },
  {
    "title": "Crítica ao feminismo liberal",
    "author": "Taylisi Leite",
    "aliases": [
      "Crítica ao feminismo liberal"
    ],
    "cover": "/assets/library-covers/critica-feminismo-liberal.png"
  },
  {
    "title": "How feminism became capitalism’s handmaiden — and how to reclaim it",
    "author": "Nancy Fraser",
    "aliases": [
      "How feminism became capitalism s handmaiden"
    ],
    "cover": "/assets/library-covers/feminism-capitalism-handmaiden.png"
  },
  {
    "title": "Free Women, Free Men",
    "author": "Camille Paglia",
    "aliases": [
      "Free Women Free Men"
    ],
    "cover": "/assets/library-covers/free-women-free-men.png",
    "coverBackground": "#ec1e2c"
  },
  {
    "title": "Varieties of Feminist Liberalism",
    "author": "Amy R. Baehr",
    "aliases": [
      "Varieties of Feminist Liberalism"
    ],
    "cover": "/assets/library-covers/varieties-feminist-liberalism.png"
  },
  {
    "title": "Women and Human Development",
    "author": "Martha C. Nussbaum",
    "aliases": [
      "Women and Human Development"
    ],
    "cover": "/assets/library-covers/women-human-development.png"
  },
  {
    "title": "A Mística Feminina",
    "author": "Betty Friedan",
    "aliases": [
      "A Mística Feminina",
      "Mística feminina"
    ],
    "cover": "/assets/library-covers/mistica-feminina-v2.png"
  },
  {
    "title": "The Feminine Mystique",
    "author": "Betty Friedan",
    "aliases": [
      "The Feminine Mystique"
    ],
    "cover": "/assets/library-covers/feminine-mystique.png"
  },
  {
    "title": "Freedom, Feminism, and the State",
    "author": "Wendy McElroy",
    "aliases": [
      "Freedom Feminism and the State"
    ],
    "cover": "/assets/library-covers/freedom-feminism-state.png"
  },
  {
    "title": "The Selected Papers of Elizabeth Cady Stanton and Susan B. Anthony — Volume V",
    "author": "Ann D. Gordon",
    "aliases": [
      "The Selected Papers of Elizabeth Cady Stanton and Susan B Anthony"
    ],
    "cover": "/assets/library-covers/selected-papers-volume-v-v2.png",
    "coverBackground": "#ad9e9a"
  },
  {
    "title": "Sobre a liberdade e A sujeição das mulheres",
    "author": "John Stuart Mill",
    "aliases": [
      "Sobre a liberdade e A sujeição das mulheres"
    ],
    "cover": "/assets/library-covers/sobre-liberdade-sujeicao.png"
  },
  {
    "title": "Enfranchisement of Women",
    "author": "Harriet Taylor Mill",
    "aliases": [
      "Enfranchisement of Women",
      "The Enfranchisement of Women"
    ],
    "cover": "/assets/library-covers/enfranchisement-women.png",
    "coverPosition": "center top"
  },
  {
    "title": "Reivindicação dos direitos da mulher",
    "author": "Mary Wollstonecraft",
    "aliases": [
      "Reivindicação dos direitos da mulher"
    ],
    "cover": "/assets/library-covers/reivindicacao-direitos-mulher.png"
  },
  {
    "title": "Declaração dos direitos da mulher e da cidadã e outros textos",
    "author": "Olympe de Gouges",
    "aliases": [
      "Declaração dos direitos da mulher e da cidadã"
    ],
    "cover": "/assets/library-covers/declaracao-direitos-mulher.png"
  }
];
  const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  function match(item) {
    const title = normalize(item.title);
    const author = normalize(item.author);
    return covers.find(entry => {
      if (!entry.aliases.some(alias => title === normalize(alias) || title.startsWith(normalize(alias) + ' '))) return false;
      if (entry.cover.includes('selected-papers')) {
        // The administrator confirmed the exact unqualified catalog title is volume V.
        const confirmedCatalogTitle = title === normalize(entry.aliases[0]);
        const volume = title.match(/\b(?:volume|vol) ([a-z0-9]+)\b/);
        if (volume && !['v', '5'].includes(volume[1])) return false;
        if (!confirmedCatalogTitle && !volume && !/1887.*1895/.test(title)) return false;
      }
      if (!author) return true;
      if (entry.cover.includes('selected-papers')) return /gordon|stanton|anthony/.test(author);
      return author.includes(normalize(entry.author).split(' ').at(-1));
    });
  }
  function apply(item) {
    const entry = match(item);
    if (!entry) return item;
    return { ...item, ...(entry.coverPosition ? { coverPosition: entry.coverPosition } : {}), ...(entry.coverBackground ? { coverBackground: entry.coverBackground } : {}), cover: entry.cover, coverAlt: 'Capa de ' + entry.title + ' — ' + entry.author,
      tags: [name, ...(item.tags || []).filter(tag => tag !== name)] };
  }
  window.acervoLibraryCollection = { name, covers, match, apply };
})();
