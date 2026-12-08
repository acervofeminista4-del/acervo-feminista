# Capas e pasta de Feminismos Liberais

As 19 imagens únicas fornecidas pela administradora estão em `/assets/library-covers/` (a imagem repetida de Freedom, Feminism, and the State é incluída apenas uma vez). A captura do artigo de Nancy Fraser foi autorizada como imagem da obra.

`/assets/library-collection.js` associa título e autoria aos arquivos, independentemente da ordem do catálogo. Ignora pontuação, acentos, caixa e subtítulos; distingue as edições portuguesa e inglesa de Friedan. O volume V de Selected Papers exige volume ou datas compatíveis. Obras não reconhecidas ficam inalteradas para evitar uma capa incorreta.

A associação é uma camada de apresentação sobre os registros existentes retornados por `/api/public`: não cria livros, arquivos de leitura ou registros duplicados e não altera o banco administrativo. Para as obras reconhecidas, a capa enviada substitui a capa exibida, e a coleção é acrescentada sem remover tags anteriores.

Na Biblioteca, o botão de pasta **Feminismos Liberais: Críticas a corrente, Perspectivas e História** filtra a coleção; **Todas as obras** restaura o catálogo. Busca, formato e idioma continuam combináveis com a pasta. As imagens preenchem toda a área com `object-fit: cover`, centralizadas e sem distorção; proporções diferentes podem ter as bordas recortadas. A capa de Enemy Feminisms foi substituída pela segunda imagem vertical enviada.

Verificar com `node scripts/verify-library-covers.mjs`, regenerar páginas com `npm run build:seo`. O teste exercita o renderizador com catálogo simulado; não prova correspondência com a grafia dos registros do banco de produção. Se uma obra não ganhar capa, conferir título/autoria e ajustar explicitamente os aliases, sem casar pela posição na lista.

## Preenchimento padrão da Biblioteca

Todas as imagens dos cartões da Biblioteca usam `.lib-cover img { object-fit: cover; object-position: center; }`, incluindo obras locais, administradas e futuras. O quadro 2:3 fica totalmente preenchido, sem distorção; imagens de outra proporção podem ter bordas recortadas. As imagens que já coincidiam com o quadro não mudam de enquadramento. O ajuste não modifica os arquivos de imagem ou PDFs nem as imagens do leitor, da galeria ou dos vídeos. Margens que façam parte do próprio arquivo não são removidas automaticamente.

## Enfranchisement of Women

Somente a capa de Harriet Taylor Mill usa `coverPosition: center top`, preservado na associação por título/autoria. O cartão continua preenchido com `object-fit: cover`, mas o recorte vertical sai da parte inferior, preservando o título e o nome no topo da capa original de 171 × 300 px. Imagem e arquivos de leitura não foram modificados.
