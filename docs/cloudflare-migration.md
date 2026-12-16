# Migração completa para Cloudflare Workers + R2

## Estado e arquitetura

Esta branch prepara a versão Astro de `main` (base `7fb5076`), mais recente que a produção Vercel informada (`5097330`). Não é uma cópia exata dessa produção antiga.

- **Workers** executa todas as APIs existentes e serve as 28 páginas Astro e os assets de `dist/`.
- **R2 privado** substitui Blob: preserva chaves, permissões, imagens das discussões, anexos, arquivos públicos via API, backups e restauração.
- **Neon PostgreSQL e Neon Auth continuam externos**: mesmos dados, contas e verificações administrativas. Não há conversão para D1 nem criação de contas novas.
- Resend, Google AI e buscas externas continuam usando os provedores existentes.
- Uploads usam partes de 8 MiB, mantendo os limites de 15 GiB para vídeos e 5 GiB para outros arquivos. O navegador nunca envia o arquivo inteiro em uma requisição.
- Backup diário às **06:00 UTC**, com o formato/restauração e retenção existentes. O agendamento passa a ser um Cron Trigger.
- Regras de redirecionamento, reescrita e headers de `vercel.json` são reproduzidas pelo Worker. APIs mantêm seus headers mais restritivos.
- `vercel.json`, middleware e os builds Vercel não são removidos: continuam disponíveis para rollback.

**Não foi publicado, não foram copiados dados reais e o DNS não foi alterado.** A conclusão exige operar sua conta Cloudflare e informar os segredos diretamente nela, nunca no chat. Não cancele a Vercel nem apague o Blob antes de terminar a conferência.

## 1. Preparar na sua máquina

Use Node.js **22.23.4 ou superior** (requisito do Astro instalado) e uma conta Cloudflare com Workers e R2 habilitados. Custos/limites dependem do seu plano e volume; backups/transcrições exigem validar os limites de execução do plano escolhido.

```sh
npm ci
npx wrangler login
npx wrangler r2 bucket create acervo-feminista-media
npm run check:cloudflare
```

Confirme que o Wrangler está na **conta Cloudflare correta**. Caso haja várias, configure seu `account_id` em `wrangler.jsonc`. Se escolher outro nome para o bucket, ajuste `r2_buckets[0].bucket_name` e `R2_BUCKET` na ferramenta de cópia.

O bucket deve permanecer **privado**, sem `r2.dev` público nem domínio público: o aplicativo decide quais objetos podem ser acessados. A cópia inclui dados privados.

## 2. Configurar os serviços e segredos

Execute um comando por variável; digite o valor somente no prompt local protegido:

```sh
npx wrangler secret put DATABASE_URL
npx wrangler secret put NEON_AUTH_BASE_URL
npx wrangler secret put NEON_AUTH_JWKS_URL
npx wrangler secret put CRON_SECRET
npx wrangler secret put VERIFY_EMAIL_SECRET
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put RESEND_EMAIL_DOMAIN
npx wrangler secret put GOOGLE_GENERATIVE_AI_API_KEY
```

- Use a conexão do **mesmo banco/branch Neon de produção**, incluindo as tabelas e as contas existentes. Se criar um banco novo, isso exigirá exportar/restaurar também o banco e migrar Neon Auth separadamente: o ZIP não contém esses dados.
- Mantenha `VERIFY_EMAIL_SECRET` e `CRON_SECRET` para preservar links já emitidos. `CRON_SECRET` precisa de **32 caracteres ou mais** para as sessões de upload R2. Se precisar rotacioná-lo, mantenha `VERIFY_EMAIL_SECRET` original explicitamente; se a aplicação usava `CRON_SECRET` como fallback, use esse valor anterior em `VERIFY_EMAIL_SECRET` para preservar links de confirmação.
- Email/Resend são necessários para cadastro e recuperação; Google AI para transcrição. Configure também `CORE_API_KEY`, `EUROPEANA_API_KEY`, `FLICKR_API_KEY`, `PEXELS_API_KEY`, `PIXABAY_API_KEY`, `UNSPLASH_ACCESS_KEY` para as integrações que já utilizava.
- `NEXT_PUBLIC_SITE_URL` já está em `wrangler.jsonc`: `https://acervofeminista.org`.
- Obtenha valores da sua própria fonte segura/conta do provedor. Segredos Vercel salvos como Secret não podem ser lidos depois de salvos; não presuma que podem ser recuperados.
- O Worker **não precisa de `BLOB_READ_WRITE_TOKEN`**: esse token é usado apenas pela ferramenta local de transferência.
- Alguns comandos de segredo podem criar/publicar versões do Worker. Não vincule o domínio de produção até terminar esta preparação.

