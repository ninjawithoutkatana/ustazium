const tagClass = item => {
    const l = item.categoryLabel || '';
    return 'tag-' + (l.startsWith('ЖИ') ? 'ai' : l.startsWith('Бағалау') ? 'grade' : l.startsWith('Уақыт') ? 'time' : l.startsWith('Интерактив') ? 'board' : 'game');
};
    const INSTRUMENTS = [
        {
            id: 'bilimboard',
            appId: 'app26_',
            category: 'board',
            categoryLabel: 'Интерактивті тақта',
            badgeType: 'board',
            title: 'Ustazium BilimBoard',
            icon: '<img src="/visual/icon/icon_bilimboard.svg" width="34" height="34" alt="icon">',
            subtitle: 'Интерактивті тақтада слайдтармен сабақ құрастыру құралы.',
            description: 'Слайдтар, фигуралар, сурет, қалам мен мәтін, 67 интерактив құрал, сыныптар, Live сабақ және бұлтқа сақтау бір тақтада.',
            actions: [
                { label: 'Қолдану', slug: 'bilimboard', url: '/instrument/bilimboard.html', primary: true }
            ]
        },
        {
            id: 'classroom',
            appId: 'app15_',
            category: 'board',
            categoryLabel: 'Интерактивті тақта',
            badgeType: 'board',
            title: 'Ustazium Classroom',
            icon: '<img src="/visual/icon/icon_classroom.svg" width="34" height="34" alt="icon">',
            subtitle: 'Сынып тақтасына арналған виджеттер жиынтығы.',
            description: 'Таймер, секундомер, кездейсоқ таңдау, ойын сүйектері, QR код және басқа виджеттер бір экранда.',
            actions: [
                { label: 'Қолдану', slug: 'classroom', url: '/instrument/classroom.html', primary: true }
            ]
        },
        {
            id: 'scorekeeper',
            appId: 'app3_',
            category: 'grade',
            categoryLabel: 'Бағалау және есептеу',
            title: 'Бағалау журналы',
            icon: '<img src="/visual/icon/icon_score.svg" width="34" height="34" alt="icon">',
            subtitle: 'Сабақта оқушыларды дескриптор бойынша бағалау құралы.',
            description: 'Мұғалім тапсырмаларды дескрипторларымен қосып, әр оқушыға ұпай қояды және сабақтар тарихын сақтайды.',
            actions: [
                { label: 'Қолдану', slug: 'scorekeeper', url: '/instrument/scorekeeper.html', primary: true }
            ]
        },
        {
            id: 'scorecalculate',
            appId: 'app11_',
            category: 'grade',
            categoryLabel: 'Бағалау және есептеу',
            title: 'Тоқсандық сапа пайызын есептеу',
            icon: '<img src="/visual/icon/icon_percent_upper.svg" width="34" height="34" alt="icon">',
            subtitle: 'Тоқсандық баға мен сапа пайызын есептеу құралы.',
            description: 'ФБ, АБ, БЖБ және ТЖБ ұпайлары бойынша қорытынды баға мен сапа пайызын есептейді (BilimClass ережесі бойынша).',
            actions: [
                { label: '5-11 сыныптар үшін', slug: 'scorecalculate', url: '/instrument/scorecalculate.html', primary: true },
                { label: '2-4 сыныптар үшін', slug: 'scorecalculate', url: '/instrument/scorecalculate-lower.html', primary: false }
            ]
        },
        {
            id: 'oiqor',
            appId: 'app9_',
            category: 'ai',
            categoryLabel: 'ЖИ',
            badgeType: 'ai',
            banner: '/visual/headline/headline_oiqor.png',
            title: 'OiQor',
            icon: '<img src="/visual/icon/icon_oiqor.svg" width="34" height="34" alt="icon">',
            subtitle: 'Жасанды интеллект чаты.',
            description: 'Сұрақтарға жауап береді, мәтін жазады, оқу мен жұмысқа қатысты идея ұсынады.',
            actions: [
                { label: 'Қолдану', slug: 'oiqor', url: '/instrument/oiqor.html', primary: true }
            ]
        },
        {
            id: 'worksheet',
            appId: 'app18_',
            category: 'ai',
            categoryLabel: 'ЖИ',
            badgeType: 'ai',
            title: 'Жұмыс парағы генераторы',
            icon: '<img src="/visual/icon/icon_worksheet.svg?v=2" width="34" height="34" alt="icon">',
            subtitle: 'Жұмыс парағын жасайтын жасанды интеллект.',
            description: 'Пән, сынып, тақырып және дизайн бойынша басып шығаруға дайын жұмыс парағын жасайды.',
            actions: [
                { label: 'Қолдану', slug: 'worksheet', url: '/instrument/worksheet.html', primary: true }
            ]
        },
        {
            id: 'imagegenerator',
            appId: 'app10_',
            category: 'ai',
            categoryLabel: 'ЖИ',
            badgeType: 'ai',
            banner: '/visual/headline/headline_imagegenerator.png',
            title: 'Сурет генераторы',
            icon: '<img src="/visual/icon/icon_imagegenerator.svg" width="34" height="34" alt="icon">',
            subtitle: 'Мәтіндік сипаттамадан сурет жасайтын жасанды интеллект.',
            description: 'Ағылшын тілінде жазылған сипаттама бойынша сурет жасайды. Сурет өлшемін таңдауға болады.',
            actions: [
                { label: 'Қолдану', slug: 'imagegenerator', url: '/instrument/imagegenerator.html', primary: true }
            ]
        },
        {
            id: 'gamegenerator',
            appId: 'app24_',
            category: 'ai',
            categoryLabel: 'ЖИ',
            badgeType: 'ai',
            title: 'Ойын генераторы',
            icon: '<img src="/visual/icon/icon_gamegenerator.svg" width="34" height="34" alt="icon">',
            subtitle: 'Сипаттама бойынша ойнауға дайын оқу ойынын жасайтын жасанды интеллект.',
            description: 'Тақырып пен ережені жазасыз, құрал HTML, CSS және JavaScript ойынын жасап береді. Күніне 3 сұраныс, тек тіркелген пайдаланушыларға.',
            actions: [
                { label: 'Қолдану', slug: 'gamegenerator', url: '/instrument/gamegenerator.html', primary: true }
            ]
        },
        {
            id: 'textkit',
            appId: 'app25_',
            category: 'ai',
            categoryLabel: 'ЖИ',
            badgeType: 'ai',
            title: 'Мәтін көмекшісі',
            icon: '<img src="/visual/icon/icon_textkit.svg" width="34" height="34" alt="icon">',
            subtitle: 'Мәтінді оқушы деңгейіне бейімдейтін және мәтіннен тест жасайтын жасанды интеллект.',
            description: 'Мәтінді немесе .docx/.txt файлын салыңыз: құрал оны жеңіл, орта, күрделі деңгейге бөледі немесе сол мәтіннен 4 нұсқалы тест жасайды. Нәтижені өңдеп, Тест құрастыруға жіберуге болады. Тек тіркелген пайдаланушыларға.',
            actions: [
                { label: 'Қолдану', slug: 'textkit', url: '/instrument/textkit.html', primary: true }
            ]
        },
        {
            id: 'million',
            appId: 'app20_',
            category: 'ai',
            categories: ['ai', 'game'],
            categoryLabel: 'Сабақ және ойын',
            badgeType: 'ai',
            title: 'Миллион баспалдағы',
            icon: '<img src="/visual/icon/icon_million.svg" width="34" height="34" alt="icon">',
            subtitle: '«Кім миллионер болғысы келеді?» форматындағы викторина.',
            description: 'Сұрақтар жеңілден қиынға қарай беріледі. Көмек: 50:50 және дос қоңырауы.',
            actions: [
                { label: 'Қолдану', slug: 'million', url: '/instrument/million.html', primary: true }
            ]
        },
        {
            id: 'owljump',
            appId: 'app22_',
            category: 'ai',
            categories: ['ai', 'game'],
            categoryLabel: 'Сабақ және ойын',
            badgeType: 'ai',
            title: 'Үкі ұшады',
            icon: '<img src="/visual/icon/icon_owljump.svg" width="34" height="34" alt="icon">',
            subtitle: 'Қақпадан дұрыс жауапты таңдау ойыны.',
            description: 'Әр сұраққа жауап жазылған қақпалар беріледі. Үкі дұрыс қақпадан өтеді, қате қақпа сынады.',
            actions: [
                { label: 'Қолдану', slug: 'owljump', url: '/instrument/owljump.html', primary: true }
            ]
        },
        {
            id: 'wordsearch',
            appId: 'app23_',
            category: 'ai',
            categories: ['ai', 'game'],
            categoryLabel: 'Сабақ және ойын',
            badgeType: 'ai',
            title: 'Филворд',
            icon: '<img src="/visual/icon/icon_wordsearch.svg" width="34" height="34" alt="icon">',
            subtitle: 'Әріптер торынан сөздерді іздеу ойыны.',
            description: 'Тордағы жасырын сөздерді сызып белгілейсіз. Сөздер мен анықтамаларды өзіңіз қосасыз немесе OiQor жасайды.',
            actions: [
                { label: 'Қолдану', slug: 'wordsearch', url: '/instrument/wordsearch.html', primary: true }
            ]
        },
        {
            id: 'board',
            appId: 'app21_',
            category: 'ai',
            categories: ['ai', 'game'],
            categoryLabel: 'Сабақ және ойын',
            badgeType: 'ai',
            title: 'Сұрақ тақтасы',
            icon: '<img src="/visual/icon/icon_board.svg" width="34" height="34" alt="icon">',
            subtitle: 'Санат пен баға бойынша сұрақ таңдау ойыны.',
            description: 'Командалар кезекпен санат пен бағаны таңдап, сұраққа жауап беріп ұпай жинайды.',
            actions: [
                { label: 'Қолдану', slug: 'board', url: '/instrument/board.html', primary: true }
            ]
        },
        {
            id: 'qrgenerator',
            appId: 'app1_',
            category: 'game',
            categoryLabel: 'Сабақ және ойын',
            title: 'QR код генераторы',
            icon: '<img src="/visual/icon/icon_qr.svg" width="34" height="34" alt="icon">',
            subtitle: 'Сілтеме мен мәтіннен QR код жасау құралы.',
            description: 'Енгізілген сілтемені немесе мәтінді QR кодқа айналдырады.',
            actions: [
                { label: 'Қолдану', slug: 'qrgenerator', url: '/instrument/qrgenerator.html', primary: true }
            ]
        },
        {
            id: 'wordcloud',
            appId: 'app8_',
            category: 'game',
            categoryLabel: 'Сабақ және ойын',
            title: 'Сөздер бұлты',
            icon: '<img src="/visual/icon/icon_wordcloud.svg" width="34" height="34" alt="icon">',
            subtitle: 'Мәтіннен сөздер бұлтын жасау құралы.',
            description: 'Мәтінде жиі кездесетін сөздер бұлтта үлкенірек көрсетіледі.',
            actions: [
                { label: 'Қолдану', slug: 'wordcloud', url: '/instrument/wordcloud.html', primary: true }
            ]
        },
        {
            id: 'wheelofnames',
            appId: 'app7_',
            category: 'game',
            categoryLabel: 'Сабақ және ойын',
            title: 'Атаулар дөңгелегі',
            icon: '<img src="/visual/icon/icon_wheel.svg" width="34" height="34" alt="icon">',
            subtitle: 'Кездейсоқ таңдау дөңгелегі.',
            description: 'Тізімдегі есімдердің немесе тапсырмалардың бірін кездейсоқ таңдайды.',
            actions: [
                { label: 'Қолдану', slug: 'wheelofnames', url: '/instrument/wheelofnames.html', primary: true }
            ]
        },
        {
            id: 'teamrandomizer',
            appId: 'app5_',
            category: 'game',
            categoryLabel: 'Сабақ және ойын',
            title: 'Топқа бөлу',
            icon: '<img src="/visual/icon/icon_team.svg" width="34" height="34" alt="icon">',
            subtitle: 'Оқушыларды топқа кездейсоқ бөлу құралы.',
            description: 'Тізім бойынша оқушыларды теңдей топтарға бөліп, әр топқа жетекші таңдайды.',
            actions: [
                { label: 'Қолдану', slug: 'teamrandomizer', url: '/instrument/teamrandomizer.html', primary: true }
            ]
        },
        {
            id: 'quizmaker',
            appId: 'app2_',
            category: 'ai',
            categories: ['ai', 'game'],
            categoryLabel: 'Сабақ және ойын',
            badgeType: 'ai',
            title: 'Тест құрастыру',
            icon: '<img src="/visual/icon/icon_quiz.svg" width="34" height="34" alt="icon">',
            subtitle: 'Тест құрастыру және өткізу құралы.',
            description: 'Мұғалім сұрақтарды құрастырады, оқушылар тест тапсырады, нәтиже мұғалімге көрінеді.',
            actions: [
                { label: 'Қолдану', slug: 'quizmaker', url: '/instrument/quizmaker.html', primary: true }
            ]
        },
        {
            id: 'matching',
            appId: 'app12_',
            category: 'game',
            categoryLabel: 'Сабақ және ойын',
            title: 'Жұптастыру',
            icon: '<img src="/visual/icon/icon_matching.svg" width="34" height="34" alt="icon">',
            subtitle: 'Ұғымдар мен анықтамаларды жұптастыру жаттығуы.',
            description: 'Мұғалім жұптарды енгізеді, оқушы дұрыс жұптарды табады.',
            actions: [
                { label: 'Қолдану', slug: 'matching', url: '/instrument/matching.html', primary: true }
            ]
        },
        {
            id: 'openfield',
            appId: 'app13_',
            category: 'game',
            categoryLabel: 'Сабақ және ойын',
            title: 'Өрісті ашу',
            icon: '<img src="/visual/icon/icon_openfield.svg" width="34" height="34" alt="icon">',
            subtitle: 'Ұяшықтарды ашып тапсырма орындау ойыны.',
            description: 'Нөмірленген ұяшықты басқанда ішіндегі сұрақ немесе сурет ашылады.',
            actions: [
                { label: 'Қолдану', slug: 'openfield', url: '/instrument/openfield.html', primary: true }
            ]
        },
        {
            id: 'crossword',
            appId: 'app14_',
            category: 'game',
            categoryLabel: 'Сабақ және ойын',
            title: 'Сөзжұмбақ',
            icon: '<img src="/visual/icon/icon_crossword.svg" width="34" height="34" alt="icon">',
            subtitle: 'Сөзжұмбақ құрастыру құралы.',
            description: 'Сұрақ пен жауапты енгізсеңіз, сөзжұмбақ торы автоматты түрде құрылады.',
            actions: [
                { label: 'Қолдану', slug: 'crossword', url: '/instrument/crossword.html', primary: true }
            ]
        },
        {
            id: 'fillgaps',
            appId: 'app16_',
            category: 'game',
            categoryLabel: 'Сабақ және ойын',
            title: 'Бос орындарды толтыру',
            icon: '<img src="/visual/icon/icon_fillgaps.svg" width="34" height="34" alt="icon">',
            subtitle: 'Мәтіндегі бос орындарды толтыру жаттығуы.',
            description: 'Мәтінге бос орын қосасыз, оқушы жауапты нұсқадан таңдайды немесе жазады.',
            actions: [
                { label: 'Қолдану', slug: 'fillgaps', url: '/instrument/fillgaps.html', primary: true }
            ]
        },
        {
            id: 'sentence',
            appId: 'app28_',
            added: '2026-12-18',
            category: 'game',
            categoryLabel: 'Сабақ және ойын',
            title: 'Сөйлем құрастыру',
            icon: '<img src="/visual/icon/icon_sentence.svg" width="34" height="34" alt="icon">',
            subtitle: 'Сөздерден дұрыс сөйлем құрастыру жаттығуы.',
            description: 'Араласып кеткен сөздерді басып, сөйлемді дұрыс ретке қоясыз.',
            actions: [
                { label: 'Қолдану', slug: 'sentence', url: '/instrument/sentence.html', primary: true }
            ]
        },
        {
            id: 'groupsort',
            appId: 'app17_',
            category: 'game',
            categoryLabel: 'Сабақ және ойын',
            title: 'Топқа сұрыптау',
            icon: '<img src="/visual/icon/icon_groupsort.svg" width="34" height="34" alt="icon">',
            subtitle: 'Карточкаларды топқа сұрыптау жаттығуы.',
            description: 'Мәтін не сурет карточкаларын сүйреп, дұрыс топқа орналастырасыз.',
            actions: [
                { label: 'Қолдану', slug: 'groupsort', url: '/instrument/groupsort.html', primary: true }
            ]
        },
        {
            id: 'timer',
            appId: 'app6_',
            category: 'time',
            categoryLabel: 'Уақыт',
            title: 'Таймер',
            icon: '<img src="/visual/icon/icon_timer.svg" width="34" height="34" alt="icon">',
            subtitle: 'Кері санау таймері.',
            description: 'Енгізілген минут санынан бастап уақытты кері санайды.',
            actions: [
                { label: 'Қолдану', slug: 'timer', url: '/instrument/timer.html', primary: true }
            ]
        },
        {
            id: 'stopwatch',
            appId: 'app4_',
            category: 'time',
            categoryLabel: 'Уақыт',
            title: 'Секундомер',
            icon: '<img src="/visual/icon/icon_stopwatch.svg" width="34" height="34" alt="icon">',
            subtitle: 'Секундомер.',
            description: 'Тапсырманы орындауға кеткен уақытты өлшейді.',
            actions: [
                { label: 'Қолдану', slug: 'stopwatch', url: '/instrument/stopwatch.html', primary: true }
            ]
        }
    ];

    (function () {
        const grid = document.getElementById('hubGrid');
        const searchInput = document.getElementById('hubSearchInput');
        const tabs = document.querySelectorAll('.hub-tab');
        const countEl = document.getElementById('hubCount');
        const FAV_KEY = 'ustazium-fav';
        const slugOf = (item) => (item.actions && item.actions[0] && item.actions[0].slug) || item.id;
        const readFavs = () => { try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]') || []; } catch (e) { return []; } };
        const writeFavs = (list) => { try { localStorage.setItem(FAV_KEY, JSON.stringify(list)); } catch (e) {} };
        const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
        const starIcon = (on) => `<i class="ui-ico" style="--ico:url(/visual/icon/ui/ui_${on ? 'star-fill' : 'star'}.svg)" aria-hidden="true"></i>`;

        function updateStats() {
            const favs = readFavs();
            const favCount = INSTRUMENTS.filter(i => favs.includes(slugOf(i))).length;
            const setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
            setText('hubStatTotal', INSTRUMENTS.length);
            setText('hubStatAi', INSTRUMENTS.filter(i => (i.categories || [i.category]).includes('ai')).length);
            setText('hubStatFav', favCount);
            tabs.forEach(tab => {
                const c = tab.dataset.category, em = tab.querySelector('em');
                if (!em) return;
                em.textContent = c === 'all' ? INSTRUMENTS.length
                    : c === 'fav' ? favCount
                    : INSTRUMENTS.filter(i => (i.categories || [i.category]).includes(c)).length;
            });
        }
        const emptyMsg = document.getElementById('hubEmptyMessage');

        const backdrop = document.getElementById('toolModalBackdrop');
        const modal = backdrop.querySelector('.hub-modal') || backdrop;
        const closeBtn = document.getElementById('modalCloseBtn');
        const modalIconBox = document.getElementById('modalIconBox');
        const modalTitle = document.getElementById('modalTitle');
        const modalBadge = document.getElementById('modalBadge');
        const modalBanner = document.getElementById('modalBanner');
        const modalSubtitle = document.getElementById('modalSubtitle');
        const modalBody = document.getElementById('modalBody');
        const modalCountPlaceholder = document.getElementById('modalCountPlaceholder');
        const modalRatingPlaceholder = document.getElementById('modalRatingPlaceholder');
        const modalActions = document.getElementById('modalActions');

        let activeCategory = 'all';
        let currentModalItem = null;
        let sortMode = 'default';
        const sortEl = document.getElementById('hubSort');
        const isNew = (item) => item.added && (Date.now() - Date.parse(item.added)) < 30 * 86400000;
        const usageOf = (item) => (typeof globalData !== 'undefined' && globalData['usage_' + item.id]) || 0;
        const ratingOf = (item) => {
            const r = (typeof globalData !== 'undefined' && globalData[item.appId]) || [];
            return r.length ? r.reduce((a, b) => a + b, 0) / r.length : 0;
        };
        function sortItems(list) {
            const out = list.slice();
            if (sortMode === 'popular') out.sort((a, b) => usageOf(b) - usageOf(a));
            else if (sortMode === 'rating') out.sort((a, b) => ratingOf(b) - ratingOf(a) || usageOf(b) - usageOf(a));
            else if (sortMode === 'az') out.sort((a, b) => a.title.localeCompare(b.title, 'kk'));
            return out;
        }
        window.onHubDataLoaded = function () { if (sortMode === 'popular' || sortMode === 'rating') renderCards(); };

        function renderCards() {
            const query = searchInput.value.trim().toLowerCase();
            grid.innerHTML = '';

            const filtered = INSTRUMENTS.filter(item => {
                const matchCat = activeCategory === 'all' || (activeCategory === 'fav' ? readFavs().includes(slugOf(item)) : (item.categories || [item.category]).includes(activeCategory));
                const matchText = !query ||
                    item.title.toLowerCase().includes(query) ||
                    item.subtitle.toLowerCase().includes(query) ||
                    item.categoryLabel.toLowerCase().includes(query);
                return matchCat && matchText;
            });

            emptyMsg.style.display = filtered.length === 0 ? 'block' : 'none';
            const ordered = sortItems(filtered);

            if (countEl) countEl.textContent = filtered.length ? `Табылды: ${filtered.length} құрал` : '';
            const favs = readFavs();

            ordered.forEach((item, idx) => {
                const isFav = favs.includes(slugOf(item));
                const card = document.createElement('article');
                card.className = 'hub-card';
                card.dataset.cat = item.category;
                card.tabIndex = 0;
                card.style.setProperty('--i', Math.min(idx, 12));
                card.setAttribute('aria-label', item.title);
                card.innerHTML = `
                    <div class="hub-card-band">
                        <div class="hub-card-icon">${item.icon}</div>
                        <button type="button" class="hub-fav${isFav ? ' on' : ''}" aria-pressed="${isFav}" aria-label="Таңдаулыға қосу" title="Таңдаулыға қосу">${starIcon(isFav)}</button>
                    </div>
                    <div class="hub-card-main">
                        <h4 class="hub-card-title">${item.title}${isNew(item) ? ' <span class="hub-new">Жаңа</span>' : ''}</h4>
                        <span class="hub-card-tag ${tagClass(item)}">${item.categoryLabel}</span>
                        <p class="hub-card-desc">${item.subtitle}</p>
                    </div>
                    <div class="hub-card-footer">
                        <span class="hub-card-count">Қолданылды: <b id="count_${item.id}">…</b></span>
                        <span class="hub-open-hint">Ашу <i class="fas fa-arrow-right"></i></span>
                    </div>
                `;
                card.addEventListener('click', (e) => {
                    const favBtn = e.target.closest('.hub-fav');
                    if (favBtn) {
                        e.stopPropagation();
                        const list = readFavs(), s = slugOf(item), i = list.indexOf(s);
                        if (i === -1) list.push(s); else list.splice(i, 1);
                        writeFavs(list);
                        window.dispatchEvent(new CustomEvent('ustazium:fav-changed'));
                        const on = i === -1;
                        favBtn.classList.toggle('on', on);
                        favBtn.setAttribute('aria-pressed', on);
                        favBtn.innerHTML = starIcon(on);
                        updateStats();
                        if (activeCategory === 'fav') renderCards();
                        return;
                    }
                    openModal(item);
                });
                card.addEventListener('keydown', (e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && e.target === card) { e.preventDefault(); openModal(item); }
                });
                grid.appendChild(card);
            });

            if (typeof applyCountsToDom === 'function') {
                applyCountsToDom();
            }
        }

        function openModal(item) {
            currentModalItem = item;
            modalIconBox.innerHTML = item.icon;
            modalTitle.textContent = item.title;
            modalBadge.textContent = item.categoryLabel;
            modalBadge.className = `hub-card-tag ${tagClass(item)}`;

            const info = (window.INSTRUMENT_INFO || {})[item.id];
            const raw = (window.INSTRUMENT_BANNERS || {})[item.id];
            const svgBox = document.getElementById('modalBannerSvg');
            modalBanner.alt = item.title;
            svgBox.innerHTML = '';
            svgBox.style.display = 'none';
            if (raw) {
                svgBox.innerHTML = raw;
                svgBox.style.display = 'block';
                modalBanner.style.display = 'none';
            } else if (item.banner) {
                modalBanner.src = item.banner;
                modalBanner.style.display = 'block';
            } else {
                modalBanner.style.display = 'none';
            }

            modalSubtitle.textContent = item.subtitle;
            let html = '<p>' + item.description + '</p>';
            if (info) {
                html += '<h5 class="hub-modal-h">Негізгі мүмкіндіктер</h5><ul class="hub-modal-list">' + info.features.map(x => '<li>' + x + '</li>').join('') + '</ul>';
                html += '<h5 class="hub-modal-h">Қалай қолданылады</h5><ol class="hub-modal-list">' + info.steps.map(x => '<li>' + x + '</li>').join('') + '</ol>';
            }
            modalBody.innerHTML = html;
            modal.scrollTop = 0;

            modalRatingPlaceholder.innerHTML = `
                <div class="block rating-view hub-rating" data-id="${item.appId}">
                    <span>Рейтинг:</span>
                    <span class="rating-stars" aria-label="Қолданба рейтингі">☆☆☆☆☆</span>
                    <span class="summary">0.0 (0)</span>
                </div>
            `;

            modalActions.innerHTML = '';
            item.actions.forEach(act => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = `hub-launch-btn ${act.primary ? '' : 'secondary'}`;
                btn.innerHTML = `<i class="fas fa-arrow-right"></i> ${act.label}`;
                btn.addEventListener('click', () => {
                    if (typeof useInstrument === 'function') {
                        useInstrument(act.slug, act.url);
                    } else {
                        window.location.href = act.url;
                    }
                });
                modalActions.appendChild(btn);
            });

            if (typeof refreshModalStats === 'function') {
                refreshModalStats(item.id, item.appId);
            }

            backdrop.classList.add('open');
        }

        function closeModal() {
            currentModalItem = null;
            backdrop.classList.remove('open');
        }

        window.refreshActiveHubModal = function () {
            if (currentModalItem && typeof refreshModalStats === 'function') {
                refreshModalStats(currentModalItem.id, currentModalItem.appId);
            }
        };

        closeBtn.addEventListener('click', closeModal);
        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) closeModal();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeModal();
        });

        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                activeCategory = tab.dataset.category;
                renderCards();
            });
        });

        searchInput.addEventListener('input', renderCards);
        if (sortEl) sortEl.addEventListener('change', () => { sortMode = sortEl.value; renderCards(); });
        window.addEventListener('ustazium:favs', () => { updateStats(); renderCards(); });
        updateStats();
        renderCards();
    })();
