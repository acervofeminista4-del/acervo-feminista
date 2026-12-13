# Acervo Feminista — Astro

O site usa **Astro 7** para gerar páginas estáticas, com o código mantido neste
repositório GitHub. A hospedagem continua no mesmo projeto Vercel: esta migração
não troca DNS, domínios, banco Neon, armazenamento Blob ou credenciais.

## Desenvolvimento

Use Node.js 26 (versão do projeto Vercel) e npm:

```sh
npm ci
npm run build
npm test
npm run dev
```

`npm run dev` recompila o site e inicia o servidor local em `http://localhost:3000`,
servindo `dist/` e os handlers de `api/`. Reexecute após editar páginas.
Para atualização automática apenas das páginas estáticas, use `npm run dev:astro`.
`npm run preview` também serve apenas o resultado estático, sem as APIs da Vercel.
As funções que usam Neon, Blob e autenticação precisam das variáveis configuradas
no ambiente; não coloque valores de credenciais no repositório.

## Estrutura

- `src/pages/`: 28 páginas processadas pelo Astro. Astro aceita páginas `.html`
  nativamente; mantemos o HTML e JavaScript existentes para não alterar visual,
  controles, metadados e comportamento durante a migração. Novos componentes
  `.astro` podem ser introduzidos gradualmente.
- `public/`: CSS, scripts já compilados, fontes, PDFs, capas, legendas, sitemap,
  service workers e arquivo de verificação do domínio, copiados sem mudança de URL.
- `api/`, `lib/` e `middleware.js`: funções e redirecionamento de produção existentes.
- `dist/`: saída gerada por `astro build`, não versionada.

`build.format: 'preserve'` mantém os caminhos das páginas, incluindo `/admin.html`,
`/senha.html` e páginas aninhadas com `index.html`. Os rewrites de `/admin`, `/senha`
e autenticação, cabeçalhos, redirects e cron de backup continuam em `vercel.json`.

`npm run build:seo` continua sendo uma operação editorial opcional: regenera as
páginas de seção/categoria em `src/pages/`, além do sitemap e mapa de rotas em
`public/`. Não é executado automaticamente pelo build Astro, evitando substituir
conteúdo indexado quando não há acesso ao banco. Os comandos `build:admin`,
`build:senha`, `build:community`, `build:editor`, `build:youtube-captions` e
`build:torrent` continuam disponíveis para atualizar seus respectivos bundles.

## Publicação e domínios

`vercel.json` seleciona Astro, executa `npm run build` e publica `dist/`. As funções
em `api/` continuam sendo executadas na Vercel; GitHub Pages sozinho não substitui
esses serviços.

A branch da migração deve ser testada em uma prévia antes de integrar na `main`.
Mantenha o mesmo projeto Vercel e suas associações de `acervofeminista.org` e
`www.acervofeminista.org`. Não remova/recrie o projeto nem transfira os domínios.
A integração na branch de produção acionará a publicação nos endereços existentes.

## Verificações

Após `npm run build`, `npm test` compara cada página e cada arquivo público com a
saída do Astro, byte a byte, e executa todos os scripts de regressão existentes.
Os testes locais não comprovam login, uploads ou acesso ao banco em um ambiente
publicado; esses fluxos também precisam de validação com configuração apropriada.

Referências: [páginas HTML no Astro](https://docs.astro.build/en/basics/astro-pages/#html-pages),
[Astro na Vercel](https://vercel.com/docs/frameworks/frontend/astro).
