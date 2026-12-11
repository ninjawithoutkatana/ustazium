(function () {
    'use strict';
    const A = window.UstaziumAccount;
    const root = document.getElementById('profileRoot');
    if (!A || !root) return;
    const { el, field, modal } = A;

    const card = (title, actions, acc, icon) => {
        const c = el('section', 'ua-card' + (acc ? ' ua-card--' + acc : ''));
        const head = el('div', 'ua-card-head');
        const left = el('div', 'ua-card-title');
        if (icon) { const ic = el('span', 'ua-ico'); ic.append(el('i', 'fas fa-' + icon)); left.append(ic); }
        left.append(el('h2', '', title));
        head.append(left);
        if (actions) head.append(actions);
        c.append(head);
        return c;
    };
    const pad2 = n => String(n).padStart(2, '0');
    const fmtDT = t => { const x = new Date(t); return pad2(x.getDate()) + '.' + pad2(x.getMonth() + 1) + '.' + x.getFullYear() + ' ' + pad2(x.getHours()) + ':' + pad2(x.getMinutes()); };
    const leftText = exp => {
        const ms = exp - Date.now();
        if (ms <= 0) return 'мерзімі өткен';
        const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4);
        return d ? d + ' күн ' + h + ' сағ' : h + ' сағ ' + m + ' мин';
    };
    const stat = (icon, label, value, acc) => {
        const t = el('div', 'ua-stat ua-stat--' + acc);
        const ic = el('span', 'ua-ico'); ic.append(el('i', 'fas fa-' + icon));
        const v = el('b', 'ua-stat-v', value);
        t.append(ic, el('div', 'ua-stat-t'));
        t.lastChild.append(v, el('span', '', label));
        t.val = v;
        return t;
    };
    const btn = (text, cls, fn) => {
        const b = el('button', 'ua-btn ' + (cls || ''), text);
        b.type = 'button';
        b.addEventListener('click', fn);
        return b;
    };
    const confirmBox = (text, onYes) => {
        modal('Растау', ({ body, close }) => {
            body.append(el('p', 'ua-empty', text));
            const row = el('div', 'ua-item-actions');
            row.append(btn('Жою', 'danger', () => { close(); onYes(); }), btn('Бас тарту', '', close));
            body.append(row);
        });
    };

    const guest = () => {
        let code = '', exp = 0;
        try { code = sessionStorage.getItem('ustazium-code') || ''; exp = Number(sessionStorage.getItem('ustazium-code-exp')) || 0; } catch { }
        const hero = el('section', 'ua-hero ua-hero--guest');
        const av = el('div', 'ua-hero-av'); av.append(el('i', 'fas fa-user-clock'));
        const info = el('div', 'ua-hero-info');
        if (code) { const top = el('div', 'ua-hero-meta'); top.append(el('span', 'ua-code', code)); info.append(top); }
        info.append(el('div', 'ua-hero-name', code ? 'Ustazium Pass арқылы кірдіңіз' : 'Жүйеге кірмедіңіз'));
        if (exp) {
            const low = el('div', 'ua-hero-meta');
            low.append(el('span', 'ua-badge wait', 'Қалды: ' + leftText(exp)), el('span', 'ua-hero-mail', 'Pass мерзімі: ' + fmtDT(exp) + ' дейін'));
            info.append(low);
        }
        hero.append(av, info);
        if (code) hero.append(btn('Шығу', '', () => {
            try { sessionStorage.removeItem('ustazium-gate'); sessionStorage.removeItem('ustazium-code'); sessionStorage.removeItem('ustazium-code-exp'); } catch { }
            location.href = '/index.html';
        }));
        root.append(hero);

        const c = card('Толық қолдану үшін жүйеге тіркеліңіз', null, 'sun', 'rocket');
        const perks = el('div', 'ua-perks');
        [['wand-magic-sparkles', 'Құралдар мен жасанды интеллект', 'Барлық құралды және Ustazium OiQor көмекшісін шектеусіз қолдану'], ['users', 'Сыныптарды сақтау', 'Оқушылар тізімі барлық құралдарда дайын тұрады'], ['book-open', 'Материал қосу', 'Тәжірибеңізбен бөлісіңіз'], ['star', 'Таңдаулылар', 'Қажетті құралдарды жинақтаңыз'], ['sync', 'Синхрондау', 'Деректер кез келген құрылғыда']].forEach(x => {
            const p = el('div', 'ua-perk');
            const ic = el('span', 'ua-ico'); ic.append(el('i', 'fas fa-' + x[0]));
            const t = el('div', 'ua-perk-t');
            t.append(el('b', '', x[1]), el('span', '', x[2]));
            p.append(ic, t);
            perks.append(p);
        });
        c.append(perks);
        if (code) c.append(el('p', 'ua-note', 'Тіркелгенде аккаунт осы Ustazium Pass-қа жалғанады және Pass мерзімі біткенде автоматты түрде жойылады.'));
        const row = el('div', 'ua-item-actions');
        const b = el('a', 'ua-btn primary', 'Тіркелу');
        b.href = '/sign.html?next=/fragment/profile.html#signup';
        const a2 = el('a', 'ua-btn', 'Кіру');
        a2.href = '/sign.html?next=/fragment/profile.html';
        row.append(b, a2);
        c.append(row);
        root.append(c);
    };

    const userCard = () => {
        const u = A.user();
        const hero = el('section', 'ua-hero');
        hero.append(el('div', 'ua-hero-av', (u.name || '?').slice(0, 1).toUpperCase()));
        const info = el('div', 'ua-hero-info');
        const name = el('div', 'ua-hero-name', u.name);
        const meta = el('div', 'ua-hero-meta');
        if (u.admin) meta.append(el('span', 'ua-badge ok', 'Админ'));
        if (u.code) meta.append(el('span', 'ua-badge wait', 'Pass'));
        const since = el('div', 'ua-hero-mail');
        const months = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'];
        const showSince = usr => {
            const d = usr && usr.created ? new Date(usr.created) : null;
            since.hidden = !d || isNaN(d);
            if (!since.hidden) since.textContent = 'Тіркелген күні: ' + d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
        };
        showSince(u);
        A.refresh().then(showSince);
        info.append(name, meta, el('div', 'ua-hero-mail', u.email), since);
        hero.append(info, btn('Шығу', '', async () => { await A.logout(); location.reload(); }));
        root.append(hero);
    };

    const codeInfoCard = () => {
        const u = A.user();
        if (!u || !u.code || !u.codeExp) return;
        const c = card('Ustazium Pass', null, 'sun', 'key');
        const row = el('div', 'ua-code-row');
        row.append(el('span', 'ua-code', u.code), el('span', 'ua-badge ' + (u.codeExp > Date.now() ? 'ok' : 'off'), u.codeExp > Date.now() ? 'Белсенді' : 'Мерзімі өткен'));
        c.append(row);
        const total = Math.max(1, u.codeExp - (u.created || u.codeExp - 864e5));
        const pct = Math.min(100, Math.max(0, Math.round((Date.now() - (u.created || 0)) / total * 100)));
        const bar = el('div', 'ua-bar'); const fill = el('i'); fill.style.width = pct + '%'; bar.append(fill);
        c.append(bar);
        const grid = el('div', 'ua-kv');
        [['Мерзімі', fmtDT(u.codeExp)], ['Қалды', leftText(u.codeExp)]].forEach(x => { const d = el('div'); d.append(el('span', '', x[0]), el('b', '', x[1])); grid.append(d); });
        c.append(grid, el('p', 'ua-note', 'Бұл аккаунт Ustazium Pass-қа жалғанған. Pass мерзімі біткен соң аккаунт пен оның деректері автоматты түрде жойылады.'));
        root.append(c);
    };

    const dangerCard = () => {
        const c = card('Аккаунтты жою', null, 'rose', 'user-slash');
        c.append(el('p', 'ua-note ua-note--plain', 'Аккаунт, сыныптар, таңдаулылар және қосқан материалдар біржола жойылады. Қайтару мүмкін емес.'));
        const row = el('div', 'ua-item-actions');
        row.append(btn('Аккаунтты жою', 'danger', () => {
            modal('Аккаунтты жою', ({ body, close }) => {
                const warn = el('div', 'ua-warn');
                warn.append(el('i', 'fas fa-triangle-exclamation'), el('p', '', 'Бұл әрекетті қайтару мүмкін емес. Барлық деректеріңіз біржола жойылады.'));
                const pw = el('input', 'ua-input'); pw.type = 'password'; pw.autocomplete = 'current-password';
                const ph = el('input', 'ua-input'); ph.autocomplete = 'off'; ph.placeholder = 'ЖОЮ';
                const err = el('p', 'ua-error'); err.hidden = true;
                const go = btn('Жою', 'danger', async () => {
                    err.hidden = true;
                    go.disabled = true;
                    try {
                        await A.deleteAccount(pw.value);
                        location.href = '/index.html';
                    } catch (ex) {
                        err.textContent = ex.code === 'invalid' ? 'Құпиясөз қате.' : ex.code === 'too many' ? 'Әрекет көп болды. Сәл күтіңіз.' : 'Қате болды. Кейінірек қайталаңыз.';
                        err.hidden = false;
                        sync();
                    }
                });
                let left = 5;
                const sync = () => {
                    const ok = ph.value.trim().toUpperCase() === 'ЖОЮ' && pw.value.length > 0 && left <= 0;
                    go.disabled = !ok;
                    go.textContent = left > 0 ? 'Жою (' + left + ')' : 'Жою';
                };
                const timer = setInterval(() => { if (left > 0) left--; sync(); if (left <= 0) clearInterval(timer); }, 1000);
                pw.addEventListener('input', sync);
                ph.addEventListener('input', sync);
                const cancel = btn('Бас тарту', '', () => { clearInterval(timer); close(); });
                const r = el('div', 'ua-item-actions');
                r.append(go, cancel);
                body.append(warn, field('Құпиясөзіңіз', pw), field('Растау үшін «ЖОЮ» деп жазыңыз', ph), err, r);
                sync();
            });
        }));
        c.append(row);
        root.append(c);
        return c;
    };

    const classModal = cls => {
        modal(cls ? 'Сыныпты өзгерту' : 'Сынып қосу', ({ body, close }) => {
            const name = el('input', 'ua-input');
            name.maxLength = 40;
            name.placeholder = 'Мысалы: 6 А';
            name.value = cls ? cls.name : '';
            const list = el('textarea', 'ua-input');
            list.rows = 10;
            list.placeholder = 'Әр жолға бір оқушы';
            list.value = cls ? cls.students.join('\n') : '';
            const err = el('p', 'ua-error');
            err.hidden = true;
            const save = btn('Сақтау', 'primary', () => {
                const students = list.value.split(/\r?\n|,/).map(s => s.trim()).filter(Boolean);
                if (!name.value.trim()) { err.textContent = 'Сынып атауын жазыңыз.'; err.hidden = false; return; }
                if (students.length > 100) { err.textContent = 'Бір сыныпта 100 оқушыға дейін.'; err.hidden = false; return; }
                if (cls) A.classes.update(cls.id, { name: name.value, students });
                else A.classes.add(name.value, students);
                close();
            });
            body.append(field('Сынып атауы', name), field('Оқушылар', list), err, save);
        });
    };

    const classesCard = () => {
        const c = card('Менің сыныптарым', btn('Сынып қосу', 'primary small', () => classModal(null)), 'sky', 'users');
        c.id = 'classes';
        const list = el('div', 'ua-list');
        c.append(list);
        const render = () => {
            list.innerHTML = '';
            const items = A.classes.list();
            if (!items.length) list.append(el('p', 'ua-empty', 'Әзірге бірде-бір сынып жоқ. «Сынып қосу» батырмасын басып сынып қосыңыз: оқушылар тізімі бар құралдарда ол бірден шығады, қайта енгізудің қажеті болмайды.'));
            items.forEach(cls => {
                const it = el('div', 'ua-item');
                const main = el('div', 'ua-item-main');
                main.append(el('div', 'ua-item-title', cls.name), el('div', 'ua-item-sub', cls.students.length + ' оқушы'));
                const acts = el('div', 'ua-item-actions');
                acts.append(
                    btn('Өзгерту', 'small', () => classModal(cls)),
                    btn('Жою', 'danger small', () => confirmBox('«' + cls.name + '» сыныбы жойылады.', () => A.classes.remove(cls.id)))
                );
                it.append(main, acts);
                list.append(it);
            });
        };
        window.addEventListener('ustazium:classes', render);
        render();
        root.append(c);
    };

    const matSub = m => [m.type, m.class, m.subject].filter(Boolean).join(' · ');

    const materialsCard = () => {
        const c = card('Менің материалдарым', null, 'lime', 'book-open');
        const ban = el('div', 'share-banner');
        const tx = el('div', 'share-text');
        const chips = el('div', 'share-chips');
        ['Бөлісу', 'Тәжірибе алмасу', 'Бірге дамыту'].forEach(t => chips.append(el('span', '', t)));
        tx.append(el('span', 'share-badge', 'Бірге өсеміз'), el('h2', 'share-title', 'Тәжірибеңізбен бөлісіңіз'), el('p', 'share-desc', 'Дайындаған кітабыңызды, жұмыс дәптеріңізді, презентацияңызды немесе сабақ жоспарыңызды қосыңыз: әріптестеріңіз пайдаланады, сіз де олардың тәжірибесінен үйренесіз.'), chips, btn('Материал қосу', 'primary', () => A.addMaterial(load)));
        const art = el('div', 'share-art');
        art.append(el('i'), el('i'), el('i'));
        ban.append(tx, art);
        const list = el('div', 'ua-list');
        c.append(ban, list);
        root.append(c);
        async function load() {
            list.innerHTML = '';
            try {
                const res = await A.api('/materials/mine');
                if (!res.items.length) list.append(el('p', 'ua-empty', 'Материал әлі қосылған жоқ. Қосқан материалыңыз тексеруден өткен соң Ustazium Materials бетінде көрінеді.'));
                res.items.forEach(m => {
                    const it = el('div', 'ua-item');
                    const main = el('div', 'ua-item-main');
                    const t = el('div', 'ua-item-title', m.title + ' ');
                    t.append(el('span', 'ua-badge ' + (m.status === 'ok' ? 'ok' : 'wait'), m.status === 'ok' ? 'Жарияланды' : 'Тексеруде'));
                    main.append(t, el('div', 'ua-item-sub', matSub(m)));
                    const acts = el('div', 'ua-item-actions');
                    acts.append(btn('Жою', 'danger small', () => confirmBox('«' + m.title + '» материалы жойылады.', async () => {
                        try { await A.api('/materials/' + m.id, 'DELETE'); } catch { }
                        load();
                    })));
                    it.append(main, acts);
                    list.append(it);
                });
            } catch {
                list.append(el('p', 'ua-empty', 'Тізімді жүктеу мүмкін болмады.'));
            }
        }
        load();
    };

    const adminTiles = {};
    const adminHero = () => {
        const h = el('section', 'ua-admin-hero');
        const top = el('div', 'ua-admin-top');
        const ic = el('span', 'ua-ico'); ic.append(el('i', 'fas fa-crown'));
        const t = el('div');
        t.append(el('b', '', 'Әкімші панелі'), el('span', '', 'Модерация, аккаунттар және Pass-тар'));
        top.append(ic, t);
        const grid = el('div', 'ua-stats');
        grid.setAttribute('role', 'tablist');
        const work = el('div', 'ua-admin-work');
        const tabs = {};
        const showTab = k => {
            Object.keys(tabs).forEach(n => {
                const on = n === k;
                tabs[n].tile.classList.toggle('is-active', on);
                tabs[n].tile.setAttribute('aria-selected', on ? 'true' : 'false');
                tabs[n].pane.hidden = !on;
            });
        };
        [['hourglass-half', 'Модерация', 'wait', 'rose'], ['users', 'Аккаунттар', 'users', 'sky'], ['key', 'Pass-тар', 'codes', 'sun'], ['comment-dots', 'Рефлексия', 'refl', 'rose']].forEach(x => {
            const st = stat(x[0], x[1], '…', x[3]);
            st.classList.add('ua-stat--tab');
            st.setAttribute('role', 'tab');
            st.tabIndex = 0;
            const pane = el('div', 'ua-pane');
            pane.hidden = true;
            tabs[x[2]] = { tile: st, pane };
            adminTiles[x[2]] = st.val;
            st.addEventListener('click', () => showTab(x[2]));
            st.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showTab(x[2]); } });
            grid.append(st);
            work.append(pane);
        });
        adminPanes = { wait: tabs.wait.pane, users: tabs.users.pane, codes: tabs.codes.pane, refl: tabs.refl.pane };
        h.append(top, grid, work);
        root.append(h);
        showTab('users');
    };
    let adminPanes = {};
    const setTile = (k, v) => { if (adminTiles[k]) adminTiles[k].textContent = v; };

    const chips = (opts, onPick) => {
        const row = el('div', 'ua-chips');
        const bs = opts.map(o => {
            const b = el('button', 'ua-chip', o[1]);
            b.type = 'button';
            b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('is-on', x === b)); onPick(o[0]); });
            return b;
        });
        bs[0].classList.add('is-on');
        bs.forEach(b => row.append(b));
        return row;
    };
    const paged = (host, nodes, per, empty) => {
        host.innerHTML = '';
        if (!nodes.length) { host.append(el('p', 'ua-empty', empty)); return; }
        let n = per;
        const more = btn('', 'small', () => { n += per; paint(); });
        const paint = () => {
            host.innerHTML = '';
            nodes.slice(0, n).forEach(x => host.append(x));
            if (nodes.length > n) { more.textContent = 'Тағы көрсету (' + (nodes.length - n) + ')'; host.append(more); }
        };
        paint();
    };
    const dtFmt = t => { const x = new Date(t); return pad2(x.getDate()) + '.' + pad2(x.getMonth() + 1) + '.' + x.getFullYear() + ' ' + pad2(x.getHours()) + ':' + pad2(x.getMinutes()); };
    const dayFmt = t => { if (!t) return ''; const x = new Date(t); return pad2(x.getDate()) + '.' + pad2(x.getMonth() + 1) + '.' + x.getFullYear(); };

    const adminCard = () => {
        const c = adminPanes.wait;
        const list = el('div', 'ua-list ua-scroll');
        c.append(list);
        async function load() {
            try {
                const res = await A.api('/admin/materials');
                setTile('wait', res.items.length);
                const nodes = res.items.map(m => {
                    const it = el('div', 'ua-item');
                    const main = el('div', 'ua-item-main');
                    const link = el('a', '', m.title);
                    link.href = m.link;
                    link.target = '_blank';
                    link.rel = 'noopener noreferrer';
                    const t = el('div', 'ua-item-title');
                    t.append(link);
                    main.append(t, el('div', 'ua-item-sub', matSub(m) + ' · ' + m.by));
                    if (m.desc) main.append(el('div', 'ua-item-sub', m.desc));
                    const acts = el('div', 'ua-item-actions');
                    const review = async action => {
                        try { await A.api('/admin/review', 'POST', { id: m.id, action }); } catch { }
                        load();
                    };
                    acts.append(btn('Бекіту', 'ok small', () => review('approve')), btn('Қабылдамау', 'danger small', () => review('reject')));
                    it.append(main, acts);
                    return it;
                });
                paged(list, nodes, 8, 'Тексеруді күтетін материал жоқ.');
            } catch {
                list.innerHTML = '';
                list.append(el('p', 'ua-empty', 'Тізімді жүктеу мүмкін болмады.'));
            }
        }
        load();
    };

    let reloadUsers = () => {};
    const accountsCard = () => {
        const c = adminPanes.users;
        const find = el('input', 'ua-input');
        find.placeholder = 'Аты, пошта немесе Pass бойынша іздеу';
        find.maxLength = 60;
        find.setAttribute('aria-label', 'Аккаунт іздеу');
        let mode = 'all';
        const bar = chips([['all', 'Барлығы'], ['pass', 'Pass-пен'], ['login', 'Логинмен'], ['soon', 'Мерзімі жақын']], v => { mode = v; draw(); });
        const accTitle = el('div', 'ua-count');
        const accList = el('div', 'ua-list ua-scroll');
        c.append(find, bar, accTitle, accList);
        let items = [];
        const me = (A.user() && A.user().email) || '';
        const draw = () => {
            const q = find.value.trim().toLowerCase();
            const shown = items.filter(x => {
                if (q && !(x.name + ' ' + x.email + ' ' + (x.code || '')).toLowerCase().includes(q)) return false;
                if (mode === 'pass') return !!x.code;
                if (mode === 'login') return !x.code;
                if (mode === 'soon') return x.codeExp && x.codeExp > Date.now() && x.codeExp - Date.now() < 3 * 864e5;
                return true;
            });
            accTitle.textContent = shown.length === items.length ? 'Барлығы: ' + items.length : 'Көрсетілді: ' + shown.length + ' / ' + items.length;
            const nodes = shown.map(x => {
                const it = el('div', 'ua-item');
                const av = el('div', 'ua-mini-av', (x.name || x.email || '?').trim().charAt(0).toUpperCase());
                const main = el('div', 'ua-item-main');
                const t = el('div', 'ua-item-title', x.name || x.email);
                if (x.admin) t.append(el('span', 'ua-badge', 'Әкімші'));
                if (x.code) t.append(el('span', 'ua-badge wait', x.code));
                main.append(t, el('div', 'ua-item-sub', x.email + (x.created ? ' · ' + dayFmt(x.created) : '') + (x.codeExp ? ' · Pass ' + dayFmt(x.codeExp) + ' дейін' : '')));
                it.append(av, main);
                if (!x.admin && x.email !== me) {
                    const acts = el('div', 'ua-item-actions');
                    acts.append(btn('Жою', 'danger small', () => confirmBox('«' + (x.name || x.email) + '» аккаунты барлық деректерімен біржола жойылады.', async () => {
                        try { await A.api('/admin/users/delete', 'POST', { email: x.email }); } catch { }
                        load();
                    })));
                    it.append(acts);
                }
                return it;
            });
            paged(accList, nodes, 10, items.length ? 'Ештеңе табылмады.' : 'Аккаунт жоқ.');
        };
        async function load() {
            try {
                const res = await A.api('/admin/users');
                items = res.items;
                setTile('users', items.length);
                draw();
            } catch {
                accList.innerHTML = '';
                accList.append(el('p', 'ua-empty', 'Тізімді жүктеу мүмкін болмады.'));
            }
        }
        find.addEventListener('input', draw);
        reloadUsers = load;
        load();
    };

    const reflCard = () => {
        const c = adminPanes.refl;
        const info = el('p', 'ua-empty', '');
        const row = el('div', 'ua-item-actions');
        const link = el('a', 'ua-btn', 'Нәтиже беті');
        link.href = '/reflection-result.html';
        link.target = '_blank';
        link.rel = 'noopener';
        const clear = btn('Барлығын өшіру', 'danger', () => confirmBox('Рефлексияның барлық жауаптары жойылады.', async () => {
            try { await A.api('/admin/reflection/clear', 'POST', {}); } catch { }
            load();
        }));
        row.append(link, clear);
        c.append(info, row);
        async function load() {
            try {
                const r = await A.api('/reflection?since=' + Date.now());
                setTile('refl', String(r.total));
                info.textContent = r.total ? 'Жауап саны: ' + r.total : 'Жауаптар жоқ';
                clear.disabled = !r.total;
            } catch { info.textContent = 'Жүктелмеді'; }
        }
        load();
    };

    const codesCard = () => {
        const c = adminPanes.codes;
        const gen = el('div', 'ua-gen');
        const label = el('input', 'ua-input');
        label.placeholder = 'Атауы';
        label.maxLength = 40;
        label.setAttribute('aria-label', 'Атауы');
        const opts = [[1, '1 минут (тест)'], [60, '1 сағат'], [1440, '1 күн'], [10080, '1 апта'], [43200, '1 ай'], [525600, '1 жыл']];
        let minVal = 43200;
        const acc = el('div', 'ua-acc');
        const head = el('button', 'ua-acc-head');
        head.type = 'button';
        head.setAttribute('aria-expanded', 'false');
        const headText = el('span', '', 'Мерзімі: 1 ай');
        head.append(headText, el('i', 'fas fa-chevron-down'));
        const panel = el('div', 'ua-acc-list');
        panel.hidden = true;
        const ob = opts.map(o => {
            const b = el('button', 'ua-acc-opt' + (o[0] === minVal ? ' is-on' : ''), o[1]);
            b.type = 'button';
            b.addEventListener('click', () => {
                minVal = o[0];
                ob.forEach(x => x.classList.toggle('is-on', x === b));
                headText.textContent = 'Мерзімі: ' + o[1];
                panel.hidden = true;
                head.setAttribute('aria-expanded', 'false');
                acc.classList.remove('is-open');
            });
            return b;
        });
        ob.forEach(b => panel.append(b));
        head.addEventListener('click', () => {
            const open = panel.hidden;
            panel.hidden = !open;
            head.setAttribute('aria-expanded', open ? 'true' : 'false');
            acc.classList.toggle('is-open', open);
        });
        acc.append(head, panel);
        const copy = code => { try { navigator.clipboard.writeText(code); } catch (e) { } };
        const make = btn('Pass жасау', 'primary', async () => {
            try {
                const r = await A.api('/admin/codes', 'POST', { label: label.value, minutes: minVal });
                label.value = '';
            } catch (e) { }
            load();
        });
        const form = el('div', 'ua-gen-form');
        const line = el('div', 'ua-gen-line');
        line.append(label, make);
        form.append(line, acc);
        gen.append(form);

        let mode = 'live', all = [], byCode = {};
        const bar = chips([['live', 'Белсенді'], ['dead', 'Мерзімі өткен'], ['all', 'Барлығы']], v => { mode = v; draw(); });
        const list = el('div', 'ua-list ua-scroll');
        const draw = () => {
            const shown = all.filter(k => mode === 'all' || (mode === 'live') === (k.exp >= Date.now()));
            const nodes = shown.map(k => {
                const it = el('div', 'ua-ticket');
                const expired = k.exp < Date.now();
                if (expired) it.classList.add('is-off');
                const left = el('div', 'ua-ticket-main');
                left.append(el('div', 'ua-ticket-code', k.code));
                const own = byCode[k.code];
                const meta = el('div', 'ua-item-sub', (k.label ? k.label + ' · ' : '') + (expired ? 'мерзімі өткен ' : 'дейін ') + dtFmt(k.exp));
                left.append(meta);
                const total = Math.max(1, k.exp - (k.created || k.exp - 30 * 864e5));
                const bar2 = el('div', 'ua-ticket-bar');
                const fill = el('i', '');
                fill.style.width = (expired ? 0 : Math.max(4, Math.min(100, (k.exp - Date.now()) / total * 100))) + '%';
                bar2.append(fill);
                left.append(bar2);
                const side = el('div', 'ua-ticket-side');
                const st = el('span', 'ua-badge' + (expired ? ' off' : own ? ' wait' : ''), expired ? 'Мерзімі өткен' : own ? 'Аккаунт тіркелген' : 'Бос');
                side.append(st);
                if (own) side.append(el('div', 'ua-item-sub', own.name || own.email));
                const acts = el('div', 'ua-item-actions');
                acts.append(
                    btn('Көшіру', 'small', () => copy(k.code)),
                    btn('Жою', 'danger small', () => confirmBox('Pass ' + k.code + ' жойылады. Оған тіркелген аккаунт деректерімен бірге жойылады.', async () => { try { await A.api('/admin/codes/delete', 'POST', { code: k.code }); } catch (e) { } load(); reloadUsers(); }))
                );
                side.append(acts);
                it.append(left, side);
                return it;
            });
            paged(list, nodes, 8, 'Pass жоқ.');
        };
        async function load() {
            try {
                const res = await A.api('/admin/codes');
                all = res.items;
                try { const us = await A.api('/admin/users'); byCode = {}; us.items.forEach(u => { if (u.code) byCode[u.code] = u; }); } catch (e) { }
                setTile('codes', all.filter(k => k.exp > Date.now()).length);
                draw();
            } catch {
                list.innerHTML = '';
                list.append(el('p', 'ua-empty', 'Тізімді жүктеу мүмкін болмады.'));
            }
        }
        c.append(gen, bar, list);
        load();
    };

    const testCard = () => {
        const c = card('Тест алаңы', null, 'sky', 'flask');
        c.classList.add('ua-test');
        c.append(el('p', 'ua-note ua-note--plain', 'Әзірге сынақтағы құралдар осында орналасады.'));
        const row = el('div', 'ua-item-actions');
        row.append(btn('Ustazium BilimBoard', 'primary', () => { location.href = '/experimental/BilimBoard/index.html'; }));
        c.append(row);
        root.append(c);
    };

    if (!A.loggedIn()) {
        guest();
        return;
    }
    userCard();
    const userEl = root.lastElementChild;
    const placeQuick = () => { if (window.UstaziumQuick) userEl.after(window.UstaziumQuick()); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', placeQuick); else placeQuick();
    codeInfoCard();
    classesCard();
    materialsCard();
    let adminShown = false;
    let dangerEl = null;
    const showAdmin = () => { if (!adminShown) { adminShown = true; adminHero(); adminCard(); accountsCard(); codesCard(); reflCard(); if (dangerEl) root.append(dangerEl); testCard(); } };
    const moveTest = () => { const t = root.querySelector('.ua-test'); if (t) root.append(t); };
    if (A.isAdmin()) showAdmin();
    A.refresh().then(u => { if (u && u.admin) showAdmin(); });
    dangerEl = dangerCard();
    moveTest();
})();
