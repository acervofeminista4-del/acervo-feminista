# Feminismos Negros

A coleção local contém, por enquanto, somente o PDF enviado de **Enegrecer o feminismo: a situação da mulher negra na América Latina a partir de uma perspectiva de gênero**, de **Sueli Carneiro**. Título e autoria foram conferidos na primeira página. Não foi usado o ano de criação do PDF como ano de publicação.

O artigo de cinco páginas não tem capa editorial. Foi criada uma capa tipográfica para o Acervo Feminista, identificada como tal na imagem e no registro. O SVG editável e o PNG derivado estão em `public/assets/library-covers/feminismos-negros/`. O cartão usa o renderizador comum (`object-fit: contain`), sem recorte, com fundo `#f3e9db` igual ao da capa.

O PDF em `public/livros/feminismos-negros/enegrecer-o-feminismo.pdf` foi preservado byte a byte (SHA-256 `3ca5d0a473c9d14a59a6c21180e86eb853f2338e1d618c0f90a698faf5b442d9`, 73.008 bytes). A coleção versionada não é editável no painel administrativo. A pasta, a busca, o idioma e o formato combinam com os demais filtros, inclusive se a API do catálogo estiver indisponível. Correspondência exata de título/autoria evita duplicação de registros gerenciados, preservando sua chave, outros formatos e tags.

A incorporação do Drive continua disponível para os demais arquivos ainda não enviados; eles não foram importados nem receberam capas fictícias.

Verificação: `node scripts/verify-library-covers.mjs`, `node scripts/verify-transfeminismos.mjs` e `npm run build:seo`. Validação visual no preview segue bloqueada pela regra existente que redireciona `*.vercel.app` para produção; ela não foi alterada.
