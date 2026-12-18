(() => {
    'use strict';
    const Q = window.QuizCore;
    if (!Q) return;
    const API = window.USTAZIUM_QUIZ_API || 'https://ustazium-quiz.ninjawithoutkatana.workers.dev';
    const OIQOR_API = 'https://ustazium-oiqor.ninjawithoutkatana.workers.dev';
    const MODELS = ['openai/gpt-oss-20b', 'openai/gpt-oss-120b', 'qwen/qwen3-32b'];
    const K = { ai: 'ustazium-qz-ai-next', mine: 'ustazium-qz-mine', name: 'ustazium-qz-name' };
    const AI_COOLDOWN_MS = 120000;
    const POLL_MS = 6000;
    const MAX_QUESTIONS = 100;
    const $ = id => document.getElementById(id);
    const params = new URLSearchParams(location.search);
    const base = () => location.origin + location.pathname;
    const lsGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
    const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
    const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
    const clock = s => String(Math.floor(Math.max(0, s) / 60)).padStart(2, '0') + ':' + String(Math.max(0, s) % 60).padStart(2, '0');

    const el = (tag, cls, text) => {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined) n.textContent = text;
        return n;
    };
    const setStatus = (id, text, kind) => {
        const n = $(id);
        n.textContent = text;
        n.dataset.kind = kind || '';
    };
    const copy = async text => {
        try { await navigator.clipboard.writeText(text); return true; }
        catch { window.prompt('Көшіріп алыңыз:', text); return false; }
    };
    const download = (name, text, type) => {
        const url = URL.createObjectURL(new Blob([text], { type }));
        const a = document.createElement('a');
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
    };
    const stamp = () => new Date().toISOString().slice(0, 10);

    const api = async (path, body) => {
        const res = await fetch(API + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined);
        const data = await res.json().catch(() => null);
        if (!res.ok) { const e = new Error('api'); e.status = res.status; throw e; }
        return data;
    };

    const toWire = list => list.map(q => ({ t: q.text, o: q.options, c: q.correctIndex, e: q.explanation || '' }));
    const fromWire = list => list.map(q => ({ text: q.t, options: q.o, correctIndex: q.c, explanation: q.e || '' }));
    const normalize = raw => {
        const text = String(raw.text ?? raw.q ?? raw.t ?? '').trim().slice(0, 300);
        const options = (raw.options ?? raw.o ?? []).map(x => String(x ?? '').trim().slice(0, 180));
        const c = Number(raw.correctIndex ?? raw.c);
        if (!text || options.length !== 4 || options.some(x => !x) || new Set(options.map(x => x.toLowerCase())).size !== 4 || !Number.isInteger(c) || c < 0 || c > 3) return null;
        return { text, options, correctIndex: c, explanation: String(raw.explanation ?? raw.e ?? '').trim().slice(0, 300) };
    };
    const shuffled = arr => {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
        return a;
    };

    const aiLeft = () => Math.max(0, Math.ceil(((+lsGet(K.ai, 0) || 0) - Date.now()) / 1000));
    let aiBusy = false;
    const paintAi = () => {
        const btn = $('aiGen');
        if (!btn) return;
        const left = aiLeft();
        if (aiBusy) { btn.disabled = true; return; }
        btn.disabled = left > 0;
        btn.lastChild.textContent = left > 0 ? ' OiQor: ' + clock(left) : ' OiQor-мен жасау';
        $('aiHint').textContent = left > 0 ? 'OiQor чатынан ' + clock(left) + ' кейін сұрай аласыз' : '';
    };

    const parseAiJson = text => {
        let s = text.replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/```(?:json)?/gi, '').trim();
        const a = s.indexOf('[');
        if (a < 0) return [];
        s = s.slice(a);
        const b = s.lastIndexOf(']');
        const tryParse = x => { try { const v = JSON.parse(x); return Array.isArray(v) ? v : null; } catch { return null; } };
        let v = b > 0 ? tryParse(s.slice(0, b + 1)) : null;
        if (!v) { const k = s.lastIndexOf('}'); if (k > 0) v = tryParse(s.slice(0, k + 1) + ']'); }
        return v || [];
    };

    const generate = async () => {
        if (!window.UstaziumAccount.gate()) return;
        if (aiBusy || aiLeft() > 0) return;
        const topic = $('aiTopic').value.trim();
        if (topic.length < 3) { setStatus('aiStatus', 'Тақырыпты жазыңыз (кемінде 3 таңба).', 'bad'); $('aiTopic').focus(); return; }
        const grade = $('aiGrade').value.trim();
        const count = Math.min(8, Math.max(3, parseInt($('aiCount').value, 10) || 5));
        $('aiCount').value = count;
        aiBusy = true;
        lsSet(K.ai, Date.now() + AI_COOLDOWN_MS);
        $('aiGen').disabled = true;
        $('aiGen').lastChild.textContent = ' OiQor ойлануда…';
        setStatus('aiStatus', 'Сұрақтар жасалып жатыр…', '');
        const messages = [
            { role: 'system', content: 'Сен тәжірибелі мұғалімсің. Тек JSON массивін қайтар, басқа мәтін жазба. Әр элемент: {"q":"сұрақ","o":["A","B","C","D"],"c":дұрыс_жауап_индексі_0-3,"e":"қысқа түсіндірме"}. Нұсқалар төртеу, бір-біріне ұқсамайтын, тек біреуі дұрыс. Тілі: тақырып қай тілде жазылса, сол тілде (әдепкі қазақша).' },
            { role: 'user', content: 'Тақырып: ' + topic + (grade ? '\nСынып: ' + grade : '') + '\nСұрақ саны: ' + count }
        ];
        let items = [];
        let limited = false;
        for (const model of MODELS) {
            try {
                const res = await window.UstaziumAccount.aiFetch(OIQOR_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model, messages, temperature: 0.5, max_tokens: 1800 }) });
                const data = await res.json().catch(() => null);
                if (res.ok) {
                    items = parseAiJson(String(data?.choices?.[0]?.message?.content || ''));
                    if (items.length) break;
                } else if (res.status === 429) { limited = true; break; }
            } catch { }
        }
        const good = items.map(normalize).filter(Boolean).slice(0, count).map(q => {
            const order = shuffled([0, 1, 2, 3]);
            return { ...q, options: order.map(i => q.options[i]), correctIndex: order.indexOf(q.correctIndex) };
        });
        aiBusy = false;
        if (!good.length) {
            setStatus('aiStatus', limited ? 'OiQor қазір бос емес. Кейінірек қайталаңыз.' : 'OiQor жарамды сұрақ бере алмады. Тақырыпты нақтылап, қайталаңыз.', 'bad');
        } else {
            Q.addQuestions(good);
            setStatus('aiStatus', good.length + ' сұрақ қосылды. Дұрыс жауаптарды тексеріңіз.', 'ok');
        }
        paintAi();
    };

    const b64e = bytes => { let s = ''; bytes.forEach(b => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
    const b64d = str => { const s = atob(str.replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(s, c => c.charCodeAt(0)); };
    const pump = async (stream, bytes) => {
        const w = stream.writable.getWriter();
        w.write(bytes);
        w.close();
        return new Uint8Array(await new Response(stream.readable).arrayBuffer());
    };
    const packShare = async obj => {
        const raw = new TextEncoder().encode(JSON.stringify(obj));
        if (typeof CompressionStream === 'function') return 'z.' + b64e(await pump(new CompressionStream('deflate-raw'), raw));
        return 'p.' + b64e(raw);
    };
    const unpackShare = async str => {
        const kind = str.slice(0, 2), bytes = b64d(str.slice(2));
        const raw = kind === 'z.' ? await pump(new DecompressionStream('deflate-raw'), bytes) : bytes;
        return JSON.parse(new TextDecoder().decode(raw));
    };

    const settingsWire = () => { const s = Q.getSettings(); return { sq: s.sq, sa: s.sa, card: s.card, m: s.m, s: s.s }; };
    const countImages = () => Q.getQuestions().filter(q => q.image).length;

    const shareLink = async () => {
        const list = Q.getQuestions();
        if (!list.length) { setStatus('shareStatus', 'Алдымен сұрақ қосыңыз.', 'bad'); return; }
        try {
            const code = await packShare({ v: 1, q: toWire(list), s: settingsWire() });
            const link = base() + '#d=' + code;
            $('shareOut').value = link;
            $('shareOut').classList.remove('hidden');
            await copy(link);
            const imgs = countImages();
            setStatus('shareStatus', 'Сілтеме көшірілді' + (link.length > 6000 ? '. Сілтеме ұзын, мессенджерде қиылуы мүмкін: сынып режимін қолданыңыз' : '') + (imgs ? '. Суреттер сілтемеге кірмейді' : '') + '.', link.length > 6000 ? 'bad' : 'ok');
        } catch { setStatus('shareStatus', 'Сілтеме жасалмады.', 'bad'); }
    };

    const exportJson = () => {
        const list = Q.getQuestions();
        if (!list.length) { setStatus('shareStatus', 'Алдымен сұрақ қосыңыз.', 'bad'); return; }
        const data = { format: 'ustazium-quiz', version: 1, settings: Q.getSettings(), questions: list.map(q => ({ text: q.text, options: q.options, correctIndex: q.correctIndex, explanation: q.explanation || '' })) };
        download('quiz-' + stamp() + '.json', JSON.stringify(data, null, 2), 'application/json');
        setStatus('shareStatus', 'JSON файл жүктелді' + (countImages() ? '. Суреттер файлға кірмейді' : '') + '.', 'ok');
    };

    const csvCell = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const toCsv = rows => '﻿' + rows.map(r => r.map(csvCell).join(';')).join('\r\n');
    const exportCsv = () => {
        const list = Q.getQuestions();
        if (!list.length) { setStatus('shareStatus', 'Алдымен сұрақ қосыңыз.', 'bad'); return; }
        const rows = [['Сұрақ', '1', '2', '3', '4', 'Дұрыс (1-4)', 'Түсіндірме'], ...list.map(q => [q.text, ...q.options, q.correctIndex + 1, q.explanation || ''])];
        download('quiz-' + stamp() + '.csv', toCsv(rows), 'text/csv;charset=utf-8');
        setStatus('shareStatus', 'CSV файл жүктелді.', 'ok');
    };

    const parseCsv = text => {
        const src = text.replace(/^﻿/, '');
        const first = src.split(/\r?\n/, 1)[0] || '';
        const delim = [';', '\t', ','].map(d => [d, first.split(d).length]).sort((a, b) => b[1] - a[1])[0][0];
        const rows = [];
        let row = [], cell = '', quoted = false;
        for (let i = 0; i < src.length; i++) {
            const ch = src[i];
            if (quoted) {
                if (ch === '"') { if (src[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += ch;
            } else if (ch === '"') quoted = true;
            else if (ch === delim) { row.push(cell); cell = ''; }
            else if (ch === '\n' || ch === '\r') { if (ch === '\r' && src[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
            else cell += ch;
        }
        if (cell || row.length) { row.push(cell); rows.push(row); }
        return rows.filter(r => r.some(x => String(x).trim()));
    };

    const importFile = async file => {
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) { setStatus('shareStatus', 'Файл тым үлкен (2 МБ-тан аспауы керек).', 'bad'); return; }
        try {
            const text = await file.text();
            let found = [];
            if (/\.json$/i.test(file.name) || /^\s*[\[{]/.test(text)) {
                const data = JSON.parse(text);
                const arr = Array.isArray(data) ? data : data.questions;
                found = (arr || []).map(normalize);
            } else {
                const rows = parseCsv(text);
                const skip = rows.length && !/^[1-4]$/.test(String(rows[0][5] || '').trim()) ? 1 : 0;
                found = rows.slice(skip).map(r => normalize({ text: r[0], options: [r[1], r[2], r[3], r[4]], correctIndex: Number(r[5]) - 1, explanation: r[6] }));
            }
            const good = found.filter(Boolean);
            const skipped = found.length - good.length;
            if (!good.length) { setStatus('shareStatus', 'Файлда жарамды сұрақ табылмады.', 'bad'); return; }
            const room = MAX_QUESTIONS - Q.getQuestions().length;
            Q.addQuestions(good.slice(0, Math.max(0, room)));
            setStatus('shareStatus', Math.min(good.length, room) + ' сұрақ қосылды' + (skipped ? ', ' + skipped + ' жол өткізілді' : '') + (good.length > room ? ', шектеу ' + MAX_QUESTIONS : '') + '.', 'ok');
        } catch { setStatus('shareStatus', 'Файлды оқу мүмкін болмады. JSON немесе CSV пішімін тексеріңіз.', 'bad'); }
        $('importInput').value = '';
    };

    const studentLink = code => base() + '?q=' + code;
    const teacherLink = (code, key) => base() + '?r=' + code + '&k=' + key;

    const renderMine = () => {
        const box = $('classMine');
        box.replaceChildren();
        const mine = lsGet(K.mine, []);
        if (!mine.length) return;
        box.append(el('h4', '', 'Менің сынып тесттерім'));
        mine.forEach((m, i) => {
            const row = el('div', 'qz-item');
            const info = el('div', '');
            info.append(el('b', '', m.title || 'Викторина'), el('small', '', m.code + ' · ' + new Date(m.created).toLocaleDateString('kk-KZ')));
            const btns = el('div', 'qz-item-btns');
            const b1 = el('button', 'secondary small', 'Оқушы сілтемесі');
            b1.type = 'button';
            b1.addEventListener('click', async () => { if (await copy(studentLink(m.code))) setStatus('classStatus', 'Оқушы сілтемесі көшірілді.', 'ok'); });
            const b2 = el('button', 'small', 'Нәтижелер');
            b2.type = 'button';
            b2.addEventListener('click', () => { location.href = teacherLink(m.code, m.key); });
            const b3 = el('button', 'danger small', '×');
            b3.type = 'button';
            b3.title = 'Жою';
            b3.addEventListener('click', async () => {
                if (!confirm('Тестті жойсаңыз, оқушы сілтемесі мен нәтижелер де жойылады. Жою керек пе?')) return;
                b3.disabled = true;
                try { await api('/delete', { code: m.code, key: m.key }); }
                catch (e) { if (e.status !== 404) { b3.disabled = false; setStatus('classStatus', 'Жою мүмкін болмады. Кейінірек қайталаңыз.', 'bad'); return; } }
                const l = lsGet(K.mine, []).filter(x => x.code !== m.code); lsSet(K.mine, l); renderMine();
            });
            btns.append(b1, b2, b3);
            row.append(info, btns);
            box.append(row);
        });
    };

    let creating = false;
    const createClass = async () => {
        if (creating) return;
        const list = Q.getQuestions();
        if (!list.length) { setStatus('classStatus', 'Алдымен сұрақ қосыңыз.', 'bad'); return; }
        const valid = list.map(q => normalize(q));
        if (valid.some(x => !x)) { setStatus('classStatus', 'Кейбір сұрақтар қате: нұсқалар қайталанбауы керек.', 'bad'); return; }
        if (list.length > 40) { setStatus('classStatus', 'Сынып режимінде 40 сұраққа дейін.', 'bad'); return; }
        creating = true;
        $('classCreate').disabled = true;
        setStatus('classStatus', 'Сілтеме жасалып жатыр…', '');
        try {
            const title = $('classTitle').value.trim();
            const res = await api('/create', { title, quiz: { questions: toWire(valid), settings: settingsWire() } });
            const mine = lsGet(K.mine, []);
            mine.unshift({ code: res.code, key: res.key, title, created: Date.now() });
            lsSet(K.mine, mine.slice(0, 20));
            renderMine();
            const link = studentLink(res.code);
            await copy(link);
            setStatus('classStatus', 'Дайын. Оқушы сілтемесі көшірілді: ' + link + (countImages() ? ' (суреттер сынып режиміне кірмейді)' : ''), 'ok');
        } catch (e) {
            setStatus('classStatus', e.status === 400 ? 'Сұрақтар жарамсыз.' : 'Сервер қолжетімсіз. Сынып режимі үшін quiz-worker қосылуы керек.', 'bad');
        }
        creating = false;
        $('classCreate').disabled = false;
    };

    const hideBuilder = () => ['builder', 'questionsPanelSection', 'toolsPanel', 'settingsPanel', 'incomingPanel', 'joinPanel', 'teacherPanel'].forEach(id => $(id) && $(id).classList.add('hidden'));
    const show = id => $(id).classList.remove('hidden');
    const failPanel = (title, text) => {
        hideBuilder();
        const p = $('joinPanel');
        p.replaceChildren(el('h2', '', title), el('p', 'hint', text));
        const a = el('a', 'qz-link', 'Quizmaker-ге оралу');
        a.href = base();
        p.append(a);
        show('joinPanel');
    };

    let classCtx = null;
    const startClass = async () => {
        if (!classCtx || classCtx.started) return;
        const name = $('joinName').value.trim();
        if (name.length < 2) { const i = $('joinName'); i.classList.add('shake'); setTimeout(() => i.classList.remove('shake'), 500); setStatus('joinStatus', 'Аты-жөніңізді жазыңыз.', 'bad'); return; }
        classCtx.name = name;
        classCtx.attempt = uid();
        classCtx.started = true;
        lsSet(K.name, name);
        const qz = classCtx.quiz;
        Q.setReadonly(true);
        Q.setQuestions(fromWire(qz.questions), false);
        Q.applySettings(qz.settings || {});
        $('joinPanel').classList.add('hidden');
        document.body.classList.add('qz-class');
        classCtx.joined = api('/submit', { code: classCtx.code, attempt: classCtx.attempt, name, state: 'p' }).catch(() => { });
        Q.start();
    };

    const sendFinal = async () => {
        const c = classCtx, r = c.result;
        const badge = $('qzSend');
        badge.textContent = 'Нәтиже мұғалімге жіберілуде…';
        badge.dataset.kind = '';
        const old = badge.querySelector('button');
        if (old) old.remove();
        try {
            await c.joined;
            await api('/submit', { code: c.code, attempt: c.attempt, name: c.name, state: 'f', g: r.correct, sec: r.seconds, q: r.perQuestion });
            badge.textContent = '✓ Нәтиже мұғалімге жіберілді';
            badge.dataset.kind = 'ok';
        } catch {
            badge.textContent = 'Нәтиже жіберілмеді. ';
            badge.dataset.kind = 'bad';
            const b = el('button', 'secondary small', 'Қайта жіберу');
            b.type = 'button';
            b.addEventListener('click', sendFinal);
            badge.append(b);
        }
    };

    const initStudent = async code => {
        document.body.classList.add('qz-student');
        hideBuilder();
        const p = $('joinPanel');
        p.replaceChildren(el('p', 'hint', 'Викторина жүктелуде…'));
        show('joinPanel');
        try {
            const data = await api('/quiz?code=' + encodeURIComponent(code));
            classCtx = { code, quiz: data.quiz, title: data.title };
            const qz = data.quiz, s = qz.settings || {};
            const limit = (s.m || 0) * 60 + (s.s || 0);
            p.replaceChildren();
            p.append(el('h2', '', data.title || 'Викторина'));
            p.append(el('p', 'hint', qz.questions.length + ' сұрақ · ' + (limit ? clock(limit) + ' уақыт' : 'уақыт шектеусіз')));
            const label = el('label', 'qz-label', 'Аты-жөніңіз');
            label.htmlFor = 'joinName';
            const input = el('input', 'qz-input');
            input.id = 'joinName';
            input.type = 'text';
            input.maxLength = 40;
            input.autocomplete = 'off';
            input.placeholder = 'Мысалы: Айгерім Сәрсенова';
            input.value = lsGet(K.name, '');
            input.addEventListener('keydown', e => { if (e.key === 'Enter') startClass(); });
            const go = el('button', 'qz-go', 'Бастау');
            go.type = 'button';
            go.addEventListener('click', startClass);
            const st = el('div', 'status');
            st.id = 'joinStatus';
            p.append(label, input, go, st);
            input.focus();
        } catch (e) {
            failPanel('Викторина табылмады', e.status === 404 ? 'Код дұрыс емес, тест жойылған немесе мерзімі өтіп кеткен.' : 'Сервермен байланыс жоқ. Кейінірек қайталаңыз.');
        }
    };

    Q.onFinish(r => {
        if (!classCtx || !classCtx.started) return;
        classCtx.result = r;
        let badge = $('qzSend');
        if (!badge) {
            badge = el('p', 'qz-send');
            badge.id = 'qzSend';
            $('resultMessage').after(badge);
        }
        sendFinal();
    });

    const pctOf = r => (r.tt ? Math.round((r.g / r.tt) * 100) : 0);
    const T = { code: '', key: '', timer: null, data: null, last: 0, seen: new Set(), failed: 0 };

    const groupRows = (rows, now) => {
        const by = new Map();
        rows.forEach(r => {
            const k = String(r.n || '').trim().toLowerCase();
            const cur = by.get(k);
            if (!cur || (r.s === 'f' && cur.s !== 'f') || (r.s === cur.s && (r.at || 0) > (cur.at || 0))) by.set(k, r);
        });
        return [...by.values()].map(r => ({ ...r, stale: r.s !== 'f' && now - (r.at || 0) > 45 * 60 * 1000 }));
    };

    const renderTeacher = () => {
        const d = T.data;
        if (!d) return;
        const rows = groupRows(d.rows || [], d.now || Date.now());
        const done = rows.filter(r => r.s === 'f');
        const playing = rows.filter(r => r.s !== 'f' && !r.stale);
        const avg = done.length ? Math.round(done.reduce((a, r) => a + pctOf(r), 0) / done.length) : 0;
        const best = done.length ? Math.max(...done.map(pctOf)) : 0;
        $('tvTitle').textContent = d.title || 'Викторина';
        $('tvCode').textContent = T.code;
        const stats = $('tvStats');
        stats.replaceChildren();
        [[rows.length, 'қатысушы'], [playing.length, 'орындап жатыр'], [done.length, 'аяқтады'], [done.length ? avg + '%' : '–', 'орташа'], [done.length ? best + '%' : '–', 'үздік']].forEach(([v, l]) => {
            const box = el('div', 'qz-stat');
            box.append(el('b', '', String(v)), el('small', '', l));
            stats.append(box);
        });
        const body = $('tvBody');
        body.replaceChildren();
        const ordered = [...done.sort((a, b) => pctOf(b) - pctOf(a) || a.sec - b.sec), ...playing.sort((a, b) => a.n.localeCompare(b.n)), ...rows.filter(r => r.stale)];
        ordered.forEach((r, i) => {
            const tr = document.createElement('tr');
            const fresh = !T.seen.has(r.id + r.s);
            if (fresh && T.seen.size) tr.className = 'qz-new';
            T.seen.add(r.id + r.s);
            const c0 = el('td', '', String(i + 1));
            const c1 = el('td', 'qz-name', r.n);
            const c2 = el('td', '');
            const badge = el('span', 'qz-state ' + (r.s === 'f' ? 'ok' : r.stale ? 'off' : 'go'), r.s === 'f' ? 'Аяқтады' : r.stale ? 'Аяқтамады' : 'Орындауда');
            c2.append(badge);
            const c3 = el('td', '');
            if (r.s === 'f') {
                const p = pctOf(r);
                c3.append(el('b', '', r.g + '/' + r.tt + ' · ' + p + '%'));
                const bar = el('div', 'qz-bar' + (p < 50 ? ' low' : p < 75 ? ' mid' : ''));
                const fill = document.createElement('i');
                fill.style.width = Math.max(3, p) + '%';
                bar.append(fill);
                c3.append(bar);
            } else c3.textContent = '–';
            const c4 = el('td', '', r.s === 'f' ? clock(r.sec) : '–');
            const c5 = el('td', 'qz-dots');
            if (r.s === 'f' && r.q) [...r.q].forEach(ch => c5.append(el('span', 'qz-dot ' + (ch === '1' ? 'y' : ch === '0' ? 'n' : 'u'))));
            tr.append(c0, c1, c2, c3, c4, c5);
            body.append(tr);
        });
        $('tvEmpty').classList.toggle('hidden', rows.length > 0);
        $('tvTable').classList.toggle('hidden', rows.length === 0);

        const qs = d.quiz.questions;
        const hard = $('tvHard');
        hard.replaceChildren();
        if (done.length) {
            const stat = qs.map((q, i) => {
                let y = 0, n = 0, u = 0;
                done.forEach(r => { const ch = (r.q || '')[i]; if (ch === '1') y++; else if (ch === '0') n++; else u++; });
                return { i, q, y, n, u, p: Math.round((y / done.length) * 100) };
            }).sort((a, b) => a.p - b.p);
            hard.append(el('h4', '', 'Сұрақтар бойынша (қиыннан жеңілге)'));
            stat.forEach(s => {
                const row = el('div', 'qz-hrow');
                row.append(el('span', 'qz-hq', (s.i + 1) + '. ' + (s.q.t.length > 90 ? s.q.t.slice(0, 90) + '…' : s.q.t)), el('b', '', s.p + '%'));
                const bar = el('div', 'qz-bar' + (s.p < 50 ? ' low' : s.p < 75 ? ' mid' : ''));
                const fill = document.createElement('i');
                fill.style.width = Math.max(3, s.p) + '%';
                bar.append(fill);
                row.append(bar);
                hard.append(row);
            });
        }
    };

    const tvLive = (ok, text) => {
        const n = $('tvLive');
        n.className = 'qz-live ' + (ok ? 'ok' : 'bad');
        n.textContent = text;
    };

    const poll = async () => {
        if (!T.code) return;
        try {
            T.data = await api('/results?code=' + T.code + '&key=' + T.key);
            T.last = Date.now();
            T.failed = 0;
            renderTeacher();
            tvLive(true, '● Тікелей · ' + new Date().toLocaleTimeString('kk-KZ', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
        } catch (e) {
            if (e.status === 403 || e.status === 404) { clearInterval(T.timer); failPanel('Нәтижелерді ашу мүмкін болмады', 'Сілтеме қате немесе тесттің мерзімі өтіп кеткен.'); return; }
            T.failed++;
            tvLive(false, '● Байланыс жоқ, қайталанады…');
        }
    };

    const exportResults = () => {
        if (!T.data) return;
        const qs = T.data.quiz.questions;
        const rows = groupRows(T.data.rows || [], T.data.now || Date.now()).filter(r => r.s === 'f');
        const out = [['Аты-жөні', 'Дұрыс', 'Барлығы', '%', 'Уақыт (сек)', ...qs.map((_, i) => 'С' + (i + 1))], ...rows.map(r => [r.n, r.g, r.tt, pctOf(r), r.sec, ...[...(r.q || '')].map(c => (c === '1' ? 1 : c === '0' ? 0 : ''))])];
        download('quiz-results-' + T.code + '.csv', toCsv(out), 'text/csv;charset=utf-8');
    };

    const initTeacher = (code, key) => {
        document.body.classList.add('qz-teacher');
        hideBuilder();
        $('tvBack').addEventListener('click', () => { location.href = base(); });
        T.code = code;
        T.key = key;
        show('teacherPanel');
        $('tvStudent').addEventListener('click', async () => { if (await copy(studentLink(code))) tvLive(true, 'Оқушы сілтемесі көшірілді'); });
        $('tvRefresh').addEventListener('click', poll);
        $('tvCsv').addEventListener('click', exportResults);
        poll();
        T.timer = setInterval(() => { if (!document.hidden) poll(); }, POLL_MS);
        document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - T.last > 3000) poll(); });
    };

    const initIncoming = async hash => {
        document.body.classList.add('qz-student');
        try {
            const data = await unpackShare(hash);
            const list = (data.q || []).map(q => normalize({ text: q.t, options: q.o, correctIndex: q.c, explanation: q.e })).filter(Boolean);
            if (!list.length) throw new Error('empty');
            const settings = data.s || {};
            hideBuilder();
            $('incomingCount').textContent = list.length + ' сұрақ · ' + (((settings.m || 0) * 60 + (settings.s || 0)) ? clock((settings.m || 0) * 60 + (settings.s || 0)) + ' уақыт' : 'уақыт шектеусіз');
            show('incomingPanel');
            $('incomingStart').addEventListener('click', () => {
                Q.setReadonly(true);
                Q.setQuestions(list, false);
                Q.applySettings(settings);
                $('incomingPanel').classList.add('hidden');
                document.body.classList.add('qz-shared');
                Q.start();
            });
            $('incomingEdit').addEventListener('click', () => {
                if (Q.getQuestions().length && !window.confirm('Сіздің қазіргі сұрақтарыңыз ауыстырылады. Жалғастырасыз ба?')) return;
                Q.setQuestions(list, true);
                Q.applySettings(settings);
                history.replaceState(null, '', location.pathname);
                $('incomingPanel').classList.add('hidden');
                ['builder', 'questionsPanelSection', 'toolsPanel', 'settingsPanel'].forEach(show);
            });
        } catch {
            failPanel('Сілтеме жарамсыз', 'Викторина сілтемесін оқу мүмкін болмады. Мұғалімнен жаңа сілтеме сұраңыз.');
        }
    };

    Q.onStart(() => $('toolsPanel').classList.add('hidden'));
    $('backToBuilder').addEventListener('click', () => { if (!document.body.classList.contains('qz-student')) $('toolsPanel').classList.remove('hidden'); });
    $('aiGen').addEventListener('click', generate);
    $('shareLink').addEventListener('click', shareLink);
    $('exportJson').addEventListener('click', exportJson);
    $('exportCsv').addEventListener('click', exportCsv);
    $('importInput').addEventListener('change', e => importFile(e.target.files[0]));
    $('classCreate').addEventListener('click', createClass);
    renderMine();
    paintAi();
    setInterval(paintAi, 1000);

    const code = (params.get('q') || '').toUpperCase();
    const rCode = (params.get('r') || '').toUpperCase();
    const rKey = params.get('k') || '';
    if (/^[A-Z0-9]{6}$/.test(code)) initStudent(code);
    else if (/^[A-Z0-9]{6}$/.test(rCode) && /^[a-z0-9]{12}$/.test(rKey)) initTeacher(rCode, rKey);
    else if (location.hash.startsWith('#d=')) initIncoming(location.hash.slice(3));
})();
