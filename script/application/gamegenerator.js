(function () {
    'use strict';
    const API = 'https://ustazium-oiqor.ninjawithoutkatana.workers.dev';
    const MAX = 700;
    const root = document.getElementById('ggRoot');
    const A = window.UstaziumAccount;
    const EXAMPLES = [
        { l: 'Көбейту кестесі', t: '5-сыныпқа арналған математика ойыны «Көбейту батыры»: батыр жолда кездесетін қарсыластарды көбейту есептерін дұрыс шешіп жеңеді. 12 есеп (2-ден 9-ға дейінгі кесте), әр есепке 4 жауап нұсқасы және 12 секунд уақыт. Дұрыс жауапқа ұпай мен комбо, қатеге өмір кетеді (3 өмір). Соңында жұлдыз бағасы және «Қайта ойнау».' },
        { l: 'Сөзді тап', t: '3-сыныпқа арналған қазақ тілі ойыны «Жоғалған әріп»: жануар кейіпкер сөздің бір әрпін жоғалтып алған, оқушы жетіспейтін әріпті 4 нұсқадан таңдайды. Тақырып: үй жануарлары, 12 сөз. Дұрыс жауапқа кейіпкер қуанып секіреді, қатеге жұмсақ шайқалады және дұрыс сөз көрсетіледі. Ұпай, прогресс жолағы және жұлдыз бағасы.' },
        { l: 'Жад ойыны', t: '6-сыныпқа арналған ағылшын тілі жад ойыны, тақырып Food: 12 жұп карточка (ағылшын сөзі мен қазақша аудармасы) тақтада аударылып жатыр. Карточка аударылғанда анимация, жұп табылғанда жарқыл. Жүріс саны мен уақыт көрсетіледі, соңында нәтиже, жұлдыз бағасы және қайта ойнау. Телефонға икемді.' },
        { l: 'Тарих квизі', t: '7-сыныпқа арналған тарих викторинасы «Қазақ хандығы»: 10 сұрақ, әр сұраққа 4 нұсқа, дұрыс жауаптан кейін қысқа түсіндірме. Көркем фон (дала, киіз үй), «өмір» орнына жүрек белгісі, дұрыс жауапқа ұпай мен комбо. Соңында нәтиже, жеткен деңгей атағы (мысалы, «Жас батыр», «Хан кеңесшісі») және қайта ойнау.' },
        { l: 'Жұптастыру', t: '4-сыныпқа арналған жаратылыстану ойыны: шеңберде ұшып жүрген карточкалардағы жануарларды тіршілік ортасына (орман, су, шөл, тау) сүйреп апарып жатқызу керек. 16 жануар, 4 орта, тінтуір мен саусақпен жұмыс істесін. Дұрыс орынға түссе жарқыл, қате болса қайтып оралады. Ұпай, таймер, нәтиже.' },
        { l: 'Сөз құрастыру', t: '5-сыныпқа арналған ойын «Әріптерден сөз құра»: экранда араласып тұрған әріптер, оқушы оларды басып, тақырыптағы сөзді құрайды (тақырып: табиғат, 10 сөз). Әр сөзге қысқа анықтама-кеңес, «Кеңес» батырмасы (1 рет), дұрыс сөзге анимация. Уақыт, ұпай, соңғы экран және қайта бастау.' },
        { l: 'Жылдам есеп', t: '6-сыныпқа арналған ғарыштық ойын «Бөлшек ғарышкері»: ғарыш кемесі бөлшектерді салыстыру есептеріне (мысалы, 3/4 пен 5/8 қайсысы үлкен) жауап беріп планеталарды аралайды. 10 деңгей, қиындық біртіндеп өседі, әр есепке 15 секунд. Жұлдызды фон, анимация, ұпай және нәтиже экраны.' },
        { l: 'Миллионер', t: '«Кім миллионер болғысы келеді?» стиліндегі ойын, пән: физика, 8-сынып, тақырып: қысым. 12 сұрақ, 4 нұсқа, үш көмек (50/50, достан сұрау, залға сұрау), баспалдақ ұпайлары. Дұрыс жауапта түсініктеме. Ойын соңында жеңіс немесе жеңілу экраны және қайта бастау.' }
    ];
    const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x !== undefined) n.textContent = x; return n; };
    const CSP = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src \'none\'; form-action \'none\'">';

    let state = { left: null, limit: 3, nextAt: 0 };
    let html = '';
    let busy = false;
    let tick = 0;
    let phaseTimer = 0;
    const PHASES = ['Ойын жоспарлануда…', 'Мазмұн мен сұрақтар дайындалуда…', 'Визуал мен анимация жасалуда…', 'Код жазылуда…', 'Ойын тексерілуде…', 'Аздап қалды…'];

    const card = el('section', 'gg-card');
    const head = el('div', 'gg-head');
    head.append(el('h2', 'gg-title', 'Ойынды сипаттаңыз'));
    const quota = el('div', 'gg-quota');
    head.append(quota);
    const ta = el('textarea', 'gg-text');
    ta.maxLength = MAX;
    ta.placeholder = 'Қандай ойын керек? Тақырыбы, сыныбы, ережесі: мысалы, «5-сыныпқа арналған бөлшектер тақырыбындағы жұп табу ойыны».';
    const count = el('span', 'gg-count', '0 / ' + MAX);
    const wait = el('span', 'gg-wait');
    const row = el('div', 'gg-row');
    row.append(count, wait);
    const chipsLabel = el('p', 'gg-chips-label', 'Ұсыныс сипаттамалар тізбегі');
    const chips = el('div', 'gg-chips');
    EXAMPLES.forEach(x => {
        const c = el('button', 'gg-chip', x.l);
        c.type = 'button';
        c.addEventListener('click', () => { ta.value = x.t; upd(); ta.focus(); });
        chips.append(c);
    });
    const editBox = el('label', 'gg-edit');
    const edit = el('input');
    edit.type = 'checkbox';
    editBox.append(edit, el('span', '', 'Қазіргі ойынды өзгерту (бұл да лимитке есептеледі)'));
    editBox.hidden = true;
    const actions = el('div', 'gg-actions');
    const go = el('button', 'gg-btn', 'Ойынды жасау');
    go.type = 'button';
    actions.append(go, el('span', 'gg-hint', 'Құру 30–90 секундқа созылады'));
    const msg = el('div', 'gg-msg');
    msg.hidden = true;
    const note = el('p', 'gg-hint', 'Ойын генераторы қолданбасы Ustazium OiQor көмегімен жұмыс атқарады. Жауапты алған кезде қателіктер болмауын қадағалаңыз');
    card.append(head, ta, row, chipsLabel, chips, editBox, actions, msg, note);

    const stage = el('section', 'gg-card gg-stage');
    const bar = el('div', 'gg-bar');
    bar.append(el('h2', 'gg-title', 'Нәтиже'));
    const barBtns = el('div', 'gg-bar-btns');
    const mk = (t, f) => { const b = el('button', 'gg-btn alt', t); b.type = 'button'; b.addEventListener('click', f); return b; };
    const full = mk('Толық экран', () => { const f = stage.querySelector('iframe'); if (f && f.requestFullscreen) f.requestFullscreen(); });
    const reload = mk('Қайта бастау', () => show(html));
    const dl = mk('HTML жүктеу', () => {
        const a = el('a');
        a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
        a.download = 'ustazium-game.html';
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    });
    barBtns.append(full, reload, dl);
    bar.append(barBtns);
    barBtns.hidden = true;
    const view = el('div');
    view.append(el('div', 'gg-empty', 'Ойын осы жерде көрінеді'));
    stage.append(bar, view);
    root.append(card, stage);

    const setMsg = t => { msg.textContent = t || ''; msg.hidden = !t; };

    function show(code) {
        html = code;
        view.innerHTML = '';
        const f = el('iframe', 'gg-frame');
        f.setAttribute('sandbox', 'allow-scripts');
        f.setAttribute('allowfullscreen', '');
        f.setAttribute('title', 'Ойын');
        const doc = /<head[^>]*>/i.test(code) ? code.replace(/<head[^>]*>/i, m => m + CSP) : CSP + code;
        f.srcdoc = doc;
        view.append(f);
        barBtns.hidden = false;
        editBox.hidden = false;
    }

    function loading() {
        view.innerHTML = '';
        const l = el('div', 'gg-loading');
        const d = el('div', 'gg-dots');
        d.append(el('i'), el('i'), el('i'));
        const lt = el('div', '', PHASES[0]);
        const sub = el('div', 'gg-hint', 'Сапалы ойын жасау 30–90 секундқа созылады, бетті жаппаңыз');
        l.append(d, lt, sub);
        view.append(l);
        let i = 0;
        clearInterval(phaseTimer);
        phaseTimer = setInterval(() => { i = Math.min(i + 1, PHASES.length - 1); lt.textContent = PHASES[i]; }, 9000);
        barBtns.hidden = true;
    }

    function renderQuota() {
        quota.innerHTML = '';
        if (state.left === null) { quota.hidden = true; return; }
        quota.hidden = false;
        const used = Math.max(0, state.limit - state.left);
        quota.append(el('span', '', 'Бүгінгі лимитіңіз: ' + used + '/' + state.limit));
        const b = el('b');
        for (let i = 0; i < state.limit; i++) b.append(el('i', i < used ? 'off' : ''));
        quota.append(b);
    }

    function upd() {
        count.textContent = ta.value.length + ' / ' + MAX;
        const secs = Math.max(0, Math.ceil((state.nextAt - Date.now()) / 1000));
        const out = state.left === 0;
        wait.textContent = out ? 'Бүгінгі лимит толды, ертең қайта келіңіз' : secs > 0 ? 'Келесі сұранысқа дейін ' + secs + ' с күту керек' : '';
        go.textContent = busy ? 'Жасалып жатыр…' : out ? 'Лимит толды' : secs > 0 ? 'Күтіңіз: ' + secs + ' с' : 'Ойынды жасау';
        go.disabled = busy || out || secs > 0 || ta.value.trim().length < 5;
        renderQuota();
    }

    function startTick() {
        clearInterval(tick);
        tick = setInterval(upd, 500);
    }

    function apply(d) {
        if (typeof d.left === 'number') state.left = d.left;
        if (typeof d.limit === 'number') state.limit = d.limit;
        state.nextAt = d.nextAt || 0;
        upd();
    }

    async function call(path, body) {
        const res = await A.aiFetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
        const data = await res.json().catch(() => ({}));
        return { res, data };
    }

    async function loadStatus() {
        if (!A.loggedIn()) { state.left = null; upd(); return; }
        try {
            const { res, data } = await call('/game/status');
            if (res.ok) apply(data);
        } catch { }
    }

    go.addEventListener('click', async () => {
        if (busy || !A.gate()) return;
        const prompt = ta.value.trim();
        if (prompt.length < 5) return;
        busy = true;
        setMsg('');
        loading();
        upd();
        try {
            const { res, data } = await call('/game', { prompt, previous: edit.checked && html ? html : undefined });
            apply(data);
            if (res.ok && data.html) {
                show(data.html);
            } else {
                const code = data.error && data.error.code;
                view.innerHTML = '';
                view.append(el('div', 'gg-empty', html ? 'Алдыңғы ойын сақталды' : 'Ойын осы жерде көрінеді'));
                if (html) show(html);
                setMsg(code === 'limit' ? 'Бүгінгі лимит толды. Ертең қайта келіңіз.'
                    : code === 'wait' ? 'Сұраныстар арасында аздап күту керек.'
                    : code === 'busy' ? 'Жасанды интеллект қазір бос емес, сәлден соң қайталаңыз. Бұл сұраныс есептелмеді.'
                    : code === 'short' ? 'Сипаттама тым қысқа.'
                    : 'Ойын жасалмады, бұл сұраныс есептелмеді. Сипаттаманы қарапайымдап қайталап көріңіз.');
            }
        } catch (e) {
            view.innerHTML = '';
            view.append(el('div', 'gg-empty', 'Ойын осы жерде көрінеді'));
            if (html) show(html);
            if (!e.auth) setMsg('Байланыс қатесі. Интернетті тексеріп, қайталаңыз.');
        }
        clearInterval(phaseTimer);
        busy = false;
        upd();
    });

    ta.addEventListener('input', upd);
    window.addEventListener('ustazium:auth', loadStatus);
    window.addEventListener('load', () => { A.gate(undefined, { onClose: () => { location.href = '/fragment/instrument.html'; } }); loadStatus(); });
    upd();
    startTick();
})();
