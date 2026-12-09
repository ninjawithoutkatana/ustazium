(() => {
    'use strict';
    const GK = window.GameKit;
    const { el, lsGet, lsSet, lsDel, clock, toast, btn } = GK;
    const root = document.getElementById('bdRoot');
    const KEY = 'ustazium-board-data';
    const KGAME = 'ustazium-board-game';
    const KSOUND = 'ustazium-game-sound';
    const KAI = 'ustazium-board-ai-next';
    const MAXC = 6, MAXR = 5, MAXT = 6;
    const SAMPLE = {
        cats: [
            { name: 'Математика', clues: [{ q: '7 + 8 = ?', a: '15' }, { q: '6 × 7 = ?', a: '42' }, { q: '100 санының жартысы қанша?', a: '50' }, { q: 'Үшбұрыштың ішкі бұрыштарының қосындысы қанша?', a: '180°' }, { q: '12 × 12 = ?', a: '144' }] },
            { name: 'Қазақстан', clues: [{ q: 'Қазақстанның астанасы қай қала?', a: 'Астана' }, { q: 'Ұлттық валютаның атауы қандай?', a: 'Теңге' }, { q: 'Қазақстанның ең үлкен қаласы қайсы?', a: 'Алматы' }, { q: 'Қазақстанның мемлекеттік тілі қандай?', a: 'Қазақ тілі' }, { q: 'Қазақстанның ең ұзын өзені қайсы?', a: 'Ертіс' }] },
            { name: 'Табиғат', clues: [{ q: 'Су неше градуста қайнайды?', a: '100 °C' }, { q: 'Күнге ең жақын планета қайсы?', a: 'Меркурий' }, { q: 'Жануарлардың ең үлкені қайсы?', a: 'Көк кит' }, { q: 'Өсімдіктер қандай газды жұтып, оттегі шығарады?', a: 'Көмірқышқыл газы' }, { q: 'Жердің табиғи серігі қалай аталады?', a: 'Ай' }] }
        ]
    };

    const cleanClue = c => ({ q: String(c?.q ?? '').trim().slice(0, 300), a: String(c?.a ?? '').trim().slice(0, 150) });
    const cleanCat = c => {
        const clues = (Array.isArray(c?.clues) ? c.clues : []).map(cleanClue).slice(0, MAXR);
        while (clues.length < MAXR) clues.push({ q: '', a: '' });
        return { name: String(c?.name ?? '').trim().slice(0, 40), clues };
    };
    const blankCat = () => cleanCat({});

    let data = lsGet(KEY, null) || {};
    data = {
        title: String(data.title || '').slice(0, 60),
        rows: [3, 4, 5].includes(data.rows) ? data.rows : 5,
        cats: (Array.isArray(data.cats) ? data.cats : []).map(cleanCat).slice(0, MAXC),
        teams: (Array.isArray(data.teams) ? data.teams : []).map(t => String(t || '').trim().slice(0, 24)).filter(Boolean).slice(0, MAXT),
        timer: [0, 30, 60].includes(data.timer) ? data.timer : 30
    };
    if (data.cats.length < 2) data.cats = [blankCat(), blankCat(), blankCat()];
    if (data.teams.length < 2) data.teams = ['1-команда', '2-команда'];
    GK.sound.on = lsGet(KSOUND, true) !== false;
    const save = () => lsSet(Kkey(), data);
    function KkeyDummy() { return KEY; }
    const saveData = () => lsSet(KEY, data);

    let game = null;

    const input = (ph, max, val) => {
        const i = el('input', 'gk-input');
        i.type = 'text';
        i.maxLength = max;
        i.placeholder = ph;
        i.autocomplete = 'off';
        i.value = val || '';
        return i;
    };
    const card = (title, ...kids) => {
        const c = el('section', 'gk-card');
        if (title) c.append(el('h3', '', title));
        c.append(...kids);
        return c;
    };
    const chips = (items, current, onPick) => {
        const box = el('div', 'gk-chips');
        items.forEach(([v, label]) => {
            const b = btn(label, 'gk-chip' + (v === current ? ' on' : ''), () => onPick(v));
            b.setAttribute('aria-pressed', String(v === current));
            box.append(b);
        });
        return box;
    };

    const playable = (cats, rows) => {
        const list = [];
        cats.forEach((c, ci) => { for (let r = 0; r < rows; r++) if (c.clues[r] && c.clues[r].q) list.push(ci + '-' + r); });
        return list;
    };

    const setupView = () => {
        game = null;
        document.body.classList.remove('bd-playing');
        root.replaceChildren();
        const head = el('div', 'gk-hero');
        const ht = el('div', '');
        ht.append(el('h2', '', 'Сұрақ тақтасы'), el('p', '', 'Командалар кезекпен ұяшықты таңдап, сұраққа жауап беріп, ұпай жинайды.'));
        head.append(ht);

        const saved = lsGet(KGAME, null);
        if (saved && saved.cats && saved.teams) {
            const resume = el('div', 'bd-resume');
            resume.append(el('span', '', 'Аяқталмаған ойын бар.'), btn('Жалғастыру', 'gk-btn primary', () => { game = saved; gameView(); }), btn('Өшіру', 'gk-btn', () => { lsDel(KGAME); setupView(); }));
            root.append(resume);
        }

        const grid = el('div', 'gk-grid');
        const left = el('div', 'gk-col'), right = el('div', 'gk-col');

        const catsBox = el('div', 'bd-cats');
        const addCat = btn('+ Санат қосу', 'gk-btn', () => { if (data.cats.length >= MAXC) { toast('Ең көбі ' + MAXC + ' санат'); return; } data.cats.push(blankCat()); saveData(); renderCats(); });
        const renderCats = () => {
            catsBox.replaceChildren();
            data.cats.forEach((c, ci) => {
                const box = el('section', 'gk-card bd-cat');
                const top = el('div', 'bd-cat-top');
                const name = input('Санат атауы, мысалы: Математика', 40, c.name);
                name.addEventListener('input', () => { c.name = name.value.trim(); saveData(); });
                const del = btn('Өшіру', 'gk-btn small danger', () => {
                    if (data.cats.length <= 2) { toast('Кемінде 2 санат керек'); return; }
                    data.cats.splice(ci, 1);
                    saveData();
                    renderCats();
                });
                top.append(el('span', 'bd-cat-n', String(ci + 1)), name, del);
                box.append(top);
                for (let r = 0; r < data.rows; r++) {
                    const row = el('div', 'bd-clue-row');
                    row.append(el('b', 'bd-val', String((r + 1) * 100)));
                    const q = el('textarea', 'gk-input');
                    q.rows = 2;
                    q.maxLength = 300;
                    q.placeholder = 'Сұрақ';
                    q.value = c.clues[r].q;
                    q.addEventListener('input', () => { c.clues[r].q = q.value.trim(); saveData(); });
                    const a = input('Жауап', 150, c.clues[r].a);
                    a.addEventListener('input', () => { c.clues[r].a = a.value.trim(); saveData(); });
                    const fields = el('div', 'bd-clue-fields');
                    fields.append(q, a);
                    row.append(fields);
                    box.append(row);
                }
                catsBox.append(box);
            });
            addCat.disabled = data.cats.length >= MAXC;
        };
        left.append(catsBox, addCat);

        const teamsBox = el('div', 'bd-teams');
        const renderTeams = () => {
            teamsBox.replaceChildren();
            data.teams.forEach((t, i) => {
                const row = el('div', 'bd-team-row');
                const inp = input('Команда аты', 24, t);
                inp.addEventListener('input', () => { data.teams[i] = inp.value.trim() || (i + 1) + '-команда'; saveData(); });
                const del = btn('×', 'gk-btn small danger', () => { if (data.teams.length <= 2) { toast('Кемінде 2 команда керек'); return; } data.teams.splice(i, 1); saveData(); renderTeams(); });
                row.append(inp, del);
                teamsBox.append(row);
            });
            addTeam.disabled = data.teams.length >= MAXT;
        };
        const addTeam = btn('+ Команда қосу', 'gk-btn small', () => { if (data.teams.length >= MAXT) return; data.teams.push((data.teams.length + 1) + '-команда'); saveData(); renderTeams(); });
        right.append(card('Командалар', teamsBox, addTeam));

        const settings = el('div', 'bd-settings');
        const renderSettings = () => {
            settings.replaceChildren();
            settings.append(el('p', 'gk-hint', 'Бағалар саны (қатар)'));
            settings.append(chips([[3, '3'], [4, '4'], [5, '5']], data.rows, v => { data.rows = v; saveData(); renderSettings(); renderCats(); }));
            settings.append(el('p', 'gk-hint', 'Сұрақ таймері'));
            settings.append(chips([[0, 'Өшірулі'], [30, '30 сек'], [60, '60 сек']], data.timer, v => { data.timer = v; saveData(); renderSettings(); }));
            const snd = el('label', 'gk-check');
            const sc = el('input');
            sc.type = 'checkbox';
            sc.checked = GK.sound.on;
            sc.addEventListener('change', () => { GK.sound.on = sc.checked; lsSet(KSOUND, sc.checked); if (sc.checked) GK.sfx.pick(); });
            snd.append(sc, document.createTextNode(' Дыбыс эффектілері'));
            settings.append(snd);
        };
        right.append(card('Ойын баптаулары', settings));

        const aiTopic = input('Тақырып, мысалы: Қазақстан тарихы', 120);
        const aiGrade = input('Сынып', 30);
        const aiCount = el('input', 'gk-input');
        aiCount.type = 'number';
        aiCount.min = 2;
        aiCount.max = 5;
        aiCount.value = 3;
        aiCount.setAttribute('aria-label', 'Санат саны');
        const aiBtn = btn('', 'gk-btn primary');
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
            const rows = data.rows;
            const filled = data.cats.filter(c => c.name || c.clues.some(x => x.q));
            const room = MAXC - filled.length;
            if (room <= 0) { aiStatus.textContent = 'Санат саны толы (' + MAXC + ').'; aiStatus.dataset.kind = 'bad'; return; }
            const want = Math.min(room, Math.max(2, Math.min(5, parseInt(aiCount.value, 10) || 3)), Math.max(2, Math.floor(20 / rows)));
            cd.busy = true;
            cd.start();
            aiBtn.disabled = true;
            aiLbl.textContent = 'OiQor ойлануда…';
            aiStatus.textContent = 'Санаттар жасалып жатыр…';
            aiStatus.dataset.kind = '';
            const messages = [
                { role: 'system', content: 'Сен тәжірибелі мұғалімсің. Тек JSON массивін қайтар. Әр элемент: {"name":"санат атауы","clues":[{"q":"қысқа сұрақ","a":"қысқа жауап"}]}. Әр санатта дәл ' + rows + ' сұрақ болсын, қиындығы жеңілден қиынға қарай өссін. Жауаптар қысқа және бір мағыналы болсын. Тілі: тақырып қай тілде жазылса, сол тілде (әдепкі қазақша).' },
                { role: 'user', content: 'Тақырып: ' + topic + (aiGrade.value.trim() ? '\nСынып: ' + aiGrade.value.trim() : '') + '\nСанат саны: ' + want }
            ];
            let cats = [];
            let limited = false;
            try {
                const text = await GK.askOiQor(messages, 1800);
                cats = (GK.parseJson(text, '[', ']') || []).map(cleanCat).filter(c => c.name && c.clues.filter(x => x.q).length >= 2).slice(0, want);
            } catch (err) { limited = !!err.limited; }
            cd.busy = false;
            if (!cats.length) { aiStatus.textContent = limited ? 'OiQor қазір бос емес. Кейінірек қайталаңыз.' : 'OiQor жарамды нәтиже бере алмады. Тақырыпты нақтылаңыз.'; aiStatus.dataset.kind = 'bad'; }
            else {
                data.cats = [...filled, ...cats].slice(0, MAXC);
                while (data.cats.length < 2) data.cats.push(blankCat());
                saveData();
                renderCats();
                aiStatus.textContent = cats.length + ' санат қосылды. Сұрақтар мен жауаптарды тексеріңіз.';
                aiStatus.dataset.kind = 'ok';
            }
            cd.paint();
        });
        const aiRow = el('div', 'gk-actions');
        aiRow.append(aiBtn);
        right.append(card('OiQor арқылы санат жасау', fields, aiRow, aiStatus, aiHint, el('p', 'gk-hint', 'Сұрақ тақтасы қолданбасы Ustazium OiQor көмегімен жұмыс атқарады. Жауапты алған кезде қателіктер болмауын қадағалаңыз')));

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
                const arr = Array.isArray(json) ? json : json.cats;
                const cats = (arr || []).map(cleanCat).filter(c => c.name && c.clues.some(x => x.q)).slice(0, MAXC);
                if (!cats.length) throw new Error('empty');
                data.cats = cats;
                if (Array.isArray(json.teams) && json.teams.length >= 2) data.teams = json.teams.map(t => String(t).trim().slice(0, 24)).filter(Boolean).slice(0, MAXT);
                if ([3, 4, 5].includes(json.rows)) data.rows = json.rows;
                saveData();
                setupView();
            } catch { fileStatus.textContent = 'Файлды оқу мүмкін болмады. JSON пішімін тексеріңіз.'; fileStatus.dataset.kind = 'bad'; }
            file.value = '';
        });
        const exportBtn = btn('JSON жүктеу', 'gk-btn', () => GK.download('board-' + GK.stamp() + '.json', JSON.stringify({ format: 'ustazium-board', version: 1, rows: data.rows, teams: data.teams, cats: data.cats.map(c => ({ name: c.name, clues: c.clues.slice(0, data.rows) })) }, null, 2), 'application/json'));
        const sampleBtn = btn('Үлгі тақта', 'gk-btn', () => {
            if (playable(data.cats, data.rows).length && !window.confirm('Қазіргі санаттар үлгімен ауыстырылады. Жалғастырасыз ба?')) return;
            data.cats = SAMPLE.cats.map(cleanCat);
            data.rows = 5;
            saveData();
            setupView();
        });
        const clearBtn = btn('Тазалау', 'gk-btn danger', () => {
            if (!window.confirm('Барлық санат өшіріледі. Жалғастырасыз ба?')) return;
            data.cats = [blankCat(), blankCat(), blankCat()];
            saveData();
            setupView();
        });
        const fr = el('div', 'gk-actions');
        fr.append(btn('Импорт', 'gk-btn', () => file.click()), exportBtn, sampleBtn, clearBtn);
        right.append(card('Файл және үлгі', fr, fileStatus, file));

        const title = input('Ойын атауы, мысалы: 8Б сынып, Қайталау', 60, data.title);
        title.addEventListener('input', () => { data.title = title.value.trim(); saveData(); });
        const startBtn = btn('Ойынды бастау', 'gk-go', startGame);
        right.append(card('Ойын', title), startBtn);

        grid.append(left, right);
        root.append(head, grid);
        renderCats();
        renderTeams();
        renderSettings();
    };

    const startGame = () => {
        const cats = data.cats.map(c => ({ name: c.name || 'Санат', clues: c.clues.slice(0, data.rows).map(x => ({ ...x })) })).filter((c, i) => data.cats[i].name || data.cats[i].clues.slice(0, data.rows).some(x => x.q));
        const cells = playable(cats, data.rows);
        if (cats.length < 2 || cells.length < 2) { toast('Кемінде 2 санат пен 2 сұрақ керек'); return; }
        game = { title: data.title, cats, rows: data.rows, teams: data.teams.map(n => ({ name: n, score: 0 })), turn: 0, used: {}, timer: data.timer };
        saveGame();
        gameView();
    };

    const saveGame = () => { if (game) lsSet(KGAME, game); };
    const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    const cellsLeft = () => playable(game.cats, game.rows).filter(k => !game.used[k]).length;

    let ui = {};

    const gameView = () => {
        document.body.classList.add('bd-playing');
        root.replaceChildren();
        const wrap = el('div', 'bd-game');
        const bar = el('div', 'bd-bar');
        ui.turn = el('div', 'bd-turn');
        bar.append(el('b', 'bd-title', game.title || 'Сұрақ тақтасы'), ui.turn, btn('Шығу', 'gk-btn danger', () => {
            GK.modal('Ойынды тоқтатасыз ба?', m => {
                m.body.append(el('p', '', 'Ойынды кейін жалғастыруға болады.'));
                m.foot.append(btn('Жалғастыру', 'gk-btn', m.close), btn('Шығу', 'gk-btn', () => { m.close(); setupView(); }), btn('Ойынды өшіру', 'gk-btn danger', () => { m.close(); lsDel(KGAME); setupView(); }));
            });
        }));
        ui.board = el('div', 'bd-board');
        ui.board.style.setProperty('--rows', game.rows);
        ui.board.style.gridTemplateColumns = 'repeat(' + game.cats.length + ', minmax(0, 1fr))';
        game.cats.forEach(c => ui.board.append(el('div', 'bd-head', c.name)));
        for (let r = 0; r < game.rows; r++) {
            game.cats.forEach((c, ci) => {
                const key = ci + '-' + r;
                const ok = !!(c.clues[r] && c.clues[r].q);
                const b = el('button', 'bd-cell', ok ? String((r + 1) * 100) : '');
                b.type = 'button';
                b.dataset.k = key;
                b.disabled = !ok || !!game.used[key];
                if (!ok || game.used[key]) b.classList.add('gone');
                b.addEventListener('click', () => openClue(ci, r));
                ui.board.append(b);
            });
        }
        ui.scores = el('div', 'bd-scores');
        wrap.append(bar, ui.board, ui.scores);
        root.append(wrap);
        paintScores();
    };

    const paintScores = () => {
        ui.turn.textContent = 'Кезек: ' + game.teams[game.turn].name;
        ui.scores.replaceChildren();
        game.teams.forEach((t, i) => {
            const c = el('div', 'bd-score' + (i === game.turn ? ' turn' : ''));
            const name = el('button', 'bd-score-name', t.name);
            name.type = 'button';
            name.title = 'Кезекті осы командаға беру';
            name.addEventListener('click', () => { game.turn = i; saveGame(); paintScores(); });
            const pts = el('div', 'bd-score-pts', fmt(t.score));
            const adj = el('div', 'bd-score-adj');
            adj.append(btn('−100', 'gk-btn small', () => { t.score -= 100; saveGame(); paintScores(); }), btn('+100', 'gk-btn small', () => { t.score += 100; saveGame(); paintScores(); }));
            c.append(name, pts, adj);
            ui.scores.append(c);
        });
    };

    const openClue = (ci, r) => {
        const key = ci + '-' + r;
        if (game.used[key]) return;
        const cat = game.cats[ci], clue = cat.clues[r];
        const value = (r + 1) * 100;
        let answered = -1;
        let timerId = 0;
        GK.sfx.pick();
        GK.modal(cat.name + ' · ' + fmt(value), m => {
            m.box.classList.add('bd-clue');
            m.body.append(el('div', 'bd-q', clue.q));
            if (game.timer) {
                const tdisp = el('div', 'bd-timer', clock(game.timer));
                const tb = btn('Тоқтату', 'gk-btn small');
                let s = game.timer;
                const run = () => {
                    s = game.timer;
                    tdisp.classList.remove('end');
                    tdisp.textContent = clock(s);
                    tb.textContent = 'Тоқтату';
                    timerId = setInterval(() => {
                        s--;
                        tdisp.textContent = clock(s);
                        if (s <= 5 && s > 0) GK.sfx.tick();
                        if (s <= 0) { clearInterval(timerId); timerId = 0; tb.textContent = 'Қайта бастау'; tdisp.classList.add('end'); GK.sfx.wrong(); }
                    }, 1000);
                };
                tb.addEventListener('click', () => {
                    if (timerId) { clearInterval(timerId); timerId = 0; tb.textContent = 'Қайта бастау'; return; }
                    run();
                });
                const tr = el('div', 'bd-timer-row');
                tr.append(tdisp, tb);
                m.body.append(tr);
                run();
            }
            const ans = el('div', 'bd-a hidden', clue.a || 'Жауап көрсетілмеген');
            const show = btn('Жауапты көрсету', 'gk-btn primary', () => { ans.classList.remove('hidden'); show.remove(); GK.sfx.pick(); });
            m.body.append(show, ans);
            const list = el('div', 'bd-marks');
            const buttons = game.teams.map((tm, i) => {
                const b = btn('Жауап берді', 'gk-btn small', () => {
                    answered = answered === i ? -1 : i;
                    buttons.forEach((x, k) => x.classList.toggle('on', k === answered));
                });
                const row = el('div', 'bd-mark');
                row.append(el('span', 'bd-mark-name', tm.name), b);
                list.append(row);
                return b;
            });
            m.body.append(list);
            m.foot.append(btn('Қайтару', 'gk-btn', m.close), btn('Аяқтау', 'gk-btn primary', () => {
                if (answered >= 0) game.teams[answered].score += value;
                game.used[key] = true;
                game.turn = answered >= 0 ? answered : (game.turn + 1) % game.teams.length;
                if (answered >= 0) GK.sfx.right();
                saveGame();
                m.close();
                const b = ui.board.querySelector('[data-k="' + key + '"]');
                if (b) { b.disabled = true; b.classList.add('gone'); }
                paintScores();
                if (!cellsLeft()) setTimeout(endGame, 400);
            }));
        }, { wide: true, onClose: () => { if (timerId) clearInterval(timerId); } });
    };

    const endGame = () => {
        const rank = game.teams.map((t, i) => ({ ...t, i })).sort((a, b) => b.score - a.score);
        GK.sfx.end();
        GK.modal('Ойын аяқталды', m => {
            m.box.classList.add('bd-end');
            const top = rank[0].score;
            const winners = rank.filter(t => t.score === top);
            m.body.append(el('div', 'bd-winner', winners.length > 1 ? 'Тең ойын: ' + winners.map(t => t.name).join(', ') : 'Жеңімпаз: ' + rank[0].name));
            const ol = el('ol', 'bd-rank');
            rank.forEach(t => { const li = el('li', ''); li.append(el('span', '', t.name), el('b', '', fmt(t.score))); ol.append(li); });
            m.body.append(ol);
            m.foot.append(btn('Құрастырушыға оралу', 'gk-btn', () => { lsDel(KGAME); m.close(); setupView(); }), btn('Қайта ойнау', 'gk-btn primary', () => { lsDel(KGAME); m.close(); startGame(); }));
        }, { hideClose: true });
    };

    setupView();
})();
