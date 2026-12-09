(function () {
    'use strict';
    const API = 'https://ustazium-oiqor.ninjawithoutkatana.workers.dev';
    const MODELS = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen/qwen3-32b'];
    const A = window.UstaziumAccount;
    const root = document.getElementById('tkRoot');
    const MAX = 6000;
    const COOLDOWN_MS = 120000, NEXT_KEY = 'ustazium-tk-next';
    const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x !== undefined) n.textContent = x; return n; };
    const btn = (t, f, alt) => { const b = el('button', 'gg-btn' + (alt ? ' alt' : ''), t); b.type = 'button'; if (f) b.addEventListener('click', f); return b; };
    const left = () => { let v = 0; try { v = +localStorage.getItem(NEXT_KEY) || 0; } catch { } return Math.max(0, Math.ceil((v - Date.now()) / 1000)); };
    const fmt = s => Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);

    let mode = 'level', busy = false, wait = left();
    const res = { level: null, quiz: [] };

    function field(grid, label, o) {
        o = o || {};
        const w = el('label', 'tk-f' + (o.wide ? ' wide' : ''));
        w.append(el('span', '', label));
        let i;
        if (o.options) { i = el('select', 'tk-in'); o.options.forEach(x => { const op = el('option', '', x[1]); op.value = x[0]; i.append(op); }); }
        else if (o.rows) { i = el('textarea', 'tk-in'); i.rows = o.rows; }
        else { i = el('input', 'tk-in'); i.type = o.type || 'text'; }
        if (o.ph) i.placeholder = o.ph;
        if (o.value !== undefined) i.value = o.value;
        if (o.counter) {
            const box = el('div', 'tk-ta'), cnt = el('span', 'tk-cnt');
            const u = () => { cnt.textContent = i.value.length + ' / ' + o.counter; };
            i.addEventListener('input', u);
            i.update = u;
            u();
            box.append(i, cnt);
            w.append(box);
        } else w.append(i);
        grid.append(w);
        w.input = i;
        return w;
    }

    const card = el('section', 'gg-card');
    const head = el('div', 'gg-head');
    head.append(el('h2', 'gg-title', 'Мәтінмен жұмыс'));
    const tabs = el('div', 'tk-tabs');
    const tab = (v, t, on) => { const l = el('label', 'tk-tab'); const r = el('input'); r.type = 'radio'; r.name = 'tkmode'; r.value = v; r.checked = on; r.addEventListener('change', () => { mode = v; sync(); }); l.append(r, el('span', '', t)); tabs.append(l); };
    tab('level', 'Деңгейлеу', true);
    tab('quiz', 'Тест жасау', false);
    const grid = el('div', 'tk-grid');
    const fw = el('div', 'tk-f wide');
    fw.append(el('span', '', 'Файл (.docx немесе .txt) немесе төмендегі өріске мәтін қойыңыз'));
    const file = el('input');
    file.type = 'file';
    file.accept = '.docx,.txt';
    fw.append(file);
    grid.append(fw);
    const text = field(grid, 'Мәтін', { wide: true, rows: 8, counter: MAX, ph: 'Мәтін, конспект немесе параграф (кемі 150 таңба)' }).input;
    const langW = field(grid, 'Жауап тілі', { options: [['same', 'Мәтінмен бірдей'], ['kk', 'Қазақша'], ['ru', 'Русский'], ['en', 'English']] });
    const gradeW = field(grid, 'Негізгі сынып', { type: 'number', value: 6 });
    const nqW = field(grid, 'Сұрақ саны (әр деңгейге)', { type: 'number', value: 3 });
    const cntW = field(grid, 'Сұрақ саны', { options: [['5', '5'], ['8', '8'], ['10', '10'], ['15', '15']] });
    const lang = langW.input, grade = gradeW.input, nq = nqW.input, count = cntW.input;
    grade.min = 1; grade.max = 11; nq.min = 0; nq.max = 6; count.value = '8';
    const lvW = el('div', 'tk-f wide');
    lvW.append(el('span', '', 'Деңгейлер'));
    const pills = el('div', 'tk-pills');
    const pill = (t, on) => { const l = el('label', 'tk-pill'); const c = el('input'); c.type = 'checkbox'; c.checked = on; l.append(c, el('span', '', t)); pills.append(l); return c; };
    const cEasy = pill('Жеңіл', true), cMid = pill('Орта', true), cHard = pill('Күрделі', true), cVoc = pill('Сөздік қосу', true);
    lvW.append(pills);
    grid.append(lvW);
    const actions = el('div', 'gg-actions');
    const go = btn('Жасау');
    const hint = el('span', 'gg-hint');
    actions.append(go, hint);
    const msg = el('div', 'gg-msg');
    msg.hidden = true;
    const note = el('p', 'tk-note', 'Мәтін көмекшісі қолданбасы Ustazium OiQor көмегімен жұмыс атқарады. Жауапты алған кезде қателіктер болмауын қадағалаңыз');
    card.append(head, tabs, grid, actions, msg, note);

    const stage = el('section', 'gg-card gg-stage');
    const bar = el('div', 'gg-bar');
    bar.append(el('h2', 'gg-title', 'Нәтиже'));
    const bb = el('div', 'gg-bar-btns');
    const toggle = btn('Барлығын ашу', null, true);
    const bCopy = btn('Көшіру', copy, true), bPrint = btn('Басып шығару', () => window.print(), true);
    const bOpen = btn('Тест құрастыруда ашу', openQuiz), bJson = btn('JSON', jsonOut, true), bCsv = btn('CSV', csvOut, true);
    bb.append(toggle, bCopy, bPrint, bOpen, bJson, bCsv);
    bar.append(bb);
    const view = el('div', 'tk-out');
    stage.append(bar, view);
    root.append(card, stage);
    const setMsg = t => { msg.textContent = t || ''; msg.hidden = !t; };
    const show = (n, on) => { n.hidden = !on; };

    function sync() {
        const lv = mode === 'level';
        [gradeW, nqW, lvW].forEach(n => show(n, lv));
        show(cntW, !lv);
        render();
        upd();
    }

    function upd() {
        const miss = [];
        if (text.value.trim().length < (mode === 'level' ? 80 : 150)) miss.push('мәтін (кемі ' + (mode === 'level' ? 80 : 150) + ' таңба)');
        if (mode === 'level' && ![cEasy, cMid, cHard].some(c => c.checked)) miss.push('кемі бір деңгей');
        const label = mode === 'level' ? 'Деңгейлеу' : 'Тест жасау';
        go.disabled = busy || miss.length > 0 || wait > 0;
        go.textContent = busy ? 'Жасалып жатыр…' : wait > 0 ? 'Күтіңіз: ' + fmt(wait) : label;
        hint.textContent = busy ? 'Бетті жаппаңыз' : wait > 0 ? 'Келесі сұранысқа дейін ' + fmt(wait) + ' күту керек' : miss.length ? 'Керек: ' + miss.join(', ') : text.value.length > MAX ? 'Тек алғашқы ' + MAX + ' таңба қолданылады' : mode === 'level' ? 'Бір мәтін бірнеше деңгейге бейімделеді' : 'Сұрақтарды Тест құрастыруда өңдеуге болады';
    }
    setInterval(() => { const w = left(); if (w !== wait) { wait = w; upd(); } }, 500);

    const accs = () => [...view.querySelectorAll('details')];
    toggle.addEventListener('click', () => { const all = accs().every(d => d.open); accs().forEach(d => { d.open = !all; }); toggle.textContent = all ? 'Барлығын ашу' : 'Барлығын жабу'; });
    window.addEventListener('beforeprint', () => accs().forEach(d => { d.open = true; }));

    function empty(t) { view.innerHTML = ''; view.append(el('div', 'gg-empty', t || (mode === 'level' ? 'Деңгейлер осы жерде көрінеді' : 'Сұрақтар осы жерде көрінеді'))); }

    function render() {
        const lv = mode === 'level';
        const has = lv ? !!res.level : res.quiz.length > 0;
        [bCopy, bPrint].forEach(b => show(b, lv));
        [bOpen, bJson, bCsv].forEach(b => show(b, !lv));
        bb.hidden = !has;
        toggle.textContent = 'Барлығын ашу';
        if (!has) { empty(); return; }
        view.innerHTML = '';
        if (lv) {
            res.level.levels.forEach((l, k) => {
                const d = el('details', 'tk-acc');
                d.open = k === 0;
                const s = el('summary');
                s.append(el('span', 'tk-tag', l.name), el('span', '', l.text.length + ' таңба'));
                const body = el('div', 'tk-body');
                body.append(el('p', '', l.text));
                if (l.vocab.length) { body.append(el('b', 'tk-sub', 'Сөздік')); const ul = el('ul'); l.vocab.forEach(v => ul.append(el('li', '', v.word + (v.meaning ? ' – ' + v.meaning : '')))); body.append(ul); }
                if (l.questions.length) { body.append(el('b', 'tk-sub', 'Сұрақтар')); const ol = el('ol'); l.questions.forEach(q => ol.append(el('li', '', q))); body.append(ol); }
                d.append(s, body);
                view.append(d);
            });
        } else {
            view.append(el('div', 'tk-sum', 'Сұрақ саны: ' + res.quiz.length));
            res.quiz.forEach((q, i) => {
                const d = el('details', 'tk-acc');
                const sm = el('summary');
                sm.append(el('span', 'tk-qn', String(i + 1)), el('span', 'tk-qt', q.text));
                const body = el('div', 'tk-body');
                const ul = el('ul', 'tk-opts');
                q.options.forEach((o, j) => ul.append(el('li', j === q.correctIndex ? 'ok' : '', 'ABCD'[j] + ') ' + o)));
                body.append(ul);
                if (q.explanation) body.append(el('div', 'tk-exp', 'Түсіндірме: ' + q.explanation));
                const del = el('button', 'tk-del', 'Сұрақты өшіру');
                del.type = 'button';
                del.addEventListener('click', () => { res.quiz.splice(i, 1); render(); });
                body.append(del);
                d.append(sm, body);
                view.append(d);
            });
        }
    }

    function plain() {
        return res.level.levels.map(l => {
            let t = l.name + '\n\n' + l.text;
            if (l.vocab.length) t += '\n\nСөздік:\n' + l.vocab.map(v => '- ' + v.word + (v.meaning ? ' – ' + v.meaning : '')).join('\n');
            if (l.questions.length) t += '\n\nСұрақтар:\n' + l.questions.map((q, i) => (i + 1) + '. ' + q).join('\n');
            return t;
        }).join('\n\n-----\n\n');
    }
    async function copy() { try { await navigator.clipboard.writeText(plain()); setMsg('Көшірілді.'); } catch { setMsg('Көшіру мүмкін болмады.'); } }

    function save(name, t, type) {
        const a = el('a');
        a.href = URL.createObjectURL(new Blob([t], { type }));
        a.download = name;
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }
    function jsonOut() { save('quiz.json', JSON.stringify({ format: 'ustazium-quiz', version: 1, questions: res.quiz }, null, 2), 'application/json'); }
    function csvOut() {
        const c = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
        const rows = [['Сұрақ', '1', '2', '3', '4', 'Дұрыс (1-4)', 'Түсіндірме'], ...res.quiz.map(q => [q.text, ...q.options, q.correctIndex + 1, q.explanation])];
        save('quiz.csv', '﻿' + rows.map(r => r.map(c).join(';')).join('\r\n'), 'text/csv;charset=utf-8');
    }
    const b64e = bytes => { let s = ''; bytes.forEach(c => { s += String.fromCharCode(c); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
    async function openQuiz() {
        const raw = new TextEncoder().encode(JSON.stringify({ v: 1, q: res.quiz.map(q => ({ t: q.text, o: q.options, c: q.correctIndex, e: q.explanation })), s: {} }));
        let code = 'p.' + b64e(raw);
        if (typeof CompressionStream === 'function') {
            const cs = new CompressionStream('deflate-raw'), w = cs.writable.getWriter();
            w.write(raw); w.close();
            code = 'z.' + b64e(new Uint8Array(await new Response(cs.readable).arrayBuffer()));
        }
        window.open('/instrument/quizmaker.html#d=' + code, '_blank');
    }

    async function inflate(bytes) {
        const ds = new DecompressionStream('deflate-raw'), w = ds.writable.getWriter();
        w.write(bytes); w.close();
        return new Uint8Array(await new Response(ds.readable).arrayBuffer());
    }
    async function readDocx(buf) {
        const b = new Uint8Array(buf), dv = new DataView(buf), dec = new TextDecoder();
        let e = -1;
        for (let i = b.length - 22; i >= Math.max(0, b.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
        if (e < 0) throw new Error('zip');
        const cnt = dv.getUint16(e + 10, true);
        let p = dv.getUint32(e + 16, true);
        for (let i = 0; i < cnt; i++) {
            if (dv.getUint32(p, true) !== 0x02014b50) break;
            const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
            const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
            if (dec.decode(b.subarray(p + 46, p + 46 + nl)) === 'word/document.xml') {
                const start = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
                const raw = b.subarray(start, start + csize);
                const xml = dec.decode(method === 0 ? raw : await inflate(raw));
                return xml.replace(/<\/w:p>/g, '\n').replace(/<w:tab\/>/g, ' ').replace(/<w:br\/>/g, '\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim();
            }
            p += 46 + nl + xl + cl;
        }
        throw new Error('nodoc');
    }
    file.addEventListener('change', async () => {
        const f = file.files[0];
        if (!f) return;
        setMsg('');
        if (f.size > 5 * 1024 * 1024) { setMsg('Файл тым үлкен (5 МБ-тан аспауы керек).'); return; }
        try {
            text.value = (/\.docx$/i.test(f.name) ? await readDocx(await f.arrayBuffer()) : await f.text()).slice(0, 20000);
            text.update();
            upd();
        } catch { setMsg('Файлды оқу мүмкін болмады. Мәтінді қолмен қойыңыз.'); }
    });

    function extractJSON(t) {
        const s = String(t || '').replace(/<think>[\s\S]*?<\/think>/g, '').replace(/```(?:json)?/gi, '');
        const a = s.indexOf('{'), b = s.lastIndexOf('}');
        if (a === -1 || b <= a) throw new Error('json');
        return JSON.parse(s.slice(a, b + 1));
    }
    async function ask(messages, max) {
        let last = null;
        for (const model of MODELS) {
            try {
                const r = await A.aiFetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model, messages, temperature: 0.5, max_tokens: max }) });
                let d = null;
                try { d = await r.json(); } catch { }
                if (r.ok) {
                    const c = d && d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content;
                    if (c) { try { return extractJSON(c); } catch { last = new Error('json'); continue; } }
                    last = new Error('empty');
                    continue;
                }
                last = new Error((d && d.error && d.error.message) || 'HTTP ' + r.status);
                if (r.status === 429) { last.rate = true; throw last; }
            } catch (e) { if (e.auth) throw e; last = e; if (e.rate) break; }
        }
        throw last || new Error('fail');
    }

    function cleanLevels(raw, names) {
        if (!raw || !Array.isArray(raw.levels)) return null;
        const levels = raw.levels.map((l, i) => ({
            name: String(l.name || '').trim() || names[i] || 'Деңгей',
            text: String(l.text || '').trim(),
            vocab: (Array.isArray(l.vocab) ? l.vocab : []).map(v => ({ word: String(v.word || '').trim(), meaning: String(v.meaning || '').trim() })).filter(v => v.word).slice(0, 12),
            questions: (Array.isArray(l.questions) ? l.questions : []).map(q => String(q).trim()).filter(Boolean).slice(0, 8)
        })).filter(l => l.text.length > 20);
        return levels.length ? { levels } : null;
    }
    function cleanQuiz(raw) {
        const arr = raw && Array.isArray(raw.questions) ? raw.questions : [];
        return arr.map(q => {
            const options = (Array.isArray(q.options) ? q.options : []).map(x => String(x).replace(/^[A-Da-d][).:]\s*/, '').trim()).filter(Boolean).slice(0, 4);
            const ci = Number(q.correctIndex), t = String(q.text || '').trim();
            if (!t || options.length < 4 || !Number.isInteger(ci) || ci < 0 || ci > 3) return null;
            if (new Set(options.map(o => o.toLowerCase())).size < 4) return null;
            return { text: t.slice(0, 300), options: options.map(o => o.slice(0, 180)), correctIndex: ci, explanation: String(q.explanation || '').trim().slice(0, 300) };
        }).filter(Boolean);
    }

    const LANG = { same: 'the same language as the source text', kk: 'Kazakh', ru: 'Russian', en: 'English' };
    async function runLevel() {
        const names = [];
        if (cEasy.checked) names.push('Жеңіл');
        if (cMid.checked) names.push('Орта');
        if (cHard.checked) names.push('Күрделі');
        const q = Math.max(0, Math.min(6, parseInt(nq.value, 10) || 0));
        const system = 'You are an experienced school teacher who adapts texts to different reading levels. Reply with ONE valid JSON object and nothing else, in this shape: {"levels":[{"name":"...","text":"...","vocab":[{"word":"...","meaning":"..."}],"questions":["..."]}]}. ' +
            'Write in ' + LANG[lang.value] + '. Rewrite the source text once for each requested level, in the same order, and use the given level names. Keep all facts, names and numbers of the source; do not add new facts. ' +
            'Easy: short sentences, common words, about 60-70% of the original length. Medium: close to the original, simplified where hard. Hard: richer vocabulary and longer sentences, about the original length or slightly more, with terms kept. ' +
            (cVoc.checked ? '"vocab" lists 4-8 difficult words of that level with a short explanation. ' : '"vocab" must be an empty array. ') +
            (q ? '"questions" contains exactly ' + q + ' comprehension questions about that level\'s text; they test understanding, not recall of one word. ' : '"questions" must be an empty array. ') + 'Plain text, no markdown.';
        const user = 'Main grade: ' + (grade.value || 6) + '\nLevels (in order): ' + names.join(', ') + '\n\nSource text:\n' + text.value.trim().slice(0, MAX);
        const data = cleanLevels(await ask([{ role: 'system', content: system }, { role: 'user', content: user }], 5000), names);
        if (!data) throw new Error('bad');
        res.level = data;
    }
    async function runQuiz() {
        const n = parseInt(count.value, 10) || 8;
        const system = 'You write multiple-choice tests for school teachers from a source text. Reply with ONE valid JSON object and nothing else: {"questions":[{"text":"...","options":["...","...","...","..."],"correctIndex":0,"explanation":"..."}]}. ' +
            'Write in ' + LANG[lang.value] + '. Write exactly the requested number of questions. Use ONLY information found in the source text; never add outside facts. Each question has exactly 4 different options and exactly one correct option. ' +
            'Spread the correct answer position across 0-3 and do not always use the same index. Wrong options must be plausible but clearly wrong according to the text. Do not use "all of the above" or "none of the above". Questions must be understandable without seeing the text. "explanation" is one short sentence saying why the answer is correct. Plain text, no markdown.';
        let list = [];
        for (let t = 0; t < 2 && list.length < Math.min(n, 3); t++) list = cleanQuiz(await ask([{ role: 'system', content: system }, { role: 'user', content: 'Number of questions: ' + n + '\n\nSource text:\n' + text.value.trim().slice(0, MAX) }], 5000));
        if (!list.length) throw new Error('bad');
        res.quiz = list.slice(0, n);
        if (res.quiz.length < n) setMsg('Тек ' + res.quiz.length + ' сұрақ жасалды. Қайталап көруге болады.');
    }

    go.addEventListener('click', async () => {
        if (busy || wait > 0 || !A.gate()) return;
        busy = true;
        setMsg('');
        view.innerHTML = '';
        const l = el('div', 'gg-loading'), d = el('div', 'gg-dots');
        d.append(el('i'), el('i'), el('i'));
        l.append(d, el('div', '', mode === 'level' ? 'Мәтін бейімделуде…' : 'Сұрақтар жасалуда…'), el('div', 'gg-hint', 'Бұл 20–60 секундқа созылуы мүмкін'));
        view.append(l);
        bb.hidden = true;
        upd();
        try {
            if (mode === 'level') await runLevel(); else await runQuiz();
            try { localStorage.setItem(NEXT_KEY, String(Date.now() + COOLDOWN_MS)); } catch { }
        } catch (e) {
            if (!e.auth) setMsg((e && e.rate ? 'Сұраныс көп болды, сәлден соң қайталаңыз.' : 'Жасалмады. Мәтінді тексеріп, қайталап көріңіз.') + ' Бұл сұраныс есептелмеді.');
        }
        busy = false;
        wait = left();
        render();
        upd();
    });

    root.addEventListener('input', upd);
    root.addEventListener('change', upd);
    window.addEventListener('load', () => { A.gate(undefined, { onClose: () => { location.href = '/fragment/instrument.html'; } }); });
    sync();
})();
