# Apoio, pastas e Tribunas de Debates

Não é necessário criar tabelas ou transferir domínios. Os dados usam a tabela
editorial `public.content_entries`, já incluída no backup. As permissões de
administração existentes não mudam. Nenhum destino de doação vem pré-configurado.

## Doações

Em `/admin`, abra **Doações**, informe o nome do beneficiário, uma chave Pix
pública e o link público HTTPS de pagamento, e salve. A página `/apoie/` apresenta
os canais preenchidos; um campo vazio desativa aquele canal. Sem destinos, mostra
que os canais estão sendo preparados, sem botão de pagamento fictício.

Prefira chave Pix aleatória para não divulgar CPF, telefone ou e-mail. Não use
chaves de API, tokens ou links de acesso privado. O pagamento ocorre no banco ou
provedor externo: o site não processa cartões, cria contas de pagamento, confirma
recebimentos nem calcula arrecadação. Confira o beneficiário nos dois canais antes
de divulgar. O provedor e o Pix devem já pertencer ao responsável pelo acervo.

## Biblioteca

Em **Biblioteca → Pastas da biblioteca**, crie a pasta (até 100 caracteres, limite
já usado nas tags das obras). Ela aparece publicamente mesmo vazia. Para organizar,
edite uma obra, selecione a pasta em **Adicionar pasta cadastrada à obra em edição**,
clique em **Adicionar à obra** e depois em **Salvar e publicar**. O campo
**Pastas e temas** continua aceitando uma pasta por linha, inclusive vírgulas.
Remover uma linha e salvar retira apenas aquela obra da pasta.

Pastas são agrupamentos por tema, não diretórios físicos de armazenamento. Arquivos,
capas, coleções existentes e os mecanismos de edição de obras locais são preservados.
A criação é idempotente por nome (sem distinguir maiúsculas/minúsculas); não há
exclusão ou renomeação de pastas nesta mudança. A lista pública também inclui
outras tags já presentes nas obras.

## Tribunas

`/tribunas-de-debates/` tem leitura pública, sem login. Para enviar texto, réplica
ou tréplica, entre com a conta já usada nas discussões; o cadastro/recuperação usa
a seção Discussão existente. Informe assinatura pública, título e corpo em texto
simples. HTML não é interpretado. Cada envio admite até 30.000 caracteres e fica
pendente; são permitidos até três envios por minuto por conta.

A administradora abre **Tribunas de Debates** no painel, lê o texto completo e
aprova ou rejeita. Até os próprios textos administrativos precisam de aprovação.
Não há edição do texto enviado nesta versão: rejeite e envie uma versão revisada.
As réplicas têm referência ao texto respondido e ao debate original. Respostas a
textos rejeitados ficam ocultas, mesmo se já aprovadas, e reaparecem apenas quando
toda a cadeia volta a estar aprovada. Nenhum e-mail ou identificador de conta é
retornado na leitura pública. Listagens e textos do debate carregam por páginas de
50 itens. Texto pendente, configurações e pastas não entram no feed editorial genérico.

## Desenvolvimento e verificação

Após alterações em scripts de apoio/tribunas execute `npm run build:initiatives`;
após alterações no painel, `npm run build:admin`. Os bundles são versionados como
os demais scripts do projeto. Depois execute `npm run build` e `npm test`.

Os testes exercitam os handlers e formulários reais com autenticação, DOM e banco
simulados, além das validações e da preservação dos arquivos existentes. Não
comprovam conexão com Neon, sessão real, aprovação editorial nem um pagamento.
A autenticação não autoriza origens arbitrárias de preview. Apenas em
`VERCEL_ENV=preview`, o proxy aceita as origens HTTPS exatas de `VERCEL_URL` e
`VERCEL_BRANCH_URL`, fornecidas pela Vercel no servidor. Sem essas variáveis,
as origens adicionais continuam bloqueadas. A lista de produção não muda;
não há wildcard de `vercel.app` nem bypass de sessão ou de permissões.

O Neon Auth também precisa autorizar a origem exata na lista de domínios confiáveis
da branch de teste (https://neon.com/docs/auth/guides/configure-domains). Esta mudança
não altera essa configuração do provedor. Não use `https://*.vercel.app`. As variáveis
de banco e autenticação da prévia devem apontar para o mesmo ambiente de teste,
separado da produção. Para validar envio/moderação em um ambiente publicado é
necessária uma sessão autorizada de teste; não compartilhe senhas ou tokens no chat.