Para desenvolvimento local, configure as variáveis em `.dev.vars` na sua máquina; o arquivo é ignorado pelo Git e não deve ser compartilhado. Não use dados de produção nos testes de escrita locais.

## 3. Copiar os arquivos privados Blob → R2

Antes da cópia final, pause edições/uploads nos dois ambientes para evitar divergências. Guarde um backup independente do Neon. A ferramenta não altera o banco e nunca apaga arquivos da Vercel.

Crie **localmente**, sem compartilhar nem versionar, `.env.migration.local` com os nomes abaixo e preencha os valores na sua própria máquina:

- `BLOB_READ_WRITE_TOKEN`: token do store de origem.
- `R2_ACCOUNT_ID`: conta Cloudflare de destino.
- `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`: credenciais S3 R2 restritas ao bucket de destino.
- `R2_BUCKET`: `acervo-feminista-media` (opcional se mantiver esse nome).

Primeiro faça apenas o inventário, sem escrita:

```sh
node --env-file=.env.migration.local scripts/migrate-blob-to-r2.mjs
```

Depois execute a cópia:

```sh
node --env-file=.env.migration.local scripts/migrate-blob-to-r2.mjs --copy
```

A cópia percorre **todas** as chaves (inclusive backups e imagens de discussões), preserva caminhos e MIME, transmite arquivos grandes por multipart e lê o destino novamente para comparar **SHA-256 e tamanho** com a origem. Pode ser demorada e gerar operações/leitura/transferência cobradas pelos provedores.

Pode repetir o comando para retomar: objetos de mesma origem são novamente verificados. Ele se recusa a sobrescrever um objeto de origem diferente. Use um bucket vazio e não publique uploads novos nesse bucket antes de terminar. Só continue quando o processo terminar sem erro e informar `copied-and-sha256-verified`. Remova as credenciais temporárias locais e revogue-as depois.

## 4. Publicar e validar antes da troca

```sh
npm run deploy:cloudflare
```

Este comando constrói o Astro, recompila os clientes de upload para R2 **somente em `dist/`** e publica o Worker. Não envie apenas `public/` para Pages: isso perde as APIs.

Para verificar localmente o runtime Workers:

```sh
npm run dev:cloudflare
# Em outro terminal:
node scripts/smoke-cloudflare.mjs
```

Para testar as páginas públicas do Worker publicado, execute o mesmo script com `SMOKE_ORIGIN` definido localmente para a URL exata retornada pelo deploy. Não use uma URL de Vercel nesse teste.

**Login:** por segurança, a API existente aceita apenas os domínios `.org` e `.site` já configurados. Não foi liberado wildcard `workers.dev`. O endereço `workers.dev` serve para conferir as páginas públicas; login e fluxos autenticados precisam ser validados no domínio permitido. Confirme também as origens/URLs de retorno confiáveis no Neon Auth. Mantendo o domínio, os endereços de retorno e links existentes permanecem os mesmos.

## 5. Trocar o domínio em janela de manutenção

A zona DNS deve estar ativa na mesma conta Cloudflare. Registre os valores DNS atuais para rollback. Confira e remova/substitua apenas os registros de hospedagem conflitantes (`A`, `AAAA`, `CNAME` dos hosts do site), **preservando MX/TXT e demais registros de email/serviços**. O Wrangler pode recusar Custom Domains quando existem registros conflitantes; não apague a zona inteira.

