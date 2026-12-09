(() => {
    'use strict';
    const GK = window.GameKit;
    const { el, lsGet, lsSet, clock, shuffle, toast, btn } = GK;
    const root = document.getElementById('mlRoot');
    const KEY = 'ustazium-million-data';
    const KSOUND = 'ustazium-game-sound';
    const KAI = 'ustazium-million-ai-next';

    const MAXQ = 15, MINQ = 5;
    const LETTERS = ['A', 'B', 'C', 'D'];
    const SAMPLE = [
        { text: '2 + 3 = ?', options: ['4', '5', '6', '7'], correctIndex: 1, explanation: '' },
        { text: 'Бір сағатта неше минут бар?', options: ['30', '60', '90', '100'], correctIndex: 1, explanation: '' },
        { text: 'Қазақстанның астанасы қай қала?', options: ['Алматы', 'Шымкент', 'Астана', 'Қарағанды'], correctIndex: 2, explanation: '' },
        { text: 'Қазақстанның ұлттық валютасы қалай аталады?', options: ['Рубль', 'Теңге', 'Сом', 'Доллар'], correctIndex: 1, explanation: '' },
        { text: 'Қалыпты қысымда су неше градуста қайнайды?', options: ['50 °C', '80 °C', '100 °C', '120 °C'], correctIndex: 2, explanation: '' },
        { text: 'Күнге ең жақын планета қайсы?', options: ['Венера', 'Меркурий', 'Жер', 'Марс'], correctIndex: 1, explanation: '' }
    ];

    const normalize = raw => {
        const text = String(raw?.text ?? raw?.q ?? raw?.t ?? '').trim().slice(0, 300);
        const options = (raw?.options ?? raw?.o ?? []).map(x => String(x ?? '').trim().slice(0, 180));
        const c = Number(raw?.correctIndex ?? raw?.c);
        if (!text || options.length !== 4 || options.some(x => !x) || new Set(options.map(x => x.toLowerCase())).size !== 4 || !Number.isInteger(c) || c < 0 || c > 3) return null;
        return { text, options, correctIndex: c, explanation: String(raw?.explanation ?? raw?.e ?? '').trim().slice(0, 300) };
    };

    let data = lsGet(KEY, { title: '', questions: [] });
    data.questions = (Array.isArray(data.questions) ? data.questions : []).map(normalize).filter(Boolean).slice(0, MAXQ);
    data.title = String(data.title || '').slice(0, 60);
    GK.sound.on = lsGet(KSOUND, true) !== false;
    const save = () => lsSet(KEY, data);
    const money = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ұпай';
    const ladder = n => Array.from({ length: n }, (_, i) => (i + 1) * 100);
    const safeSet = n => Array.from({ length: n }, (_, i) => i).filter(i => (i + 1) % 5 === 0 && i < n - 1);

    let game = null;
    let editIndex = -1;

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
        game = null;
        document.body.classList.remove('ml-playing');
        root.replaceChildren();
        const head = el('div', 'gk-hero');
        const ht = el('div', '');
        ht.append(el('h2', '', 'Миллион баспалдағы'), el('p', '', 'Сұрақтарды жеңілден қиынға қарай орналастырыңыз: оқушы баспалдақпен көтеріліп, ұпай жинайды.'));
        head.append(ht);

        const grid = el('div', 'gk-grid');
        const left = el('div', 'gk-col'), right = el('div', 'gk-col');

        const form = el('form', 'ml-form');
        const q = el('textarea', 'gk-input');
        q.id = 'mlQ';
        q.rows = 2;
        q.maxLength = 300;
        q.placeholder = 'Сұрақ мәтіні';
        form.append(q);
        const optBox = el('div', 'ml-optform');
        const opts = [0, 1, 2, 3].map(k => {
            const row = el('label', 'ml-optrow');
            const r = el('input');
            r.type = 'radio';
            r.name = 'mlCorrect';
            r.value = String(k);
            if (k === 0) r.checked = true;
            const t = el('input', 'gk-input');
            t.type = 'text';
            t.maxLength = 180;
            t.placeholder = LETTERS[k] + ' нұсқасы';
            t.dataset.k = k;
            row.append(r, el('b', '', LETTERS[k]), t);
            optBox.append(row);
            return { r, t };
        });
        const expl = el('input', 'gk-input');
        expl.type = 'text';
        expl.maxLength = 300;
        expl.placeholder = 'Түсіндірме (міндетті емес)';
        const status = el('div', 'gk-status');
        const addBtn = btn('Сұрақты қосу', 'gk-btn primary');
        addBtn.type = 'submit';
        const cancel = btn('Бас тарту', 'gk-btn hidden', () => resetForm());
        const row = el('div', 'gk-actions');
        row.append(addBtn, cancel);
        form.append(el('p', 'gk-hint', 'Дұрыс жауапты радио түймесімен белгілеңіз.'), optBox, expl, row, status);

        const resetForm = () => {
            q.value = '';
            opts.forEach((o, k) => { o.t.value = ''; o.r.checked = k === 0; });
            expl.value = '';
            editIndex = -1;
            addBtn.textContent = 'Сұрақты қосу';
            cancel.classList.add('hidden');
            status.textContent = '';
        };

        const listBox = el('div', 'ml-list');
        const counter = el('span', 'gk-count');

        const renderList = () => {
            listBox.replaceChildren();
            const n = data.questions.length;
            counter.textContent = n + ' / ' + MAXQ + (n < MINQ ? ' · кемінде ' + MINQ : '');
            startBtn.disabled = n < MINQ;
            const pr = ladder(Math.max(n, 1));
            if (!n) listBox.append(el('p', 'gk-hint', 'Әзірге сұрақ жоқ. Қолмен қосыңыз, OiQor-дан сұраңыз немесе үлгі сұрақтарды жүктеңіз.'));
            data.questions.forEach((it, i) => {
                const item = el('article', 'ml-item');
                const top = el('div', 'ml-item-top');
                top.append(el('span', 'ml-lvl', String(i + 1)), el('b', 'ml-item-q', it.text), el('span', 'ml-prize', money(pr[i])));
                const ops = el('div', 'ml-item-ops');
                it.options.forEach((o, k) => ops.append(el('span', k === it.correctIndex ? 'ok' : '', LETTERS[k] + '. ' + o)));
                const tools = el('div', 'gk-actions');
                const up = btn('↑', 'gk-btn small', () => { if (i > 0) { [data.questions[i - 1], data.questions[i]] = [data.questions[i], data.questions[i - 1]]; save(); renderList(); } });
                const dn = btn('↓', 'gk-btn small', () => { if (i < n - 1) { [data.questions[i + 1], data.questions[i]] = [data.questions[i], data.questions[i + 1]]; save(); renderList(); } });
                up.disabled = i === 0;
                dn.disabled = i === n - 1;
                const ed = btn('Өңдеу', 'gk-btn small', () => {
                    editIndex = i;
                    q.value = it.text;
                    opts.forEach((o, k) => { o.t.value = it.options[k]; o.r.checked = k === it.correctIndex; });
                    expl.value = it.explanation || '';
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
            const item = normalize({ text: q.value, options: opts.map(o => o.t.value), correctIndex: Number((opts.find(o => o.r.checked) || opts[0]).r.value), explanation: expl.value });
            if (!item) { status.textContent = 'Сұрақ пен төрт әртүрлі жауап нұсқасын толтырыңыз.'; status.dataset.kind = 'bad'; return; }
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

        const aiTopic = input('mlTopic', 'Тақырып, мысалы: Қазақстан географиясы', 120);
        const aiGrade = input('mlGrade', 'Сынып', 30);
        const aiCount = el('input', 'gk-input');
        aiCount.type = 'number';
        aiCount.min = 3;
        aiCount.max = 8;
        aiCount.value = 5;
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
            const count = Math.min(room, Math.min(8, Math.max(3, parseInt(aiCount.value, 10) || 5)));
            cd.busy = true;
            cd.start();
            aiBtn.disabled = true;
            aiLbl.textContent = 'OiQor ойлануда…';
            aiStatus.textContent = 'Сұрақтар жасалып жатыр…';
            aiStatus.dataset.kind = '';
            const messages = [
                { role: 'system', content: 'Сен тәжірибелі мұғалімсің. Тек JSON массивін қайтар. Әр элемент: {"q":"сұрақ","o":["A","B","C","D"],"c":дұрыс_индекс_0-3,"e":"қысқа түсіндірме"}. Сұрақтар қиындығы біртіндеп өсуі керек: біріншісі өте жеңіл, соңғысы ең қиын. Нұсқалар төртеу, бір-біріне ұқсамайтын, тек біреуі дұрыс. Тілі: тақырып қай тілде жазылса, сол тілде (әдепкі қазақша).' },
                { role: 'user', content: 'Тақырып: ' + topic + (aiGrade.value.trim() ? '\nСынып: ' + aiGrade.value.trim() : '') + '\nСұрақ саны: ' + count }
            ];
            let list = [];
            let limited = false;
            try {
                const text = await GK.askOiQor(messages, 1800);
                list = (GK.parseJson(text, '[', ']') || []).map(normalize).filter(Boolean).slice(0, count);
            } catch (err) { limited = !!err.limited; }
            list = list.map(it => {
                const order = shuffle([0, 1, 2, 3]);
                return { ...it, options: order.map(i => it.options[i]), correctIndex: order.indexOf(it.correctIndex) };
            });
            cd.busy = false;
            if (!list.length) { aiStatus.textContent = limited ? 'OiQor қазір бос емес. Кейінірек қайталаңыз.' : 'OiQor жарамды сұрақ бере алмады. Тақырыпты нақтылаңыз.'; aiStatus.dataset.kind = 'bad'; }
            else {
                data.questions.push(...list);
                save();
                renderList();
                aiStatus.textContent = list.length + ' сұрақ қосылды. Дұрыс жауаптарды және ретін тексеріңіз.';
                aiStatus.dataset.kind = 'ok';
            }
            cd.paint();
        });
        const aiNote = el('p', 'gk-hint', 'Миллион баспалдағы қолданбасы Ustazium OiQor көмегімен жұмыс атқарады. Жауапты алған кезде қателіктер болмауын қадағалаңыз');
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
            GK.download('million-' + GK.stamp() + '.json', JSON.stringify({ format: 'ustazium-million', version: 1, questions: data.questions }, null, 2), 'application/json');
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

        const title = input('mlTitle', 'Ойын атауы, мысалы: 7А сынып, Тарих', 60);
        title.value = data.title;
        title.addEventListener('input', () => { data.title = title.value.trim(); save(); });
        const soundLabel = el('label', 'gk-check');
        const sc = el('input');
        sc.type = 'checkbox';
        sc.checked = GK.sound.on;
        sc.addEventListener('change', () => { GK.sound.on = sc.checked; lsSet(KSOUND, sc.checked); if (sc.checked) GK.sfx.pick(); });
        soundLabel.append(sc, document.createTextNode(' Дыбыс эффектілері'));
        const startBtn = btn('Ойынды бастау', 'gk-go', () => startGame());
        right.append(card('Ойын', title, soundLabel), startBtn);

        grid.append(left, right);
        root.append(head, grid);
        renderList();
    };

    const startGame = () => {
        const qs = data.questions.map(x => ({ ...x, options: x.options.slice() }));
        if (qs.length < MINQ) { toast('Кемінде ' + MINQ + ' сұрақ керек'); return; }
        game = { qs, n: qs.length, prizes: ladder(qs.length), safe: safeSet(qs.length), i: 0, used: { fifty: false, friend: false }, hidden: [], sel: null, locked: false, over: false };
        gameView();
    };

    const winnings = () => {
        const s = game.safe.filter(x => x < game.i).pop();
        return s === undefined ? 0 : game.prizes[s];
    };

    let ui = {};

    const gameView = () => {
        document.body.classList.add('ml-playing');
        root.replaceChildren();
        const wrap = el('div', 'ml-game');
        const main = el('div', 'ml-main');
        const bar = el('div', 'ml-bar');
        const lifes = el('div', 'ml-lifes');
        ui.fifty = btn('50:50', 'ml-life', lifeFifty);
        ui.friend = btn('Дос қоңырауы', 'ml-life', lifeFriend);
        lifes.append(ui.fifty, ui.friend);
        const ctrl = el('div', 'ml-ctrl');
        ui.exit = btn('Шығу', 'gk-btn danger', () => {
            GK.modal('Ойынды тоқтатасыз ба?', m => {
                m.body.append(el('p', '', 'Ойын барысы сақталмайды.'));
                m.foot.append(btn('Жалғастыру', 'gk-btn', m.close), btn('Иә, шығу', 'gk-btn danger', () => { m.close(); setupView(); }));
            });
        });
        ctrl.append(ui.exit);
        bar.append(lifes, ctrl);
        ui.level = el('div', 'ml-level');
        ui.q = el('div', 'ml-q');
        ui.opts = el('div', 'ml-opts');
        ui.optBtns = [0, 1, 2, 3].map(k => {
            const b = el('button', 'ml-opt');
            b.type = 'button';
            b.append(el('b', '', LETTERS[k]), el('span', ''));
            b.addEventListener('click', () => pick(k));
            ui.opts.append(b);
            return b;
        });
        ui.confirm = el('div', 'ml-confirm hidden');
        ui.confirm.append(el('span', '', 'Соңғы жауап па?'), btn('Иә, соңғы жауап', 'gk-btn primary', reveal), btn('Жоқ', 'gk-btn', () => pick(null)));
        ui.after = el('div', 'ml-after hidden');
        main.append(bar, ui.level, ui.q, ui.opts, ui.confirm, ui.after);

        const side = el('aside', 'ml-side');
        side.append(el('h4', '', data.title || 'Баспалдақ'));
        ui.steps = el('ol', 'ml-steps');
        for (let i = game.n - 1; i >= 0; i--) {
            const li = el('li', 'ml-step' + (game.safe.includes(i) ? ' safe' : ''));
            li.append(el('b', '', String(i + 1)), el('span', '', money(game.prizes[i])));
            li.dataset.i = i;
            ui.steps.append(li);
        }
        side.append(ui.steps);
        wrap.append(main, side);
        root.append(wrap);
        paint();
    };

    const paint = () => {
        const it = game.qs[game.i];
        ui.level.textContent = 'Сұрақ ' + (game.i + 1) + ' / ' + game.n + ' · ' + money(game.prizes[game.i]);
        ui.q.textContent = it.text;
        ui.optBtns.forEach((b, k) => {
            b.className = 'ml-opt';
            b.disabled = false;
            b.lastChild.textContent = it.options[k];
            if (game.hidden.includes(k)) { b.classList.add('gone'); b.disabled = true; b.lastChild.textContent = ''; }
            if (game.sel === k) b.classList.add('sel');
        });
        ui.confirm.classList.toggle('hidden', game.sel === null || game.locked);
        ui.after.classList.add('hidden');
        ui.after.replaceChildren();
        ui.fifty.disabled = game.used.fifty || game.locked;
        ui.friend.disabled = game.used.friend || game.locked;
        ui.fifty.classList.toggle('used', game.used.fifty);
        ui.friend.classList.toggle('used', game.used.friend);
        ui.steps.querySelectorAll('.ml-step').forEach(li => {
            const i = +li.dataset.i;
            li.classList.toggle('cur', i === game.i);
            li.classList.toggle('done', i < game.i);
        });
    };

    const pick = k => {
        if (game.locked) return;
        game.sel = k;
        if (k !== null) GK.sfx.pick();
        paint();
    };

    const reveal = () => {
        if (game.locked || game.sel === null) return;
        game.locked = true;
        const it = game.qs[game.i];
        const chosen = game.sel;
        paint();
        ui.optBtns[chosen].classList.add('pending');
        setTimeout(() => {
            ui.optBtns[it.correctIndex].classList.add('right');
            const ok = chosen === it.correctIndex;
            if (!ok) ui.optBtns[chosen].classList.add('wrong');
            ui.optBtns[chosen].classList.remove('pending');
            if (ok) {
                GK.sfx.right();
                ui.after.classList.remove('hidden');
                if (it.explanation) ui.after.append(el('p', 'ml-expl', it.explanation));
                if (game.i === game.n - 1) setTimeout(() => finish('win'), 900);
                else ui.after.append(btn('Келесі сұрақ', 'gk-btn primary', next));
            } else {
                GK.sfx.wrong();
                setTimeout(() => finish('lose', chosen), 1300);
            }
        }, 1100);
    };

    const next = () => {
        game.i++;
        game.sel = null;
        game.locked = false;
        game.hidden = [];
        paint();
    };

    const finish = (kind, chosen) => {
        if (game.over) return;
        game.over = true;
        const it = game.qs[game.i];
        let prize = 0, title = '';
        if (kind === 'win') { prize = game.prizes[game.n - 1]; title = 'Жеңіс!'; }
        else { prize = winnings(); title = 'Ойын аяқталды'; }
        if (kind !== 'lose') GK.sfx.end();
        GK.modal(title, m => {
            m.box.classList.add('ml-end');
            m.body.append(el('div', 'ml-end-prize', money(prize)));
            m.body.append(el('p', 'gk-hint', kind === 'win' ? 'Барлық сұраққа дұрыс жауап берілді.' : 'Кепілдендірілген ұпай.'));
            if (kind === 'lose') m.body.append(el('p', '', 'Дұрыс жауап: ' + LETTERS[it.correctIndex] + '. ' + it.options[it.correctIndex]), ...(it.explanation ? [el('p', 'ml-expl', it.explanation)] : []));
            m.foot.append(btn('Құрастырушыға оралу', 'gk-btn', () => { m.close(); setupView(); }), btn('Қайта ойнау', 'gk-btn primary', () => { m.close(); startGame(); }));
        }, { hideClose: true });
    };

    function lifeFifty() {
        if (game.used.fifty || game.locked) return;
        const it = game.qs[game.i];
        const wrong = shuffle([0, 1, 2, 3].filter(k => k !== it.correctIndex)).slice(0, 2);
        game.hidden = wrong;
        game.used.fifty = true;
        if (wrong.includes(game.sel)) game.sel = null;
        GK.sfx.pick();
        paint();
    }

    function lifeFriend() {
        if (game.used.friend || game.locked) return;
        let timer = 0;
        GK.modal('Дос қоңырауы', m => {
            m.body.append(el('p', '', 'Бір оқушыны немесе класты «дос» ретінде таңдаңыз. Сұрақты оқып, 30 секунд ішінде ақылдасыңыздар.'));
            const t = el('div', 'ml-timer', '00:30');
            m.body.append(t);
            const start = btn('Таймерді бастау', 'gk-btn primary', () => {
                start.remove();
                game.used.friend = true;
                paint();
                let s = 30;
                timer = setInterval(() => {
                    s--;
                    t.textContent = clock(s);
                    if (s <= 5 && s > 0) GK.sfx.tick();
                    if (s <= 0) { clearInterval(timer); timer = 0; GK.sfx.end(); t.classList.add('end'); t.textContent = 'Уақыт бітті'; }
                }, 1000);
            });
            m.foot.append(btn('Жабу', 'gk-btn', m.close), start);
        }, { onClose: () => { if (timer) clearInterval(timer); } });
    }

    document.addEventListener('keydown', e => {
        if (!game || game.over || document.querySelector('.gk-modal-back')) return;
        if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) return;
        const k = 'abcd'.indexOf(e.key.toLowerCase());
        const n = '1234'.indexOf(e.key);
        const idx = k >= 0 ? k : n;
        if (idx >= 0 && !game.locked && !game.hidden.includes(idx)) pick(idx);
        else if (e.key === 'Enter' && game.sel !== null && !game.locked) reveal();
        else if (e.key === 'Escape' && game.sel !== null && !game.locked) pick(null);
    });

    setupView();
})();
