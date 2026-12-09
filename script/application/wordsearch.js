(() => {
    'use strict';
    const GK = window.GameKit;
    const { el, lsGet, lsSet, clock, shuffle, toast, btn } = GK;
    const root = document.getElementById('wsRoot');
    const KEY = 'ustazium-wordsearch-data';
    const KSOUND = 'ustazium-game-sound';
    const KAI = 'ustazium-wordsearch-ai-next';
    const MAXW = 20, MINW = 3, MAXLEN = 15;
    const DEF = { level: 'mid', size: 0, timer: false, sec: 300, show: 'word' };
    const SAMPLE = [
        { w: 'АСТАНА', c: 'Қазақстанның астанасы' },
        { w: 'ТЕҢГЕ', c: 'Қазақстанның ұлттық валютасы' },
        { w: 'ДОМБЫРА', c: 'Қазақтың ұлттық ішекті аспабы' },
        { w: 'БАЙТЕРЕК', c: 'Астанадағы символ-монумент' },
        { w: 'ЖЕТІСУ', c: 'Жеті өзен өңірі' },
        { w: 'НАУРЫЗ', c: 'Көктем мерекесі' },
        { w: 'ШАҢЫРАҚ', c: 'Киіз үйдің төбесіндегі дөңгелек' },
        { w: 'ҚАЗЫНА', c: 'Асыл байлық' }
    ];
    const DIRS = {
        easy: [[0, 1], [1, 0]],
        mid: [[0, 1], [1, 0], [1, 1]],
        hard: [[0, 1], [1, 0], [1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1], [-1, 1]]
    };
    const LEVELS = { easy: 'Жеңіл: → ↓', mid: 'Орташа: → ↓ ↘', hard: 'Қиын: барлық бағыт' };
    const COLORS = ['#ffd93d', '#7ad9ff', '#ff9ec7', '#9fe870', '#c9a2ff', '#ffb066', '#6fe0c5', '#ff8a8a'];
    const CYR = 'АБВГДЕЖЗИКЛМНОПРСТУХЫІҚҢАОЕНТРСЛӘҒҮҰӨ';
    const LAT = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

    const A = (() => {
        let c = null;
        const ctx = () => { c = c || new (window.AudioContext || window.webkitAudioContext)(); if (c.state === 'suspended') c.resume(); return c; };
        const tone = (f0, f1, dur, type, vol, at) => {
            if (!GK.sound.on) return;
            try {
                const x = ctx(), o = x.createOscillator(), g = x.createGain(), t = x.currentTime + (at || 0);
                o.type = type || 'sine';
                o.frequency.setValueAtTime(f0, t);
                o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
                g.gain.setValueAtTime(0.0001, t);
                g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.015);
                g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
                o.connect(g).connect(x.destination);
                o.start(t);
                o.stop(t + dur + 0.05);
            } catch { }
        };
        return {
            pick: () => tone(520, 700, 0.07, 'triangle', 0.08),
            found: () => [659, 880, 1175].forEach((f, i) => tone(f, f, 0.18, 'triangle', 0.12, i * 0.08)),
            wrong: () => { tone(220, 120, 0.22, 'sawtooth', 0.07); },
            hint: () => { tone(900, 1400, 0.12, 'sine', 0.08); tone(1400, 900, 0.12, 'sine', 0.06, 0.1); },
            win: () => { [523, 659, 784, 1047].forEach((f, i) => { tone(f, f, 0.26, 'triangle', 0.14, i * 0.12); tone(f * 2, f * 2, 0.2, 'sine', 0.03, i * 0.12); }); [1319, 1568, 2093].forEach((f, i) => tone(f, f, 0.5, 'triangle', 0.1, 0.56 + i * 0.05)); },
            lose: () => { tone(420, 90, 0.9, 'sawtooth', 0.07); },
            tick: () => tone(880, 880, 0.05, 'square', 0.04)
        };
    })();

    const cleanWord = s => String(s ?? '').replace(/[^\p{L}]/gu, '').toLocaleUpperCase('kk');
    const normalize = raw => {
        const w = cleanWord(raw?.w ?? raw?.word ?? raw?.text ?? '');
        if (w.length < 2 || w.length > MAXLEN) return null;
        const c = String(raw?.c ?? raw?.clue ?? raw?.hint ?? '').trim().slice(0, 120);
        return { w, c };
    };
    const uniq = list => {
        const seen = new Set();
        return list.filter(x => { if (!x || seen.has(x.w)) return false; seen.add(x.w); return true; });
    };
    const clamp = (v, a, b, d) => { v = parseInt(v, 10); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
    const cleanSettings = s => ({
        level: DIRS[s?.level] ? s.level : DEF.level,
        size: s?.size ? clamp(s.size, 8, 16, 0) : 0,
        timer: s?.timer === true,
        sec: clamp(s?.sec, 30, 1800, DEF.sec),
        show: s?.show === 'clue' ? 'clue' : 'word'
    });

    let data = lsGet(KEY, { title: '', words: [], settings: DEF });
    data.words = uniq((Array.isArray(data.words) ? data.words : []).map(normalize)).slice(0, MAXW);
    data.title = String(data.title || '').slice(0, 60);
    data.settings = cleanSettings(data.settings);
    GK.sound.on = lsGet(KSOUND, true) !== false;
    const save = () => lsSet(KEY, data);

    let game = null, editIndex = -1, timerId = 0, ui = {};
    const stopTimer = () => { if (timerId) clearInterval(timerId); timerId = 0; };
    const input = (id, ph, max) => {
        const i = el('input', 'gk-input');
        i.type = 'text';
        i.id = id;
        i.maxLength = max;
        i.placeholder = ph;
        i.autocomplete = 'off';
        return i;
    };
    const card = (title, ...kids) => {
        const c = el('section', 'gk-card');
        if (title) c.append(el('h3', '', title));
        c.append(...kids);
        return c;
    };

    const setupView = () => {
        stopTimer();
        if (game) game.dead = true;
        game = null;
        root.replaceChildren();
        const head = el('div', 'gk-hero');
        const ht = el('div', '');
        ht.append(el('h2', '', 'Филворд'), el('p', '', 'Әріптер торынан жасырынған сөздерді тауып, сызып белгілеңіз.'));
        head.append(ht);

        const grid = el('div', 'gk-grid');
        const left = el('div', 'gk-col'), right = el('div', 'gk-col');

        const form = el('form', 'ws-form');
        const wIn = input('wsWord', 'Сөз (бір сөз, бос орынсыз)', MAXLEN);
        const cIn = input('wsClue', 'Анықтама (міндетті емес)', 120);
        const status = el('div', 'gk-status');
        const addBtn = btn('Сөзді қосу', 'gk-btn primary');
        addBtn.type = 'submit';
        const cancel = btn('Бас тарту', 'gk-btn hidden', () => resetForm());
        const frow = el('div', 'gk-actions');
        frow.append(addBtn, cancel);
        form.append(wIn, cIn, el('p', 'gk-hint', 'Сөз 2–' + MAXLEN + ' әріптен тұруы керек. Сызықша мен бос орын алынып тасталады.'), frow, status);

        const resetForm = () => {
            wIn.value = '';
            cIn.value = '';
            editIndex = -1;
            addBtn.textContent = 'Сөзді қосу';
            cancel.classList.add('hidden');
            status.textContent = '';
        };

        const listBox = el('div', 'ws-list');
        const counter = el('span', 'gk-count');
        let startBtn;
        const renderList = () => {
            listBox.replaceChildren();
            const n = data.words.length;
            counter.textContent = n + ' / ' + MAXW + (n < MINW ? ' · кемінде ' + MINW : '');
            if (startBtn) startBtn.disabled = n < MINW;
            if (!n) listBox.append(el('p', 'gk-hint', 'Әзірге сөз жоқ. Қолмен қосыңыз, OiQor-дан сұраңыз немесе үлгі сөздерді жүктеңіз.'));
            data.words.forEach((it, i) => {
                const item = el('article', 'ws-item');
                const top = el('div', 'ws-item-top');
                top.append(el('span', 'ws-num', String(i + 1)), el('b', 'ws-item-w', it.w), el('span', 'ws-item-c', it.c));
                const tools = el('div', 'ws-item-ops');
                const ed = btn('Өңдеу', 'gk-btn small', () => {
                    editIndex = i;
                    wIn.value = it.w;
                    cIn.value = it.c;
                    addBtn.textContent = 'Өзгерісті сақтау';
                    cancel.classList.remove('hidden');
                    wIn.focus();
                    wIn.scrollIntoView({ block: 'center', behavior: 'smooth' });
                });
                const del = btn('Өшіру', 'gk-btn small danger', () => { data.words.splice(i, 1); if (editIndex === i) resetForm(); save(); renderList(); });
                tools.append(ed, del);
                item.append(top, tools);
                listBox.append(item);
            });
        };

        form.addEventListener('submit', e => {
            e.preventDefault();
            const item = normalize({ w: wIn.value, c: cIn.value });
            if (!item) { status.textContent = 'Сөз 2–' + MAXLEN + ' әріптен тұруы керек.'; status.dataset.kind = 'bad'; return; }
            const dup = data.words.findIndex(x => x.w === item.w);
            if (dup >= 0 && dup !== editIndex) { status.textContent = 'Бұл сөз тізімде бар.'; status.dataset.kind = 'bad'; return; }
            if (editIndex >= 0) data.words[editIndex] = item;
            else if (data.words.length >= MAXW) { status.textContent = 'Ең көбі ' + MAXW + ' сөз.'; status.dataset.kind = 'bad'; return; }
            else data.words.push(item);
            save();
            resetForm();
            renderList();
            wIn.focus();
        });

        const listHead = el('div', 'gk-row-between');
        listHead.append(el('h3', '', 'Сөздер'), counter);
        left.append(card('', form), card('', listHead, listBox));

        const aiTopic = input('wsTopic', 'Тақырып, мысалы: Қазақстан табиғаты', 120);
        const aiGrade = input('wsGrade', 'Сынып', 30);
        const aiCount = el('input', 'gk-input');
        aiCount.type = 'number';
        aiCount.min = 3;
        aiCount.max = 12;
        aiCount.value = 8;
        aiCount.setAttribute('aria-label', 'Сөз саны');
        const aiBtn = btn('', 'gk-btn primary');
        aiBtn.type = 'button';
        const aiLbl = el('span', 'gk-lbl', 'OiQor-мен жасау');
        aiBtn.append(el('i', 'fas fa-wand-magic-sparkles'), document.createTextNode(' '), aiLbl);
        const aiHint = el('p', 'gk-hint');
        const aiStatus = el('div', 'gk-status');
        const cd = GK.cooldown(KAI, aiBtn, 'OiQor-мен жасау', aiHint);
        const fields = el('div', 'gk-fields');
        fields.append(aiTopic, aiGrade, aiCount);
        aiBtn.addEventListener('click', async () => {
            if (!window.UstaziumAccount.gate()) return;
            if (cd.busy || cd.left() > 0) return;
            const topic = aiTopic.value.trim();
            if (topic.length < 3) { aiStatus.textContent = 'Тақырыпты жазыңыз.'; aiStatus.dataset.kind = 'bad'; return; }
            const room = MAXW - data.words.length;
            if (room <= 0) { aiStatus.textContent = 'Тізім толы (' + MAXW + ').'; aiStatus.dataset.kind = 'bad'; return; }
            const count = Math.min(room, Math.min(12, Math.max(3, parseInt(aiCount.value, 10) || 8)));
            cd.busy = true;
            cd.start();
            aiBtn.disabled = true;
            aiLbl.textContent = 'OiQor ойлануда…';
            aiStatus.textContent = 'Сөздер жасалып жатыр…';
            aiStatus.dataset.kind = '';
            const messages = [
                { role: 'system', content: 'Сен тәжірибелі мұғалімсің. Тек JSON массивін қайтар. Әр элемент: {"w":"сөз","c":"қысқа анықтама"}. Сөз бір ғана сөз, бос орынсыз және сызықшасыз, 3-12 әріптен тұрсын, қазақ тілінде, тақырыпқа сай болсын. Сөздер қайталанбасын. Анықтамада сөздің өзін қолданба.' },
                { role: 'user', content: 'Тақырып: ' + topic + (aiGrade.value.trim() ? '\nСынып: ' + aiGrade.value.trim() : '') + '\nСөз саны: ' + count }
            ];
            let list = [];
            let limited = false;
            try {
                const text = await GK.askOiQor(messages, 1500);
                const have = new Set(data.words.map(x => x.w));
                list = uniq((GK.parseJson(text, '[', ']') || []).map(normalize)).filter(x => !have.has(x.w)).slice(0, count);
            } catch (err) { limited = !!err.limited; }
            cd.busy = false;
            if (!list.length) { aiStatus.textContent = limited ? 'OiQor қазір бос емес. Кейінірек қайталаңыз.' : 'OiQor жарамды сөз бере алмады. Тақырыпты нақтылаңыз.'; aiStatus.dataset.kind = 'bad'; }
            else {
                data.words.push(...list);
                save();
                renderList();
                aiStatus.textContent = list.length + ' сөз қосылды. Сөздер мен анықтамаларды тексеріңіз.';
                aiStatus.dataset.kind = 'ok';
            }
            cd.paint();
        });
        const aiNote = el('p', 'gk-hint', 'Филворд қолданбасы Ustazium OiQor көмегімен жұмыс атқарады. Жауапты алған кезде қателіктер болмауын қадағалаңыз');
        const aiBtnRow = el('div', 'gk-actions');
        aiBtnRow.append(aiBtn);
        right.append(card('OiQor арқылы сөз жасау', fields, aiBtnRow, aiStatus, aiHint, aiNote));

        const file = el('input');
        file.type = 'file';
        file.accept = '.json,application/json';
        file.hidden = true;
        const fileStatus = el('div', 'gk-status');
        file.addEventListener('change', async () => {
            const f = file.files[0];
            if (!f) return;
            try {
                const json = JSON.parse(await f.text());
                const arr = Array.isArray(json) ? json : json.words;
                const have = new Set(data.words.map(x => x.w));
                const good = uniq((arr || []).map(normalize)).filter(x => !have.has(x.w));
                if (!good.length) throw new Error('empty');
                const room = Math.max(0, MAXW - data.words.length);
                data.words.push(...good.slice(0, room));
                save();
                renderList();
                fileStatus.textContent = Math.min(room, good.length) + ' сөз қосылды' + (good.length > room ? ' (шектеу ' + MAXW + ')' : '') + '.';
                fileStatus.dataset.kind = 'ok';
            } catch { fileStatus.textContent = 'Файлды оқу мүмкін болмады. JSON пішімін тексеріңіз.'; fileStatus.dataset.kind = 'bad'; }
            file.value = '';
        });
        const importBtn = btn('Импорт', 'gk-btn', () => file.click());
        const exportBtn = btn('JSON жүктеу', 'gk-btn', () => {
            if (!data.words.length) { fileStatus.textContent = 'Алдымен сөз қосыңыз.'; fileStatus.dataset.kind = 'bad'; return; }
            GK.download('wordsearch-' + GK.stamp() + '.json', JSON.stringify({ format: 'ustazium-wordsearch', version: 1, words: data.words }, null, 2), 'application/json');
        });
        const sampleBtn = btn('Үлгі сөздер', 'gk-btn', () => {
            if (data.words.length && !window.confirm('Қазіргі сөздер үлгімен ауыстырылады. Жалғастырасыз ба?')) return;
            data.words = SAMPLE.map(x => ({ ...x }));
            save();
            resetForm();
            renderList();
        });
        const clearBtn = btn('Тазалау', 'gk-btn danger', () => {
            if (!data.words.length || !window.confirm('Барлық сөз өшіріледі. Жалғастырасыз ба?')) return;
            data.words = [];
            save();
            resetForm();
            renderList();
        });
        const fileRow = el('div', 'gk-actions');
        fileRow.append(importBtn, exportBtn, sampleBtn, clearBtn);
        right.append(card('Файл және үлгі', fileRow, fileStatus, file));

        const title = input('wsTitle', 'Ойын атауы, мысалы: 5А сынып, Қазақстан', 60);
        title.value = data.title;
        title.addEventListener('input', () => { data.title = title.value.trim(); save(); });
        const S = data.settings;
        const setBox = el('div', 'ws-set');
        const sel = (opts, cur, on) => {
            const s = el('select', 'gk-input');
            opts.forEach(([v, t]) => { const o = el('option', '', t); o.value = String(v); if (String(v) === String(cur)) o.selected = true; s.append(o); });
            s.addEventListener('change', () => { on(s.value); save(); });
            return s;
        };
        const sizeOpts = [[0, 'Автомат']];
        for (let n = 8; n <= 16; n++) sizeOpts.push([n, n + ' × ' + n]);
        setBox.append(
            el('label', '', 'Қиындық'), sel(Object.entries(LEVELS), S.level, v => { S.level = v; }),
            el('label', '', 'Тор өлшемі'), sel(sizeOpts, S.size, v => { S.size = Number(v); }),
            el('label', '', 'Тізімде көрсету'), sel([['word', 'Сөздер'], ['clue', 'Анықтамалар']], S.show, v => { S.show = v; })
        );
        const secIn = el('input', 'gk-input');
        secIn.type = 'number';
        secIn.min = 30;
        secIn.max = 1800;
        secIn.value = S.sec;
        secIn.disabled = !S.timer;
        secIn.addEventListener('change', () => { S.sec = clamp(secIn.value, 30, 1800, DEF.sec); secIn.value = S.sec; save(); });
        const tl = el('label', '');
        const tc = el('input');
        tc.type = 'checkbox';
        tc.checked = S.timer;
        tc.addEventListener('change', () => { S.timer = tc.checked; secIn.disabled = !tc.checked; save(); });
        tl.append(tc, document.createTextNode('Уақыт шектеуі, сек'));
        setBox.append(tl, secIn);
        const soundLabel = el('label', 'gk-check');
        const sc = el('input');
        sc.type = 'checkbox';
        sc.checked = GK.sound.on;
        sc.addEventListener('change', () => { GK.sound.on = sc.checked; lsSet(KSOUND, sc.checked); if (sc.checked) A.pick(); });
        soundLabel.append(sc, document.createTextNode(' Дыбыс эффектілері'));
        startBtn = btn('Ойынды бастау', 'gk-go', () => startGame());
        right.append(card('Ойын', title, setBox, soundLabel), startBtn);

        grid.append(left, right);
        root.append(head, grid);
        renderList();
    };

    const build = (words, level, size0) => {
        const dirs = DIRS[level];
        const items = words.slice().sort((a, b) => b.w.length - a.w.length);
        const total = items.reduce((s, x) => s + x.w.length, 0);
        let n = Math.min(16, Math.max(size0 || 0, items[0].w.length, Math.ceil(Math.sqrt(total * 2.3)), 8));
        for (; n <= 16; n++) {
            for (let t = 0; t < 40; t++) {
                const cells = Array.from({ length: n }, () => Array(n).fill(''));
                const placed = [];
                let ok = true;
                for (const it of items) {
                    const L = it.w.length;
                    let done = false;
                    for (let k = 0; k < 160 && !done; k++) {
                        const [dr, dc] = dirs[Math.floor(Math.random() * dirs.length)];
                        const r = Math.floor(Math.random() * n), c = Math.floor(Math.random() * n);
                        const er = r + dr * (L - 1), ec = c + dc * (L - 1);
                        if (er < 0 || ec < 0 || er >= n || ec >= n) continue;
                        let fit = true;
                        for (let i = 0; i < L; i++) { const v = cells[r + dr * i][c + dc * i]; if (v && v !== it.w[i]) { fit = false; break; } }
                        if (!fit) continue;
                        for (let i = 0; i < L; i++) cells[r + dr * i][c + dc * i] = it.w[i];
                        placed.push({ w: it.w, clue: it.c, r, c, dr, dc, len: L });
                        done = true;
                    }
                    if (!done) { ok = false; break; }
                }
                if (!ok) continue;
                const pool = items.map(x => x.w).join('');
                const alpha = /[А-Яа-яӘәҒғҚқҢңӨөҰұҮүІіҺһЁё]/.test(pool) ? CYR : LAT;
                for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
                    if (!cells[r][c]) cells[r][c] = Math.random() < 0.55 ? pool[Math.floor(Math.random() * pool.length)] : alpha[Math.floor(Math.random() * alpha.length)];
                }
                return { n, cells, placed };
            }
        }
        return null;
    };

    const startGame = () => {
        const S = data.settings;
        if (data.words.length < MINW) { toast('Кемінде ' + MINW + ' сөз керек'); return; }
        const b = build(data.words, S.level, S.size);
        if (!b) { toast('Тор құрастырылмады. Сөздерді қысқартыңыз'); return; }
        const order = shuffle(b.placed.map((p, i) => i));
        game = { n: b.n, cells: b.cells, words: b.placed.map((p, i) => ({ ...p, id: i, found: false, hinted: false, color: COLORS[order.indexOf(i) % COLORS.length] })), found: 0, hints: 0, over: false, dead: false, started: Date.now(), left: S.sec, lines: [] };
        gameView();
    };

    const D8 = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]];
    const SVGNS = 'http://www.w3.org/2000/svg';
    const svgEl = (tag, attrs) => { const n = document.createElementNS(SVGNS, tag); Object.entries(attrs || {}).forEach(([k, v]) => n.setAttribute(k, v)); return n; };
    const live = g => game === g && !g.dead;

    const snap = (g, a, b) => {
        const dr = b.r - a.r, dc = b.c - a.c;
        if (!dr && !dc) return { r: a.r, c: a.c, dr: 0, dc: 0, len: 1 };
        const step = ((Math.round(Math.atan2(dr, dc) / (Math.PI / 4)) % 8) + 8) % 8;
        const [sr, sc] = D8[step];
        let len = sr && sc ? Math.round((Math.abs(dr) + Math.abs(dc)) / 2) + 1 : Math.max(Math.abs(dr), Math.abs(dc)) + 1;
        while (len > 1 && (a.r + sr * (len - 1) < 0 || a.r + sr * (len - 1) >= g.n || a.c + sc * (len - 1) < 0 || a.c + sc * (len - 1) >= g.n)) len--;
        return { r: a.r, c: a.c, dr: sr, dc: sc, len };
    };
    const line = (s, color, extra) => {
        const x1 = s.c + 0.5, y1 = s.r + 0.5, x2 = s.c + s.dc * (s.len - 1) + 0.5, y2 = s.r + s.dr * (s.len - 1) + 0.5;
        return svgEl('line', { x1, y1, x2, y2, stroke: color, 'stroke-width': 0.78, 'stroke-linecap': 'round', ...(extra || {}) });
    };
    const letters = (g, s) => { let t = ''; for (let i = 0; i < s.len; i++) t += g.cells[s.r + s.dr * i][s.c + s.dc * i]; return t; };

    const gameView = () => {
        root.replaceChildren();
        const g = game;
        const wrap = el('div', 'ws-game');
        const top = el('div', 'ws-top');
        ui = {};
        ui.title = el('h2', 'ws-title', data.title || 'Филворд');
        ui.score = el('div', 'ws-score');
        top.append(ui.title, ui.score);
        ui.words = el('div', 'ws-words');
        g.words.slice().sort((a, b) => a.w.localeCompare(b.w, 'kk')).forEach(w => {
            const chip = el('span', 'ws-chip');
            chip.dataset.id = w.id;
            w.chip = chip;
            ui.words.append(chip);
        });
        ui.board = el('div', 'ws-board');
        ui.grid = el('div', 'ws-grid');
        ui.grid.style.setProperty('--n', g.n);
        ui.cells = [];
        for (let r = 0; r < g.n; r++) for (let c = 0; c < g.n; c++) {
            const d = el('span', 'ws-cell', g.cells[r][c]);
            ui.cells.push(d);
            ui.grid.append(d);
        }
        ui.svg = svgEl('svg', { class: 'ws-lines', viewBox: '0 0 ' + g.n + ' ' + g.n, 'aria-hidden': 'true' });
        ui.sel = svgEl('g', { class: 'ws-sel' });
        ui.found = svgEl('g', { class: 'ws-found' });
        ui.svg.append(ui.found, ui.sel);
        ui.board.append(ui.grid, ui.svg);
        const bar = el('div', 'ws-bar');
        ui.timer = el('div', 'ws-timer');
        ui.hint = btn('Көмек', 'gk-btn', () => hint(g));
        ui.quit = btn('Шығу', 'gk-btn danger', () => {
            GK.modal('Ойынды тоқтатасыз ба?', m => {
                m.body.append(el('p', '', 'Ойын барысы сақталмайды.'));
                m.foot.append(btn('Жалғастыру', 'gk-btn', m.close), btn('Иә, шығу', 'gk-btn danger', () => { m.close(); setupView(); }));
            });
        });
        bar.append(ui.timer, ui.hint, ui.quit);
        wrap.append(top, ui.words, ui.board, bar);
        root.append(wrap);
        paint(g);
        bindPointer(g);
        startTimer(g);
    };

    const paint = g => {
        ui.score.textContent = g.found + ' / ' + g.words.length;
        const clueMode = data.settings.show === 'clue';
        g.words.forEach(w => {
            const chip = w.chip;
            chip.classList.toggle('done', w.found);
            chip.style.setProperty('--c', w.color);
            if (w.found) chip.textContent = w.w;
            else if (clueMode) chip.textContent = w.clue ? w.clue + ' (' + w.len + ')' : w.len + ' әріп';
            else chip.textContent = w.w;
        });
    };

    const paintTimer = g => {
        const S = data.settings;
        const t = S.timer ? g.left : Math.round((Date.now() - g.started) / 1000);
        ui.timer.textContent = clock(t);
        ui.timer.classList.toggle('low', S.timer && g.left <= 10);
    };
    const startTimer = g => {
        stopTimer();
        paintTimer(g);
        timerId = setInterval(() => {
            if (!live(g) || g.over) return;
            if (data.settings.timer) {
                g.left--;
                if (g.left > 0 && g.left <= 10) A.tick();
                paintTimer(g);
                if (g.left <= 0) end(g, false);
            } else paintTimer(g);
        }, 1000);
    };

    const cellAt = (g, e) => {
        const b = ui.grid.getBoundingClientRect();
        const c = Math.min(g.n - 1, Math.max(0, Math.floor((e.clientX - b.left) / b.width * g.n)));
        const r = Math.min(g.n - 1, Math.max(0, Math.floor((e.clientY - b.top) / b.height * g.n)));
        return { r, c };
    };
    const showSel = (s, color) => { ui.sel.replaceChildren(); if (s) ui.sel.append(line(s, color || 'rgba(31,27,61,.35)')); };

    const bindPointer = g => {
        let start = null, anchor = null, drag = false;
        const grid = ui.board;
        grid.addEventListener('pointerdown', e => {
            if (!live(g) || g.over) return;
            e.preventDefault();
            const p = cellAt(g, e);
            if (anchor && (anchor.r !== p.r || anchor.c !== p.c)) {
                const s = snap(g, anchor, p);
                anchor = null;
                submit(g, s);
                return;
            }
            start = p;
            drag = true;
            grid.setPointerCapture(e.pointerId);
            A.pick();
            showSel(snap(g, start, start));
        });
        grid.addEventListener('pointermove', e => {
            if (!drag || !live(g)) return;
            showSel(snap(g, start, cellAt(g, e)));
        });
        const up = e => {
            if (!drag) return;
            drag = false;
            if (!live(g)) return;
            const p = cellAt(g, e);
            if (p.r === start.r && p.c === start.c) { anchor = start; showSel(snap(g, start, start)); return; }
            anchor = null;
            submit(g, snap(g, start, p));
        };
        grid.addEventListener('pointerup', up);
        grid.addEventListener('pointercancel', () => { drag = false; showSel(null); });
    };

    const submit = (g, s) => {
        if (g.over) return;
        if (s.len < 2) { showSel(null); return; }
        const t = letters(g, s), rev = [...t].reverse().join('');
        const w = g.words.find(x => !x.found && (x.w === t || x.w === rev));
        if (!w) {
            A.wrong();
            showSel(s, 'rgba(224,69,123,.55)');
            setTimeout(() => { if (live(g)) showSel(null); }, 350);
            return;
        }
        w.found = true;
        g.found++;
        const ln = line(s, w.color, { opacity: 0.8, class: 'ws-ln' });
        ui.found.append(ln);
        showSel(null);
        for (let i = 0; i < s.len; i++) ui.cells[(s.r + s.dr * i) * g.n + s.c + s.dc * i].classList.add('ok');
        w.chip.classList.add('pop');
        A.found();
        paint(g);
        if (g.found === g.words.length) end(g, true);
    };

    const hint = g => {
        if (g.over) return;
        const rest = g.words.filter(x => !x.found);
        if (!rest.length) return;
        const w = rest[Math.floor(Math.random() * rest.length)];
        if (!w.hinted) { w.hinted = true; g.hints++; }
        A.hint();
        const cell = ui.cells[w.r * g.n + w.c];
        cell.classList.add('hint');
        setTimeout(() => cell.classList.remove('hint'), 1800);
    };

    const confetti = () => {
        const colors = ['#ffd93d', '#e0457b', '#43c04a', '#2f9fd0', '#9b5de5', '#ff9f1c'];
        const box = ui.board;
        for (let k = 0; k < 44; k++) {
            const c = el('i', 'ws-conf');
            c.style.left = Math.random() * 100 + '%';
            c.style.background = colors[k % colors.length];
            c.style.animationDelay = Math.random() * 0.7 + 's';
            c.style.animationDuration = 1.6 + Math.random() * 1.2 + 's';
            c.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
            box.append(c);
            setTimeout(() => c.remove(), 3800);
        }
    };

    const end = (g, win) => {
        if (g.over) return;
        g.over = true;
        stopTimer();
        ui.hint.disabled = true;
        const per = 100 / g.words.length;
        const score = Math.round(g.words.reduce((s, w) => s + (w.found ? per * (w.hinted ? 0.5 : 1) : 0), 0));
        const secs = Math.round((Date.now() - g.started) / 1000);
        if (win) { A.win(); confetti(); }
        else {
            A.lose();
            g.words.filter(w => !w.found).forEach(w => ui.found.append(line({ r: w.r, c: w.c, dr: w.dr, dc: w.dc, len: w.len }, '#e0457b', { opacity: 0.55, 'stroke-dasharray': '0.25 0.25' })));
        }
        setTimeout(() => {
            if (!live(g)) return;
            GK.modal(win ? 'Барлық сөз табылды!' : 'Уақыт бітті', m => {
                m.body.append(el('div', 'ws-end-score', score + ' / 100'));
                m.body.append(el('p', 'gk-hint', 'Табылған сөздер: ' + g.found + ' / ' + g.words.length + ' · Уақыт: ' + clock(secs) + (g.hints ? ' · Көмек: ' + g.hints : '')));
                m.foot.append(btn('Құрастырушыға оралу', 'gk-btn', () => { m.close(); setupView(); }), btn('Қайта ойнау', 'gk-btn primary', () => { m.close(); startGame(); }));
            }, { hideClose: true });
        }, win ? 1400 : 2000);
    };

    setupView();
})();
