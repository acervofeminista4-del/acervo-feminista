(() => {
  const LANGS = { pt: 'Português', en: 'English', es: 'Español', fr: 'Français' };
  const HTML_LANG = { pt: 'pt-BR', en: 'en', es: 'es', fr: 'fr' };
  const KEY = 'acervo_ui_lang';

  // [pt, en, es, fr]
  const T = [
    ['Ferramenta de download de mídia', 'Media download tool', 'Herramienta de descarga de medios', 'Outil de téléchargement de médias'],
    ['A integração do “Ad Downloader” ficará pendente até identificarmos o aplicativo ou endereço oficial correto.', 'The “Ad Downloader” integration is on hold until we identify the correct official app or address.', 'La integración de “Ad Downloader” quedará pendiente hasta que identifiquemos la aplicación o la dirección oficial correcta.', 'L’intégration de « Ad Downloader » reste en attente jusqu’à ce que nous identifiions l’application ou l’adresse officielle correcte.'],
    ['Resultados de serviços externos; disponibilidade e acesso dependem de cada catálogo.', 'Results come from external services; availability and access depend on each catalog.', 'Resultados de servicios externos; la disponibilidad y el acceso dependen de cada catálogo.', 'Résultats issus de services externes ; la disponibilité et l’accès dépendent de chaque catalogue.'],
    ['Pular para o conteúdo', 'Skip to content', 'Saltar al contenido', 'Aller au contenu'],
    ['REPOSITÓRIO ENCICLOPÉDICO ABERTO', 'OPEN ENCYCLOPEDIC REPOSITORY', 'REPOSITORIO ENCICLOPÉDICO ABIERTO', 'RÉPERTOIRE ENCYCLOPÉDIQUE OUVERT'],
    ['Indexar / Upar Texto', 'Index / Upload Text', 'Indexar / Subir texto', 'Indexer / Téléverser un texte'],
    ['Repositório Enciclopédico', 'Encyclopedic Repository', 'Repositorio Enciclopédico', 'Répertoire encyclopédique'],
    ['Ensaios & Artigos', 'Essays & Articles', 'Ensayos y artículos', 'Essais et articles'],
    ['Traduções', 'Translations', 'Traducciones', 'Traductions'],
    ['Críticas Internas', 'Internal Critiques', 'Críticas internas', 'Critiques internes'],
    ['Glossário', 'Glossary', 'Glosario', 'Glossaire'],
    ['Autoras(es)', 'Authors', 'Autoras(es)', 'Autrices et auteurs'],
    ['Vertente & Tradição Teórica', 'Currents & Theoretical Traditions', 'Corrientes y tradiciones teóricas', 'Courants et traditions théoriques'],
    ['Literatura', 'Literature', 'Literatura', 'Littérature'],
    ['Entrada em Destaque · Repositório Enciclopédico', 'Featured Entry · Encyclopedic Repository', 'Entrada destacada · Repositorio Enciclopédico', 'Entrée à la une · Répertoire encyclopédique'],
    ['Indexação Colaborativa Aberta', 'Open Collaborative Indexing', 'Indexación colaborativa abierta', 'Indexation collaborative ouverte'],
    ['Reprodução Social, Trabalho Doméstico e Acumulação Capitalista', 'Social Reproduction, Domestic Labor and Capitalist Accumulation', 'Reproducción social, trabajo doméstico y acumulación capitalista', 'Reproduction sociale, travail domestique et accumulation capitaliste'],
    ['Feminismos Marxistas', 'Marxist Feminisms', 'Feminismos marxistas', 'Féminismes marxistes'],
    ['Tradição Teórica', 'Theoretical Tradition', 'Tradición teórica', 'Tradition théorique'],
    ['Ler texto / verbete completo', 'Read full text / entry', 'Leer texto / entrada completa', 'Lire le texte / l’entrée complète'],
    ['Upar Texto Autoral ou Tradução', 'Upload Original Text or Translation', 'Subir texto propio o traducción', 'Téléverser un texte original ou une traduction'],
    ['Explorar Índice', 'Explore Index', 'Explorar índice', 'Explorer l’index'],
    ['Estado do Acervo', 'Archive Status', 'Estado del acervo', 'État des archives'],
    ['Entradas Indexadas', 'Indexed Entries', 'Entradas indexadas', 'Entrées indexées'],
    ['Verbetes / Glossário', 'Entries / Glossary', 'Entradas / Glosario', 'Entrées / Glossaire'],
    ['Guia do Repositório', 'Repository Guide', 'Guía del repositorio', 'Guide du répertoire'],
    ['Todos os Idiomas', 'All Languages', 'Todos los idiomas', 'Toutes les langues'],
    ['Mais Recentes / Destaques', 'Latest / Featured', 'Más recientes / Destacados', 'Récents / À la une'],
    ['Ano (Mais recente primeiro)', 'Year (Newest first)', 'Año (más reciente primero)', 'Année (plus récente d’abord)'],
    ['Ano (Mais antigo primeiro)', 'Year (Oldest first)', 'Año (más antiguo primero)', 'Année (plus ancienne d’abord)'],
    ['Título (A–Z)', 'Title (A–Z)', 'Título (A–Z)', 'Titre (A–Z)'],
    ['Lista de Leitura', 'Reading List', 'Lista de lectura', 'Liste de lecture'],
    ['Limpar Filtros', 'Clear Filters', 'Limpiar filtros', 'Effacer les filtres'],
    ['Categorias do Repositório', 'Repository Categories', 'Categorías del repositorio', 'Catégories du répertoire'],
    ['Todas as Categorias', 'All Categories', 'Todas las categorías', 'Toutes les catégories'],
    ['Tradições Teóricas e Vertentes', 'Theoretical Traditions and Currents', 'Tradiciones teóricas y corrientes', 'Traditions théoriques et courants'],
    ['Literatura Feminista', 'Feminist Literature', 'Literatura feminista', 'Littérature féministe'],
    ['Eixos Temáticos', 'Thematic Axes', 'Ejes temáticos', 'Axes thématiques'],
    ['Todos os Eixos', 'All Axes', 'Todos los ejes', 'Tous les axes'],
    ['Interseccionalidade', 'Intersectionality', 'Interseccionalidad', 'Intersectionnalité'],
    ['Crítica Literária Feminista', 'Feminist Literary Criticism', 'Crítica literaria feminista', 'Critique littéraire féministe'],
    ['Feminismo Negro', 'Black Feminism', 'Feminismo negro', 'Féminisme noir'],
    ['Transfeminismos', 'Transfeminisms', 'Transfeminismos', 'Transféminismes'],
    ['Feminismos Liberais', 'Liberal Feminisms', 'Feminismos liberales', 'Féminismes libéraux'],
    ['História do Feminismo', 'History of Feminism', 'Historia del feminismo', 'Histoire du féminisme'],
    ['Feminismo(s) Anarquista(s)', 'Anarchist Feminism(s)', 'Feminismo(s) anarquista(s)', 'Féminisme(s) anarchiste(s)'],
    ['Feminismo(s) Decoloni(ais)', 'Decolonial Feminism(s)', 'Feminismo(s) decolonial(es)', 'Féminisme(s) décolonial(aux)'],
    ['Índice Enciclopédico', 'Encyclopedic Index', 'Índice enciclopédico', 'Index encyclopédique'],
    ['Entradas do Acervo', 'Archive Entries', 'Entradas del acervo', 'Entrées des archives'],
    ['Verbete Enciclopédico', 'Encyclopedic Entry', 'Entrada enciclopédica', 'Entrée encyclopédique'],
    ['Perfil Enciclopédico', 'Encyclopedic Profile', 'Perfil enciclopédico', 'Profil encyclopédique'],
    ['Vertentes', 'Currents', 'Corrientes', 'Courants'],
    ['Ler →', 'Read →', 'Leer →', 'Lire →'],
    ['Nenhuma entrada encontrada', 'No entries found', 'No se encontraron entradas', 'Aucune entrée trouvée'],
    ['Restaurar Todos os Registros', 'Restore All Records', 'Restaurar todos los registros', 'Restaurer tous les enregistrements'],
    ['Textos Traduzidos', 'Translated Texts', 'Textos traducidos', 'Textes traduits'],
    ['Síntese:', 'Summary:', 'Síntesis:', 'Synthèse :'],
    ['+ Tradução', '+ Translation', '+ Traducción', '+ Traduction'],
    ['Debate & Confronto', 'Debate & Dispute', 'Debate y confrontación', 'Débat et confrontation'],
    ['Ver todas →', 'See all →', 'Ver todas →', 'Tout voir →'],
    ['Biblioteca', 'Library', 'Biblioteca', 'Bibliothèque'],
    ['Carregando…', 'Loading…', 'Cargando…', 'Chargement…'],
    ['Buscar por título, autora ou tema', 'Search by title, author or topic', 'Buscar por título, autora o tema', 'Rechercher par titre, autrice ou thème'],
    ['Buscar por título, autora(e), conceito, tradução ou palavra-chave...', 'Search by title, author, concept, translation or keyword...', 'Buscar por título, autora(e), concepto, traducción o palabra clave...', 'Rechercher par titre, autrice, concept, traduction ou mot-clé...'],
    ['Buscar no acervo', 'Search the archive', 'Buscar en el acervo', 'Rechercher dans les archives'],
    ['Filtrar por idioma', 'Filter by language', 'Filtrar por idioma', 'Filtrer par langue'],
    ['Ordenar entradas', 'Sort entries', 'Ordenar entradas', 'Trier les entrées'],
    ['Formato', 'Format', 'Formato', 'Format'],
    ['Todos', 'All', 'Todos', 'Tous'],
    ['Idioma', 'Language', 'Idioma', 'Langue'],
    ['Memória · Imagem · Luta · Criação', 'Memory · Image · Struggle · Creation', 'Memoria · Imagen · Lucha · Creación', 'Mémoire · Image · Lutte · Création'],
    ['Audiovisual Feminista', 'Feminist Audiovisual', 'Audiovisual feminista', 'Audiovisuel féministe'],
    ['Canal Acervo Feminista', 'Acervo Feminista Channel', 'Canal Acervo Feminista', 'Chaîne Acervo Feminista'],
    ['Nenhum vídeo selecionado.', 'No video selected.', 'Ningún video seleccionado.', 'Aucune vidéo sélectionnée.'],
    ['Fechar', 'Close', 'Cerrar', 'Fermer'],
    ['Use as setas do teclado para navegar', 'Use the arrow keys to navigate', 'Usa las flechas del teclado para navegar', 'Utilisez les flèches du clavier pour naviguer'],
    ['Contribua com o acervo', 'Contribute to the archive', 'Contribuye al acervo', 'Contribuez aux archives'],
    ['Adicionar produção', 'Add production', 'Añadir producción', 'Ajouter une production'],
    ['Título', 'Title', 'Título', 'Titre'],
    ['Categoria', 'Category', 'Categoría', 'Catégorie'],
    ['Filmes & Documentários', 'Films & Documentaries', 'Películas y documentales', 'Films et documentaires'],
    ['Entrevistas', 'Interviews', 'Entrevistas', 'Entretiens'],
    ['Palestras & Conferências', 'Talks & Lectures', 'Charlas y conferencias', 'Conférences'],
    ['Aulas', 'Classes', 'Clases', 'Cours'],
    ['Áudios', 'Audio', 'Audios', 'Audio'],
    ['Registros de Manifestações', 'Protest records', 'Registros de manifestaciones', 'Archives de manifestations'],
    ['Registros de manifestações', 'Protest records', 'Registros de manifestaciones', 'Archives de manifestations'],
    ['Galeria de imagens', 'Image gallery', 'Galería de imágenes', 'Galerie d’images'],
    ['Filmes e documentários', 'Films and documentaries', 'Películas y documentales', 'Films et documentaires'],
    ['Palestras e conferências', 'Talks and lectures', 'Charlas y conferencias', 'Conférences'],
    ['Áudios e podcasts', 'Audio and podcasts', 'Audios y podcasts', 'Audio et podcasts'],
    ['Galerias de imagens', 'Image galleries', 'Galerías de imágenes', 'Galeries d’images'],
    ['Assistir', 'Watch', 'Ver', 'Regarder'],
    ['Legendas', 'Subtitles', 'Subtítulos', 'Sous-titres'],
    ['Velocidade', 'Speed', 'Velocidad', 'Vitesse'],
    ['Português', 'Portuguese', 'Portugués', 'Portugais'],
    ['Descrição (opcional)', 'Description (optional)', 'Descripción (opcional)', 'Description (facultative)'],
    ['Adicionar à lista', 'Add to list', 'Añadir a la lista', 'Ajouter à la liste'],
    ['Ou abrir arquivo de vídeo neste dispositivo', 'Or open a video file on this device', 'O abrir un archivo de video en este dispositivo', 'Ou ouvrir un fichier vidéo sur cet appareil'],
    ['Acervos audiovisuais, filmes e registros históricos', 'Audiovisual collections, films and historical records', 'Acervos audiovisuales, películas y registros históricos', 'Fonds audiovisuels, films et archives historiques'],
    ['Entrar / Modo de edição', 'Sign in / Edit mode', 'Entrar / Modo de edición', 'Se connecter / Mode édition'],
    ['Alterar senha', 'Change password', 'Cambiar contraseña', 'Changer le mot de passe'],
    ['Voltar ao site', 'Back to site', 'Volver al sitio', 'Retour au site'],
    ['← Voltar ao site', '← Back to site', '← Volver al sitio', '← Retour au site'],
    ['Conectada como', 'Signed in as', 'Conectada como', 'Connectée en tant que'],
    ['Sair', 'Sign out', 'Salir', 'Se déconnecter'],
    ['Baixar BibTeX (.bib)', 'Download BibTeX (.bib)', 'Descargar BibTeX (.bib)', 'Télécharger le BibTeX (.bib)'],
    ['Senha atual', 'Current password', 'Contraseña actual', 'Mot de passe actuel'],
    ['Nova senha', 'New password', 'Nueva contraseña', 'Nouveau mot de passe'],
    ['Repita a nova senha', 'Repeat the new password', 'Repite la nueva contraseña', 'Répétez le nouveau mot de passe'],
    ['Pelo menos 10 caracteres.', 'At least 10 characters.', 'Al menos 10 caracteres.', 'Au moins 10 caractères.'],
    ['Desconectar outros aparelhos', 'Sign out other devices', 'Cerrar sesión en otros dispositivos', 'Déconnecter les autres appareils'],
    ['Salvar nova senha', 'Save new password', 'Guardar nueva contraseña', 'Enregistrer le mot de passe'],
    ['Criar nova senha', 'Create a new password', 'Crear nueva contraseña', 'Créer un nouveau mot de passe'],
    ['Escolha a nova senha da sua conta.', 'Choose a new password for your account.', 'Elige la nueva contraseña de tu cuenta.', 'Choisissez le nouveau mot de passe de votre compte.'],
    ['Definir nova senha', 'Set new password', 'Definir nueva contraseña', 'Définir le mot de passe'],
    ['Esqueceu ou quer trocar a senha?', 'Forgot or want to change your password?', '¿Olvidaste o quieres cambiar tu contraseña?', 'Mot de passe oublié ou à changer ?'],
    ['Informe o e-mail da sua conta. Enviaremos um link seguro para criar uma nova senha.', 'Enter your account email. We will send you a secure link to create a new password.', 'Indica el correo de tu cuenta. Te enviaremos un enlace seguro para crear una nueva contraseña.', 'Indiquez l’e-mail de votre compte. Nous vous enverrons un lien sécurisé pour créer un nouveau mot de passe.'],
    ['E-mail', 'Email', 'Correo electrónico', 'E-mail'],
    ['Enviar link', 'Send link', 'Enviar enlace', 'Envoyer le lien'],
    ['Senha alterada com sucesso.', 'Password changed successfully.', 'Contraseña cambiada correctamente.', 'Mot de passe modifié.'],
    ['Nova senha definida. Você já pode entrar com ela.', 'New password set. You can now sign in with it.', 'Nueva contraseña definida. Ya puedes entrar con ella.', 'Nouveau mot de passe défini. Vous pouvez vous connecter.'],
    ['As duas senhas não são iguais.', 'The two passwords do not match.', 'Las dos contraseñas no coinciden.', 'Les deux mots de passe ne correspondent pas.'],
    ['A nova senha precisa ter pelo menos 10 caracteres.', 'The new password must be at least 10 characters long.', 'La nueva contraseña debe tener al menos 10 caracteres.', 'Le nouveau mot de passe doit contenir au moins 10 caractères.'],
    ['Senha atual incorreta.', 'Current password is incorrect.', 'Contraseña actual incorrecta.', 'Mot de passe actuel incorrect.'],
    ['Link inválido ou expirado. Peça um novo link abaixo.', 'Invalid or expired link. Request a new one below.', 'Enlace inválido o caducado. Pide uno nuevo abajo.', 'Lien invalide ou expiré. Demandez-en un nouveau ci-dessous.'],
    ['Se este e-mail estiver cadastrado, você vai receber um link seguro para criar uma nova senha. Confira também a caixa de spam.', 'If this email is registered, you will receive a secure link to create a new password. Please also check your spam folder.', 'Si este correo está registrado, recibirás un enlace seguro para crear una nueva contraseña. Revisa también la carpeta de spam.', 'Si cet e-mail est enregistré, vous recevrez un lien sécurisé pour créer un nouveau mot de passe. Vérifiez aussi vos spams.'],
  ];

  const IDX = { pt: 0, en: 1, es: 2, fr: 3 };
  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  const lookup = new Map();
  for (const row of T) row.forEach((s) => lookup.set(norm(s), row));

  const ATTRS = ['placeholder', 'aria-label', 'title'];
  let current = 'pt';

  const content = new Map();
  const sourceOf = new Map();
  let contentPromise = null;
  function loadContent() {
    contentPromise ||= fetch('/assets/i18n-content.json')
      .then((r) => (r.ok ? r.json() : { strings: {} }))
      .then(({ strings }) => {
        for (const [src, tr] of Object.entries(strings || {})) {
          const record = { pt: src, ...tr };
          content.set(src, record);
          for (const v of Object.values(record)) if (v) sourceOf.set(norm(v), record);
        }
      })
      .catch(() => {});
    return contentPromise;
  }

  function localize(value, lang) {
    if (!value || lang === 'pt') return value;
    const record = content.get(value) || sourceOf.get(norm(value));
    if (record && record[lang]) return record[lang];
    const row = lookup.get(norm(value));
    return (row && row[IDX[lang]]) || value;
  }

  window.acervoLocalizeEntry = (entry) => {
    if (!entry || current === 'pt') return entry;
    return {
      ...entry,
      title: localize(entry.title, current),
      summary: localize(entry.summary, current),
      category: localize(entry.category, current),
      body: localize(entry.body, current),
      axes: (entry.axes || []).map((a) => localize(a, current)),
    };
  };

  function translateText(value, lang) {
    const key = norm(value);
    if (!key) return null;
    const row = lookup.get(key);
    if (!row) {
      const record = sourceOf.get(key);
      if (!record) return null;
      const next = norm(record[lang] || record.pt);
      if (next === key) return null;
      return value.match(/^\s*/)[0] + next + value.match(/\s*$/)[0];
    }
    const next = row[IDX[lang]];
    if (next === key) return null;
    const lead = value.match(/^\s*/)[0];
    const trail = value.match(/\s*$/)[0];
    return lead + next + trail;
  }

  function translateTree(root, lang) {
    if (root.nodeType === Node.TEXT_NODE) {
      const t = translateText(root.nodeValue, lang);
      if (t !== null) root.nodeValue = t;
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement && /^(SCRIPT|STYLE|TEXTAREA|CODE)$/.test(n.parentElement.tagName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    let n;
    while ((n = walker.nextNode())) {
      const t = translateText(n.nodeValue, lang);
      if (t !== null) n.nodeValue = t;
    }
    const els = root.querySelectorAll ? [root, ...root.querySelectorAll('[placeholder],[aria-label],[title]')] : [];
    for (const el of els) {
      if (el.id === 'acervo-lang-select') continue;
      for (const a of ATTRS) {
        if (!el.hasAttribute?.(a)) continue;
        const t = translateText(el.getAttribute(a), lang);
        if (t !== null) el.setAttribute(a, t);
      }
    }
  }

  let observer;
  function setLang(lang) {
    if (!LANGS[lang]) lang = 'pt';
    current = lang;
    observer?.disconnect();
    translateTree(document.body, lang);
    document.documentElement.lang = HTML_LANG[lang];
    observer?.observe(document.body, { childList: true, subtree: true, characterData: true });
    try { localStorage.setItem(KEY, lang); } catch {}
    const sel = document.getElementById('acervo-lang-select');
    if (sel) sel.value = lang;
    window.dispatchEvent(new CustomEvent('acervo:lang', { detail: lang }));
    if (lang !== 'pt') {
      loadContent().then(() => {
        if (current !== lang) return;
        observer?.disconnect();
        translateTree(document.body, lang);
        observer?.observe(document.body, { childList: true, subtree: true, characterData: true });
        window.dispatchEvent(new CustomEvent('acervo:lang', { detail: lang }));
      });
    }
  }

  function buildSwitcher() {
    const wrap = document.createElement('div');
    wrap.className = 'acervo-lang';
    wrap.innerHTML =
      '<label for="acervo-lang-select" class="acervo-lang-label">Idioma / Language</label>' +
      '<select id="acervo-lang-select">' +
      Object.entries(LANGS).map(([k, v]) => `<option value="${k}" lang="${HTML_LANG[k]}">${v}</option>`).join('') +
      '</select>';
    const style = document.createElement('style');
    style.textContent =
      '.acervo-lang{position:fixed;left:12px;bottom:12px;z-index:60;display:flex;align-items:center;gap:6px;background:#090507;color:#fff4f9;border:1px solid #ff2a85;border-radius:999px;padding:4px 6px 4px 12px;box-shadow:0 6px 18px rgba(0,0,0,.25)}' +
      '.acervo-lang-label{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}' +
      '.acervo-lang::before{content:"";width:16px;height:16px;flex:none;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27black%27 stroke-width=%272%27%3E%3Ccircle cx=%2712%27 cy=%2712%27 r=%2710%27/%3E%3Cpath d=%27M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20%27/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27black%27 stroke-width=%272%27%3E%3Ccircle cx=%2712%27 cy=%2712%27 r=%2710%27/%3E%3Cpath d=%27M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20%27/%3E%3C/svg%3E") center/contain no-repeat}' +
      '.acervo-lang select{background:#090507;color:#fff4f9;border:0;border-radius:999px;padding:6px 8px;font:inherit;font-size:15px!important;cursor:pointer}' +
      '.acervo-lang select:focus-visible{outline:2px solid #ff2a85;outline-offset:2px}' +
      '@media (max-width:640px){.acervo-lang{bottom:150px}}';
    document.head.append(style);
    document.body.append(wrap);
    wrap.querySelector('select').addEventListener('change', (e) => {
      if (e.target.value === 'pt' && current !== 'pt') {
        try { localStorage.setItem(KEY, 'pt'); } catch {}
        location.reload();
        return;
      }
      setLang(e.target.value);
    });
  }

  function init() {
    buildSwitcher();
    observer = new MutationObserver((muts) => {
      if (current === 'pt') return;
      observer.disconnect();
      for (const m of muts) {
        if (m.type === 'characterData') translateTree(m.target, current);
        m.addedNodes.forEach((n) => translateTree(n, current));
      }
      observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    });
    let saved = null;
    try { saved = localStorage.getItem(KEY); } catch {}
    const browser = (navigator.language || 'pt').slice(0, 2).toLowerCase();
    setLang(saved || (LANGS[browser] ? browser : 'pt'));
  }

  window.acervoSetLang = setLang;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
