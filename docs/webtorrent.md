# WebTorrent no Acervo

## Uso

- Abra **Audiovisual → Abrir player WebTorrent**, ou `/torrent/`.
- Cole um magnet BitTorrent v1 (info-hash hexadecimal de 40 caracteres ou base32 de 32) ou selecione um `.torrent` local de até 2 MB. O arquivo local tem prioridade quando ambos estão preenchidos.
- Aceite o aviso P2P e clique em **Conectar e preparar vídeo**. Só então são carregados o cliente WebTorrent, seu Service Worker e as conexões de rede.
- Após os metadados, escolha um dos arquivos de vídeo/áudio. O botão de play pertence ao player nativo; não há reprodução automática.
- Use **Parar P2P** para encerrar transferências. Pausar apenas o vídeo não para o compartilhamento. Fechar o iframe do player, a página ou trocar de produção também destrói o cliente.
- **Abrir em aplicativo externo** usa um link magnet padrão; **Copiar magnet** permite colar em outro cliente. É necessário aplicativo instalado/associado ao protocolo. Reprodução externa depende do cliente e dos codecs/player locais; o site não pode garantir abertura nem controlar o aplicativo.
- Um `.torrent` local também pode ser aberto diretamente no aplicativo. Dentro do site, o magnet correspondente fica disponível após obter os metadados.

## Catálogo administrativo

Em Audiovisual, o campo **Arquivo de mídia (link, magnet ou envio)** aceita magnet v1 para vídeo ou áudio. Salvar/publicar continua exigindo o login administrativo existente. O site abre esse item num iframe da rota `/torrent/`, pré-preenchido, mas sem conexão P2P até o consentimento de quem assiste. Nenhum magnet ou exemplo é adicionado ao catálogo automaticamente.

A função de geração automática de legendas pelo Gemini continua exclusiva de URLs públicas do YouTube; não transcreve torrents. Nesta versão, o player torrent não recebe as faixas de legenda do catálogo nem as edições do editor de legendas.

## Limites e privacidade

- Requer HTTPS, Service Worker e WebRTC. Políticas corporativas, navegadores embutidos, modo privado e armazenamento indisponível podem impedir a reprodução.
- O navegador não fala diretamente com peers BitTorrent apenas TCP/uTP. São necessários peers WebRTC e trackers WSS compatíveis, ou web seeds HTTPS com CORS. Um torrent que funciona em aplicativo pode ficar sem metadados/dados no navegador.
- MP4/WebM são recomendados, mas o codec também precisa ser aceito pelo navegador. Não há transcodificação, tracker, seed permanente nem cliente torrent em funções Vercel.
- BitTorrent v2 puro não é suportado pelo formulário magnet; não convertemos info-hashes. Arquivos `.torrent` dependem do suporte da versão fixada do cliente.
- O P2P revela IP aos peers/trackers, recebe e envia trechos e consome dados/armazenamento temporário do navegador. O aviso de consentimento é obrigatório na interface, sem início automático, inclusive para links recebidos por fragmento.
- O armazenamento padrão do cliente é temporário no navegador; `destroyStoreOnDestroy` pede sua exclusão ao destruir a sessão. Encerramento abrupto do processo/navegador pode impedir limpeza imediata. Não há garantia de cache offline, permanência ou anonimato.
- Nome de arquivos é renderizado como texto. Só arquivos de mídia são oferecidos no seletor. O worker nega HTML/JS, listagens e navegação direta de documentos; respostas de mídia usam sandbox/CSP restritivo, `nosniff` e `no-store`.
- Não removemos filtros de origem, autenticação de gravação ou validação genérica de imagens/legendas. Magnet é aceito somente no campo de mídia audiovisual.

## Build e distribuição

Execute `npm ci` e `npm run build:torrent`. O gerador baixa **somente o tarball** `webtorrent@3.0.21` via `npm pack --ignore-scripts`, valida sua integridade SHA-512 fixa e gera os arquivos locais usados pelo navegador. Não instala/executa a árvore Node nativa do cliente nem inclui WebTorrent nas funções de servidor. A licença MIT original acompanha a distribuição em `public/torrent/vendor/LICENSE-WebTorrent.txt`.

O cliente ESM oficial é hospedado no próprio site, sem CDN em tempo de execução. O worker de transporte do pacote fixado é compilado junto com o filtro de segurança em `client/torrent-worker.js`. Worker e streaming têm escopo exclusivo `/torrent/`; o worker de offline `/sw.js` existente não é substituído. Não alteramos a CSP global para carregar scripts externos.

Como o projeto publica `public` sem build remoto, os arquivos gerados são versionados. Depois de alterar a integração na página principal, execute também `npm run build:seo`; o bundle administrativo permanece gerado por `npm run build:admin`.

Referências: https://webtorrent.io/docs/ e https://webtorrent.io/intro

## Verificação

Verificações locais de formato/DOM/worker cobrem magnet válido/inválido, ausência de conexão antes do consentimento, seleção de arquivos, callbacks tardios depois de parar, limpeza ao sair, links externos e bloqueio de HTML/navegações no worker. Reprodução real depende de uma swarm acessível e precisa ser distinguida desses testes simulados. Abertura de aplicativo externo requer teste no dispositivo de quem assiste. Salvamento no catálogo exige sessão administrativa autorizada; não há conta de teste documentada no repositório.
