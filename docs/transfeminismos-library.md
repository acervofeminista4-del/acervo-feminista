# Transfeminismos: História, Perspectiva e Crítica

Coleção pública com os 21 PDFs enviados no chat, cadastrados individualmente no manifesto `public/assets/transfeminismos-data.json`. Os PDFs originais ficam em `public/livros/transfeminismos/`; capas JPEG derivadas da primeira página ficam em `public/assets/library-covers/transfeminismos/`. Transgressive e Black Trans Feminism usam as imagens separadas escolhidas pela administradora. Não se modificam os PDFs.

Os títulos/autorias foram conferidos nas páginas iniciais ou metadados dos arquivos. Datas não confirmadas ficam vazias. Artigos sem capa editorial usam sua primeira página. O artigo de Jinx Vilhas tem o título completo “Não binariedade, linguagem não binária e transfeminismo no Brasil”; a arte da primeira página é “queimô”, de Virgínia Rigotti, com o crédito original preservado. “Transfeminismo” é a obra de Letícia Nascimento, diferente do livro organizado por Jaqueline Gomes de Jesus que não foi anexado.

A coleção é versionada, não inserida no banco. Portanto não aparece para edição/backup no painel administrativo; manutenção dos registros desta coleção é feita no manifesto. Isso permite servir as obras sem depender da conexão de produção ainda em investigação. Registros do catálogo gerenciado continuam preservados. A combinação evita duplicatas somente quando título e autoria normalizados coincidem exatamente; nesse caso mantém a chave e os formatos não PDF, acrescenta a pasta e usa PDF/capa enviados. Não identifica duplicatas por aproximação ou posição na lista.

A pasta combina com busca, idioma e formato. Se o catálogo remoto falhar, os 21 itens locais continuam carregando. Arquivos apenas listados no Drive, sem anexo, não foram incorporados: não se promete uma importação integral dos 25 itens do Drive.

## Capas inteiras e quadro preenchido

Todas as capas da biblioteca usam `object-fit: contain` no primeiro plano. Uma segunda imagem decorativa com `object-fit: cover`, desfoque e brilho reduzido preenche o fundo. Somente o fundo é recortado; a capa principal não é cortada, esticada ou ampliada para remover suas margens originais. A camada de fundo tem texto alternativo vazio e aria-hidden, evitando leitura duplicada. Imagens e PDFs mantêm endereços locais HTTPS do próprio site.

## Verificação

- `node scripts/verify-transfeminismos.mjs`: 21 registros individuais, arquivos/capas presentes, assinatura e tamanho de PDF, combinação sem mutar fontes nem perder tags/outros formatos.
- `node scripts/verify-library-covers.mjs`: regressão da pasta liberal e renderização real simulada; pasta nova, busca/idioma, fundo decorativo e catálogo local com API indisponível.
- `npm run build:seo`: regenera as 23 páginas de seções/categorias.

Verificação visual no preview não executável com a configuração atual: todos os hosts .vercel.app redirecionam para produção. Não foi removida essa regra. Conferir visualmente o cartão largo de Transfeminist International! e o artigo de Sandy Stone depois da publicação, em desktop e celular, e abrir os PDFs.

## Fundo branco solicitado

As áreas excedentes dos cartões agora usam fundo branco (#fff), e a camada decorativa desfocada fica oculta. A capa principal continua inteira em object-fit:contain, sem alterações nos arquivos de imagem ou PDFs. Isso não remove áreas cinzas que façam parte da arte original da capa.

## Capa de Transfeminismo: teorias & práticas

A imagem enviada separadamente pela administradora para a obra de Jaqueline Gomes de Jesus & colaboradores fica em `public/assets/library-covers/transfeminismos/transfeminismo-teorias-praticas.png`, sem recorte nem alteração. A associação em `transfeminismos-library.js` exige o título completo (singular/plural, com “e” ou “&”) e o nome de Jaqueline Gomes de Jesus na autoria. Apenas a capa e seu texto alternativo são substituídos na exibição do registro gerenciado; arquivos, chave, tags e demais metadados são mantidos. Não é criado um novo registro nem um link de PDF, e a capa de “Transfeminismo”, de Letícia Nascimento, não é alterada.

## TSQ: Trans-Exclusionary Feminisms and the Global New Right

Edição especial de *TSQ: Transgender Studies Quarterly*, volume 9, nº 3 (agosto de 2022), organizada por Serena Bassi e Greta LaFleur, em inglês. O PDF compactado enviado pela administradora (231 páginas, 1.633.509 bytes) foi preservado sem alteração em `public/livros/transfeminismos/trans-exclusionary-feminisms-global-new-right.pdf`. A capa PNG enviada separadamente foi preservada em `public/assets/library-covers/transfeminismos/trans-exclusionary-feminisms-global-new-right.png`. O registro integra a mesma pasta, busca e filtros da coleção.

### Fundo do cartão TSQ

O cartão usa `coverBackground: "#363335"`, cinza-escuro calculado pela mediana RGB dos pixels nas faixas de cinco pixels das quatro bordas da capa fornecida. O ajuste usa a propriedade já existente e fica restrito a essa edição, inclusive ao combinar um registro gerenciado. A capa segue inteira em `object-fit: contain`; imagem, PDF e demais cartões não são modificados.

## Título centralizado de Transfeminist International!

A primeira página é uma capa aberta horizontal (800 × 568 px); o título está na metade direita, correspondente à frente do livro. Apenas esta obra usa `coverPosition: right center` no cartão, mantendo `object-fit: cover` e o quadro preenchido. Isso enquadra a frente e centraliza seu título, em vez de recortar o meio da capa aberta. O ajuste é preservado ao combinar registros administrados. Imagem e PDF originais permanecem intactos; as outras capas continuam com o posicionamento central padrão adotado para toda a Biblioteca.
