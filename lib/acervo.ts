// Mantenha estes dados sincronizados com INITIAL_ENTRIES em public/acervo.html.

export type Language = 'pt' | 'en' | 'es'

export type Entry = {
  id: string
  title: string
  author: string
  year: number
  category: string
  language: Language
  translator: string
  featured: boolean
  axes: string[]
  summary: string
  body: string
}

export const SITE_NAME = 'Acervo Feminista'
export const SITE_DESCRIPTION =
  'Repositório enciclopédico colaborativo de textos, traduções, glossário, literatura e críticas internas na tradição feminista marxista.'

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000')
).replace(/\/$/, '')

export function absoluteUrl(path: string) {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

// Mesmo algoritmo de slugify() em public/acervo.html, para que ?categoria= e ?eixo= funcionem nos dois lados.
export function slugify(text: string) {
  return (
    (text || 'entrada')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'entrada'
  )
}

type CategoryInfo = { name: string; shortName: string; description: string }

export const CATEGORIES: CategoryInfo[] = [
  {
    name: 'Ensaios & Artigos',
    shortName: 'Ensaios & Artigos',
    description:
      'Ensaios e artigos de teoria feminista marxista sobre reprodução social, trabalho doméstico, acumulação capitalista e divisão sexual do trabalho.',
  },
  {
    name: 'Traduções',
    shortName: 'Traduções',
    description:
      'Traduções colaborativas de textos clássicos e contemporâneos do feminismo marxista, com notas de tradução e indicação da obra original.',
  },
  {
    name: 'Críticas Internas',
    shortName: 'Críticas Internas',
    description:
      'Críticas internas ao campo feminista: debates entre feminismo liberal, materialista, transfeminista e decolonial.',
  },
  {
    name: 'Glossário',
    shortName: 'Glossário',
    description:
      'Glossário enciclopédico de conceitos do feminismo marxista, como Teoria da Reprodução Social (TRS), divisão sexual do trabalho e interseccionalidade.',
  },
  {
    name: 'Autoras(es)',
    shortName: 'Autoras(es)',
    description:
      'Perfis enciclopédicos de autoras e autores fundamentais do feminismo, do feminismo negro e da tradição marxista.',
  },
  {
    name: 'Tradições Teóricas e Vertentes',
    shortName: 'Vertentes',
    description:
      'Tradições teóricas e vertentes do feminismo: marxista, anarquista, negro, decolonial, liberal, transfeminista e Teoria da Reprodução Social.',
  },
  {
    name: 'Literatura Feminista',
    shortName: 'Literatura',
    description:
      'Literatura feminista e crítica literária feminista: obras, testemunhos e leituras materialistas do cânone.',
  },
]

export const THEMATIC_AXES = [
  'Interseccionalidade',
  'Vertentes',
  'Tradição Teórica',
  'Literatura Feminista',
  'Crítica Literária Feminista',
  'Feminismo Negro',
  'Transfeminismos',
  'Feminismos Liberais',
  'TRS',
  'Feminismos Marxistas',
  'História do Feminismo',
  'Feminismo(s) Anarquista(s)',
  'Feminismo(s) Decoloni(ais)',
]

type SectionInfo = {
  slug: string
  language: Language
  locale: string
  title: string
  eyebrow: string
  description: string
  entriesLabel: (count: number) => string
}

export const SECTIONS: SectionInfo[] = [
  {
    slug: 'portugues',
    language: 'pt',
    locale: 'pt_BR',
    title: 'Acervo em Português',
    eyebrow: 'Seção por idioma · PT',
    description:
      'Textos autorais, traduções, verbetes teóricos e críticas internas do feminismo marxista indexados em português.',
    entriesLabel: (n) => `${n} ${n === 1 ? 'entrada' : 'entradas'}`,
  },
  {
    slug: 'english',
    language: 'en',
    locale: 'en_US',
    title: 'English Archive',
    eyebrow: 'Dedicated language section · EN',
    description:
      'Original texts, translations, theoretical entries, and internal critiques of Marxist feminism indexed in English.',
    entriesLabel: (n) => `${n} ${n === 1 ? 'entry' : 'entries'}`,
  },
  {
    slug: 'espanol',
    language: 'es',
    locale: 'es_ES',
    title: 'Sección en Español',
    eyebrow: 'Sección dedicada por idioma · ES',
    description:
      'Textos autorales, traducciones, entradas teóricas y críticas internas del feminismo marxista indexadas en español.',
    entriesLabel: (n) => `${n} ${n === 1 ? 'entrada' : 'entradas'}`,
  },
]

export const ENTRIES: Entry[] = [
  {
    id: 'reproducao-social-e-trabalho-domestico',
    title: 'Reprodução Social, Trabalho Doméstico e Acumulação Capitalista',
    author: 'Silvia Federici & Mariarosa Dalla Costa',
    year: 1972,
    category: 'Ensaios & Artigos',
    language: 'pt',
    translator: '',
    featured: true,
    axes: ['Feminismos Marxistas', 'TRS', 'Tradição Teórica'],
    summary:
      'Análise materialista do trabalho não assalariado de reprodução da força de trabalho como pilar estrutural da acumulação capitalista e da subordinação das mulheres.',
    body: '## A centralidade da reprodução social\n\nNa tradição do feminismo marxista e da Teoria da Reprodução Social (TRS), o trabalho doméstico e de cuidado não é um apêndice afetivo alheio à produção de valor, mas componente decisivo na produção e reposição cotidiana e geracional da força de trabalho.\n\n> Compreender a divisão sexual do trabalho exige examinar como o capital organiza a separação histórica entre produção assalariada e reprodução não remunerada.',
  },
  {
    id: 'tradu-kollontai-mulher-trabalhadora',
    title: 'A Mulher Trabalhadora na Produção e na Família',
    author: 'Alexandra Kollontai',
    year: 1921,
    category: 'Traduções',
    language: 'pt',
    translator: 'Tradução colaborativa para o Acervo Feminista (a partir do original russo/alemão)',
    featured: false,
    axes: ['Feminismos Marxistas', 'História do Feminismo', 'TRS'],
    summary:
      'Texto histórico traduzido sobre a entrada das mulheres trabalhadoras na grande indústria, os limites da igualdade jurídica burguesa e a socialização das tarefas domésticas.',
    body: '## Trabalho assalariado e transformação das relações\n\nA inserção massiva das mulheres no trabalho assalariado alterou os fundamentos da família patriarcal burguesa, colocando em evidência a contradição entre a jornada produtiva e o encargo doméstico.',
  },
  {
    id: 'critica-interna-feminismo-liberal-x-materialista',
    title: 'Limites do Feminismo Liberal e Crítica Interna na Tradição Materialista',
    author: 'Cinzia Arruzza, Tithi Bhattacharya & Nancy Fraser',
    year: 2019,
    category: 'Críticas Internas',
    language: 'pt',
    translator: '',
    featured: false,
    axes: ['Feminismos Liberais', 'Feminismos Marxistas', 'TRS', 'Vertentes'],
    summary:
      'Exame crítico das disputas internas entre o feminismo liberal de mercado — focado em representação corporativa e igualdade meritocrática — e o feminismo marxista anti-capitalista.',
    body: '## Disputas de programa e horizonte político\n\nAs críticas internas no campo feminista evidenciam que a promoção de executivas ou a paridade formal sob o capitalismo não suprimem a exploração de classe nem a precarização da reprodução social.',
  },
  {
    id: 'glossario-trs-teoria-reproducao-social',
    title: 'TRS (Teoria da Reprodução Social)',
    author: 'Verbete Enciclopédico',
    year: 2024,
    category: 'Glossário',
    language: 'pt',
    translator: '',
    featured: false,
    axes: ['TRS', 'Feminismos Marxistas', 'Tradição Teórica'],
    summary:
      'Abordagem teórico-metodológica que investiga as relações entre a produção de mercadorias e a reprodução da vida e da força de trabalho no modo de produção capitalista.',
    body: '## Definição conceitual\n\nA **TRS** desloca o olhar de uma soma isolada de opressões para a unidade contraditória das relações sociais capitalistas, articulando classe, gênero, raça e trabalho reprodutivo.',
  },
  {
    id: 'autora-lelia-gonzalez',
    title: 'Lélia Gonzalez',
    author: 'Perfil Enciclopédico',
    year: 1988,
    category: 'Autoras(es)',
    language: 'pt',
    translator: '',
    featured: false,
    axes: ['Feminismo Negro', 'Interseccionalidade', 'Feminismo(s) Decoloni(ais)', 'História do Feminismo'],
    summary:
      'Filósofa, antropóloga e militante brasileira fundamental para pensar racismo, sexismo, divisão racial do trabalho e memória afro-brasileira.',
    body: '## Contribuição teórica e política\n\nLélia Gonzalez articulou a crítica ao mito da democracia racial e às assimetrias de classe, raça e gênero na formação social brasileira e latino-americana.',
  },
  {
    id: 'vertentes-anarquismo-e-feminismo',
    title: 'Feminismo(s) Anarquista(s) e Antiautoritarismo',
    author: 'Emma Goldman & Voltairine de Cleyre',
    year: 1910,
    category: 'Tradições Teóricas e Vertentes',
    language: 'pt',
    translator: '',
    featured: false,
    axes: ['Feminismo(s) Anarquista(s)', 'Vertentes', 'História do Feminismo'],
    summary:
      'Vertente histórica que vincula a emancipação das mulheres à crítica do Estado, da moralidade coercitiva, do casamento institucional e da propriedade privada.',
    body: '## Crítica ao Estado e à tutela moral\n\nOs feminismos anarquistas enfatizaram a autonomia individual e coletiva frente às instituições estatais, religiosas e patriarcais, debatendo também os pontos de fricção com o reformismo eleitoral.',
  },
  {
    id: 'literatura-quarto-de-despejo',
    title: 'Quarto de Despejo: Diário de uma Favelada',
    author: 'Carolina Maria de Jesus',
    year: 1960,
    category: 'Literatura Feminista',
    language: 'pt',
    translator: '',
    featured: false,
    axes: ['Literatura Feminista', 'Crítica Literária Feminista', 'Feminismo Negro', 'Feminismos Marxistas'],
    summary:
      'Registro literário e testemunhal da fome, do trabalho catador e da luta cotidiana pela sobrevivência na periferia urbana.',
    body: '## Escrita como testemunho material\n\nA obra de Carolina Maria de Jesus confronta o cânone literário ao transformar o diário da escassez e do trabalho precário em literatura de alta potência crítica.',
  },
  {
    id: 'en-social-reproduction-and-class-struggle',
    title: 'Social Reproduction Theory: Remapping Class, Recentering Oppression',
    author: 'Tithi Bhattacharya (Ed.)',
    year: 2017,
    category: 'Tradições Teóricas e Vertentes',
    language: 'en',
    translator: '',
    featured: false,
    axes: ['TRS', 'Feminismos Marxistas', 'Tradição Teórica', 'Interseccionalidade'],
    summary:
      'Foundational collection examining how labor-power is produced and reproduced outside wage-labor markets and how oppression relates to class.',
    body: '## Core Thesis\n\nSocial Reproduction Theory asks how the working class is reproduced socially and biologically, linking domestic labor, public services, and racialized gender relations to capitalist accumulation.',
  },
  {
    id: 'en-translation-wage-against-housework',
    title: 'Wages Against Housework (Annotated Translation Note)',
    author: 'Silvia Federici',
    year: 1975,
    category: 'Traduções',
    language: 'en',
    translator: 'Archived English Source Edition',
    featured: false,
    axes: ['TRS', 'Feminismos Marxistas', 'História do Feminismo'],
    summary:
      'Classic intervention challenging the naturalization of unpaid domestic labor as a personal duty rather than a demand of capital.',
    body: '## Demanding visibility for unwaged labor\n\nBy framing housework as waged or unwaged work within the capitalist division of labor, the text exposes how unpaid care subsidizes accumulation.',
  },
  {
    id: 'en-internal-critique-transfeminisms-and-essentialism',
    title: 'Against Biological Essentialism: Transfeminisms and Materialist Critiques',
    author: 'Comparative Repository Dossier',
    year: 2023,
    category: 'Críticas Internas',
    language: 'en',
    translator: '',
    featured: false,
    axes: ['Transfeminismos', 'Feminismos Marxistas', 'Vertentes'],
    summary:
      'Internal critique addressing biological essentialism and exclusionary tendencies within certain feminist currents from a materialist and transfeminist perspective.',
    body: '## Materialist and Transfeminist Alignment\n\nReducing sex and gender to rigid biological determinism obscures historical social relations and weakens working-class solidarity.',
  },
  {
    id: 'es-caliban-y-la-bruja-nota',
    title: 'Calibán y la Bruja: Cuerpos, Cercamientos y Acumulación Originaria',
    author: 'Silvia Federici',
    year: 2004,
    category: 'Ensaios & Artigos',
    language: 'es',
    translator: '',
    featured: false,
    axes: ['Feminismos Marxistas', 'TRS', 'Feminismo(s) Decoloni(ais)', 'História do Feminismo'],
    summary:
      'Estudio sobre la transición del feudalismo al capitalismo, la caza de brujas, la colonización y la subordinación histórica de los cuerpos y el trabajo de las mujeres.',
    body: '## Acumulación originaria y control reproductivo\n\nLa persecución a las mujeres y la expropiación comunal formaron parte de un mismo proceso histórico de disciplinamiento del trabajo y de la reproducción.',
  },
  {
    id: 'es-traduccion-feminismos-decoloniales-y-critica',
    title: 'Feminismos Decoloniales y Crítica Interna en el Sur Global',
    author: 'Yuderkys Espinosa Miñoso & Co-autoras',
    year: 2022,
    category: 'Traduções',
    language: 'es',
    translator: 'Edición y revisión colaborativa en español',
    featured: false,
    axes: ['Feminismo(s) Decoloni(ais)', 'Feminismo Negro', 'Vertentes', 'Críticas Internas'],
    summary:
      'Compilación y debate sobre colonialidad del género, eurocentrismo teórico y críticas internas dirigidas a feminismos hegemónicos.',
    body: '## Colonialidad y genealogías críticas\n\nEl texto discute cómo las categorías eurocéntricas operan en la producción teórica y plantea la necesidad de situar históricamente las luchas y críticas internas.',
  },
  {
    "id": "en-davis-women-race-and-class",
    "title": "Women, Race & Class",
    "author": "Angela Y. Davis",
    "year": 1981,
    "category": "Ensaios & Artigos",
    "language": "en",
    "translator": "",
    "featured": false,
    "axes": [
      "Feminismo Negro",
      "Interseccionalidade",
      "Feminismos Marxistas",
      "História do Feminismo"
    ],
    "summary": "Historical materialist study of slavery, abolitionism, suffrage and domestic labor, showing how race and class shaped the U.S. women's movement.",
    "body": "## Race, class and the history of struggle\n\nDavis traces how enslaved Black women's labor, the racism of sectors of the suffrage movement and the industrialization of housework reveal the limits of a feminism detached from class and race.\n\n> The chapter on housework argues for the socialization of domestic labor as a concrete horizon of liberation."
  },
  {
    "id": "en-vogel-marxism-oppression-of-women",
    "title": "Marxism and the Oppression of Women: Toward a Unitary Theory",
    "author": "Lise Vogel",
    "year": 1983,
    "category": "Tradições Teóricas e Vertentes",
    "language": "en",
    "translator": "",
    "featured": false,
    "axes": [
      "TRS",
      "Feminismos Marxistas",
      "Tradição Teórica"
    ],
    "summary": "Landmark rereading of Marx and Engels that grounds women's oppression in the social reproduction of labor-power, laying the foundations of Social Reproduction Theory.",
    "body": "## Beyond dual-systems theory\n\nVogel rejects the idea of capitalism and patriarchy as two separate systems, proposing instead a unitary account in which the generational reproduction of labor-power is structurally necessary to capital."
  },
  {
    "id": "en-profile-claudia-jones",
    "title": "Claudia Jones",
    "author": "Encyclopedic Profile",
    "year": 1949,
    "category": "Autoras(es)",
    "language": "en",
    "translator": "",
    "featured": false,
    "axes": [
      "Feminismo Negro",
      "Interseccionalidade",
      "História do Feminismo"
    ],
    "summary": "Trinidad-born communist organizer and journalist, author of \"An End to the Neglect of the Problems of the Negro Woman!\", an early theory of triple oppression.",
    "body": "## Triple oppression\n\nJones argued that Black working women faced exploitation as workers, as Black people and as women, and that their leadership was central to working-class struggle. Deported from the U.S. in 1955, she founded the West Indian Gazette in London."
  },
  {
    "id": "en-glossary-unitary-theory",
    "title": "Unitary Theory",
    "author": "Glossary Entry",
    "year": 2024,
    "category": "Glossário",
    "language": "en",
    "translator": "",
    "featured": false,
    "axes": [
      "TRS",
      "Tradição Teórica"
    ],
    "summary": "Approach that explains gender and racial oppression as internal to the capitalist totality rather than as autonomous systems added to class.",
    "body": "## Definition\n\nA **unitary theory** treats capitalism as a single, contradictory social formation in which production and social reproduction are mutually dependent. It is opposed to dual- or triple-systems approaches."
  },
  {
    "id": "es-perfil-flora-tristan",
    "title": "Flora Tristán",
    "author": "Perfil Enciclopédico",
    "year": 1843,
    "category": "Autoras(es)",
    "language": "es",
    "translator": "",
    "featured": false,
    "axes": [
      "História do Feminismo",
      "Feminismos Marxistas"
    ],
    "summary": "Escritora y militante franco-peruana, autora de \"La Unión Obrera\", que propuso la organización internacional de la clase trabajadora antes del Manifiesto Comunista.",
    "body": "## Pionera del internacionalismo obrero\n\nTristán vinculó la emancipación de las mujeres con la de la clase obrera, afirmando que la mujer es \"la proletaria del proletario\". Sus viajes por Perú y Francia nutrieron una crítica temprana a la explotación y al matrimonio burgués."
  },
  {
    "id": "es-glosario-division-sexual-del-trabajo",
    "title": "División Sexual del Trabajo",
    "author": "Entrada de Glosario",
    "year": 2024,
    "category": "Glossário",
    "language": "es",
    "translator": "",
    "featured": false,
    "axes": [
      "TRS",
      "Feminismos Marxistas",
      "Tradição Teórica"
    ],
    "summary": "Distribución social e histórica de las tareas productivas y reproductivas según el género, que jerarquiza y desvaloriza el trabajo asignado a las mujeres.",
    "body": "## Definición\n\nLa **división sexual del trabajo** no es natural sino histórica: organiza la separación entre trabajo asalariado y trabajo doméstico no remunerado, y sostiene la acumulación capitalista mediante el trabajo de cuidado gratuito."
  },
  {
    "id": "es-castellanos-mujer-que-sabe-latin",
    "title": "Mujer que sabe latín…",
    "author": "Rosario Castellanos",
    "year": 1973,
    "category": "Literatura Feminista",
    "language": "es",
    "translator": "",
    "featured": false,
    "axes": [
      "Literatura Feminista",
      "Crítica Literária Feminista"
    ],
    "summary": "Colección de ensayos de la escritora mexicana sobre la condición de las mujeres, la escritura femenina y los mitos culturales que las confinan.",
    "body": "## Escritura y condición social\n\nCastellanos examina con ironía cómo la cultura latinoamericana construye a la mujer como objeto de mito, y reivindica la escritura como forma de conocimiento y de ruptura con el lugar asignado."
  },
  {
    "id": "es-segato-guerra-contra-las-mujeres",
    "title": "La Guerra contra las Mujeres",
    "author": "Rita Segato",
    "year": 2016,
    "category": "Críticas Internas",
    "language": "es",
    "translator": "",
    "featured": false,
    "axes": [
      "Feminismo(s) Decoloni(ais)",
      "Vertentes",
      "Interseccionalidade"
    ],
    "summary": "Ensayo sobre las nuevas formas de violencia contra los cuerpos feminizados en América Latina y su relación con el capital, el Estado y la colonialidad.",
    "body": "## Pedagogía de la crueldad\n\nSegato analiza la violencia feminicida como lenguaje de poder en escenarios de expropiación territorial, y discute los límites de las respuestas punitivistas dentro de los propios feminismos."
  },
]

export const LANGUAGE_LABELS: Record<Language, string> = {
  pt: 'Português',
  en: 'English',
  es: 'Español',
}

export function getCategoryBySlug(slug: string) {
  return CATEGORIES.find((c) => slugify(c.name) === slug)
}

export function getAxisBySlug(slug: string) {
  return THEMATIC_AXES.find((a) => slugify(a) === slug)
}

export function getSectionBySlug(slug: string) {
  return SECTIONS.find((s) => s.slug === slug)
}

export function getEntryById(id: string) {
  return ENTRIES.find((e) => e.id === id)
}

export function entriesByCategory(category: string) {
  return ENTRIES.filter((e) => e.category === category)
}

export function entriesByAxis(axis: string) {
  return ENTRIES.filter((e) => e.axes.includes(axis))
}

export function entriesByLanguage(language: Language) {
  return ENTRIES.filter((e) => e.language === language)
}

export const categoryPath = (name: string) => `/categoria/${slugify(name)}`
export const axisPath = (name: string) => `/eixo/${slugify(name)}`
export const sectionPath = (slug: string) => `/secao/${slug}`
export const entryPath = (id: string) => `/entrada/${id}`
