# Editor de legendas dentro do painel

O Acervo usa seu próprio editor, não versões incorporadas do Canva, Capti ou AutoCap. A geração automática existente pelo áudio do YouTube continua disponível; veja [configuração e limites](youtube-subtitles.md). Nenhuma nova conta, assinatura ou chave é exigida para edição e exportação local.

## Fluxo

1. Entre no administrativo e abra **Audiovisual**. Edite ou crie uma produção e preencha **Arquivo de mídia**.
2. Para começar sem legenda, use **Gerar legenda inicial do YouTube** e abra o rascunho para revisão. A geração continua restrita a vídeos públicos acessíveis ao Gemini e à configuração existente; não transcreve arquivos locais ou links de Jellyfin.
3. Em um dos 11 idiomas, abra **Criar legenda** ou **Revisar / editar**. Também é possível **Importar SRT / VTT** dentro do editor. Importar substitui apenas o rascunho da janela, após confirmação se houver alterações.
4. Clique em **Carregar prévia da mídia**. Funciona com vídeos do YouTube que permitem incorporação e links diretos de vídeo/áudio compatíveis com o navegador, inclusive a rota de mídia pública do Acervo. Links para páginas de outros serviços (por exemplo, a interface do Jellyfin) não são arquivos reproduzíveis. Erros de reprodução não impedem edição/exportação.
5. Selecione uma fala, edite texto, início e fim e clique em **Aplicar alterações da fala**. **Ouvir esta fala** posiciona o player no início e começa a reprodução (não para automaticamente no fim). Os botões **Usar posição como início/fim** preenchem o tempo atual; aplique para atualizar o rascunho. O fim precisa ser maior que o início e as falas devem permanecer em ordem de início; sobreposições são permitidas.
6. A faixa de texto **abaixo** do vídeo mostra as falas ativas nos tempos aplicados. Não é gravação de legendas no vídeo nem simulação de estilos/posicionamento WebVTT. No YouTube, a posição é consultada a cada 100 ms, sujeita também à precisão de busca do player.
7. Use **Adicionar fala ao final** e **Remover fala**, ou abra **Editar texto completo** para alterações em WebVTT/SRT. Ao entrar no texto completo, alterações pendentes da fala são validadas e aplicadas. Texto completo inválido é mantido para correção e não pode ser exportado/salvo.
8. **Exportar VTT** ou **Exportar SRT** baixa o rascunho revisado, sem salvar na produção. WebVTT mantém identificadores, configurações de falas e blocos NOTE/STYLE/REGION ao editar por fala. A exportação SRT renumera as falas e não inclui notas, regiões, estilos ou configurações de posicionamento WebVTT.
9. **Salvar legenda no formulário** envia o WebVTT pelo fluxo de armazenamento já autenticado. Depois, **Salvar e publicar** na produção efetiva a mudança no catálogo. **Cancelar** descarta a edição após confirmação; não substitui a legenda anterior.

Não há salvamento automático. Exporte o rascunho antes de fechar/recarregar se precisar preservá-lo. O limite permanece em 600.000 caracteres. Importações inválidas não apagam o rascunho anterior.

## Privacidade e carregamento

A prévia é opcional: abrir o editor não carrega mídia nem a API do YouTube. Ao solicitar a prévia, o navegador acessa o endereço de mídia informado e, para o YouTube, sua IFrame Player API. O texto das legendas fica no editor local até a ação de salvar; não é enviado ao player do YouTube. A geração automática pelo Gemini tem consentimento, processamento e cobrança próprios, inalterados.

A política de scripts do administrativo permite `https://www.youtube.com` para a API oficial. As demais páginas mantêm a política anterior. O player e seus temporizadores são destruídos ao fechar o editor. O texto da prévia é renderizado como texto, não como HTML de legendas.

Referência da API de reprodução: https://developers.google.com/youtube/iframe_api_reference

## Verificação

- Compilação: `npm ci` e `npm run build:admin`. O bundle é versionado porque o projeto publica `public` sem build remoto.
- Verificação local isolada de formato e DOM: SRT com BOM/CRLF, validação de tempos, preservação de notas/identificadores/configurações WebVTT, exportação SRT, edição por fala, adicionar/remover, posição/seek simulados, importação inválida, exportação sem upload, salvamento e cancelamento, recuperação após falha de carregamento e direção RTL.
- Não há conta de teste ou bypass de autenticação documentado. A verificação visual no preview requer uma sessão administrativa autorizada; os testes locais não comprovam reprodução real, incorporação permitida pelo YouTube, CSP no deployment ou qualidade das transcrições da IA.

