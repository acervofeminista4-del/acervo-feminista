# Publicar o Acervo Feminista no Render

## O que esta migração faz

Transfere **páginas, APIs e painel administrativo** para um Web Service Node.js no Render. Mantém a versão Astro atual da branch `main` e a opção Cloudflare já existente, mas o Render não usa Workers nem R2.

**Neon PostgreSQL, Neon Auth e Vercel Blob continuam sendo serviços externos.** Os dados e os caminhos dos arquivos permanecem no lugar, sem cópia nem restauração de banco. Resend, Google AI e buscas externas também continuam nos provedores atuais. Não é uma saída total dos serviços da Vercel, nem uma promessa de custo zero.

O servidor inclui:
- Todas as APIs atuais, cookies múltiplos, corpos JSON e streams.
- Reescrita de `/api/auth/*`, `/admin`, `/senha`, favicon e índices de pastas.
- Redirecionamentos e headers de segurança do site, compartilhados com o adaptador anterior.
- Streaming de assets com HEAD e Range; bloqueio de arquivos fora de `dist/` e arquivos ocultos.
- Upload direto do navegador para Blob e callback autenticado do SDK no endereço público do Render.
- `/healthz` para verificar o processo HTTP; não verifica credenciais, banco ou recursos externos.
- Backup manual no painel e agendamento diário opcional via GitHub Actions, desativado por padrão.

**Nenhum site foi publicado no Render, nenhum DNS foi alterado e nenhum dado real foi modificado nesta preparação.** O ZIP não contém uploads privados, banco ou segredos.

## 1. Código e criação do serviço

Use o PR desta migração ou o ZIP `acervo-feminista-render.zip`. Para usar o ZIP, extraia e envie os arquivos a um repositório GitHub seu, mantendo `render.yaml` na raiz. Não envie `.env`, `.dev.vars`, `node_modules` nem valores de credenciais.

No Render:
1. Abra https://dashboard.render.com e selecione sua conta/workspace.
2. Use **+ New → Blueprint**.
3. Conecte o repositório e selecione a branch que contém esta migração (ou `main` depois de integrar o PR).
4. Use **Blueprint Path: `render.yaml`**. Confira que a mudança cria apenas o Web Service `acervo-feminista` com **plan: free**. Não cria banco, disco nem Cron Job pago.
5. Preencha os segredos solicitados diretamente nos campos protegidos do Render.
6. Use **Deploy Blueprint** (o botão pode aparecer como **Apply**).

A configuração faz:

```
Build Command: npm ci --include=dev && npm run build:render
Start Command: npm start
Health Check Path: /healthz
```

Node está fixado em `26.15.0`, a versão usada nos testes. O processo escuta em `0.0.0.0` na porta `PORT` fornecida pelo Render. Auto-deploy fica desligado (`autoDeployTrigger: off`) até você conferir a primeira publicação. Não utilize `npm run dev` nem `astro preview` como servidor de produção.

## 2. Variáveis e serviços externos

Para a primeira publicação, `render.yaml` solicita os nomes abaixo com `sync: false` (sem valores no Git):

- `DATABASE_URL`: **mesmo banco e branch Neon de produção**. Não crie um banco vazio se pretende preservar o acervo e usuários.
- `NEON_AUTH_BASE_URL` e `NEON_AUTH_JWKS_URL`: serviço de contas Neon correspondente.
- `BLOB_READ_WRITE_TOKEN`: token do **mesmo store Blob**. Fora da Vercel, o SDK não recebe automaticamente as credenciais OIDC da plataforma.
- `CRON_SECRET`: segredo de autorização dos backups; preserve o existente durante a transição.
- `VERIFY_EMAIL_SECRET`: preserve o existente para não invalidar links emitidos. Se antes usava o fallback `CRON_SECRET`, configure esse valor anterior aqui.
- `RESEND_API_KEY` e `RESEND_EMAIL_DOMAIN`: envio de email/cadastro.
- `GOOGLE_GENERATIVE_AI_API_KEY`: transcrição de vídeos.