Somente depois de copiar os dados, configurar os segredos e conferir o Worker, acrescente ao objeto de `wrangler.jsonc`:

```json
"routes": [
  { "pattern": "acervofeminista.org", "custom_domain": true },
  { "pattern": "www.acervofeminista.org", "custom_domain": true }
]
```

Publique novamente com `npm run deploy:cloudflare`. Se ainda recebe tráfego nos domínios `.site`, adicione-os também, após confirmar a zona e os registros correspondentes. Não conecte um domínio público ao bucket R2.

Antes de liberar edições e encerrar a manutenção, confira:

1. Páginas, busca, biblioteca, imagens/capas, PDFs, áudio/vídeo e avanço por Range.
2. Login administrativo, sessão/cookies, saída e recuperação de senha.
3. Cadastro, email de confirmação e discussões com moderação/imagens privadas.
4. Salvar/editar conteúdos; upload de arquivo pequeno e vídeo multipart; cancelar e tentar novamente.
5. Listagem/download de arquivos privados; acesso anônimo negado.
6. Transcrição e integrações externas que usa.
7. Backup manual e Cron Trigger: logs sem erro e backup visível no painel. Verifique `mediaPending` e repita backups se houver arquivos pendentes.
8. **Restauração somente em cópia isolada do banco e bucket**, nunca como teste destrutivo no banco de produção.

O backup atual inclui artigos, conteúdos, cadastro de mídias e revisões; não é um dump completo do PostgreSQL, das contas Neon Auth ou de todas as tabelas. Mantenha também o backup independente do Neon.

## 6. Rollback e encerramento

Mantenha Vercel/Blob intactos por uma janela de observação. Se a conferência falhar antes de retomar escritas, remova as rotas Custom Domain do Worker e restaure **os registros DNS anteriores**. O mesmo banco Neon continua compartilhado; não execute restauração de banco indiscriminadamente.

Depois de retomar uploads na Cloudflare, rollback de DNS sozinho não basta: arquivos novos estarão no R2, não no Blob. Pause escritas e faça uma cópia inversa validada antes de voltar à Vercel. Essa cópia inversa não faz parte da ferramenta incluída.

Só desative o agendamento Vercel após confirmar o Cron Trigger da Cloudflare, para evitar depender de um backup não validado. Revogue tokens temporários de cópia após a conferência. Não encerre Neon/Resend/Google se continuar usando esses serviços.

## Referências

- https://developers.cloudflare.com/workers/static-assets/migration-guides/vercel-to-workers/
- https://developers.cloudflare.com/workers/runtime-apis/nodejs/http/
- https://developers.cloudflare.com/r2/api/workers/workers-multipart-usage/
- https://developers.cloudflare.com/workers/wrangler/commands/workers/
- https://developers.cloudflare.com/workers/wrangler/commands/r2/
- https://developers.cloudflare.com/workers/wrangler/configuration/
- https://vercel.com/docs/environment-variables/sensitive-environment-variables

## Verificação desta alteração

O build/dry-run Cloudflare, as regressões do projeto, os testes de rotas/armazenamento/uploads e um round-trip real no Workerd com R2 local foram executados sem usar credenciais reais. O smoke test local conferiu 32 URLs de páginas/assets. Isso **não comprova** login, banco, email, integrações, dados copiados ou restauração na sua conta: esses itens continuam no checklist operacional acima.

`npm audit --omit=dev` reportou 8 achados já presentes na base (4 moderados e 4 altos); a comparação com o lockfile anterior teve a mesma contagem e os mesmos pacotes. Não foram feitas atualizações de segurança não relacionadas. No build Workers, o módulo de Blob é substituído pelo adaptador R2; o SDK original continua disponível somente para o ambiente Vercel e a ferramenta local de cópia. Revise os achados antes de encerrar a migração.
