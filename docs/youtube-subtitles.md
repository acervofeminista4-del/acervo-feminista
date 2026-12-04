# Legenda inicial pelo áudio do YouTube

O administrativo pode pedir ao Google Gemini um **rascunho** de legendas a partir do áudio de um vídeo público do YouTube, sem um arquivo de legenda inicial. Não é extração de legendas existentes nem garantia de qualidade profissional: texto, idioma, cobertura e tempos precisam de revisão humana.

## Configuração

- Adicione `GOOGLE_GENERATIVE_AI_API_KEY` como variável de ambiente do servidor no projeto Vercel, para os ambientes que usarão a função, e faça um novo deployment. Nunca use prefixo público, coloque a chave no formulário, publique-a no Git ou compartilhe-a em conversas.
- A chave precisa ter acesso ao modelo `gemini-3.8-flash` e cota suficiente na API do Google. O uso pode ser cobrado pelo Google e não usa os créditos do AI Gateway da tradução existente.
- Se os projetos `v0-project` e `acervo-feminista` forem usados, configure os dois separadamente. Nenhuma variável é criada automaticamente por este PR.

Documentação: https://vercel.com/docs/environment-variables/managing-environment-variables
Suporte a URLs do YouTube e recortes: https://ai-sdk.dev/providers/ai-sdk-providers/google

## Uso

1. Entre no administrativo, abra Audiovisual e crie ou edite uma produção.
2. Em Arquivo de mídia, informe o link HTTPS do YouTube. O horário `t` do link é ignorado: a geração começa sempre em 00:00.
3. Em Gerar legenda inicial pelo áudio, selecione o idioma realmente falado e informe a duração total exata do vídeo em `HH:MM:SS`. A duração não é descoberta automaticamente; se estiver errada, a cobertura será incompleta ou incluirá intervalos inexistentes.
4. Confirme o processamento do conteúdo pelo Google e a possibilidade de cobrança. Use apenas conteúdo que você tenha autorização para processar.
5. Mantenha a janela aberta enquanto os trechos de 3 minutos são processados em sequência. O limite do aplicativo é 2 horas, sujeito também às restrições e à disponibilidade da API/modelo. Limite de 60 chamadas por administradora por hora.
6. Se houver falha, continue do último trecho concluído na mesma janela. Parar aguarda a chamada em andamento e não evita sua cobrança. Uma nova tentativa do trecho com falha também pode ser cobrada.
7. Abra o rascunho no editor, confira as falas e tempos com o vídeo, salve a legenda no formulário e, por fim, salve e publique a produção. A geração não substitui legendas por conta própria.
8. Para português a partir de fala em inglês, primeiro gere/revise a legenda inglesa, selecione English em Traduzir a partir de e use Gerar legendas que faltam.

## Limites e privacidade

- Somente vídeos públicos do YouTube acessíveis pela API Gemini. Vídeos privados/restritos e URLs de arquivos, Blob ou Jellyfin não são suportados por esta função.
- O vídeo é enviado como referência de arquivo ao provedor; não é baixado pelo servidor do aplicativo nem processado como uma página HTML. O servidor aceita apenas URLs canônicas do YouTube, autentica a administradora e valida idioma e intervalo antes da inferência.
- A geração pode errar, inventar ou omitir falas e estimar tempos imprecisos mesmo retornando um resultado estruturalmente válido. O processamento de todos os intervalos informados não comprova completude linguística. Não publique sem revisar.
- Rascunhos parciais são identificados como incompletos na interface e em uma nota WebVTT. Só podem ser levados ao editor mediante confirmação explícita.
- O rascunho e o progresso ficam apenas na memória da página. Copie o texto antes de sair se precisar preservá-lo. Recarregar ou fechar perde o progresso.
- Um cancelamento no editor não substitui a legenda anterior. Somente o fluxo existente de salvar no formulário e publicar faz isso.
- A função é restrita ao login administrativo existente. Não há bypass de autenticação ou conta de teste adicionados.
