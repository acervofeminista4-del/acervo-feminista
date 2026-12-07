# Player Google Drive — The Watermelon Woman

O link de compartilhamento do Drive não era reconhecido por `videoSource`: o player retornava “Formato de link não reconhecido”. Um arquivo MKV servido diretamente também não tem reprodução garantida no navegador.

O player agora reconhece links HTTPS `drive.google.com/file/d/ID/view`, `/preview`, `/open?id=ID` e `/uc?id=ID`, normalizando para o iframe oficial `/file/d/ID/preview`. Não tenta usar o link de compartilhamento como arquivo de vídeo direto. Inclui título acessível, tela cheia e “Abrir no Google Drive” como alternativa.

Na leitura do catálogo, o registro cujo título contém “Watermelon Woman” usa o arquivo `176fA4wNcEpm0rDqnljopElrQ00J3i4VH` fornecido pela administradora. Não se cria um cartão duplicado nem se altera o banco: chave, capa, descrição e demais metadados continuam vindos do registro existente. Essa correção de fonte é versionada, como a associação de legendas de Jeanne Dielman. Para mudar a fonte desse filme no futuro, atualizar/remover também essa associação no código.

Legendas e controles do player nativo do site não controlam iframes do Drive; valem os recursos disponibilizados pelo próprio Drive. A reprodução exige permissões suficientes no arquivo e disponibilidade/processamento do vídeo no Google. Ler o título da página compartilhada não confirma reprodução anônima. Não se alteram permissões no Google Drive.

`node scripts/verify-drive-player.mjs` reproduz reconhecimento da URL, normalização, rejeição de URLs inválidas, preservação de outros provedores/metadados, iframe/link alternativo e igualdade do player nas 23 rotas geradas. `npm run build:seo` propaga a implementação às rotas. A verificação visual da prévia permanece bloqueada pelo redirecionamento existente de todos os hosts `*.vercel.app` para produção.