`NEXT_PUBLIC_SITE_URL` já está fixado em `https://acervofeminista.org` para preservar os links públicos. `RENDER_EXTERNAL_URL` é fornecida automaticamente pelo Render; o callback de upload usa essa URL configurada, **não** o Host enviado pelo navegador.

Configure também as integrações de busca que já usa: `CORE_API_KEY`, `EUROPEANA_API_KEY`, `FLICKR_API_KEY`, `PEXELS_API_KEY`, `PIXABAY_API_KEY`, `UNSPLASH_ACCESS_KEY`. Em serviços já criados, novas variáveis precisam ser adicionadas manualmente em **Environment**; `sync: false` só solicita valores na criação inicial do Blueprint.

Digite os valores **somente no Render**, a partir da sua fonte segura/conta do provedor. Não envie segredos no chat ou no repositório. Não configure `VERCEL_OIDC_TOKEN`, `VERCEL_URL` nem URLs de deploy Vercel fingindo ser o Render.

**Não encerre Neon nem Vercel Blob:** o site ainda depende deles. Se quiser sair também do Blob, é necessária uma migração separada do armazenamento, uploads e backups. A ferramenta R2 incluída na opção Cloudflare não é usada por esta configuração Render.

## 3. Conferência antes do domínio

O Render retorna o endereço exato do serviço em `onrender.com`. Nele, confira home, categorias, biblioteca, arquivos estáticos e `/healthz`.

Por segurança, a autenticação existente continua limitada às origens `.org` e `.site` cadastradas, não a qualquer `onrender.com`. Login antes da troca exige configurar um domínio de teste exato nas origens permitidas do código e no Neon Auth — não use wildcard. Sem isso, os fluxos autenticados precisam ser conferidos no domínio de produção em janela de manutenção, antes de reabrir edições.

Os retornos de recuperação de senha e confirmação continuam no domínio `.org`. Não faça cadastros ou mudanças de conteúdo num ambiente de teste compartilhando o banco real.

O rate limit por IP usa um bucket conservador compartilhado (`render-unverified-ingress`) até validar a cadeia de proxies. Não confiamos cegamente em `X-Real-IP`/`X-Forwarded-For` enviados pelo cliente. Isso pode limitar cadastros simultâneos de usuários diferentes; as regras por usuário e email continuam. Para limites por IP individuais, confirme a sanitização do ingress Render e adapte a seleção do IP com testes antes de liberar alto tráfego.

## 4. Domínio e subdomínio

Não precisa transferir o registro do domínio para usar Render. Não troque nameservers só para mudar a hospedagem.

1. No serviço Render, abra **Settings → Custom Domains → + Add Custom Domain**.
2. Adicione `acervofeminista.org` e confira a inclusão automática do `www` e seu redirecionamento.
3. Render mostrará os registros DNS necessários. Use **os destinos exibidos para o seu serviço**; este pacote não inventa IPs/CNAME.
4. Pause edições/uploads, anote os registros antigos para rollback e substitua somente os apontamentos conflitantes do domínio raiz e `www` no provedor DNS atual. Preserve CAA, MX, TXT e serviços independentes; confira os AAAA dos hosts do site conforme a orientação do Render.
5. Retorne ao Render e use **Verify**. Aguarde a confirmação do domínio e do certificado.

Se o DNS continuar na Vercel, aplique os valores novos lá. **O ZIP DNS exportado antes ainda aponta para Vercel**: não publique esses valores como se fossem os destinos Render. Se a zona DNS já estiver na Cloudflare, altere nessa zona autoritativa, não em dois provedores ao mesmo tempo.

Após a troca, confira login, saída, recuperação por email, cadastro, catálogo público e administrativo, gravação, moderação, imagens privadas, upload pequeno e multipart grande (com cancelamento/tentativa), registro de arquivo após upload, áudio/vídeo com busca por trecho, transcrição e buscas externas. Confirme que o callback `/api/upload-token` chega ao Render e que arquivos aparecem no painel.

