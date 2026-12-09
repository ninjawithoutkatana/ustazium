(() => {
    'use strict';
    const GK = window.GameKit;
    const { el, lsGet, lsSet, toast, btn, shuffle } = GK;
    const root = document.getElementById('trRoot');
    const KEY = 'ustazium-teams-data';
    const SAMPLE = 'Айбек Нұрланұлы\nАяжан Ерланқызы\nНұрсұлтан Темірұлы\nЖансая Берікқызы\nӘмина Қайратқызы\nЕржан Мұратұлы\nДана Сағынқызы\nАружан Әсетқызы\nМәди Арманұлы\nІңкәр Жанболатқызы\nДиас Серікұлы\nАйзере Бауыржанқызы';
    const DEF = { names: '', mode: 'count', count: 4, size: 3, leaders: true, anim: true, apart: '', together: '' };
    const COLORS = ['#ffd93d', '#7ad9ff', '#ff9ec7', '#9fe870', '#c9a2ff', '#ffb066', '#6fe0c5', '#ff8a8a', '#a8c0ff', '#e6e36a'];
    const MAXTEAMS = 20;

    let S = Object.assign({}, DEF, lsGet(KEY, {}));
    let teams = [];
    let warn = '';
    let selected = null;
    const save = () => lsSet(KEY, S);

    const parseNames = text => {
        const seen = new Set(), out = [];
        let dup = 0;
        String(text).split(/[\n,;]+/).map(x => x.trim()).filter(Boolean).forEach(x => {
            const k = x.toLowerCase();
            if (seen.has(k)) { dup++; return; }
            seen.add(k);
            out.push(x);
        });
        return { list: out, dup };
    };

    const lines = text => String(text).split('\n').map(l => l.split(/[,;]+/).map(x => x.trim().toLowerCase()).filter(Boolean)).filter(g => g.length > 1);

    const teamName = i => (i + 1) + '-топ';

    const sizesFor = (n, k) => {
        const base = Math.floor(n / k), extra = n % k;
        return shuffle(Array.from({ length: k }, (_, i) => base + (i < extra ? 1 : 0)));
    };

    const attempt = (people, sizes, groups, apart) => {
        const idx = new Map(people.map((p, i) => [p.toLowerCase(), i]));
        const parent = people.map((_, i) => i);
        const find = a => parent[a] === a ? a : (parent[a] = find(parent[a]));
        groups.forEach(g => {
            const ids = g.map(x => idx.get(x)).filter(x => x !== undefined);
            for (let i = 1; i < ids.length; i++) parent[find(ids[i])] = find(ids[0]);
        });
        const units = new Map();
        people.forEach((_, i) => { const r = find(i); if (!units.has(r)) units.set(r, []); units.get(r).push(i); });
        const apartPairs = [];
        apart.forEach(g => {
            const ids = g.map(x => idx.get(x)).filter(x => x !== undefined);
            for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) apartPairs.push([ids[i], ids[j]]);
        });
        const enemies = people.map(() => new Set());
        apartPairs.forEach(([a, b]) => { enemies[a].add(b); enemies[b].add(a); });
        for (let t = 0; t < 400; t++) {
            const order = shuffle([...units.values()]).sort((a, b) => b.length - a.length);
            const res = sizes.map(() => []);
            let ok = true;
            for (const u of order) {
                const cand = res.map((r, i) => i).filter(i => res[i].length + u.length <= sizes[i] && !u.some(m => res[i].some(x => enemies[m].has(x)) || u.some(y => y !== m && enemies[m].has(y))));
                if (!cand.length) { ok = false; break; }
                const best = Math.max(...cand.map(i => sizes[i] - res[i].length));
                const pool = cand.filter(i => sizes[i] - res[i].length === best);
                res[pool[Math.floor(Math.random() * pool.length)]].push(...u);
            }
            if (ok) return res.map(r => r.map(i => people[i]));
        }
        return null;
    };

    const build = () => {
        const { list, dup } = parseNames(S.names);
        if (list.length < 2) { toast('Кемінде 2 оқушы енгізіңіз'); return false; }
        let k = S.mode === 'size' ? Math.ceil(list.length / Math.max(1, S.size)) : Math.min(S.count, list.length);
        k = Math.max(1, Math.min(k, MAXTEAMS, list.length));
        const sizes = sizesFor(list.length, k);
        const groups = lines(S.together), apart = lines(S.apart);
        warn = '';
        let res = (groups.length || apart.length) ? attempt(list, sizes, groups, apart) : null;
        if (!res) {
            if (groups.length || apart.length) warn = 'Шарттарды толық орындау мүмкін болмады, топтар шартсыз құрылды.';
            const pool = shuffle(list.slice());
            let p = 0;
            res = sizes.map(sz => pool.slice(p, p += sz));
        }
        const names = res.map((_, i) => teamName(i));
        teams = res.map((r, i) => ({
            name: names[i],
            members: r.map(n => ({ n })),
            leader: S.leaders && r.length ? r[Math.floor(Math.random() * r.length)] : ''
        }));
        if (dup) toast('Қайталанған есімдер алынып тасталды: ' + dup);
        return true;
    };

    const field = (label, child) => {
        const w = el('div', 'tr-field');
        w.append(el('span', 'gk-lbl', label), child);
        return w;
    };
    const check = (label, key, after) => {
        const l = el('label', 'gk-check');
        const i = el('input');
        i.type = 'checkbox';
        i.checked = !!S[key];
        i.addEventListener('change', () => { S[key] = i.checked; save(); if (after) after(); });
        l.append(i, document.createTextNode(' ' + label));
        return l;
    };

    const renderSetup = () => {
        selected = null;
        root.replaceChildren();
        const hero = el('div', 'gk-hero');
        hero.append(el('h2', '', 'Топқа бөлу'), el('p', '', 'Оқушылар тізімін енгізіп, топтарға кездейсоқ бөліңіз.'));
        const grid = el('div', 'gk-grid');
        const left = el('div', 'gk-col'), right = el('div', 'gk-col');

        const c1 = el('section', 'gk-card');
        const head = el('div', 'gk-row-between');
        const count = el('span', 'gk-count');
        head.append(el('h3', '', 'Оқушылар'), count);
        const ta = el('textarea', 'gk-input tr-area');
        ta.rows = 12;
        ta.placeholder = 'Әр жолға бір есім немесе үтірмен бөліңіз';
        ta.value = S.names;
        const upd = () => { const { list, dup } = parseNames(ta.value); count.textContent = list.length + ' оқушы' + (dup ? ' (қайталану: ' + dup + ')' : ''); };
        ta.addEventListener('input', () => { S.names = ta.value; save(); upd(); updInfo(); });
        const ops = el('div', 'gk-actions');
        const file = el('input');
        file.type = 'file'; file.accept = '.txt,.csv'; file.hidden = true;
        file.addEventListener('change', () => {
            const f = file.files[0];
            if (!f) return;
            f.text().then(t => { ta.value = t.replace(/\r/g, ''); S.names = ta.value; save(); upd(); updInfo(); file.value = ''; });
        });
        ops.append(
            btn('Үлгі тізім', 'gk-btn small', () => { ta.value = SAMPLE; S.names = SAMPLE; save(); upd(); updInfo(); }),
            btn('Файлдан (.txt, .csv)', 'gk-btn small', () => file.click()),
            btn('Араластыру', 'gk-btn small', () => { ta.value = shuffle(parseNames(ta.value).list).join('\n'); S.names = ta.value; save(); upd(); }),
            btn('Тазалау', 'gk-btn small danger', () => { ta.value = ''; S.names = ''; save(); upd(); updInfo(); }),
            file
        );
        const pk = window.UstaziumAccount ? window.UstaziumAccount.picker({ onPick: cls => { if (!cls) return; ta.value = cls.students.join('\n'); S.names = ta.value; save(); upd(); updInfo(); } }) : null;
        c1.append(head);
        if (pk) c1.append(pk);
        c1.append(ta, ops);
        upd();

        const c2 = el('section', 'gk-card');
        c2.append(el('h3', '', 'Бөлу тәсілі'));
        const seg = el('div', 'tr-seg');
        const num = el('input', 'gk-input tr-num');
        num.type = 'number';
        const maxVal = () => {
            const n = Math.max(1, parseNames(S.names).list.length);
            return S.mode === 'count' ? Math.min(MAXTEAMS, n) : n;
        };
        const clamp = () => {
            const mx = maxVal();
            if (S.count > mx && S.mode === 'count') { S.count = mx; num.value = mx; }
            if (S.size > mx && S.mode === 'size') { S.size = mx; num.value = mx; }
            num.max = mx;
        };
        const step = d => {
            const v = Math.min(maxVal(), Math.max(1, (parseInt(num.value, 10) || 1) + d));
            num.value = v;
            if (S.mode === 'count') S.count = v; else S.size = v;
            save(); updInfo();
        };
        const stepRow = el('div', 'tr-step');
        stepRow.append(btn('−', 'tr-step-b', () => step(-1)), num, btn('+', 'tr-step-b', () => step(1)));
        const numField = field('', stepRow);
        const info = el('p', 'gk-hint');
        const paintSeg = () => {
            seg.replaceChildren();
            [['count', 'Топ саны'], ['size', 'Топтағы оқушы саны']].forEach(([k, l]) => {
                const b = btn(l, 'tr-seg-b' + (S.mode === k ? ' on' : ''), () => { S.mode = k; save(); paintSeg(); });
                seg.append(b);
            });
            numField.firstChild.textContent = S.mode === 'count' ? 'Топтар саны' : 'Бір топтағы оқушы саны';
            num.min = 1;
            clamp();
            num.max = maxVal();
            num.value = S.mode === 'count' ? S.count : S.size;
            updInfo();
        };
        num.addEventListener('input', () => {
            const v = Math.min(maxVal(), Math.max(1, parseInt(num.value, 10) || 1));
            if (num.value !== '' && String(v) !== num.value) num.value = v;
            if (S.mode === 'count') S.count = v; else S.size = v;
            save(); updInfo();
        });
        const updInfo = () => {
            clamp();
            const n = parseNames(S.names).list.length;
            if (n < 2) { info.textContent = 'Кемінде 2 оқушы қажет'; return; }
            let k = S.mode === 'size' ? Math.ceil(n / Math.max(1, S.size)) : Math.min(S.count, n);
            k = Math.max(1, Math.min(k, MAXTEAMS, n));
            const lo = Math.floor(n / k), hi = Math.ceil(n / k);
            info.textContent = k + ' топ, әр топта ' + (lo === hi ? lo : lo + '–' + hi) + ' оқушы';
        };
        c2.append(seg, numField, info);
        paintSeg();

        const c3 = el('section', 'gk-card');
        c3.append(el('h3', '', 'Қосымша'), check('Әр топқа жетекші таңдау ★', 'leaders'), check('Бөлу анимациясы', 'anim'));
        const sound = el('label', 'gk-check');
        const si = el('input');
        si.type = 'checkbox'; si.checked = GK.sound.on;
        si.addEventListener('change', () => { GK.sound.on = si.checked; });
        sound.append(si, document.createTextNode(' Дыбыс'));
        c3.append(sound);
        const det = el('details', 'tr-det');
        if (S.apart || S.together) det.open = true;
        det.append(el('summary', '', 'Шарттар: бөлек / бірге'));
        const a1 = el('textarea', 'gk-input');
        a1.rows = 3; a1.placeholder = 'Бөлек болуы керек: әр жолға аттар үтірмен\nМысалы: Айбек, Аяжан';
        a1.value = S.apart;
        a1.addEventListener('input', () => { S.apart = a1.value; save(); });
        const a2 = el('textarea', 'gk-input');
        a2.rows = 3; a2.placeholder = 'Бірге болуы керек: әр жолға аттар үтірмен\nМысалы: Дана, Аружан';
        a2.value = S.together;
        a2.addEventListener('input', () => { S.together = a2.value; save(); });
        det.append(el('p', 'gk-hint', 'Аттар тізімдегідей дәл жазылады.'), a1, a2);
        c3.append(det);

        const go = btn('Топтарға бөлу', 'gk-go', () => { if (build()) renderResult(true); });
        left.append(c1);
        right.append(c2, c3, go);
        grid.append(left, right);
        root.append(hero, grid);
    };

    let dragged = null;

    const move = (from, to) => {
        const src = teams[from.t], m = src.members[from.i];
        if (!m || from.t === to.t) return;
        if (to.i === undefined) {
            src.members.splice(from.i, 1);
            teams[to.t].members.push(m);
        } else {
            const o = teams[to.t].members[to.i];
            src.members[from.i] = o;
            teams[to.t].members[to.i] = m;
            if (src.leader === m.n) src.leader = o.n;
            else if (teams[to.t].leader === o.n) teams[to.t].leader = m.n;
        }
        if (S.leaders) teams.forEach(t => { if (!t.members.some(x => x.n === t.leader)) t.leader = t.members.length ? t.members[0].n : ''; });
        selected = null;
        GK.sfx.pick();
        renderResult(false);
    };

    const renderResult = fresh => {
        root.replaceChildren();
        const n = teams.reduce((s, t) => s + t.members.length, 0);
        const bar = el('div', 'tr-bar');
        const title = el('div', 'tr-title');
        title.append(el('h2', '', 'Топтар дайын'), el('span', 'tr-sum', n + ' оқушы · ' + teams.length + ' топ'));
        const ops = el('div', 'gk-actions');
        ops.append(
            btn('← Баптау', 'gk-btn', () => { teams = []; renderSetup(); }),
            btn('Қайта араластыру', 'gk-btn primary', () => { if (build()) { GK.sfx.right(); renderResult(true); } })
        );
        bar.append(title, ops);
        root.append(bar);
        if (warn) root.append(el('p', 'tr-warn', warn));
        root.append(el('p', 'gk-hint tr-tip', 'Оқушыны басып, басқа топқа немесе басқа оқушыға басыңыз — орны ауысады. Сүйреп апаруға да болады.'));
        const grid = el('div', 'tr-grid' + (fresh && S.anim ? ' shuffling' : ''));
        grid.style.setProperty('--cols', Math.min(teams.length, 4));
        const maxRound = Math.max(...teams.map(t => t.members.length));
        const step = Math.min(0.16, 3.2 / Math.max(1, n));
        teams.forEach((t, ti) => {
            const card = el('section', 'tr-team');
            card.style.setProperty('--c', COLORS[ti % COLORS.length]);
            const head = el('div', 'tr-team-head');
            const name = el('input', 'tr-team-name');
            name.value = t.name;
            name.maxLength = 30;
            name.addEventListener('input', () => { t.name = name.value; });
            name.addEventListener('click', e => { if (!selected) e.stopPropagation(); });
            head.append(name, el('span', 'tr-badge', String(t.members.length)));
            const list = el('div', 'tr-members');
            t.members.forEach((m, mi) => {
                const chip = el('div', 'tr-chip' + (selected && selected.t === ti && selected.i === mi ? ' sel' : ''));
                chip.draggable = true;
                if (fresh && S.anim) {
                    chip.classList.add('deal');
                    chip.style.animationDelay = (0.7 + (mi * teams.length + ti) * step) + 's';
                }
                const star = el('button', 'tr-star' + (t.leader === m.n ? ' on' : ''), '★');
                star.type = 'button';
                star.title = 'Жетекші';
                star.hidden = !S.leaders;
                star.addEventListener('click', e => { e.stopPropagation(); t.leader = m.n; GK.sfx.pick(); renderResult(false); });
                const txt = el('span', 'tr-n');
                txt.append(el('b', '', m.n));
                chip.append(star, txt);
                chip.addEventListener('click', e => {
                    e.stopPropagation();
                    if (selected && !(selected.t === ti && selected.i === mi)) { move(selected, { t: ti, i: mi }); return; }
                    selected = selected && selected.t === ti && selected.i === mi ? null : { t: ti, i: mi };
                    renderResult(false);
                });
                chip.addEventListener('dragstart', e => { dragged = { t: ti, i: mi }; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', m.n); } catch { } chip.classList.add('drag'); });
                chip.addEventListener('dragend', () => { dragged = null; chip.classList.remove('drag'); });
                chip.addEventListener('dragover', e => { if (dragged) { e.preventDefault(); chip.classList.add('over'); } });
                chip.addEventListener('dragleave', () => chip.classList.remove('over'));
                chip.addEventListener('drop', e => { e.preventDefault(); e.stopPropagation(); chip.classList.remove('over'); if (dragged) move(dragged, { t: ti, i: mi }); });
                list.append(chip);
            });
            if (!t.members.length) list.append(el('div', 'tr-empty', 'Бос'));
            card.append(head, list);
            card.addEventListener('click', () => { if (selected && selected.t !== ti) move(selected, { t: ti }); });
            card.addEventListener('dragover', e => { if (dragged) { e.preventDefault(); card.classList.add('over'); } });
            card.addEventListener('dragleave', e => { if (!card.contains(e.relatedTarget)) card.classList.remove('over'); });
            card.addEventListener('drop', e => { e.preventDefault(); card.classList.remove('over'); if (dragged) move(dragged, { t: ti }); });
            grid.append(card);
        });
        root.append(grid);
        if (fresh && S.anim) {
            GK.sfx.pick();
            let k = 0;
            const total = Math.min(n, 40);
            const iv = setInterval(() => { GK.sfx.tick(); if (++k >= total || !root.contains(grid)) clearInterval(iv); }, Math.max(60, (step * 1000 * n) / total));
            setTimeout(() => { grid.classList.remove('shuffling'); }, 700);
            setTimeout(() => { if (root.contains(grid)) GK.sfx.end(); }, 700 + step * 1000 * n + 200);
        }
    };

    document.addEventListener('click', () => { if (selected && teams.length) { selected = null; renderResult(false); } });

    renderSetup();
})();
