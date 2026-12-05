# Legenda portuguesa no documentário de Lyon

O catálogo público vincula o vídeo `HKFy8FT7djM` ao arquivo local `/legendas/lyon-pt.vtt`. O arquivo foi convertido do SRT fornecido pela administradora: 565 falas, de 00:00:00.000 até 00:45:55.050, sem tradução, revisão editorial ou alteração de tempos.

Ao clicar no documentário, o player carrega a API IFrame oficial do YouTube e o WebVTT do próprio site. A faixa **abaixo** do vídeo acompanha `getCurrentTime()` a cada 100 ms; não altera o vídeo nem envia a legenda ao YouTube. O controle permite desligá-la e há link para abrir o VTT. Não há reprodução automática.

Use **Tela cheia com legendas** para expandir somente o player, excluindo a logo, o usuário e o restante da interface do site. Nesse modo, a legenda portuguesa aparece sobre a imagem, inicialmente 24% acima da base do vídeo, para ficar acima da legenda embutida. O controle **Altura da legenda em tela cheia** permite ajustar essa posição entre 10% e 45%. A imagem preserva a proporção 16:9, inclusive em telas verticais. Os controles ficam no topo e se ocultam após 2,5 segundos; passe o ponteiro no topo ou navegue com Tab para acessá-los. Use **Sair da tela cheia** ou Esc para sair. O botão nativo de tela cheia do YouTube fica desativado porque perderia a legenda externa. A disponibilidade depende do navegador. Se YouTube ou legenda falharem, aparece um aviso; o VTT permanece acessível pelo link.

A marca e as informações do canal dentro do iframe seguem as regras do YouTube e não são removidas ou encobertas; `modestbranding` e `showinfo` não funcionam mais (https://developers.google.com/youtube/player_parameters).

Fechar o player, trocar de produção ou carregar arquivo local cancela o carregamento anterior, limpa o temporizador e destrói a instância YouTube. Registros administrativos do mesmo vídeo continuam tendo precedência; a legenda local portuguesa é usada somente quando não há uma faixa portuguesa administrativa.

## Manutenção e verificação

- `npm run build:youtube-captions` gera o bundle público versionado.
- `npm run build:seo` propaga as mudanças do catálogo às páginas estáticas versionadas.
- `node scripts/verify-youtube-captions.mjs` verifica WebVTT e sincronização com relógio/DOM simulados, desativação, busca, lacunas, cancelamento, falhas e precedência do catálogo. Não comprova reprodução real nem equivalência temporal entre diferentes cópias do filme.
- Conferir no preview: iniciar reprodução; avançar, pausar e voltar; desativar/reativar a faixa; usar tela cheia com legendas; fechar/reabrir e trocar para outro filme. Revisão linguística e de todos os tempos continua sendo humana.

Referência: https://developers.google.com/youtube/iframe_api_reference

## Velocidade de reprodução

O controle **Velocidade** também está disponível nos vídeos YouTube sem faixa portuguesa externa. As opções vêm de `getAvailablePlaybackRates()`; o seletor mostra a velocidade efetivamente aplicada via `getPlaybackRate()`/`onPlaybackRateChange`, e não apenas a solicitada. A legenda segue o relógio do vídeo e permanece sincronizada em velocidades diferentes. O controle continua acessível na barra de tela cheia. Vídeos de arquivo direto e WebTorrent oferecem de 0,25× até 2×; embeds de outros provedores mantêm os controles oferecidos pelo serviço.