## 5. Backups completos da aplicação e agendamento

O endpoint atual `/api/backup` e a restauração permanecem funcionais com Blob e Neon. O backup existente cobre artigos, conteúdos, registros de mídias e revisões; **não é um dump completo das contas Neon Auth nem de todas as tabelas**. Mantenha também backup independente do banco.

O Render Free adormece: um temporizador dentro do servidor não garante backup. Cron Jobs nativos do Render têm cobrança mínima de US$ 1/mês por serviço, portanto **não criamos um**.

Há um modelo opcional em `docs/render-backup-workflow.yml`, às **06:00 UTC**, com controle de concorrência. A integração não tem permissão para publicar arquivos em `.github/workflows/`, por isso o modelo não é instalado automaticamente. Para habilitar, depois de publicar e validar o destino:

- Na sua própria conta GitHub, copie o modelo para `.github/workflows/render-backup.yml` na branch padrão e registre essa alteração. O modelo continua desligado até habilitar a variável abaixo.

- No seu repositório GitHub, cadastre o secret `RENDER_CRON_SECRET` com o mesmo `CRON_SECRET` do Render.
- Cadastre a variável `RENDER_BACKUP_URL` com a **URL HTTPS exata** do serviço Render, terminada em `/api/backup`. Não use endereço Vercel, query string, token na URL ou redirecionamento.
- Cadastre a variável `RENDER_BACKUPS_ENABLED` como `true`.
- O workflow deve estar na branch padrão. Execute primeiro manualmente o workflow **Backup do site Render (opt-in)** em Actions e confira o resultado e a listagem de backups no painel.

GitHub Actions tem suas próprias cotas/políticas; agendamentos não são garantia de horário. Em repositórios públicos, workflows agendados podem ser desabilitados após 60 dias sem atividade. Monitore execução e `mediaPending`. O script acusa falha se houver arquivos pendentes, para que você confira e repita manualmente.

Teste restauração **somente numa cópia isolada do banco e do armazenamento**, nunca como teste destrutivo na produção. Desative o agendamento antigo da Vercel somente após confirmar o novo, evitando backups duplicados por tempo indefinido.

## 6. Limitações do gratuito e rollback

- O Web Service gratuito dorme após 15 minutos sem tráfego e pode levar aproximadamente um minuto para voltar.
- O sistema de arquivos é efêmero. Não guardamos uploads no disco local; eles continuam em Blob.
- Tráfego de arquivos públicos passa pelo servidor e pode consumir banda/cotas do Render. Vídeos grandes podem tornar o gratuito inadequado.
- Neon, Blob, Resend e Google AI têm cobranças/cotas independentes. Manter Render Free **não significa** que o acervo inteiro será gratuito.
- Não cancele a Vercel antes da validação. Como banco e Blob permanecem os mesmos, rollback consiste em restaurar os apontamentos antigos e conferir que a produção Vercel continua ativa, sem restaurar o banco indiscriminadamente.

## 7. Testes desta preparação

```sh
npm ci
npm run build
npm test
npm run build:render
node scripts/smoke-render.mjs
```

Foram testados roteamento HTTP real, headers, cookies múltiplos, rewrite de autenticação, Range/HEAD, bloqueio de traversal, limite do corpo e callback de upload configurável. O smoke test compara as páginas/assets servidos ao build local. Testes com credenciais e dados reais continuam pendentes; `/healthz` não prova que os serviços externos funcionam.

A base já apresentava 8 achados em `npm audit --omit=dev` (4 moderados e 4 altos), documentados no PR anterior. Esta migração não altera versões de dependências nem inclui correções de segurança não relacionadas. Revise antes de finalizar a operação.

## Referências

- https://render.com/docs/blueprint-spec
- https://render.com/tutorials/firstdeploy/deploy-once-dashboard-or-mcp
- https://render.com/docs/web-services
- https://render.com/docs/custom-domains
- https://render.com/docs/cronjobs
- https://render.com/docs/faq
- https://vercel.com/docs/vercel-blob/client-upload
- https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows
