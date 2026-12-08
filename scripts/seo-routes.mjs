export const SITE = 'https://www.acervofeminista.site';

// kind: categoria | secao | audiovisual. `target` is applied by /assets/routes.js in the browser.
export const ROUTES = [
  {
    kind: 'categoria', slug: 'ensaios-e-artigos', label: 'Ensaios & Artigos', category: 'Ensaios & Artigos',
    description: 'Ensaios e artigos do Acervo Feminista: análises sobre reprodução social, trabalho doméstico, classe, raça e gênero, com autoria, ano e idioma indexados.',
  },
  {
    kind: 'categoria', slug: 'traducoes', label: 'Traduções', category: 'Traduções',
    description: 'Traduções para o português de textos fundamentais do pensamento feminista, com indicação de tradutora, idioma original e fonte.',
  },
  {
    kind: 'categoria', slug: 'criticas-internas', label: 'Críticas Internas', category: 'Críticas Internas',
    description: 'Críticas internas aos feminismos: debates entre correntes, balanços históricos e disputas teóricas e políticas do movimento.',
  },
  {
    kind: 'categoria', slug: 'glossario', label: 'Glossário', category: 'Glossário',
    description: 'Glossário enciclopédico de conceitos feministas: verbetes sobre reprodução social, patriarcado, interseccionalidade, divisão sexual do trabalho e mais.',
  },
  {
    kind: 'categoria', slug: 'autoras-es', label: 'Autoras(es)', category: 'Autoras(es)',
    description: 'Autoras e autores do acervo: biografias, obras principais e contexto histórico de teóricas e militantes feministas.',
  },
  {
    kind: 'categoria', slug: 'vertente-e-tradicao-teorica', label: 'Vertente e Tradição Teórica', category: 'Tradições Teóricas e Vertentes',
    description: 'Vertentes e tradições teóricas do feminismo: tradição marxista, feminismo negro, transfeminismos, liberal, anarquista, decolonial e outras.',
  },
  {
    kind: 'categoria', slug: 'tradicao-marxista', label: 'Tradição Marxista', category: 'Tradições Teóricas e Vertentes', axis: 'Feminismos Marxistas',
    parent: 'vertente-e-tradicao-teorica',
    description: 'Tradição marxista no acervo: teoria da reprodução social, trabalho doméstico, classe e opressão, de Kollontai a Federici e Vogel.',
  },
  {
    kind: 'categoria', slug: 'literatura-feminista', label: 'Literatura Feminista', category: 'Literatura Feminista',
    description: 'Literatura feminista: romances, poesia, ensaios literários e crítica literária de autoras de diferentes tradições e países.',
  },
  {
    kind: 'categoria', slug: 'bibliografias', label: 'Bibliografias', category: 'Bibliografias',
    description: 'Bibliografias comentadas e listas de leitura organizadas por tema, vertente e período histórico.',
  },
  {
    kind: 'categoria', slug: 'galeria-de-imagens', label: 'Galeria de imagens', category: 'Galeria de imagens',
    description: 'Galeria de imagens do acervo: cartazes, fotografias, capas e documentos visuais da história dos feminismos.',
  },
  {
    kind: 'secao', slug: 'audiovisual', label: 'Audiovisual', target: 'section-audiovisual',
    description: 'Acervo audiovisual no estilo streaming: documentários, filmes, palestras, entrevistas, aulas, áudios, registros de manifestações e galeria de fotografias, com conteúdos do Internet Archive.',
  },
  {
    kind: 'secao', slug: 'biblioteca', label: 'Biblioteca', target: 'section-biblioteca',
    description: 'Biblioteca digital de livros em PDF, EPUB, AZW3 e MOBI com busca e filtros por formato, idioma e categoria, para leitura online ou download.',
  },
  {
    kind: 'secao', slug: 'busca-integrada', label: 'Busca integrada', target: 'external-search',
    description: 'Busca integrada no WeLib e no Anna’s Archive: encontre obras pelo título ou autoria e abra os links diretamente nas bibliotecas externas.',
  },
  {
    kind: 'secao', slug: 'discussao', label: 'Discussão', target: 'community',
    description: 'Comunidade de discussão com canais por tema, respostas, reações e perfis, inspirada no Discord, para debater textos e conceitos do acervo.',
  },
  {
    kind: 'secao', slug: 'english', label: 'English', target: 'section-english', lang: 'en',
    title: 'English Section — Feminist Archive',
    description: 'English section of the Feminist Archive: an open encyclopedic repository of essays, translations, glossary entries and literature.',
  },
  {
    kind: 'secao', slug: 'espanol', label: 'Español', target: 'section-espanol', lang: 'es',
    title: 'Sección en Español — Acervo Feminista',
    description: 'Sección en español del Acervo Feminista: repositorio enciclopédico abierto de ensayos, traducciones, glosario y literatura.',
  },
  ...[
    ['documentarios-e-filmes', 'Documentários & Filmes', 'Filmes & Documentários', 'Documentários e filmes sobre feminismos, lutas das mulheres e história do movimento, com reprodução direta do Internet Archive e legendas.'],
    ['palestras-e-conferencias', 'Palestras & Conferências', 'Palestras & Conferências', 'Palestras, conferências e debates com teóricas e militantes feministas, em vídeo e áudio.'],
    ['conferencias-e-debates', 'Palestras e Debates', 'Palestras e Debates', 'Conferências e debates sobre feminismos, teoria e lutas sociais, em vídeo e áudio.'],
    ['entrevistas', 'Entrevistas', 'Entrevistas', 'Entrevistas com teóricas, militantes e outras vozes dos feminismos, em vídeo e áudio.'],
    ['aulas', 'Aulas e Conferências', 'Aulas e Conferências', 'Aulas e cursos gravados sobre teoria feminista, reprodução social, história e crítica.'],
    ['audios', 'Áudios', 'Áudios', 'Áudios, audiolivros e leituras de textos feministas para ouvir online.'],
    ['registros-de-manifestacoes', 'Registros de Manifestações', 'Registros de Manifestações', 'Registros audiovisuais de manifestações, greves e atos feministas e de trabalhadoras.'],
    ['galeria-de-fotografias-e-imagens', 'Galeria de Fotografias & Imagens', 'Galeria de imagens', 'Galeria de fotografias e imagens históricas dos movimentos de mulheres, em alta resolução.'],
  ].map(([slug, label, avCategory, description]) => ({
    kind: 'audiovisual', slug, label, avCategory, target: 'section-audiovisual', parent: 'audiovisual', description,
  })),
];

export const routePath = (r) => `/${r.kind}/${r.slug}/`;
