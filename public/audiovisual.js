(function () {
    const AV_CATEGORIES = [
        { id: 'documentarios', label: 'Documentários & Filmes', icon: 'fa-film' },
        { id: 'palestras', label: 'Palestras & Conferências', icon: 'fa-microphone-lines' },
        { id: 'aulas', label: 'Aulas', icon: 'fa-chalkboard-user' },
        { id: 'audios', label: 'Áudios', icon: 'fa-headphones' },
        { id: 'galeria', label: 'Galeria de Fotografias & Imagens', icon: 'fa-images' },
    ];

    const AV_ITEMS = [
        { id: 'The_Liberation_of_Our_People_Angela_Davis_1969_2008', cat: 'documentarios', kind: 'video', title: 'The Liberation of Our People', author: 'Angela Davis', year: '1969/2008', lang: 'EN', summary: 'Registro de discurso de Angela Davis sobre libertação negra, repressão estatal e organização coletiva, reeditado em 2008.' },
        { id: 'MountainsThatTakeWingAngelaDavisYuriKochiyamaFullDocumentary', cat: 'documentarios', kind: 'video', title: 'Mountains That Take Wing', author: 'Angela Davis & Yuri Kochiyama', year: '2009', lang: 'EN', summary: 'Diálogo entre duas militantes históricas sobre prisões, racismo, solidariedade internacional e décadas de luta.' },
        { id: 'in-our-mothers-gardens-2021', cat: 'documentarios', kind: 'video', title: "In Our Mothers' Gardens", author: 'Shantrelle P. Lewis', year: '2021', lang: 'EN', summary: 'Documentário sobre mulheres negras, maternidade, cuidado e as redes de resistência transmitidas entre gerações.' },
        { id: '1971-y-a-qu-a-pas-baiser-de-carole-roussoupoulos', cat: 'documentarios', kind: 'video', title: "Y a qu'à pas baiser", author: 'Carole Roussopoulos', year: '1971', lang: 'FR', summary: 'Vídeo militante do movimento francês pelo direito ao aborto, marco do cinema feminista de intervenção.' },
        { id: 'SomeProtectionMarjutRimminen', cat: 'documentarios', kind: 'video', title: 'Some Protection', author: 'Marjut Rimminen', year: '1987', lang: 'EN', summary: 'Animação sobre a trajetória de uma jovem atravessada pelo sistema penal e pela precariedade social.' },
        { id: 'TheBlackPowerMixtape196719756bryh0IFMhg', cat: 'documentarios', kind: 'video', title: 'The Black Power Mixtape 1967–1975', author: 'Göran Olsson', year: '2011', lang: 'EN', summary: 'Arquivo da TV sueca sobre o movimento Black Power, com participação marcante de Angela Davis.' },
        { id: 'Video-International-Womens-Year', cat: 'documentarios', kind: 'video', title: "International Women's Year", author: 'Arquivo ONU / EUA', year: '1975', lang: 'EN', summary: 'Coleção de vídeos ligados ao Ano Internacional da Mulher e às conferências de 1975.' },

        { id: 'ElaineBrownSpeechOn04-28-07', cat: 'palestras', kind: 'video', title: 'Elaine Brown — Discurso', author: 'Elaine Brown', year: '2007', lang: 'EN', summary: 'Ex-presidenta do Partido dos Panteras Negras fala sobre raça, classe, gênero e o legado do partido.' },
        { id: 'thelfshow-Commoning_Our_Cities_-_Mary_Miss_Silvia_Federici_Peter_Linebaugh', cat: 'palestras', kind: 'video', title: 'Commoning Our Cities', author: 'Silvia Federici, Peter Linebaugh, Mary Miss', year: '2019', lang: 'EN', summary: 'Mesa sobre os comuns urbanos, cercamentos contemporâneos e reprodução social nas cidades.' },
        { id: 'politicsofthecommonspart2', cat: 'palestras', kind: 'video', title: 'Politics of the Commons', author: 'Silvia Federici', year: '—', lang: 'EN', summary: 'Conferência sobre os comuns como horizonte político feminista contra a acumulação primitiva permanente.' },
        { id: 'AutonomyInCrisisFederici', cat: 'palestras', kind: 'video', title: 'Revolution at Point Zero', author: 'Silvia Federici', year: '2013', lang: 'EN', summary: 'Federici apresenta o livro sobre trabalho doméstico, reprodução e lutas feministas.' },
        { id: '160522.radicalcaregivers.video', cat: 'palestras', kind: 'video', title: 'Birth, Reproduction and Liberation Politics', author: 'Radical Caregivers', year: '2016', lang: 'EN', summary: 'Mesa-redonda sobre parto, trabalho reprodutivo e políticas de cuidado como luta de libertação.' },
        { id: 'silvia-federici-luchasporlavida', cat: 'palestras', kind: 'video', title: 'Luchas por la vida', author: 'Silvia Federici', year: '—', lang: 'ES', summary: 'Intervenção em espanhol sobre as lutas pela reprodução da vida e a resistência comunitária.' },

        { id: 'pcampa-PPLH_Silvia_Federici_1_9_2019', cat: 'aulas', kind: 'video', title: 'Silvia Federici — Aula aberta', author: 'Silvia Federici', year: '2019', lang: 'EN', summary: 'Aula sobre a caça às bruxas, a acumulação primitiva e a origem da divisão sexual do trabalho capitalista.' },
        { id: 'Hmny2011GenderAndRaceInCapitalismAsCapitalism', cat: 'aulas', kind: 'audio', file: 'hmny2011_grcc_01_gomesmartin.mp3', title: 'Gender and Race in Capitalism, as Capitalism', author: 'Historical Materialism NY', year: '2011', lang: 'EN', summary: 'Sessão acadêmica sobre gênero e raça como dimensões constitutivas — e não externas — do capitalismo.' },
        { id: '102_Gender_Feminism_ML', cat: 'aulas', kind: 'audio', file: '102_traffic.libsyn.comrevolutionaryleftradioGender_Feminism_ML.mp3', title: 'Gender Abolition, Foucault e Marxismo', author: 'Revolutionary Left Radio', year: '2018', lang: 'EN', summary: 'Aula-debate sobre abolição de gênero, Foucault e a teoria marxista da opressão.' },
        { id: 'CapitalismCommunismOntologyAndContradiction', cat: 'aulas', kind: 'audio', file: 'hmny2011_ccoc_02_milchman.mp3', title: 'Capitalism, Communism: Ontology and Contradiction', author: 'Historical Materialism NY', year: '2011', lang: 'EN', summary: 'Seminário de fundamentos teóricos sobre contradição, ontologia social e crítica do capital.' },
        { id: 'HistoryBitesMabelLoomis-ToddAccidentalActivist', cat: 'aulas', kind: 'video', title: 'Mabel Loomis Todd, Accidental Activist', author: 'History Bites', year: '2017', lang: 'EN', summary: 'Aula curta de história sobre uma mulher do século XIX e sua atuação pública inesperada.' },

        { id: 'SexRaceAndClassthePerspectiveOfWinning', cat: 'audios', kind: 'audio', file: 'March28SelmaJamesAndGeorgeKatsiaficas.mp3', title: 'Sex, Race and Class', author: 'Selma James & George Katsiaficas', year: '2012', lang: 'EN', summary: 'Selma James, fundadora da campanha Wages for Housework, discute sexo, raça e classe.' },
        { id: 'full-surrogacy-now-sophie-lewis', cat: 'audios', kind: 'audio', file: 'FSN Intro MP3.mp3', title: 'Full Surrogacy Now', author: 'Sophie Lewis', year: '2021', lang: 'EN', summary: 'Audiolivro do ensaio sobre gestação, trabalho reprodutivo e a abolição da família.' },
        { id: 'UnderstandingPatriarchy', cat: 'audios', kind: 'audio', file: 'Understanding Patriarchy.mp3', title: 'Understanding Patriarchy', author: 'bell hooks', year: '2004', lang: 'EN', summary: 'Leitura do ensaio de bell hooks sobre o patriarcado como sistema político que fere todas as pessoas.' },
        { id: '10-25-ribeiro', cat: 'audios', kind: 'audio', file: '10_25_Ribeiro.mp3', title: 'Where We Stand', author: 'Djamila Ribeiro', year: '2024', lang: 'EN', summary: 'Conversa com Djamila Ribeiro sobre lugar de fala, feminismo negro e racismo no Brasil.' },
        { id: 'ReclaimingFeminismSexWork', cat: 'audios', kind: 'audio', file: 'reclaiming_feminism_sex_work_womanhood.mp3', title: 'Reclaiming Feminism: Sex, Work', author: 'Programa de rádio', year: '—', lang: 'EN', summary: 'Debate radiofônico sobre trabalho sexual, feminilidade e disputas internas do feminismo.' },
        { id: 'pacifica_radio_archives-IZ0440.01', cat: 'audios', kind: 'audio', file: 'PRA_NHPRC1_IZ0440_00_001_00.mp3', title: 'P.O.N.Y.: Decriminalization of Prostitution', author: 'Pacifica Radio Archives', year: '1970s', lang: 'EN', summary: 'Registro histórico da Pacifica Radio com a organização Prostitutes of New York.' },

        { id: 'alicepaulandbrotherparry', cat: 'galeria', kind: 'image', title: 'Alice Paul e o irmão Parry', author: 'Arquivo histórico', year: 'c. 1900', lang: '—', summary: 'Retrato de Alice Paul, liderança do National Woman’s Party e da luta pelo sufrágio nos EUA.' },
        { id: '1-2019.03.01-pennsylvania-leaders-who-marched', cat: 'galeria', kind: 'image', title: 'Lideranças da Pensilvânia que marcharam', author: 'Recorte de jornal', year: '1913', lang: 'EN', summary: 'Recorte de imprensa sobre as mulheres que marcharam na Woman Suffrage Procession de 1913.' },
        { id: '1-2019.03.04-parade-cartoons', cat: 'galeria', kind: 'image', title: 'Charges antissufragistas', author: 'Imprensa de 1913', year: '1913', lang: 'EN', summary: 'Charges publicadas contra a marcha sufragista — documento da reação ao movimento.' },
        { id: '1-2019.03.05-rough-place-for-artists', cat: 'galeria', kind: 'image', title: '“Rough Place for Artists”', author: 'Recorte de jornal', year: '1913', lang: 'EN', summary: 'Cobertura jornalística das artistas presentes nas paradas sufragistas.' },
        { id: 'feminist-consciousness-raising-page-1', cat: 'galeria', kind: 'image', title: 'Guia de grupos de conscientização', author: 'New York Radical Feminists', year: '1976', lang: 'EN', summary: 'Página do guia de tópicos para grupos de consciousness-raising do feminismo radical.' },
        { id: 'casalla_001170', cat: 'galeria', kind: 'image', title: 'Fotógrafas feministas — Ovular', author: 'Arquivo Ovular', year: '1980', lang: '—', summary: 'Mulheres da série de oficinas Ovular, encontro de fotógrafas feministas.' },
        { id: '1-1948_202607', cat: 'galeria', kind: 'image', title: 'Operárias no 1º de Maio', author: 'Arquivo soviético', year: '1948', lang: 'RU', summary: 'Trabalhadoras da fábrica de ferramentas de Sverdlovsk no desfile do Primeiro de Maio.' },
        { id: 'STS096-382-025', cat: 'galeria', kind: 'image', title: 'Faixa do National Women’s Party no espaço', author: 'NASA', year: '1999', lang: 'EN', summary: 'Astronautas exibem a faixa histórica do National Women’s Party a bordo da missão STS-96.' },
    ];

    const FEATURED_ID = 'TheBlackPowerMixtape196719756bryh0IFMhg';
    const state = { filter: 'todos', query: '' };
    const metaCache = new Map();
    let plyrInstance = null;
    let lastFocus = null;

    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const thumb = (id) => `https://archive.org/services/img/${encodeURIComponent(id)}`;
    const details = (id) => `https://archive.org/details/${encodeURIComponent(id)}`;
    const embed = (id) => `https://archive.org/embed/${encodeURIComponent(id)}`;
    const download = (id, file) => `https://archive.org/download/${encodeURIComponent(id)}/${file.split('/').map(encodeURIComponent).join('/')}`;
    const kindLabel = { video: 'Vídeo', audio: 'Áudio', image: 'Imagem' };
    const kindIcon = { video: 'fa-play', audio: 'fa-headphones', image: 'fa-expand' };

    function matches(item) {
        if (state.filter !== 'todos' && item.cat !== state.filter) return false;
        if (!state.query) return true;
        const q = state.query.toLowerCase();
        return [item.title, item.author, item.summary, item.year].some((v) => String(v).toLowerCase().includes(q));
    }

    function cardHtml(item) {
        const isImage = item.kind === 'image';
        const ratio = isImage ? 'aspect-[3/4]' : 'aspect-video';
        const width = isImage ? 'w-40 sm:w-48' : 'w-64 sm:w-72';
        return `
            <li class="av-card snap-start shrink-0 ${width}">
                <button type="button" data-av-open="${esc(item.id)}" class="group block w-full text-left rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-crimson cursor-pointer">
                    <span class="relative block ${ratio} overflow-hidden rounded-lg bg-plumMid ring-1 ring-paper/10 transition duration-300 group-hover:scale-[1.04] group-hover:ring-crimson group-focus-visible:scale-[1.04]">
                        <img src="${thumb(item.id)}" alt="" loading="lazy" class="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition">
                        <span class="absolute inset-0 bg-gradient-to-t from-plum via-plum/30 to-transparent"></span>
                        <span class="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-plum/80 text-[10px] font-mono uppercase tracking-wider text-goldLight">${kindLabel[item.kind]}</span>
                        <span class="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-plum/80 text-[10px] font-mono text-paper/80">${esc(item.lang)}</span>
                        <span class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition">
                            <span class="w-12 h-12 rounded-full bg-crimson text-paper flex items-center justify-center shadow-lg"><i class="fa-solid ${kindIcon[item.kind]}" aria-hidden="true"></i></span>
                        </span>
                        <span class="absolute bottom-0 inset-x-0 p-3 flex flex-col gap-0.5">
                            <span class="font-semibold text-sm text-paper leading-snug line-clamp-2">${esc(item.title)}</span>
                            <span class="text-[11px] font-mono text-paper/70 truncate">${esc(item.author)} · ${esc(item.year)}</span>
                        </span>
                    </span>
                </button>
            </li>`;
    }

    function rowHtml(cat, items) {
        return `
            <section class="av-row flex flex-col gap-3" aria-labelledby="av-row-${cat.id}">
                <div class="flex items-end justify-between gap-4 px-4 sm:px-6 lg:px-10">
                    <h3 id="av-row-${cat.id}" class="font-serif text-xl sm:text-2xl font-bold text-paper flex items-center gap-2.5">
                        <i class="fa-solid ${cat.icon} text-crimson text-base" aria-hidden="true"></i>${esc(cat.label)}
                        <span class="text-xs font-mono font-normal text-paper/50">${items.length}</span>
                    </h3>
                    <div class="hidden sm:flex items-center gap-2">
                        <button type="button" data-av-scroll="-1" class="w-9 h-9 rounded-full border border-paper/25 text-paper hover:bg-crimson hover:border-crimson transition cursor-pointer" aria-label="Rolar ${esc(cat.label)} para a esquerda"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button>
                        <button type="button" data-av-scroll="1" class="w-9 h-9 rounded-full border border-paper/25 text-paper hover:bg-crimson hover:border-crimson transition cursor-pointer" aria-label="Rolar ${esc(cat.label)} para a direita"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>
                    </div>
                </div>
                <ul class="av-track flex gap-3 sm:gap-4 overflow-x-auto snap-x scroll-px-4 sm:scroll-px-6 lg:scroll-px-10 px-4 sm:px-6 lg:px-10 py-3">
                    ${items.map(cardHtml).join('')}
                </ul>
            </section>`;
    }

    function renderTabs() {
        const tabs = document.getElementById('av-tabs');
        if (!tabs) return;
        const all = [{ id: 'todos', label: 'Tudo', icon: 'fa-border-all' }, ...AV_CATEGORIES];
        tabs.innerHTML = all.map((c) => {
            const active = state.filter === c.id;
            const count = c.id === 'todos' ? AV_ITEMS.length : AV_ITEMS.filter((i) => i.cat === c.id).length;
            return `<button type="button" role="tab" aria-selected="${active}" data-av-tab="${c.id}" class="shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold border transition cursor-pointer ${active ? 'bg-paper text-plum border-paper' : 'border-paper/25 text-paper hover:border-crimson hover:text-goldLight'}"><i class="fa-solid ${c.icon} mr-1.5" aria-hidden="true"></i>${esc(c.label)} <span class="font-mono opacity-60">${count}</span></button>`;
        }).join('');
    }

    function renderRows() {
        const host = document.getElementById('av-rows');
        if (!host) return;
        const rows = AV_CATEGORIES.map((cat) => [cat, AV_ITEMS.filter((i) => i.cat === cat.id && matches(i))]).filter(([, items]) => items.length);
        host.innerHTML = rows.length
            ? rows.map(([cat, items]) => rowHtml(cat, items)).join('')
            : `<div class="px-4 sm:px-6 lg:px-10 py-10 text-center text-paper/70 flex flex-col items-center gap-3"><p>Nada encontrado para “${esc(state.query)}”.</p><button type="button" data-av-clear class="px-4 py-2 rounded-full bg-crimson text-paper text-sm font-semibold cursor-pointer">Limpar busca</button></div>`;
    }

    function renderBillboard() {
        const item = AV_ITEMS.find((i) => i.id === FEATURED_ID);
        const play = document.getElementById('av-billboard-play');
        const info = document.getElementById('av-billboard-info');
        if (!item || !play || !info) return;
        play.dataset.avOpen = item.id;
        info.href = details(item.id);
    }

    async function getMeta(id) {
        if (metaCache.has(id)) return metaCache.get(id);
        const promise = fetch(`https://archive.org/metadata/${encodeURIComponent(id)}`)
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null);
        metaCache.set(id, promise);
        return promise;
    }

    function pickFile(meta, kind) {
        const files = meta?.files || [];
        if (kind === 'audio') return files.find((f) => /\.mp3$/i.test(f.name))?.name;
        if (kind === 'video') {
            const mp4 = files.filter((f) => /\.mp4$/i.test(f.name));
            return (mp4.find((f) => /\.ia\.mp4$|512kb/i.test(f.name)) || mp4.find((f) => f.source === 'derivative') || mp4[0])?.name;
        }
        return null;
    }

    function destroyPlayer() {
        if (plyrInstance) {
            try { plyrInstance.destroy(); } catch (e) { /* player already gone */ }
            plyrInstance = null;
        }
    }

    function setVlc(url, title) {
        const vlcBtn = document.getElementById('av-vlc');
        const copyBtn = document.getElementById('av-copy');
        const hint = document.getElementById('av-vlc-hint');
        if (!vlcBtn || !copyBtn) return;
        if (!url) {
            vlcBtn.hidden = true;
            copyBtn.hidden = true;
            hint.textContent = '';
            return;
        }
        const playlist = `#EXTM3U\n#EXTINF:-1,${title}\n${url}\n`;
        vlcBtn.href = URL.createObjectURL(new Blob([playlist], { type: 'audio/x-mpegurl' }));
        vlcBtn.download = `${title.replace(/[^\w\-]+/g, '_').slice(0, 60)}.m3u`;
        vlcBtn.hidden = false;
        copyBtn.hidden = false;
        copyBtn.dataset.url = url;
        hint.textContent = 'No VLC: Mídia → Abrir fluxo de rede e cole o link, ou abra a playlist baixada.';
    }

    async function openItem(id) {
        const item = AV_ITEMS.find((i) => i.id === id);
        const modal = document.getElementById('av-modal');
        if (!item || !modal) return;
        lastFocus = document.activeElement;

        const cat = AV_CATEGORIES.find((c) => c.id === item.cat);
        document.getElementById('av-modal-cat').textContent = cat ? cat.label : '';
        document.getElementById('av-modal-title').textContent = item.title;
        document.getElementById('av-modal-meta').textContent = `${item.author} · ${item.year} · ${kindLabel[item.kind]}${item.lang !== '—' ? ' · ' + item.lang : ''}`;
        document.getElementById('av-modal-summary').textContent = item.summary;
        document.getElementById('av-modal-source').href = details(item.id);
        setVlc(null);

        const stage = document.getElementById('av-stage');
        destroyPlayer();
        stage.innerHTML = `<div class="aspect-video flex items-center justify-center text-paper/60 text-sm font-mono"><i class="fa-solid fa-circle-notch fa-spin mr-2" aria-hidden="true"></i>Carregando do Internet Archive…</div>`;

        modal.hidden = false;
        document.body.style.overflow = 'hidden';
        document.getElementById('av-modal-close').focus();

        if (item.kind === 'image') {
            stage.innerHTML = `<iframe src="${embed(item.id)}" title="${esc(item.title)}" class="w-full aspect-[4/3] bg-plum" allowfullscreen loading="lazy"></iframe>`;
            return;
        }

        let file = item.file;
        if (!file) file = pickFile(await getMeta(item.id), item.kind);
        if (modal.hidden || document.getElementById('av-modal-title').textContent !== item.title) return;

        if (file && window.Plyr) {
            const src = download(item.id, file);
            if (item.kind === 'audio') {
                stage.innerHTML = `
                    <div class="relative aspect-video overflow-hidden">
                        <img src="${thumb(item.id)}" alt="" class="absolute inset-0 w-full h-full object-cover blur-xl scale-110 opacity-50">
                        <div class="relative h-full flex flex-col items-center justify-center gap-4 p-6">
                            <img src="${thumb(item.id)}" alt="" class="w-28 h-28 sm:w-36 sm:h-36 rounded-lg object-cover shadow-2xl ring-1 ring-paper/20">
                            <div class="w-full max-w-lg"><audio id="av-media" controls preload="metadata" crossorigin="anonymous"><source src="${src}" type="audio/mpeg"></audio></div>
                        </div>
                    </div>`;
            } else {
                stage.innerHTML = `<video id="av-media" controls playsinline preload="metadata" poster="${thumb(item.id)}" crossorigin="anonymous"><source src="${src}" type="video/mp4"></video>`;
            }
            plyrInstance = new window.Plyr('#av-media', { i18n: { play: 'Reproduzir', pause: 'Pausar', mute: 'Silenciar', unmute: 'Ativar som', enterFullscreen: 'Tela cheia', exitFullscreen: 'Sair da tela cheia', settings: 'Ajustes', speed: 'Velocidade', normal: 'Normal' } });
            setVlc(src, item.title);
        } else {
            stage.innerHTML = `<iframe src="${embed(item.id)}" title="${esc(item.title)}" class="w-full aspect-video bg-plum" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
        }
    }

    function closeModal() {
        const modal = document.getElementById('av-modal');
        if (!modal || modal.hidden) return;
        destroyPlayer();
        document.getElementById('av-stage').innerHTML = '';
        modal.hidden = true;
        document.body.style.overflow = '';
        if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    }

    function init() {
        const root = document.getElementById('audiovisual');
        if (!root) return;
        renderTabs();
        renderRows();
        renderBillboard();

        document.getElementById('av-search')?.addEventListener('input', (e) => {
            state.query = e.target.value.trim();
            renderRows();
        });

        document.addEventListener('click', (e) => {
            const opener = e.target.closest('[data-av-open]');
            if (opener) { e.preventDefault(); openItem(opener.dataset.avOpen); return; }

            const tab = e.target.closest('[data-av-tab]');
            if (tab) { state.filter = tab.dataset.avTab; renderTabs(); renderRows(); return; }

            const scroller = e.target.closest('[data-av-scroll]');
            if (scroller) {
                const track = scroller.closest('.av-row').querySelector('.av-track');
                track.scrollBy({ left: Number(scroller.dataset.avScroll) * track.clientWidth * 0.85, behavior: 'smooth' });
                return;
            }

            if (e.target.closest('[data-av-clear]')) {
                state.query = '';
                const input = document.getElementById('av-search');
                if (input) input.value = '';
                renderRows();
                return;
            }

            if (e.target.closest('[data-av-close]')) closeModal();

            const copy = e.target.closest('#av-copy');
            if (copy && copy.dataset.url) {
                navigator.clipboard?.writeText(copy.dataset.url).then(() => {
                    copy.innerHTML = '<i class="fa-solid fa-check mr-1.5" aria-hidden="true"></i>Link copiado';
                    setTimeout(() => { copy.innerHTML = '<i class="fa-solid fa-link mr-1.5" aria-hidden="true"></i>Copiar link'; }, 2000);
                });
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeModal();
        });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();

    window.openAudiovisual = (category) => {
        state.filter = category || 'todos';
        renderTabs();
        renderRows();
        document.getElementById('audiovisual')?.scrollIntoView({ behavior: 'smooth' });
    };
})();
