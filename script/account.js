(function () {
    'use strict';
    if (window.UstaziumAccount) return;

    const API = window.USTAZIUM_ACCOUNTS_API || 'https://ustazium-accounts.ninjawithoutkatana.workers.dev';
    const K_TOKEN = 'ustazium-token', K_USER = 'ustazium-user', K_CLASSES = 'ustazium-classes';

    const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
    const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
    const del = k => { try { localStorage.removeItem(k); } catch { } };
    const emit = name => window.dispatchEvent(new CustomEvent(name));
    const el = (tag, cls, text) => {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined) n.textContent = text;
        return n;
    };
    const btn = (text, cls, fn) => {
        const b = el('button', cls, text);
        b.type = 'button';
        b.addEventListener('click', fn);
        return b;
    };
    const uid = () => Math.random().toString(36).slice(2, 10);

    if (!document.querySelector('link[href*="account.css"]')) {
        const l = el('link');
        l.rel = 'stylesheet';
        l.href = '/stylesheet/account.css?v=17z';
        document.head.appendChild(l);
    }

    let token = get(K_TOKEN, '');
    let user = token ? get(K_USER, null) : null;

    const api = async (path, method, body) => {
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers.Authorization = 'Bearer ' + token;
        let res;
        try {
            res = await fetch(API + path, { method: method || 'GET', headers, body: body === undefined ? undefined : JSON.stringify(body) });
        } catch {
            const e = new Error('network');
            e.code = 'network';
            throw e;
        }
        let data = {};
        try { data = await res.json(); } catch { }
        if (!res.ok) {
            if (res.status === 401 && token && path !== '/login' && path !== '/account/delete') {
                drop();
                if (window.top === window.self && !/\/sign\.html$/.test(location.pathname)) location.reload();
            }
            const e = new Error(data.error || 'error');
            e.code = data.error || 'error';
            e.status = res.status;
            throw e;
        }
        return data;
    };

    const drop = () => {
        token = '';
        user = null;
        del(K_TOKEN);
        del(K_USER);
        emit('ustazium:auth');
    };

    const accept = data => {
        token = data.token;
        user = data.user;
        set(K_TOKEN, token);
        set(K_USER, user);
        try { sessionStorage.removeItem('ustazium-code'); sessionStorage.removeItem('ustazium-code-exp'); } catch { }
        emit('ustazium:auth');
        sync();
        favSync();
    };

    const local = () => {
        const d = get(K_CLASSES, null);
        if (!d || !Array.isArray(d.classes)) return { classes: [], active: '', updated: 0 };
        return d;
    };
    const store = (d, touch) => {
        const next = { classes: d.classes, active: d.active || '', updated: touch ? Date.now() : d.updated || 0 };
        set(K_CLASSES, next);
        emit('ustazium:classes');
        return next;
    };

    let pushTimer = 0;
    const push = () => {
        clearTimeout(pushTimer);
        if (!token) return;
        pushTimer = setTimeout(async () => {
            try {
                const d = local();
                const res = await api('/data', 'PUT', d);
                set(K_CLASSES, res.data);
            } catch { }
        }, 900);
    };

    const sync = async () => {
        if (!token) return;
        try {
            const res = await api('/data');
            const remote = res.data;
            const mine = local();
            if (!remote) {
                if (mine.classes.length) push();
            } else if (!mine.classes.length || (remote.updated || 0) > (mine.updated || 0)) {
                store(remote, false);
            } else if ((mine.updated || 0) > (remote.updated || 0)) {
                push();
            }
        } catch { }
    };

    const K_FAV = 'ustazium-fav', K_FAVT = 'ustazium-fav-updated';
    const favList = () => { const v = get(K_FAV, []); return Array.isArray(v) ? v.filter(x => typeof x === 'string') : []; };
    let favTimer = 0;
    const favPush = () => {
        clearTimeout(favTimer);
        if (!token) return;
        favTimer = setTimeout(async () => {
            try {
                const res = await api('/favs', 'PUT', { list: favList() });
                set(K_FAVT, res.data.updated);
            } catch { }
        }, 700);
    };
    const favSync = async () => {
        if (!token) return;
        try {
            const remote = (await api('/favs')).data;
            const mine = favList();
            const t = get(K_FAVT, 0);
            if (!remote) {
                if (mine.length) favPush();
            } else if (!t) {
                set(K_FAV, [...new Set([...remote.list, ...mine])]);
                set(K_FAVT, remote.updated);
                if (mine.some(x => !remote.list.includes(x))) favPush();
                emit('ustazium:favs');
            } else if (remote.updated > t) {
                set(K_FAV, remote.list);
                set(K_FAVT, remote.updated);
                emit('ustazium:favs');
            }
        } catch { }
    };
    window.addEventListener('ustazium:fav-changed', () => { if (!token) return; set(K_FAVT, Date.now()); favPush(); });

    const classes = {
        list: () => local().classes,
        get: id => local().classes.find(c => c.id === id) || null,
        activeId: () => {
            const d = local();
            return d.classes.some(c => c.id === d.active) ? d.active : '';
        },
        active() { return this.get(this.activeId()); },
        setActive(id) {
            const d = local();
            store({ classes: d.classes, active: id || '', updated: d.updated }, false);
        },
        add(name, students) {
            const d = local();
            const c = { id: uid(), name: String(name).trim().slice(0, 40), students: (students || []).map(s => String(s).trim()).filter(Boolean).slice(0, 100) };
            d.classes.push(c);
            store({ classes: d.classes, active: d.active || c.id }, true);
            push();
            return c;
        },
        update(id, patch) {
            const d = local();
            const c = d.classes.find(x => x.id === id);
            if (!c) return;
            if (patch.name !== undefined) c.name = String(patch.name).trim().slice(0, 40) || c.name;
            if (patch.students) c.students = patch.students.map(s => String(s).trim()).filter(Boolean).slice(0, 100);
            store(d, true);
            push();
        },
        remove(id) {
            const d = local();
            d.classes = d.classes.filter(c => c.id !== id);
            if (d.active === id) d.active = '';
            store(d, true);
            push();
        }
    };

    const modal = (title, build, opts) => {
        const back = el('div', 'ua-modal-back');
        const box = el('div', 'ua-modal');
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-modal', 'true');
        const head = el('div', 'ua-modal-head');
        head.append(el('strong', '', title));
        const x = el('button', 'ua-x', '×');
        x.type = 'button';
        x.setAttribute('aria-label', 'Жабу');
        head.append(x);
        const body = el('div', 'ua-modal-body');
        box.append(head, body);
        back.append(box);
        const close = () => {
            back.remove();
            document.removeEventListener('keydown', onKey);
            if (opts && opts.onClose) opts.onClose();
        };
        const onKey = e => { if (e.key === 'Escape') close(); };
        x.addEventListener('click', close);
        back.addEventListener('mousedown', e => { if (e.target === back) close(); });
        document.addEventListener('keydown', onKey);
        document.body.append(back);
        build({ body, close });
        const first = body.querySelector('input,textarea,select');
        if (first) first.focus();
        return { close };
    };

    const field = (label, control) => {
        const w = el('label', 'ua-field');
        w.append(el('span', '', label), control);
        return w;
    };

    const picker = opts => {
        opts = opts || {};
        const wrap = el('div', 'ua-picker');
        wrap.append(el('span', 'ua-picker-label', 'Сынып'));
        const sel = el('select', 'ua-select');
        sel.setAttribute('aria-label', 'Сынып таңдау');
        const manage = el('a', 'ua-picker-link', 'Сыныптар');
        manage.href = '/fragment/profile.html#classes';
        const render = () => {
            const list = classes.list();
            const cur = sel.value;
            sel.innerHTML = '';
            const none = el('option', '', list.length ? 'Сынып таңдалмаған' : 'Сынып қосылмаған');
            none.value = '';
            sel.append(none);
            list.forEach(c => {
                const o = el('option', '', c.name + ' · ' + c.students.length);
                o.value = c.id;
                sel.append(o);
            });
            sel.value = list.some(c => c.id === cur) ? cur : '';
        };
        sel.addEventListener('change', () => {
            if (opts.onPick) opts.onPick(classes.get(sel.value));
        });
        window.addEventListener('ustazium:classes', render);
        render();
        wrap.append(sel, manage);
        return wrap;
    };

    const deleteAccount = async password => {
        await api('/account/delete', 'POST', { password });
        drop();
        try { sessionStorage.removeItem('ustazium-gate'); sessionStorage.removeItem('ustazium-code'); sessionStorage.removeItem('ustazium-code-exp'); } catch { }
        del(K_CLASSES);
        del(K_FAV);
        del(K_FAVT);
        emit('ustazium:classes');
        emit('ustazium:favs');
    };

    window.UstaziumAccount = {
        api,
        deleteAccount,
        classes,
        picker,
        modal,
        field,
        el,
        user: () => user,
        loggedIn: () => !!token && !!user,
        isAdmin: () => !!(user && user.admin),
        register: async (name, email, password, code) => accept(await api('/register', 'POST', { name, email, password, code })),
        login: async (email, password) => accept(await api('/login', 'POST', { email, password })),
        logout: async () => {
            clearTimeout(pushTimer);
            let saved = true;
            const d = local();
            if (d.classes.length) {
                try { await api('/data', 'PUT', d); } catch { saved = false; }
            }
            try { await api('/logout', 'POST', {}); } catch { }
            drop();
            try { sessionStorage.removeItem('ustazium-gate'); sessionStorage.removeItem('ustazium-code'); sessionStorage.removeItem('ustazium-code-exp'); } catch { }
            if (saved) { del(K_CLASSES); emit('ustazium:classes'); }
            del(K_FAV);
            del(K_FAVT);
            emit('ustazium:favs');
        },
        refresh: async () => {
            if (!token) return null;
            try {
                const res = await api('/me');
                user = res.user;
                set(K_USER, user);
                emit('ustazium:auth');
                return user;
            } catch { return null; }
        },
        gate: (reason, opts) => {
            const UA = window.UstaziumAccount;
            if (UA.loggedIn()) return true;
            if (document.querySelector('.ua-gate')) return false;
            const o = opts || {};
            const next = encodeURIComponent(o.next || location.pathname + location.search);
            const back = el('div', 'ua-gate');
            const box = el('div', 'ua-gate-box');
            box.setAttribute('role', 'dialog');
            box.setAttribute('aria-modal', 'true');
            const close = () => {
                back.remove();
                document.removeEventListener('keydown', esc);
                if (o.onClose) o.onClose();
            };
            const esc = e => { if (e.key === 'Escape') close(); };

            const top = el('div', 'ua-gate-top');
            const logo = el('img', 'ua-gate-logo');
            logo.src = '/visual/icon/icon_ustazium.svg';
            logo.alt = 'Ustazium';
            logo.width = 44;
            logo.height = 44;
            const art = el('div', 'ua-gate-art');
            art.innerHTML = '<svg viewBox="0 0 170 110" aria-hidden="true"><g class="ga"><rect x="22" y="22" width="76" height="62" rx="12" fill="#7c5cff" stroke="#fff" stroke-width="3" transform="rotate(-9 60 53)"/></g><g class="gb"><rect x="52" y="14" width="76" height="62" rx="12" fill="#ffd93d" stroke="#fff" stroke-width="3" transform="rotate(7 90 45)"/><circle cx="90" cy="38" r="9" fill="#1f1b3d"/><path d="M72 66q18-20 36 0" fill="#1f1b3d"/></g><g class="gc"><path d="M130 44l16 6v16c0 12-8 20-16 24-8-4-16-12-16-24V50z" fill="#7ed957" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M122 68l6 6 11-12" fill="none" stroke="#1f1b3d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M20 12l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fff"/><circle cx="154" cy="22" r="4" fill="#6fd3ff"/></svg>';
            const brand = el('div', 'ua-gate-id');
            brand.append(logo, el('span', 'ua-gate-brand', 'Ustazium'));
            top.append(brand, art);
            const x = btn('×', 'ua-gate-x', close);
            x.setAttribute('aria-label', 'Жабу');
            top.append(x);

            const body = el('div', 'ua-gate-body');
            const list = el('ul', 'ua-gate-list');
            ['Жасанды интеллект құралдары', 'Сыныптар мен таңдаулылар барлық құрылғыда', 'Өз материалыңызды жариялау'].forEach(t => list.append(el('li', '', t)));
            const row = el('div', 'ua-gate-row');
            const login = el('a', 'ua-gate-btn main', 'Кіру');
            login.href = '/sign.html?next=' + next;
            const reg = el('a', 'ua-gate-btn', 'Тіркелу');
            reg.href = '/sign.html?next=' + next + '#signup';
            row.append(login, reg);
            body.append(
                el('h2', 'ua-gate-title', 'Жүйеге кіру қажет'),
                el('p', 'ua-gate-text', reason || 'Бұл құрал тек тіркелген пайдаланушыларға қолжетімді. Аккаунт ашу тегін және бір минут алады.'),
                list, row, btn('Кейінірек', 'ua-gate-later', close)
            );
            box.append(top, body);
            back.append(box);
            back.addEventListener('click', e => { if (e.target === back) close(); });
            document.addEventListener('keydown', esc);
            document.body.append(back);
            login.focus();
            return false;
        },
        aiFetch: async (url, init, opts) => {
            if (!window.UstaziumAccount.gate()) {
                const e = new Error('Жүйеге кіру қажет');
                e.auth = true;
                throw e;
            }
            const o = Object.assign({}, init);
            if (!opts || opts.token !== false) o.headers = Object.assign({}, o.headers, { Authorization: 'Bearer ' + token });
            const res = await fetch(url, o);
            if (res.status === 401) {
                drop();
                window.UstaziumAccount.gate('Сессия аяқталды. Қайта кіріңіз.');
                const e = new Error('Жүйеге кіру қажет');
                e.auth = true;
                throw e;
            }
            return res;
        },
        requireLogin: () => {
            if (window.UstaziumAccount.loggedIn()) return true;
            location.href = '/sign.html?next=' + encodeURIComponent(location.pathname + location.search);
            return false;
        }
    };

    if (token) { window.UstaziumAccount.refresh(); sync(); favSync(); }
})();