### Roteiro de aceite autenticado

No preview, abra uma produção com YouTube público e outra com arquivo direto. Carregue cada prévia, reproduza, altere tempos/texto e confira a faixa no início e fim de uma fala; teste seek e captura da posição. Repita em tela estreita, importe SRT, exporte ambos os formatos e reabra o VTT. Confira uma legenda RTL. Cancele uma edição e verifique que nada mudou no formulário. Salve outra no formulário e publique somente um registro de teste autorizado. Feche a janela durante o carregamento do player e reabra para conferir a limpeza da sessão anterior.

## Organização das opções no painel

- **Opção 1 — Gerar legenda pelo áudio do YouTube**: abre os controles existentes de transcrição, sem iniciar processamento automaticamente.
- **Opção 2 — Traduzir uma legenda existente**: escolha a origem e marque os destinos. Só os idiomas selecionados e sem legenda são traduzidos, após confirmação de possível cobrança. Legendas já adicionadas não são substituídas.
- **Opção 3 — Criar, importar ou revisar por idioma**: lista os 11 idiomas, com contador e filtro de idiomas com/sem legenda. Cada legenda adicionada tem acesso ao VTT, revisão e remoção com confirmação. Remover só muda o formulário até salvar a produção.

### Envio de mídia

Em Audiovisual, arraste um único vídeo/áudio ou escolha um arquivo e clique em **Enviar mídia**. A seleção mostra nome e tamanho e não inicia uma transferência automaticamente. **Limpar seleção** não altera o link de mídia existente. O painel valida formato, categoria e tamanho antes de enviar, mostra progresso e permite cancelar durante a transferência. Enquanto envia, o formulário fica bloqueado para evitar publicar um link incompleto. Falha ou cancelamento preservam o link anterior. Erros e confirmações aparecem junto à seleção. Em caso de falha, **Tentar novamente** mantém o arquivo selecionado; se apenas o registro falhou, reutiliza a transferência na mesma sessão. Depois do envio, ainda é necessário salvar a produção. Arquivos acima de 50 MB usam envio multipart; o limite por vídeo no cliente e na autorização do servidor é de 15 GB (15 × 1024³ = 16.106.127.360 bytes, seguindo a unidade binária já usada no painel). Áudios, imagens, livros, legendas e documentos permanecem limitados a 5 GB por arquivo. O cliente informa o MIME no `clientPayload`; o servidor só emite tokens de 15 GB restritos a `video/*`. Clientes antigos sem esse campo continuam com 5 GB. O formato aceito para armazenamento não garante reprodução em todos os navegadores/codecs.

Na aba Arquivos, novas seleções são acrescentadas à fila sem duplicatas idênticas. É possível remover itens antes de enviar. O painel mostra tamanhos, progresso e erros por arquivo; uma falha não impede os demais envios. Apenas arquivos pendentes continuam na fila para nova tentativa. Se a transferência terminou, mas o registro no catálogo falhou, a tentativa seguinte reutiliza o upload na mesma sessão (desde que a opção de privacidade não mude). Vídeos/áudios enviados nesta aba continuam privados; use Audiovisual para publicá-los em uma produção. Não há retomada da fila após recarregar a página.

Verificação adicional: `node scripts/verify-admin-uploads.mjs` cobre validação, inferência de MIME, limite de tamanho e deduplicação. Também foram exercitados localmente com DOM e serviços simulados: filtros/contador dos 11 idiomas, seleção de destinos, progresso multipart, falha/cancelamento mantendo o link, fila aditiva, falha parcial e repetição do registro sem novo upload. Isso não substitui o aceite autenticado no preview nem um envio real ao armazenamento.

Verificação do controle de mídia: `node scripts/verify-media-upload.mjs` cobre seleção sem envio automático, falha de autorização, múltiplos arquivos, validação da categoria Áudios, progresso, cancelamento, restauração dos controles, drag/drop e nova tentativa de registro sem repetir a transferência. O navegador pode omitir o MIME de MKV, AVI, FLAC e Opus; o painel reconhece essas extensões, sem garantir suporte de reprodução ao codec.
