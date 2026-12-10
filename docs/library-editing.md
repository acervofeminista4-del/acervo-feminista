# Edição de toda a biblioteca

Na área administrativa (`/admin`), abra **Biblioteca**, busque a obra e clique em **Editar**. Altere título, autoria, ano, idioma, tradução, resumo, capa ou pastas e clique em **Salvar e publicar**. Os arquivos existentes são mantidos sem novo envio. Informe uma pasta/tema por linha para preservar nomes que contêm vírgulas. A opção de capa inteira acompanha a proporção original, sem acrescentar faixas; não remove margens que façam parte da imagem.

A lista reúne o catálogo do banco e as coleções locais. Uma edição de obra local cria um registro administrativo com referência à identidade original; não altera o PDF versionado nem duplica a obra na biblioteca. Edições manuais são aplicadas por último e prevalecem sobre capas, pastas e metadados definidos pelo código, inclusive quando o título ou a autora mudam. Registros locais sem edição não são migrados automaticamente.

A exclusão de uma edição de obra local remove apenas o registro administrativo: a versão original da coleção pode voltar a aparecer. Obras locais ainda não editadas mostram somente Editar, não Excluir. Esta alteração não implementa remoção permanente de obras versionadas.

`node scripts/build-admin-library.mjs` gera o catálogo administrativo a partir das regras públicas. `build:seo` também executa essa geração. Após alterações no painel execute `npm run build:admin`; após mudanças de regras da biblioteca execute `npm run build:seo`. Não edite os arquivos gerados diretamente.

Verificações: `node scripts/verify-library-editing.mjs` testa o formulário real com DOM/API simulados, persistência, deduplicação, alterações de identidade, prioridade manual e preservação dos PDFs. A verificação do fluxo autenticado em deployment exige uma sessão administrativa; não há conta de teste ou bypass documentado no repositório.
