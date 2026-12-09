(() => {
    'use strict';
    const GK = window.GameKit;
    const { el, lsGet, lsSet, clock, shuffle, toast, btn } = GK;
    const root = document.getElementById('ojRoot');
    const KEY = 'ustazium-owljump-data';
    const KSOUND = 'ustazium-game-sound';
    const KAI = 'ustazium-owljump-ai-next';
    const MAXQ = 30, MINQ = 3;
    const LETTERS = ['A', 'B', 'C', 'D'];
    const DEF = { lives: true, livesN: 5, timer: true, sec: 20, shuffle: true, pool: 0 };
    const SAMPLE = [
        { text: '2 + 3 = ?', options: ['5', '4', '6', '7'], correctIndex: 0 },
        { text: 'Бір сағатта неше минут бар?', options: ['30', '60', '90', '100'], correctIndex: 1 },
        { text: 'Қазақстанның астанасы қай қала?', options: ['Алматы', 'Шымкент', 'Астана', 'Қарағанды'], correctIndex: 2 },
        { text: 'Қазақстанның ұлттық валютасы қалай аталады?', options: ['Рубль', 'Теңге', 'Сом', 'Доллар'], correctIndex: 1 },
        { text: 'Қалыпты қысымда су неше градуста қайнайды?', options: ['50 °C', '80 °C', '100 °C', '120 °C'], correctIndex: 2 },
        { text: 'Күнге ең жақын планета қайсы?', options: ['Венера', 'Меркурий', 'Жер', 'Марс'], correctIndex: 1 }
    ];
    const OWL = '<svg viewBox="0 0 100 110" aria-hidden="true">' +
        '<g class="oj-wl"><ellipse cx="13" cy="68" rx="10" ry="22" fill="#7b3fc4" stroke="#1f1b3d" stroke-width="4"/></g>' +
        '<g class="oj-wr"><ellipse cx="87" cy="68" rx="10" ry="22" fill="#7b3fc4" stroke="#1f1b3d" stroke-width="4"/></g>' +
        '<ellipse cx="50" cy="66" rx="34" ry="36" fill="#9b5de5" stroke="#1f1b3d" stroke-width="4"/>' +
        '<ellipse cx="50" cy="76" rx="20" ry="22" fill="#fff4d6" stroke="#1f1b3d" stroke-width="3"/>' +
        '<g class="oj-eyes"><circle cx="36" cy="52" r="13" fill="#fff" stroke="#1f1b3d" stroke-width="4"/><circle cx="64" cy="52" r="13" fill="#fff" stroke="#1f1b3d" stroke-width="4"/>' +
        '<circle cx="37" cy="53" r="5" fill="#1f1b3d"/><circle cx="63" cy="53" r="5" fill="#1f1b3d"/></g>' +
        '<path d="M44 62 L56 62 L50 72 Z" fill="#ff9f1c" stroke="#1f1b3d" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M16 28 L50 12 L84 28 L50 42 Z" fill="#1f1b3d"/><rect x="34" y="34" width="32" height="8" rx="3" fill="#1f1b3d"/>' +
        '<path d="M84 28 L88 48" stroke="#ffd93d" stroke-width="4" stroke-linecap="round"/><circle cx="88" cy="50" r="4" fill="#ffd93d"/></svg>';
            const HEART = '<svg viewBox="0 0 28 26" class="oj-heart"><path d="M14 24C4 16 1 11 1 7.5 1 4 3.7 1.5 7 1.5c2.7 0 5 1.6 7 4.2 2-2.6 4.3-4.2 7-4.2 3.3 0 6 2.5 6 6 0 3.5-3 8.5-13 16.5z" fill="#e0457b" stroke="#1f1b3d" stroke-width="2.5" stroke-linejoin="round"/></svg>';

    const A = (() => {
        let c = null, nb = null;
        const ctx = () => { c = c || new (window.AudioContext || window.webkitAudioContext)(); if (c.state === 'suspended') c.resume(); return c; };
        const sweep = (f0, f1, dur, type, vol, at) => {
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
        const noise = (dur, freq, vol, at, q) => {
            if (!GK.sound.on) return;
            try {
                const x = ctx(), t = x.currentTime + (at || 0);
                if (!nb) { nb = x.createBuffer(1, x.sampleRate, x.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
                const s = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain();
                s.buffer = nb;
                f.type = 'bandpass';
                f.frequency.setValueAtTime(freq, t);
                f.frequency.exponentialRampToValueAtTime(Math.max(120, freq / 3), t + dur);
                f.Q.value = q || 0.8;
                g.gain.setValueAtTime(0.0001, t);
                g.gain.exponentialRampToValueAtTime(vol || 0.1, t + 0.02);
                g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
                s.connect(f).connect(g).connect(x.destination);
                s.start(t);
                s.stop(t + dur + 0.05);
            } catch { }
        };
        const bubbles = (n, at) => { for (let i = 0; i < n; i++) sweep(380 + Math.random() * 200, 900 + Math.random() * 500, 0.08, 'sine', 0.05, (at || 0) + i * 0.09 + Math.random() * 0.04); };
        return {
            pick: () => sweep(520, 640, 0.06, 'triangle', 0.06),
            jump: () => { sweep(260, 760, 0.22, 'sine', 0.16); sweep(600, 1500, 0.14, 'triangle', 0.04, 0.03); },
            flap: () => [0, 0.14, 0.28, 0.42].forEach(t => noise(0.1, 2400, 0.05, t, 1.2)),
            pass: () => { sweep(520, 1300, 0.25, 'triangle', 0.1); noise(0.35, 1800, 0.06); },
            land: () => { sweep(240, 90, 0.14, 'sine', 0.2); noise(0.1, 900, 0.07); },
            splash: () => { noise(0.45, 1800, 0.14, 0, 0.9); bubbles(3, 0.08); },
            right: () => { [659, 880, 1175].forEach((f, i) => sweep(f, f, 0.2, 'triangle', 0.12, i * 0.09)); sweep(2093, 2093, 0.25, 'sine', 0.03, 0.26); },
            wrong: () => { sweep(220, 110, 0.32, 'sawtooth', 0.08); sweep(165, 82, 0.4, 'square', 0.04, 0.12); },
            hit: () => sweep(160, 55, 0.2, 'sine', 0.22),
            win: () => { [523, 659, 784, 1047].forEach((f, i) => { sweep(f, f, 0.26, 'triangle', 0.14, i * 0.12); sweep(f * 2, f * 2, 0.2, 'sine', 0.03, i * 0.12); }); [1319, 1568, 2093].forEach((f, i) => sweep(f, f, 0.5, 'triangle', 0.1, 0.56 + i * 0.05)); },
            lose: () => { sweep(520, 70, 1, 'sawtooth', 0.07); noise(0.6, 1500, 0.12, 0.1); bubbles(6, 0.5); },
            crumble: () => { noise(0.5, 600, 0.16, 0, 0.7); sweep(320, 50, 0.5, 'sawtooth', 0.06); },
            whoosh: () => noise(0.7, 400, 0.1, 0, 0.5),
            tick: () => sweep(880, 880, 0.05, 'square', 0.04)
        };
    })();

    const normalize = raw => {
        const text = String(raw?.text ?? raw?.q ?? raw?.t ?? '').trim().slice(0, 300);
        const src = (raw?.options ?? raw?.o ?? []).map(x => String(x ?? '').trim().slice(0, 120));
        const c = Number(raw?.correctIndex ?? raw?.c);
        if (!text || src.length < 2 || src.length > 4 || !Number.isInteger(c) || c < 0 || c >= src.length || !src[c]) return null;
        const options = [], seen = new Set();
        let ci = -1;
        src.forEach((o, i) => {
            if (!o || seen.has(o.toLowerCase())) return;
            seen.add(o.toLowerCase());
            if (i === c) ci = options.length;
            options.push(o);
        });
        if (options.length < 2 || ci < 0) return null;
        return { text, options, correctIndex: ci };
    };

    let data = lsGet(KEY, { title: '', questions: [], settings: DEF });
    data.questions = (Array.isArray(data.questions) ? data.questions : []).map(normalize).filter(Boolean).slice(0, MAXQ);
    data.title = String(data.title || '').slice(0, 60);
    const clamp = (v, a, b, d) => { v = parseInt(v, 10); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
    const cleanSettings = s => ({
        lives: s?.lives !== false,
        livesN: clamp(s?.livesN, 1, 10, DEF.livesN),
        timer: s?.timer !== false,
        sec: clamp(s?.sec, 5, 120, DEF.sec),
        shuffle: s?.shuffle !== false,
        pool: clamp(s?.pool, 0, MAXQ, 0)
    });
    data.settings = cleanSettings(data.settings);
    GK.sound.on = lsGet(KSOUND, true) !== false;
    const save = () => lsSet(KEY, data);

    let game = null, editIndex = -1, timerId = 0, ui = {};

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
    const stopTimer = () => { if (timerId) clearInterval(timerId); timerId = 0; };

    const setupView = () => {
        stopTimer();
        if (game) game.dead = true;
        game = null;
        document.body.classList.remove('oj-playing');
        root.replaceChildren();
        const head = el('div', 'gk-hero');
        const ht = el('div', '');
        ht.append(el('h2', '', 'Үкі ұшады'), el('p', '', 'Үкі ұшып, дұрыс жауап жазылған қақпадан өтіп, ұясына жетеді.'));
        head.append(ht);

        const grid = el('div', 'gk-grid');
        const left = el('div', 'gk-col'), right = el('div', 'gk-col');

        const form = el('form', 'oj-form');
        const q = el('textarea', 'gk-input');
        q.id = 'ojQ';
        q.rows = 2;
        q.maxLength = 300;
        q.placeholder = 'Сұрақ мәтіні';
        form.append(q);
        const optBox = el('div', 'oj-optform');
        const opts = [0, 1, 2, 3].map(k => {
            const row = el('label', 'oj-optrow');
            const r = el('input');
            r.type = 'radio';
            r.name = 'ojCorrect';
            r.value = String(k);
            if (k === 0) r.checked = true;
            const t = el('input', 'gk-input');
            t.type = 'text';
            t.maxLength = 120;
            t.placeholder = LETTERS[k] + ' нұсқасы' + (k > 1 ? ' (міндетті емес)' : '');
            row.append(r, el('b', '', LETTERS[k]), t);
            optBox.append(row);
            return { r, t };
        });
        const status = el('div', 'gk-status');
        const addBtn = btn('Сұрақты қосу', 'gk-btn primary');
        addBtn.type = 'submit';
        const cancel = btn('Бас тарту', 'gk-btn hidden', () => resetForm());
        const row = el('div', 'gk-actions');
        row.append(addBtn, cancel);
        form.append(el('p', 'gk-hint', 'Дұрыс жауапты радио түймесімен белгілеңіз. Кемінде екі нұсқа керек. Ойында нұсқалар араласып шығады.'), optBox, row, status);

        const resetForm = () => {
            q.value = '';
            opts.forEach((o, k) => { o.t.value = ''; o.r.checked = k === 0; });
            editIndex = -1;
            addBtn.textContent = 'Сұрақты қосу';
            cancel.classList.add('hidden');
            status.textContent = '';
        };

        const listBox = el('div', 'oj-list');
        const counter = el('span', 'gk-count');
        let startBtn;
        const renderList = () => {
            listBox.replaceChildren();
            const n = data.questions.length;
            counter.textContent = n + ' / ' + MAXQ + (n < MINQ ? ' · кемінде ' + MINQ : '');
            if (startBtn) startBtn.disabled = n < MINQ;
            if (!n) listBox.append(el('p', 'gk-hint', 'Әзірге сұрақ жоқ. Қолмен қосыңыз, OiQor-дан сұраңыз немесе үлгі сұрақтарды жүктеңіз.'));
            data.questions.forEach((it, i) => {
                const item = el('article', 'oj-item');
                const top = el('div', 'oj-item-top');
                top.append(el('span', 'oj-lvl', String(i + 1)), el('b', 'oj-item-q', it.text));
                const ops = el('div', 'oj-item-ops');
                it.options.forEach((o, k) => ops.append(el('span', k === it.correctIndex ? 'ok' : '', LETTERS[k] + '. ' + o)));
                const tools = el('div', 'gk-actions');
                const up = btn('↑', 'gk-btn small', () => { if (i > 0) { [data.questions[i - 1], data.questions[i]] = [data.questions[i], data.questions[i - 1]]; save(); renderList(); } });
                const dn = btn('↓', 'gk-btn small', () => { if (i < n - 1) { [data.questions[i + 1], data.questions[i]] = [data.questions[i], data.questions[i + 1]]; save(); renderList(); } });
                up.disabled = i === 0;
                dn.disabled = i === n - 1;
                const ed = btn('Өңдеу', 'gk-btn small', () => {
                    editIndex = i;
                    q.value = it.text;
                    opts.forEach((o, k) => { o.t.value = it.options[k] || ''; o.r.checked = k === it.correctIndex; });
                    addBtn.textContent = 'Өзгерісті сақтау';
                    cancel.classList.remove('hidden');
                    q.focus();
                    q.scrollIntoView({ block: 'center', behavior: 'smooth' });
                });
                const del = btn('Өшіру', 'gk-btn small danger', () => { data.questions.splice(i, 1); if (editIndex === i) resetForm(); save(); renderList(); });
                tools.append(up, dn, ed, del);
                item.append(top, ops, tools);
                listBox.append(item);
            });
        };

        form.addEventListener('submit', e => {
            e.preventDefault();
            const checked = Number((opts.find(o => o.r.checked) || opts[0]).r.value);
            const raw = opts.map(o => o.t.value.trim());
            const item = raw[checked] ? normalize({ text: q.value, options: raw.filter(Boolean), correctIndex: raw.slice(0, checked).filter(Boolean).length }) : null;
            if (!item) { status.textContent = 'Сұрақты, кемінде екі әртүрлі нұсқаны және дұрыс жауапты толтырыңыз.'; status.dataset.kind = 'bad'; return; }
            if (editIndex >= 0) data.questions[editIndex] = item;
            else if (data.questions.length >= MAXQ) { status.textContent = 'Ең көбі ' + MAXQ + ' сұрақ.'; status.dataset.kind = 'bad'; return; }
            else data.questions.push(item);
            save();
            resetForm();
            renderList();
            q.focus();
        });

        const listHead = el('div', 'gk-row-between');
        listHead.append(el('h3', '', 'Сұрақтар'), counter);
        left.append(card('', form), card('', listHead, listBox));

        const aiTopic = input('ojTopic', 'Тақырып, мысалы: Қазақстан географиясы', 120);
        const aiGrade = input('ojGrade', 'Сынып', 30);
        const aiCount = el('input', 'gk-input');
        aiCount.type = 'number';
        aiCount.min = 3;
        aiCount.max = 10;
        aiCount.value = 6;
        aiCount.setAttribute('aria-label', 'Сұрақ саны');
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
            const room = MAXQ - data.questions.length;
            if (room <= 0) { aiStatus.textContent = 'Тізім толы (' + MAXQ + ').'; aiStatus.dataset.kind = 'bad'; return; }
            const count = Math.min(room, Math.min(10, Math.max(3, parseInt(aiCount.value, 10) || 6)));
            cd.busy = true;
            cd.start();
            aiBtn.disabled = true;
            aiLbl.textContent = 'OiQor ойлануда…';
            aiStatus.textContent = 'Сұрақтар жасалып жатыр…';
            aiStatus.dataset.kind = '';
            const messages = [
                { role: 'system', content: 'Сен тәжірибелі мұғалімсің. Тек JSON массивін қайтар. Әр элемент: {"q":"сұрақ","o":["A","B","C","D"],"c":дұрыс_индекс_0-3}. Нұсқалар төртеу, қысқа, бір-біріне ұқсамайтын, тек біреуі дұрыс. Тілі: тақырып қай тілде жазылса, сол тілде (әдепкі қазақша).' },
                { role: 'user', content: 'Тақырып: ' + topic + (aiGrade.value.trim() ? '\nСынып: ' + aiGrade.value.trim() : '') + '\nСұрақ саны: ' + count }
            ];
            let list = [];
            let limited = false;
            try {
                const text = await GK.askOiQor(messages, 1800);
                list = (GK.parseJson(text, '[', ']') || []).map(normalize).filter(Boolean).slice(0, count);
            } catch (err) { limited = !!err.limited; }
            cd.busy = false;
            if (!list.length) { aiStatus.textContent = limited ? 'OiQor қазір бос емес. Кейінірек қайталаңыз.' : 'OiQor жарамды сұрақ бере алмады. Тақырыпты нақтылаңыз.'; aiStatus.dataset.kind = 'bad'; }
            else {
                data.questions.push(...list);
                save();
                renderList();
                aiStatus.textContent = list.length + ' сұрақ қосылды. Дұрыс жауаптарды тексеріңіз.';
                aiStatus.dataset.kind = 'ok';
            }
            cd.paint();
        });
        const aiNote = el('p', 'gk-hint', 'Үкі ұшады қолданбасы Ustazium OiQor көмегімен жұмыс атқарады. Жауапты алған кезде қателіктер болмауын қадағалаңыз');
        const aiBtnRow = el('div', 'gk-actions');
        aiBtnRow.append(aiBtn);
        right.append(card('OiQor арқылы сұрақ жасау', fields, aiBtnRow, aiStatus, aiHint, aiNote));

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
                const arr = Array.isArray(json) ? json : json.questions;
                const good = (arr || []).map(normalize).filter(Boolean);
                if (!good.length) throw new Error('empty');
                const room = MAXQ - data.questions.length;
                data.questions.push(...good.slice(0, Math.max(0, room)));
                save();
                renderList();
                fileStatus.textContent = Math.min(room, good.length) + ' сұрақ қосылды' + (good.length > room ? ' (шектеу ' + MAXQ + ')' : '') + '.';
                fileStatus.dataset.kind = 'ok';
            } catch { fileStatus.textContent = 'Файлды оқу мүмкін болмады. JSON пішімін тексеріңіз.'; fileStatus.dataset.kind = 'bad'; }
            file.value = '';
        });
        const importBtn = btn('Импорт', 'gk-btn', () => file.click());
        const exportBtn = btn('JSON жүктеу', 'gk-btn', () => {
            if (!data.questions.length) { fileStatus.textContent = 'Алдымен сұрақ қосыңыз.'; fileStatus.dataset.kind = 'bad'; return; }
            GK.download('owljump-' + GK.stamp() + '.json', JSON.stringify({ format: 'ustazium-owljump', version: 1, questions: data.questions }, null, 2), 'application/json');
        });
        const sampleBtn = btn('Үлгі сұрақтар', 'gk-btn', () => {
            if (data.questions.length && !window.confirm('Қазіргі сұрақтар үлгімен ауыстырылады. Жалғастырасыз ба?')) return;
            data.questions = SAMPLE.map(x => ({ ...x, options: x.options.slice() }));
            save();
            resetForm();
            renderList();
        });
        const clearBtn = btn('Тазалау', 'gk-btn danger', () => {
            if (!data.questions.length || !window.confirm('Барлық сұрақ өшіріледі. Жалғастырасыз ба?')) return;
            data.questions = [];
            save();
            resetForm();
            renderList();
        });
        const fileRow = el('div', 'gk-actions');
        fileRow.append(importBtn, exportBtn, sampleBtn, clearBtn);
        right.append(card('Файл және үлгі', fileRow, fileStatus, file));

        const title = input('ojTitle', 'Ойын атауы, мысалы: 7А сынып, Тарих', 60);
        title.value = data.title;
        title.addEventListener('input', () => { data.title = title.value.trim(); save(); });
        const S = data.settings;
        const setBox = el('div', 'oj-set');
        const numInput = (v, a, b, on) => {
            const i = el('input', 'gk-input');
            i.type = 'number';
            i.min = a;
            i.max = b;
            i.value = v;
            i.addEventListener('change', () => { on(clamp(i.value, a, b, v)); i.value = on.last; save(); });
            return i;
        };
        const addSet = (label, checked, onCheck, inputEl) => {
            const l = el('label', '');
            if (onCheck) {
                const c = el('input');
                c.type = 'checkbox';
                c.checked = checked;
                c.addEventListener('change', () => { onCheck(c.checked); save(); if (inputEl) inputEl.disabled = !c.checked; });
                l.append(c);
                if (inputEl) inputEl.disabled = !checked;
            }
            l.append(document.createTextNode(label));
            setBox.append(l, inputEl || el('span'));
        };
        const bind = (key, a, b) => { const fn = v => { fn.last = v; S[key] = v; }; fn.last = S[key]; return numInput(S[key], a, b, fn); };
        addSet('Өмірлер', S.lives, v => { S.lives = v; }, bind('livesN', 1, 10));
        addSet('Сұраққа берілетін уақыт, сек', S.timer, v => { S.timer = v; }, bind('sec', 5, 120));
        addSet('Сұрақтар ретін араластыру', S.shuffle, v => { S.shuffle = v; });
        addSet('Ойынға алынатын сұрақ саны (0 — барлығы)', false, null, bind('pool', 0, MAXQ));
        const soundLabel = el('label', 'gk-check');
        const sc = el('input');
        sc.type = 'checkbox';
        sc.checked = GK.sound.on;
        sc.addEventListener('change', () => { GK.sound.on = sc.checked; lsSet(KSOUND, sc.checked); if (sc.checked) GK.sfx.pick(); });
        soundLabel.append(sc, document.createTextNode(' Дыбыс эффектілері'));
        startBtn = btn('Ойынды бастау', 'gk-go', () => startGame());
        right.append(card('Ойын', title, setBox, soundLabel), startBtn);

        grid.append(left, right);
        root.append(head, grid);
        renderList();
    };

    const startGame = () => {
        const S = data.settings;
        let qs = data.questions.map(x => ({ ...x, options: x.options.slice() }));
        if (qs.length < MINQ) { toast('Кемінде ' + MINQ + ' сұрақ керек'); return; }
        if (S.shuffle) qs = shuffle(qs);
        if (S.pool > 0 && S.pool < qs.length) qs = qs.slice(0, Math.max(MINQ, S.pool));
        game = { qs, n: qs.length, i: 0, cx: 0, ox: 0, oy: 0, k: 1, lives: S.lives ? S.livesN : Infinity, first: 0, clean: true, busy: false, over: false, dead: false, left: 0, started: Date.now(), pads: [], decor: [] };
        gameView();
    };

    const D = 250, GAP = 225, TILT = 60, HOVER = 64;
    const TREE = '<svg viewBox="0 0 100 140"><rect x="43" y="96" width="14" height="40" rx="4" fill="#8b5a2b" stroke="#1f1b3d" stroke-width="4"/><path d="M50 6L88 62H12Z" fill="#3fae4a" stroke="#1f1b3d" stroke-width="4" stroke-linejoin="round"/><path d="M50 36L94 98H6Z" fill="#35a043" stroke="#1f1b3d" stroke-width="4" stroke-linejoin="round"/></svg>';
    const BUSH = '<svg viewBox="0 0 120 70"><circle cx="34" cy="42" r="26" fill="#5cc654" stroke="#1f1b3d" stroke-width="4"/><circle cx="68" cy="34" r="30" fill="#4dbb4a" stroke="#1f1b3d" stroke-width="4"/><circle cx="94" cy="46" r="20" fill="#5cc654" stroke="#1f1b3d" stroke-width="4"/><circle cx="52" cy="26" r="5" fill="#ff8fb8"/><circle cx="84" cy="36" r="5" fill="#ffd93d"/></svg>';
    const YURT = '<svg viewBox="0 0 160 130"><path d="M80 8C50 30 20 50 18 62H142C140 50 110 30 80 8Z" fill="#fff4d6" stroke="#1f1b3d" stroke-width="4" stroke-linejoin="round"/><rect x="18" y="62" width="124" height="56" rx="6" fill="#ffe7a3" stroke="#1f1b3d" stroke-width="4"/><path d="M62 118V84Q80 70 98 84V118Z" fill="#c8662b" stroke="#1f1b3d" stroke-width="4"/><path d="M18 74H142" stroke="#e0457b" stroke-width="6"/><path d="M80 8V0" stroke="#1f1b3d" stroke-width="4" stroke-linecap="round"/></svg>';
    const ROCK = '<svg viewBox="0 0 90 56"><path d="M6 52L18 20L40 6L66 14L84 52Z" fill="#a6aed1" stroke="#1f1b3d" stroke-width="4" stroke-linejoin="round"/><path d="M40 6L48 30L66 14" fill="none" stroke="#1f1b3d" stroke-width="3"/></svg>';
    const NEST = '<svg viewBox="0 0 200 260"><rect x="88" y="120" width="26" height="136" rx="8" fill="#8b5a2b" stroke="#1f1b3d" stroke-width="5"/><circle cx="100" cy="76" r="62" fill="#45b34f" stroke="#1f1b3d" stroke-width="5"/><circle cx="52" cy="104" r="42" fill="#3fae4a" stroke="#1f1b3d" stroke-width="5"/><circle cx="150" cy="104" r="42" fill="#3fae4a" stroke="#1f1b3d" stroke-width="5"/><ellipse cx="100" cy="132" rx="52" ry="22" fill="#b5834a" stroke="#1f1b3d" stroke-width="5"/><path d="M62 128Q100 150 138 128" fill="none" stroke="#1f1b3d" stroke-width="4"/></svg>';
    const DECOR = [TREE, BUSH, YURT, ROCK, TREE];
    const live = g => game === g && !g.dead;
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const scr = node => {
        const a = node.getBoundingClientRect(), b = ui.stage.getBoundingClientRect();
        return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 };
    };
    const fx = (cls, pt, life) => {
        const n = el('div', cls);
        n.style.left = pt.x + 'px';
        n.style.top = pt.y + 'px';
        ui.stage.append(n);
        setTimeout(() => n.remove(), life || 900);
        return n;
    };
    const sparkle = pt => {
        for (let k = 0; k < 9; k++) {
            const s = fx('oj-spark', pt, 900);
            const ang = (Math.PI * 2 * k) / 9;
            s.style.setProperty('--dx', Math.cos(ang) * (36 + Math.random() * 24) + 'px');
            s.style.setProperty('--dy', Math.sin(ang) * (30 + Math.random() * 24) + 'px');
        }
    };
    const debris = pt => {
        for (let k = 0; k < 10; k++) {
            const d = fx('oj-drop', pt, 800);
            const ang = Math.random() * Math.PI * 2;
            d.style.setProperty('--dx', Math.cos(ang) * (30 + Math.random() * 50) + 'px');
            d.style.setProperty('--dy', Math.sin(ang) * (20 + Math.random() * 40) + 'px');
        }
    };
    const floatText = (pt, text) => { const t = fx('oj-float', { x: pt.x, y: pt.y - 60 }, 1300); t.textContent = text; };
    const confetti = () => {
        const colors = ['#ffd93d', '#e0457b', '#43c04a', '#2f9fd0', '#9b5de5', '#ff9f1c'];
        for (let k = 0; k < 48; k++) {
            const c = el('i', 'oj-conf');
            c.style.left = Math.random() * 100 + '%';
            c.style.background = colors[k % colors.length];
            c.style.animationDelay = Math.random() * 0.8 + 's';
            c.style.animationDuration = 1.8 + Math.random() * 1.4 + 's';
            c.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
            ui.stage.append(c);
            setTimeout(() => c.remove(), 4200);
        }
    };

    const camera = (g, ms) => {
        ui.world.style.transitionDuration = (ms === undefined ? 1000 : ms) + 'ms';
        ui.world.style.transform = 'scale(' + g.k + ') rotateX(' + TILT + 'deg) translate3d(' + (-g.cx) + 'px,' + (-g.oy) + 'px,0)';
        ui.stage.style.setProperty('--prog', Math.min(1, g.i / g.n));
        ui.hills.style.transform = 'translateX(' + (-g.i * 40) + 'px)';
        ui.clouds.style.transform = 'translateX(' + (-g.i * 70) + 'px)';
    };
    const owlT = (x, y, z) => 'translate3d(' + (x - 42) + 'px,' + (y - 92) + 'px,' + (z + HOVER) + 'px) rotateX(-' + TILT + 'deg)';
    const shT = (x, y) => 'translate3d(' + (x - 36) + 'px,' + (y - 12) + 'px,1px)';
    const setOwl = (g, x, y) => { g.ox = x; g.oy = y; ui.owl.style.transform = owlT(x, y, 0); ui.shadow.style.transform = shT(x, y); };
    const fly = async (g, pts, ms) => {
        const kf = pts.map((p, i) => ({ transform: owlT(p.x, p.y, p.z || 0), offset: i / (pts.length - 1) }));
        const sk = pts.map((p, i) => ({ transform: shT(p.x, p.y), offset: i / (pts.length - 1) }));
        ui.owl.classList.add('fly');
        ui.shadow.animate(sk, { duration: ms, easing: 'ease-in-out' });
        await ui.owl.animate(kf, { duration: ms, easing: 'ease-in-out' }).finished.catch(() => { });
        if (!live(g)) return;
        const e = pts[pts.length - 1];
        setOwl(g, e.x, e.y);
        ui.owl.classList.remove('fly');
    };

    const gT = (x, y, z) => 'translate3d(' + x + 'px,' + y + 'px,' + (z || 0) + 'px)';
    const mkGate = (x, y, text, fin) => {
        const w = el('div', 'gt' + (fin ? ' fin' : ''));
        w.style.transform = gT(x, y);
        w.innerHTML = '<i class="gt-sh"></i><div class="gt-up">' + (fin ? NEST : '<div class="gt-arch"><i class="gt-orn"></i></div>') + '</div>';
        let sign = null;
        if (text !== null) {
            sign = el('button', 'gt-sign' + (text.length > 34 ? ' long' : ''));
            sign.type = 'button';
            sign.append(el('span', '', text));
            w.querySelector('.gt-up').append(sign);
        }
        ui.world.append(w);
        return { w, up: w.querySelector('.gt-up'), sign, x, y };
    };
    const rise = (p, delay) => p.w.animate([{ transform: gT(p.x, p.y, -260), opacity: 0 }, { transform: gT(p.x, p.y, 0), opacity: 1 }], { duration: 700, delay: delay || 0, easing: 'cubic-bezier(.2,1.2,.4,1)', fill: 'backwards' });
    const smash = (p, ms) => {
        const base = 'translate(-50%,-100%) ';
        p.up.animate([{ transform: base + 'rotateX(-' + TILT + 'deg)', opacity: 1 }, { transform: base + 'rotateX(-150deg) rotateZ(' + (Math.random() > .5 ? 14 : -14) + 'deg)', opacity: 0 }], { duration: ms || 800, easing: 'ease-in', fill: 'forwards' }).finished.then(() => p.w.remove()).catch(() => { });
    };
    const scatter = (g, y) => {
        for (let s = -1; s <= 1; s += 2) {
            const d = el('div', 'dc');
            const x = g.cx + s * (430 + Math.random() * 330);
            const yy = y + Math.random() * 150 - 60;
            d.style.transform = gT(x, yy);
            const up = el('div', 'dc-up');
            up.innerHTML = DECOR[Math.floor(Math.random() * DECOR.length)];
            up.style.setProperty('--dw', (110 + Math.random() * 70) + 'px');
            d.append(up);
            ui.world.append(d);
            g.decor.push({ d, y: yy });
        }
        g.decor = g.decor.filter(o => { if (o.y > g.oy + 900) { o.d.remove(); return false; } return true; });
    };

    const gameView = () => {
        document.body.classList.add('oj-playing');
        root.replaceChildren();
        const wrap = el('div', 'oj-game');
        const stage = el('div', 'oj-stage');
        ui = { stage };
        const bg = el('div', 'oj-sky');
        bg.innerHTML = '<div class="oj-sun"></div><div class="oj-clouds"><i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i></div><div class="oj-hills"><svg viewBox="0 0 1600 220" preserveAspectRatio="none"><path d="M0 220V150L120 80L230 140L360 40L500 150L620 100L760 160L900 60L1040 150L1180 90L1320 150L1460 70L1600 140V220Z" fill="#8fa4d8"/><path d="M360 40L330 82L360 74L388 90Z M900 60L872 100L900 92L930 108Z M1460 70L1434 104L1460 98L1486 110Z" fill="#fff"/><path d="M0 220V170L180 120L340 170L520 110L720 175L940 125L1160 175L1380 120L1600 170V220Z" fill="#6fbf6a"/></svg></div><div class="oj-bird b1"></div><div class="oj-bird b2"></div><div class="oj-meadow"></div>';
        ui.clouds = bg.querySelector('.oj-clouds');
        ui.hills = bg.querySelector('.oj-hills');
        ui.view = el('div', 'oj-view');
        ui.world = el('div', 'oj-world');
        ui.world.innerHTML = '<div class="oj-ground"></div>';
        ui.view.append(ui.world);
        ui.q = el('div', 'oj-q');
        ui.lives = el('div', 'oj-hud oj-lives');
        ui.prog = el('div', 'oj-hud oj-prog');
        ui.timer = el('div', 'oj-hud oj-timer');
        ui.tbar = el('div', 'oj-tbar');
        ui.tfill = el('i', '');
        ui.tbar.append(ui.tfill);
        ui.quit = btn('Шығу', 'gk-btn danger oj-hud oj-quit', () => {
            GK.modal('Ойынды тоқтатасыз ба?', m => {
                m.body.append(el('p', '', 'Ойын барысы сақталмайды.'));
                m.foot.append(btn('Жалғастыру', 'gk-btn', m.close), btn('Иә, шығу', 'gk-btn danger', () => { m.close(); setupView(); }));
            });
        });
        ui.shadow = el('div', 'oj-shadow');
        ui.owl = el('div', 'oj-owl o3');
        ui.owl.innerHTML = OWL;
        ui.world.append(ui.shadow, ui.owl);
        stage.append(bg, ui.view, ui.q, ui.lives, ui.prog, ui.timer, ui.tbar, ui.quit);
        wrap.append(stage);
        root.append(wrap);
        if (!data.settings.timer) { ui.timer.style.display = 'none'; ui.tbar.style.display = 'none'; }
        const g = game;
        g.k = Math.min(1, Math.max(0.55, stage.clientWidth / 1000));
        stage.style.setProperty('--sf', Math.round(19 + (1 - g.k) * 16) + 'px');
        setOwl(g, 0, 0);
        camera(g, 0);
        paintLives();
        showQuestion(g);
    };

    const paintLives = hit => {
        ui.lives.replaceChildren();
        if (game.lives === Infinity) return;
        const total = data.settings.livesN;
        for (let k = 0; k < total; k++) {
            const h = el('span', '');
            h.innerHTML = HEART;
            if (k >= game.lives) h.firstChild.classList.add('lost');
            if (hit && k === game.lives) h.firstChild.classList.add('hit');
            ui.lives.append(h);
        }
    };

    const showQuestion = g => {
        const it = g.qs[g.i];
        g.busy = false;
        g.clean = true;
        ui.q.classList.remove('in');
        void ui.q.offsetWidth;
        ui.q.textContent = it.text;
        ui.q.classList.add('in');
        ui.prog.textContent = (g.i + 1) + ' / ' + g.n;
        const order = shuffle(it.options.map((o, k) => ({ o, ok: k === it.correctIndex })));
        const m = order.length;
        const gap = Math.min(GAP, (ui.stage.clientWidth / g.k - 200) / Math.max(1, m - 1));
        ui.stage.style.setProperty('--gw', Math.max(84, Math.min(196, gap - 12)) + 'px');
        const y = g.oy - D;
        g.pads = order.map((pd, k) => {
            const p = mkGate(g.cx + (k - (m - 1) / 2) * gap, y, pd.o);
            p.ok = pd.ok;
            p.gone = false;
            p.sign.addEventListener('click', () => choose(k));
            rise(p, k * 90);
            return p;
        });
        scatter(g, y);
        startTimer(g);
    };

    const paintTimer = g => {
        ui.timer.textContent = clock(g.left);
        ui.timer.classList.toggle('low', g.left <= 5);
        ui.tfill.style.width = Math.max(0, g.left / data.settings.sec * 100) + '%';
        ui.tfill.classList.toggle('low', g.left <= 5);
    };
    const startTimer = g => {
        stopTimer();
        if (!data.settings.timer) return;
        g.left = data.settings.sec;
        paintTimer(g);
        timerId = setInterval(() => {
            if (!live(g) || g.busy || g.over) return;
            g.left--;
            paintTimer(g);
            if (g.left > 0 && g.left <= 5) A.tick();
            if (g.left <= 0) timeout(g);
        }, 1000);
    };

    const shake = () => { ui.view.classList.remove('shake'); void ui.view.offsetWidth; ui.view.classList.add('shake'); };
    const hurt = () => { ui.owl.classList.remove('hurt'); void ui.owl.offsetWidth; ui.owl.classList.add('hurt'); };
    const loseLife = g => {
        g.clean = false;
        if (g.lives !== Infinity) g.lives--;
        paintLives(true);
        shake();
        hurt();
        A.hit();
        return g.lives <= 0;
    };

    const timeout = async g => {
        if (g.busy || g.over) return;
        g.busy = true;
        A.wrong();
        toast('Уақыт бітті');
        if (loseLife(g)) { await wait(500); if (live(g)) await crash(g); return; }
        g.busy = false;
        g.left = data.settings.sec;
        paintTimer(g);
    };

    const choose = async k => {
        const g = game;
        if (!g || g.busy || g.over) return;
        const p = g.pads[k];
        if (!p || p.gone) return;
        g.busy = true;
        A.pick();
        if (p.ok) {
            stopTimer();
            await correct(g, p);
            return;
        }
        p.gone = true;
        p.sign.classList.add('lock', 'bad');
        debris(scr(p.sign));
        A.crumble();
        A.wrong();
        await wait(220);
        smash(p, 900);
        if (loseLife(g)) { await wait(600); if (live(g)) await crash(g); return; }
        g.busy = false;
        if (data.settings.timer) { g.left = data.settings.sec; paintTimer(g); }
    };

    const correct = async (g, p) => {
        const wasClean = g.clean;
        if (wasClean) g.first++;
        const gain = Math.round(100 / g.n);
        p.sign.classList.add('ok');
        A.flap();
        const ex = p.x, ey = p.y - 70;
        const mid = { x: (g.ox + ex) / 2, y: (g.oy + p.y) / 2 + 40, z: 50 };
        const t = fly(g, [{ x: g.ox, y: g.oy, z: 0 }, mid, { x: ex, y: p.y + 6, z: 24 }, { x: ex, y: ey, z: 24 }], 1300);
        await wait(760);
        if (live(g)) { A.pass(); const pt = scr(p.sign); sparkle(pt); if (wasClean) floatText(pt, '+' + gain); A.right(); p.up.classList.add('lit'); }
        await t;
        if (!live(g)) return;
        g.pads.forEach(x => { if (x !== p && !x.gone) smash(x, 800); });
        g.cx = p.x;
        g.i++;
        smash(p, 900);
        await wait(200);
        if (!live(g)) return;
        A.whoosh();
        camera(g);
        if (g.i >= g.n) {
            const fin = mkGate(g.cx, g.oy - D, null, true);
            rise(fin, 300);
            scatter(g, g.oy - D);
            await wait(1300);
            if (!live(g)) return;
            A.flap();
            await fly(g, [{ x: g.ox, y: g.oy, z: 0 }, { x: g.cx, y: g.oy - D / 2, z: 90 }, { x: g.cx, y: fin.y + 8, z: 150 }], 1200);
            if (!live(g)) return;
            A.land();
            ui.owl.classList.add('happy');
            confetti();
            A.win();
            await wait(1600);
            if (live(g)) finish(g, true);
            return;
        }
        await wait(1000);
        if (!live(g)) return;
        showQuestion(g);
    };

    const crash = async g => {
        g.over = true;
        stopTimer();
        A.lose();
        A.crumble();
        ui.shadow.style.opacity = '0.5';
        const x = g.ox, y = g.oy;
        await ui.owl.animate([{ transform: owlT(x, y, 0), opacity: 1 }, { transform: owlT(x, y + 20, -HOVER + 8) + ' rotateZ(80deg)', opacity: 1, offset: .75 }, { transform: owlT(x, y + 20, -HOVER + 8) + ' rotateZ(90deg)', opacity: .9 }], { duration: 900, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => { });
        debris(scr(ui.shadow));
        await wait(500);
        if (live(g)) finish(g, false);
    };

    const finish = (g, win) => {
        g.over = true;
        stopTimer();
        const it = g.qs[Math.min(g.i, g.n - 1)];
        const score = Math.round(g.first * 100 / g.n);
        const secs = Math.round((Date.now() - g.started) / 1000);
        GK.modal(win ? 'Үкі ұясына жетті!' : 'Үкі құлады', m => {
            m.body.append(el('div', 'oj-end-score', score + ' / 100'));
            m.body.append(el('p', 'gk-hint', 'Бірінші талпыныста дұрыс жауап: ' + g.first + ' / ' + g.n + ' · Уақыт: ' + clock(secs)));
            if (g.lives !== Infinity && win) m.body.append(el('p', 'gk-hint', 'Қалған өмірлер: ' + g.lives));
            if (!win) m.body.append(el('p', '', 'Дұрыс жауап: ' + it.options[it.correctIndex]));
            m.foot.append(btn('Құрастырушыға оралу', 'gk-btn', () => { m.close(); setupView(); }), btn('Қайта ойнау', 'gk-btn primary', () => { m.close(); startGame(); }));
        }, { hideClose: true });
    };

    document.addEventListener('keydown', e => {
        if (!game || game.over || game.busy || document.querySelector('.gk-modal-back')) return;
        if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) return;
        const idx = '1234'.indexOf(e.key);
        if (idx >= 0 && idx < game.pads.length) choose(idx);
    });

    setupView();
})();
