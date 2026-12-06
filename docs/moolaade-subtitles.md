# Legendas de Moolaadé

O catálogo público usa `/legendas/moolaade-pt.vtt` para português (inclusive o campo legado `subtitle`), junto às outras dez faixas estáticas. Isso evita depender de banco/Blob para um VTT já versionado. A rota anterior `/api/media?p=media%2Fpublic%2Fmoolaade-pt.vtt` retornou `FUNCTION_INVOCATION_FAILED` no preview durante a investigação.

O player mantém o seletor e exibe um aviso quando a faixa selecionada falha ao carregar. O aviso some ao desativar, selecionar uma faixa sem erro ou concluir seu carregamento.

**Edição portuguesa fornecida pela usuária:** o SRT enviado foi convertido para WebVTT sem alterar falas, identificadores ou tempos. Agora são 903 falas, até 01:56:32.483, substituindo a edição anterior de 444 falas que terminava em 00:54:49.050. A faixa inglesa termina em 02:01:31.848; essa diferença não comprova sincronização entre edições. Não foi aplicado deslocamento automático dos tempos.

Verificação local: `node scripts/verify-moolaade.mjs`, além dos testes existentes de velocidade e legendas do YouTube. O teste valida os 11 VTTs, seleção/ativação, aviso de falha/recuperação e referências ao novo selo. Reprodução real e sincronização dependem da fonte externa de vídeo.

O selo usa a imagem quadrada enviada pela usuária, convertida para WebP (qualidade 92, sem recorte ou redimensionamento); o formato circular existente do selo foi preservado. As páginas estáticas são regeneradas por `npm run build:seo`.
