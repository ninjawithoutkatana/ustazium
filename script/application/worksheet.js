(() => {
    "use strict";

    const API_URL = "https://ustazium-oiqor.ninjawithoutkatana.workers.dev";
    const MODELS = ["openai/gpt-oss-20b", "openai/gpt-oss-120b", "qwen/qwen3-32b"];
    const STORE_KEY = "ustazium-ws-settings";
    const RECENT_KEY = "ustazium-ws-recent";
    const BATCH_SIZE = 5;
    const MAX_TASKS = 15;

    const SUBJECTS = [
        { id: "Математика", topics: ["Бөлшектер", "Теңдеулер", "Геометриялық фигуралар"] },
        { id: "Қазақ тілі", topics: ["Зат есім", "Сын есім", "Сөйлем мүшелері"] },
        { id: "Орыс тілі", topics: ["Имя существительное", "Глагол", "Падежи"] },
        { id: "Ағылшын тілі", topics: ["Present Simple", "Past Simple", "Family and friends"] },
        { id: "Физика", topics: ["Қозғалыс", "Күш", "Электр тогы"] },
        { id: "Химия", topics: ["Периодтық кесте", "Қышқылдар мен негіздер", "Заттың құрылысы"] },
        { id: "Биология", topics: ["Жасуша", "Өсімдіктер", "Тыныс алу жүйесі"] },
        { id: "География", topics: ["Қазақстан климаты", "Материктер", "Табиғат зоналары"] },
        { id: "Тарих", topics: ["Қазақ хандығы", "Ұлы Жібек жолы", "Тәуелсіздік"] },
        { id: "Информатика", topics: ["Алгоритм", "Компьютер құрылғылары", "Интернет қауіпсіздігі"] },
        { id: "Әдебиет", topics: ["Абай шығармалары", "Мақал-мәтел", "Ертегілер"] },
        { id: "Дүниетану", topics: ["Жыл мезгілдері", "Жануарлар әлемі", "Менің отбасым"] }
    ];

    const TYPES = [
        { id: "test", name: "Тест", points: 1, def: 5 },
        { id: "tf", name: "Дұрыс / Бұрыс", points: 1, def: 0 },
        { id: "fill", name: "Бос орын", points: 1, def: 3 },
        { id: "match", name: "Сәйкестендіру", points: 4, def: 0 },
        { id: "short", name: "Қысқа жауап", points: 2, def: 2 },
        { id: "problem", name: "Есеп", points: 3, def: 0 }
    ];

    const LEVELS = [
        { id: "easy", name: "Жеңіл", en: "easy, basic recall and understanding" },
        { id: "medium", name: "Орта", en: "medium, understanding and application" },
        { id: "hard", name: "Күрделі", en: "hard, analysis and problem solving" }
    ];

    const LANGS = [
        { id: "kk", name: "Қазақша", en: "Kazakh" },
        { id: "ru", name: "Русский", en: "Russian" },
        { id: "en", name: "English", en: "English" }
    ];

    const DESIGNS = [
        { id: "ustazium", name: "Ustazium", accent: "#ffd93d" },
        { id: "classic", name: "Классика", accent: "#1f3a6e" },
        { id: "notebook", name: "Дәптер", accent: "#3b6fd4" },
        { id: "rainbow", name: "Кемпірқосақ", accent: "#9b5de5" },
        { id: "nature", name: "Табиғат", accent: "#3a9a4d" },
        { id: "mono", name: "Үнемді", accent: "#222222" }
    ];

    const ACCENTS = ["#ffd93d", "#ff6b9d", "#4cc9f0", "#7ed957", "#9b5de5", "#ff9f1c", "#e11d48", "#1f3a6e"];

    const OPTIONS = [
        { id: "name", name: "Аты-жөні" },
        { id: "points", name: "Ұпай" },
        { id: "bank", name: "Сөздер қоры" },
        { id: "reflect", name: "Рефлексия" },
        { id: "key", name: "Жауап парағы" }
    ];

    const L10N = {
        kk: { name: "Аты-жөні", date: "Күні", cls: "Сынып", score: "Ұпай", grade: "сынып", test: "Дұрыс жауапты таңдаңыз", tf: "Дұрыс па, әлде бұрыс па?", fill: "Бос орынды толтырыңыз", match: "Сәйкестендіріңіз", short: "Қысқаша жауап беріңіз", problem: "Есепті шығарыңыз", key: "Жауаптар", bank: "Сөздер қоры", reflect: "Өзімді бағалаймын", t: "Дұрыс", f: "Бұрыс", pt: "ұпай", good: "Түсіндім", mid: "Жартылай", bad: "Қиын болды", total: "Барлығы" },
        ru: { name: "Фамилия, имя", date: "Дата", cls: "Класс", score: "Баллы", grade: "класс", test: "Выберите правильный ответ", tf: "Верно или неверно?", fill: "Заполните пропуски", match: "Установите соответствие", short: "Ответьте кратко", problem: "Решите задачу", key: "Ответы", bank: "Банк слов", reflect: "Самооценка", t: "Верно", f: "Неверно", pt: "б.", good: "Понял", mid: "Частично", bad: "Было сложно", total: "Всего" },
        en: { name: "Name", date: "Date", cls: "Class", score: "Score", grade: "grade", test: "Choose the correct answer", tf: "True or false?", fill: "Fill in the blanks", match: "Match the items", short: "Answer briefly", problem: "Solve the problem", key: "Answer key", bank: "Word bank", reflect: "Self-assessment", t: "True", f: "False", pt: "pts", good: "Got it", mid: "Partly", bad: "Difficult", total: "Total" }
    };

    const DEMO = [
        { type: "test", q: "2 + 2 = ?", options: ["3", "4", "5", "6"], answer: "B" },
        { type: "fill", q: "Жылдың төрт мезгілі: көктем, жаз, ____, қыс.", answer: "күз" },
        { type: "short", q: "Өз сөзіңізбен қысқаша түсіндіріңіз.", answer: "Үлгі жауап" }
    ];

    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => [...r.querySelectorAll(s)];
    const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const lsGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
    const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };

    const defaults = () => ({
        subject: "Математика", grade: 5, topic: "", level: "medium", lang: "kk", design: "ustazium", accent: "#ffd93d",
        counts: Object.fromEntries(TYPES.map((t) => [t.id, t.def])),
        opts: { name: true, points: true, bank: false, reflect: true, key: true }
    });

    const state = Object.assign(defaults(), lsGet(STORE_KEY, {}));
    state.counts = Object.assign(defaults().counts, state.counts);
    state.opts = Object.assign(defaults().opts, state.opts);

    let sheet = { title: "", tasks: null, designAtGen: null };
    let busy = false;

    const save = () => lsSet(STORE_KEY, state);
    const totalCount = () => Object.values(state.counts).reduce((a, b) => a + b, 0);
    const subjectOf = () => SUBJECTS.find((s) => s.id === state.subject) || SUBJECTS[0];

    const toast = (msg) => {
        const el = $("#wsToast");
        el.textContent = msg;
        el.hidden = false;
        clearTimeout(toast.t);
        toast.t = setTimeout(() => { el.hidden = true; }, 3600);
    };

    let selOpen = false;
    const COOLDOWN_MS = 120000, NEXT_KEY = "ustazium-ws-next";
    const waitLeft = () => Math.max(0, Math.ceil(((+lsGet(NEXT_KEY, 0) || 0) - Date.now()) / 1000));
    const startCooldown = () => { lsSet(NEXT_KEY, Date.now() + COOLDOWN_MS); tickGo(); };
    const goLabel = () => { const s = waitLeft(); return s ? `Келесі парақ: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : "Парақ жасау"; };
    const tickGo = () => {
        const go = $("#wsGo");
        if (!go) return;
        go.lastChild.textContent = goLabel();
        go.toggleAttribute("disabled", busy || !totalCount() || waitLeft() > 0);
    };
    setInterval(() => { if (waitLeft() > 0 || ($("#wsGo")?.lastChild.textContent !== "Парақ жасау")) tickGo(); }, 1000);

    const chip = (attrs, label, on, extra = "") => `<button type="button" class="ws-chip${on ? " on" : ""} ${extra}" ${attrs} aria-pressed="${on ? "true" : "false"}">${label}</button>`;

    const renderBuilder = () => {
        const sub = subjectOf();
        const subjects = SUBJECTS.map((s) => chip(`data-act="subject" data-v="${esc(s.id)}"`, esc(s.id), s.id === state.subject)).join("");
        const grades = Array.from({ length: 11 }, (_, i) => chip(`data-act="grade" data-v="${i + 1}"`, i + 1, state.grade === i + 1, "ws-chip-num")).join("");
        const sugg = sub.topics.map((t) => chip(`data-act="topic" data-v="${esc(t)}"`, esc(t), state.topic === t, "ws-chip-soft")).join("");
        const types = TYPES.map((t) => {
            const n = state.counts[t.id];
            return `<div class="ws-type${n ? " on" : ""}" data-type="${t.id}">
                <button type="button" class="ws-type-name" data-act="typeToggle" data-v="${t.id}" aria-pressed="${n ? "true" : "false"}">${t.name}</button>
                <span class="ws-stepper"><button type="button" data-act="typeMinus" data-v="${t.id}" aria-label="Азайту">−</button><b>${n}</b><button type="button" data-act="typePlus" data-v="${t.id}" aria-label="Көбейту">+</button></span>
            </div>`;
        }).join("");
        const levels = LEVELS.map((l) => `<button type="button" data-act="level" data-v="${l.id}" class="${state.level === l.id ? "on" : ""}">${l.name}</button>`).join("");
        const langs = LANGS.map((l) => `<button type="button" data-act="lang" data-v="${l.id}" class="${state.lang === l.id ? "on" : ""}">${l.name}</button>`).join("");
        const designs = DESIGNS.map((d) => `<button type="button" class="ws-design${state.design === d.id ? " on" : ""}" data-act="design" data-v="${d.id}" aria-pressed="${state.design === d.id}">
                <span class="ws-thumb" data-design="${d.id}" style="--w-accent:${state.accent}"><i class="t-head"></i><i class="t-line"></i><i class="t-line s"></i><i class="t-box"></i><i class="t-line"></i></span>
                <em>${d.name}</em></button>`).join("");
        const accents = ACCENTS.map((c) => `<button type="button" class="ws-dot${state.accent === c ? " on" : ""}" data-act="accent" data-v="${c}" style="background:${c}" aria-label="${c}"></button>`).join("");
        const opts = OPTIONS.map((o) => chip(`data-act="opt" data-v="${o.id}"`, o.name, state.opts[o.id], "ws-chip-soft")).join("");
        const recent = lsGet(RECENT_KEY, []);
        const recents = recent.length ? `<section class="ws-sec"><h3>Соңғы парақтар</h3><div class="ws-recent">${recent.map((r, i) => `<span class="ws-recent-item"><button type="button" data-act="openRecent" data-v="${i}">${esc(r.title)}</button><button type="button" class="x" data-act="delRecent" data-v="${i}" aria-label="Жою">×</button></span>`).join("")}</div></section>` : "";
        const total = totalCount();
        $("#wsBuilder").innerHTML = `
            <section class="ws-sec ws-acc${selOpen ? " open" : ""}">
                <button type="button" class="ws-acc-head" data-act="selToggle" aria-expanded="${selOpen}"><span class="ws-acc-num">1</span><span class="ws-acc-main"><small>Пән және сынып</small><b>${esc(state.subject)} · ${state.grade} сынып</b></span><span class="ws-acc-arrow" aria-hidden="true"></span></button>
                <div class="ws-acc-body"><div class="ws-acc-in"><div class="ws-chips">${subjects}</div><div class="ws-chips ws-grades">${grades}</div></div></div>
            </section>
            <section class="ws-sec"><h3><b>2</b> Тақырып</h3>
                <input id="wsTopic" class="ws-input" type="text" maxlength="90" autocomplete="off" placeholder="${esc(sub.topics[0])}" value="${esc(state.topic)}">
                <div class="ws-chips ws-sugg">${sugg}</div></section>
            <section class="ws-sec"><h3><b>3</b> Тапсырмалар <small>${total}/${MAX_TASKS}</small></h3><div class="ws-types">${types}</div></section>
            <section class="ws-sec ws-row"><div><h3><b>4</b> Қиындық</h3><div class="ws-seg">${levels}</div></div><div><h3><b>5</b> Тіл</h3><div class="ws-seg">${langs}</div></div></section>
            <section class="ws-sec"><h3><b>6</b> Дизайн</h3><div class="ws-designs">${designs}</div><div class="ws-dots">${accents}</div></section>
            <section class="ws-sec"><h3><b>7</b> Қосымша</h3><div class="ws-chips">${opts}</div></section>
            <button type="button" class="ws-go" id="wsGo" data-act="generate"${total && !waitLeft() ? "" : " disabled"}>${goLabel()}</button>
            <p class="ws-note">Жұмыс парағы қолданбасы Ustazium OiQor көмегімен жұмыс атқарады. Жауапты алған кезде қателіктер болмауын қадағалаңыз</p>
            ${recents}`;
    };

    const labels = () => L10N[state.lang] || L10N.kk;

    const shuffle = (arr) => {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    };

    const pointsOf = (t) => (TYPES.find((x) => x.id === t.type) || { points: 1 }).points;
    const LETTERS = ["A", "B", "C", "D", "E", "F"];

    const ed = (i, f, text, k) => `<span class="ws-ed" contenteditable="true" spellcheck="false" data-i="${i}" data-f="${f}"${k !== undefined ? ` data-k="${k}"` : ""}>${esc(text)}</span>`;

    const taskBody = (t, i, L) => {
        if (t.type === "test") {
            return `<p class="ws-q">${ed(i, "q", t.q)}</p><ol class="ws-opts">${t.options.map((o, k) => `<li><b>${LETTERS[k]}</b>${ed(i, "o", o, k)}</li>`).join("")}</ol>`;
        }
        if (t.type === "tf") {
            return `<p class="ws-q">${ed(i, "q", t.q)}</p><p class="ws-tf"><span>${L.t}</span><span>${L.f}</span></p>`;
        }
        if (t.type === "fill") {
            const parts = String(t.q).split(/_{2,}/);
            const html = parts.map((p, k) => ed(i, "fq", p, k) + (k < parts.length - 1 ? '<span class="ws-blank"></span>' : "")).join("");
            return `<p class="ws-q">${html}</p>`;
        }
        if (t.type === "match") {
            const order = t.order || t.pairs.map((_, k) => k);
            return `<div class="ws-match"><ol>${t.pairs.map((p, k) => `<li>${ed(i, "l", p.l, k)}<span class="ws-slot"></span></li>`).join("")}</ol>
                <ul>${order.map((idx, k) => `<li><b>${LETTERS[k]}</b>${ed(i, "r", t.pairs[idx].r, idx)}</li>`).join("")}</ul></div>`;
        }
        return `<p class="ws-q">${ed(i, "q", t.q)}</p><div class="ws-lines"><i></i><i></i>${t.type === "problem" ? "<i></i><i></i>" : ""}</div>`;
    };

    const answerOf = (t, L) => {
        if (t.type === "test") return `${t.answer} — ${t.options[LETTERS.indexOf(t.answer)] ?? ""}`;
        if (t.type === "tf") return t.answer ? L.t : L.f;
        if (t.type === "match") {
            const order = t.order || t.pairs.map((_, k) => k);
            return t.pairs.map((_, k) => `${k + 1}–${LETTERS[order.indexOf(k)]}`).join(", ");
        }
        return t.answer;
    };

    const renderSheet = () => {
        const L = labels();
        const demo = !sheet.tasks;
        const tasks = demo ? DEMO : sheet.tasks;
        const title = demo ? `${state.topic || subjectOf().topics[0]}` : sheet.title;
        const o = state.opts;
        const total = tasks.reduce((a, t) => a + pointsOf(t), 0);
        let n = 0;
        const body = tasks.map((t, i) => {
            n++;
            return `<article class="ws-task" data-type="${t.type}" data-i="${i}">
                <div class="ws-task-head"><span class="ws-num">${n}</span><span class="ws-task-title">${L[t.type]}</span>${o.points ? `<span class="ws-pts">${pointsOf(t)} ${L.pt}</span>` : ""}
                ${demo ? "" : `<span class="ws-task-tools"><button type="button" data-act="redo" data-v="${i}" aria-label="Қайта жасау" title="Қайта жасау"><i class="ws-ic ic-redo"></i></button><button type="button" data-act="del" data-v="${i}" aria-label="Жою" title="Жою"><i class="ws-ic ic-del"></i></button></span>`}</div>
                ${taskBody(t, i, L)}</article>`;
        }).join("");
        const fills = tasks.filter((t) => t.type === "fill").map((t) => t.answer);
        const bank = o.bank && fills.length ? `<div class="ws-bank"><b>${L.bank}:</b> ${shuffle(fills).map((w) => `<span>${esc(w)}</span>`).join("")}</div>` : "";
        const reflect = o.reflect ? `<footer class="ws-reflect"><b>${L.reflect}</b><span class="f f1"><i></i>${L.good}</span><span class="f f2"><i></i>${L.mid}</span><span class="f f3"><i></i>${L.bad}</span></footer>` : "";
        const head = `<header class="ws-head">
                <div class="ws-title-wrap"><span class="ws-badge">${esc(state.subject)} · ${state.grade} ${L.grade}</span>
                <h2 class="ws-title" contenteditable="true" spellcheck="false" data-title="1">${esc(title)}</h2></div>
                ${o.name ? `<div class="ws-fields"><span>${L.name}: <i></i></span><span>${L.date}: <i></i></span><span>${L.cls}: <i class="s"></i></span></div>` : ""}
                ${o.points ? `<div class="ws-score"><small>${L.score}</small><b>/ ${total}</b></div>` : ""}</header>`;
        let html = `<section class="ws-sheet${demo ? " ws-demo" : ""}" data-design="${state.design}" style="--w-accent:${state.accent}">${demo ? '<span class="ws-ribbon">Үлгі</span>' : ""}${head}<div class="ws-body">${body}${bank}</div>${reflect}</section>`;
        if (!demo && o.key) {
            const keyItems = tasks.map((t, i) => `<li><b>${i + 1}.</b> ${esc(answerOf(t, L))}</li>`).join("");
            html += `<section class="ws-sheet ws-keysheet" data-design="${state.design}" style="--w-accent:${state.accent}"><header class="ws-head"><div class="ws-title-wrap"><span class="ws-badge">${L.key}</span><h2 class="ws-title">${esc(title)}</h2></div></header><ol class="ws-key">${keyItems}</ol></section>`;
        }
        $("#wsSheets").innerHTML = html;
        renderToolbar();
    };

    const renderToolbar = () => {
        const bar = $("#wsToolbar");
        bar.hidden = !sheet.tasks;
        if (!sheet.tasks) return;
        const total = sheet.tasks.length;
        bar.innerHTML = `<span class="ws-count">${total} тапсырма</span>
            <button type="button" class="ws-btn primary" data-act="print"><i class="ws-ic ic-print"></i>Басып шығару / PDF</button>
            <button type="button" class="ws-btn" data-act="regen"><i class="ws-ic ic-redo"></i>Қайта жасау</button>
            <button type="button" class="ws-btn" data-act="saveSheet"><i class="ws-ic ic-save"></i>Сақтау</button>
            <button type="button" class="ws-btn" data-act="json"><i class="ws-ic ic-down"></i>JSON</button>
            <button type="button" class="ws-btn ghost" data-act="reset">Жаңа парақ</button>`;
    };

    const buildPlan = () => {
        const plan = [];
        TYPES.forEach((t) => { for (let i = 0; i < state.counts[t.id]; i++) plan.push(t.id); });
        const batches = [];
        for (let i = 0; i < plan.length; i += BATCH_SIZE) batches.push(plan.slice(i, i + BATCH_SIZE));
        return batches;
    };

    const FORMATS = {
        test: '{"type":"test","q":"question","options":["option text","option text","option text","option text"],"answer":"B"}  (exactly 4 options without letters; answer is the letter A-D; spread correct letters)',
        tf: '{"type":"tf","q":"a statement","answer":true}',
        fill: '{"type":"fill","q":"a sentence containing exactly one ____ blank","answer":"the missing word or short phrase"}',
        match: '{"type":"match","pairs":[{"l":"term","r":"matching definition"},{"l":"..","r":".."},{"l":"..","r":".."},{"l":"..","r":".."}]}  (exactly 4 pairs)',
        short: '{"type":"short","q":"open question","answer":"model answer in 1-2 sentences"}',
        problem: '{"type":"problem","q":"problem statement","answer":"short solution and final answer"}'
    };

    const buildPrompt = (types, avoid) => {
        const lang = LANGS.find((l) => l.id === state.lang);
        const lvl = LEVELS.find((l) => l.id === state.level);
        const count = {};
        types.forEach((t) => { count[t] = (count[t] || 0) + 1; });
        const need = Object.entries(count).map(([t, n]) => `${t} x${n}`).join(", ");
        const formats = Object.keys(count).map((t) => FORMATS[t]).join("\n");
        const avoidTxt = avoid.length ? `\nDo not repeat these questions: ${avoid.slice(-12).map((q) => `"${String(q).slice(0, 80)}"`).join("; ")}` : "";
        return [
            { role: "system", content: "You are an experienced school teacher in Kazakhstan who writes accurate worksheets. You output only valid JSON, never markdown or comments." },
            { role: "user", content: `Create worksheet tasks.\nSubject: ${state.subject}\nGrade: ${state.grade}\nTopic: ${state.topic}\nDifficulty: ${lvl.en}\nLanguage of all texts: ${lang.en}\nTasks needed: ${need}\nReturn ONLY a JSON array with exactly these tasks in this order of types. Formats:\n${formats}\nRules: facts must be correct and follow the school curriculum of Kazakhstan; wording must suit grade ${state.grade}; no duplicates.${avoidTxt}` }
        ];
    };

    const extractJSON = (text) => {
        let s = String(text || "").replace(/<think>[\s\S]*?<\/think>/g, "").replace(/```(?:json)?/gi, "");
        const a = s.indexOf("["), b = s.lastIndexOf("]");
        if (a === -1 || b <= a) throw new Error("JSON табылмады");
        return JSON.parse(s.slice(a, b + 1));
    };

    const callModel = async (messages) => {
        let lastError = null;
        for (const model of MODELS) {
            try {
                const res = await window.UstaziumAccount.aiFetch(API_URL, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ model, messages, temperature: 0.6, max_tokens: 1800 })
                });
                let data = null;
                try { data = await res.json(); } catch { data = null; }
                if (res.ok) {
                    const content = data?.choices?.[0]?.message?.content;
                    if (typeof content === "string" && content.trim()) return content;
                    lastError = new Error("Бос жауап");
                    continue;
                }
                lastError = new Error(data?.error?.message || `HTTP ${res.status}`);
                if (res.status === 429) throw lastError;
            } catch (e) {
                lastError = e;
                if (/429|rate/i.test(String(e.message))) break;
            }
        }
        throw lastError || new Error("Сұраныс орындалмады");
    };

    const normalize = (raw, wanted) => {
        if (!raw || typeof raw !== "object") return null;
        const type = String(raw.type || wanted);
        const q = String(raw.q ?? "").trim();
        const ans = raw.answer;
        if (type === "test") {
            const options = Array.isArray(raw.options) ? raw.options.map((x) => String(x).replace(/^[A-Da-d][).:]\s*/, "").trim()).filter(Boolean).slice(0, 4) : [];
            const letter = String(ans || "").trim().toUpperCase().slice(0, 1);
            if (!q || options.length < 3 || !LETTERS.slice(0, options.length).includes(letter)) return null;
            return { type, q, options, answer: letter };
        }
        if (type === "tf") {
            if (!q || ans === undefined) return null;
            return { type, q, answer: ans === true || /^(true|дұрыс|верно|иә|да)$/i.test(String(ans)) };
        }
        if (type === "fill") {
            if (!q || !ans) return null;
            return { type, q: /_{2,}/.test(q) ? q : `${q} ____`, answer: String(ans) };
        }
        if (type === "match") {
            const pairs = Array.isArray(raw.pairs) ? raw.pairs.filter((p) => p && p.l && p.r).map((p) => ({ l: String(p.l), r: String(p.r) })).slice(0, 5) : [];
            if (pairs.length < 3) return null;
            let order = shuffle(pairs.map((_, k) => k));
            if (order.every((v, k) => v === k)) order = order.slice(1).concat(order[0]);
            return { type, pairs, order };
        }
        if (type === "short" || type === "problem") {
            if (!q || !ans) return null;
            return { type, q, answer: String(ans) };
        }
        return null;
    };

    const setLoading = (on, text, pct) => {
        $("#wsLoading").hidden = !on;
        if (text) $("#wsLoadingText").textContent = text;
        if (pct !== undefined) $("#wsProgress").style.width = pct + "%";
        $("#wsGo")?.toggleAttribute("disabled", on || !totalCount() || waitLeft() > 0);
    };

    const cooldownToast = () => { const s = waitLeft(); toast(`Тегін жоспарды үнемдеу үшін ${s} сек күтіңіз`); };

    const generate = async () => {
        if (!window.UstaziumAccount.gate()) return;
        if (busy) return;
        if (waitLeft() > 0) { cooldownToast(); return; }
        if (!totalCount()) { toast("Кемінде бір тапсырма түрін таңдаңыз"); return; }
        if (!state.topic.trim()) {
            const inp = $("#wsTopic");
            inp.focus();
            inp.classList.add("shake");
            setTimeout(() => inp.classList.remove("shake"), 500);
            toast("Тақырыпты жазыңыз немесе ұсынылғандардың бірін таңдаңыз");
            return;
        }
        busy = true;
        startCooldown();
        const batches = buildPlan();
        const tasks = [];
        const avoid = [];
        let missing = 0;
        try {
            for (let b = 0; b < batches.length; b++) {
                setLoading(true, `Парақ жасалуда… ${b + 1}/${batches.length}`, Math.round((b / batches.length) * 100));
                const wanted = batches[b];
                let list = [];
                try {
                    list = extractJSON(await callModel(buildPrompt(wanted, avoid)));
                } catch (e) {
                    if (/429|rate/i.test(String(e.message))) throw e;
                    list = extractJSON(await callModel(buildPrompt(wanted, avoid)));
                }
                wanted.forEach((type, k) => {
                    const t = normalize(list[k], type);
                    if (t && t.type === type) { tasks.push(t); avoid.push(t.q || t.pairs?.[0]?.l); } else missing++;
                });
            }
            if (!tasks.length) throw new Error("Тапсырмалар жасалмады");
            sheet = { title: state.topic.trim(), tasks };
            setLoading(false, "", 100);
            renderSheet();
            $("#wsSheets").scrollIntoView({ behavior: "smooth", block: "start" });
            if (missing) toast(`${missing} тапсырма жасалмады. Қайта жасау түймесін басыңыз`);
        } catch (e) {
            setLoading(false);
            toast(/429|rate|limit/i.test(String(e.message)) ? "Сұраныс шегіне жеттік. Бір минуттан кейін қайталаңыз" : "Қате: " + e.message);
        } finally {
            busy = false;
            setLoading(false);
        }
    };

    const redoTask = async (i) => {
        if (!window.UstaziumAccount.gate()) return;
        if (busy || !sheet.tasks) return;
        if (waitLeft() > 0) { cooldownToast(); return; }
        busy = true;
        startCooldown();
        const old = sheet.tasks[i];
        const card = $(`.ws-task[data-i="${i}"]`);
        card?.classList.add("loading");
        try {
            const avoid = sheet.tasks.map((t) => t.q || t.pairs?.[0]?.l).filter(Boolean);
            const list = extractJSON(await callModel(buildPrompt([old.type], avoid)));
            const t = normalize(list[0], old.type);
            if (!t) throw new Error("Жарамсыз жауап");
            sheet.tasks[i] = t;
            renderSheet();
        } catch (e) {
            card?.classList.remove("loading");
            toast("Қайта жасау мүмкін болмады: " + e.message);
        } finally {
            busy = false;
        }
    };

    const saveRecent = () => {
        if (!sheet.tasks) return;
        const list = lsGet(RECENT_KEY, []).filter((r) => r.title !== sheet.title);
        list.unshift({ title: sheet.title, tasks: sheet.tasks, settings: { subject: state.subject, grade: state.grade, level: state.level, lang: state.lang, design: state.design, accent: state.accent, opts: state.opts, topic: state.topic } });
        lsSet(RECENT_KEY, list.slice(0, 6));
        renderBuilder();
        toast("Парақ сақталды");
    };

    const openRecent = (i) => {
        const r = lsGet(RECENT_KEY, [])[i];
        if (!r) return;
        Object.assign(state, r.settings);
        sheet = { title: r.title, tasks: r.tasks };
        save();
        renderBuilder();
        renderSheet();
    };

    const download = (name, text, type) => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([text], { type }));
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };

    const actions = {
        selToggle: () => { selOpen = !selOpen; },
        subject: (v) => { state.subject = v; state.topic = ""; },
        grade: (v) => { state.grade = +v; selOpen = false; },
        topic: (v) => { state.topic = v; },
        level: (v) => { state.level = v; },
        lang: (v) => { state.lang = v; },
        design: (v) => { state.design = v; const d = DESIGNS.find((x) => x.id === v); if (d) state.accent = d.accent; },
        accent: (v) => { state.accent = v; },
        opt: (v) => { state.opts[v] = !state.opts[v]; },
        typeToggle: (v) => { state.counts[v] = state.counts[v] ? 0 : Math.min(3, MAX_TASKS - totalCount()) || 0; },
        typePlus: (v) => { if (totalCount() < MAX_TASKS) state.counts[v]++; else toast(`Ең көбі ${MAX_TASKS} тапсырма`); },
        typeMinus: (v) => { state.counts[v] = Math.max(0, state.counts[v] - 1); }
    };

    document.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-act]");
        if (!btn) return;
        const act = btn.dataset.act, v = btn.dataset.v;
        if (actions[act]) {
            actions[act](v);
            save();
            const top = $("#wsBuilder").scrollTop;
            renderBuilder();
            $("#wsBuilder").scrollTop = top;
            renderSheet();
            return;
        }
        if (act === "generate") generate();
        else if (act === "redo") redoTask(+v);
        else if (act === "del") { sheet.tasks.splice(+v, 1); if (!sheet.tasks.length) sheet.tasks = null; renderSheet(); }
        else if (act === "regen") generate();
        else if (act === "print") window.print();
        else if (act === "saveSheet") saveRecent();
        else if (act === "json") download(`worksheet-${Date.now()}.json`, JSON.stringify({ title: sheet.title, settings: state, tasks: sheet.tasks }, null, 2), "application/json");
        else if (act === "reset") { sheet = { title: "", tasks: null }; renderSheet(); }
        else if (act === "openRecent") openRecent(+v);
        else if (act === "delRecent") { const l = lsGet(RECENT_KEY, []); l.splice(+v, 1); lsSet(RECENT_KEY, l); renderBuilder(); }
    });

    document.addEventListener("input", (e) => {
        const t = e.target;
        if (t.id === "wsTopic") {
            state.topic = t.value;
            save();
            $$(".ws-sugg .ws-chip").forEach((c) => c.classList.toggle("on", c.dataset.v === state.topic));
            if (!sheet.tasks) $(".ws-title") && ($(".ws-title").textContent = state.topic || subjectOf().topics[0]);
            return;
        }
        if (!t.classList.contains("ws-ed") && !t.dataset.title) return;
        if (t.dataset.title) { sheet.title = t.textContent; return; }
        const task = sheet.tasks?.[+t.dataset.i];
        if (!task) return;
        const f = t.dataset.f, k = +t.dataset.k, txt = t.textContent;
        if (f === "q") task.q = txt;
        else if (f === "o") task.options[k] = txt;
        else if (f === "l") task.pairs[k].l = txt;
        else if (f === "r") task.pairs[k].r = txt;
        else if (f === "fq") {
            const parts = String(task.q).split(/_{2,}/);
            parts[k] = txt;
            task.q = parts.join("____");
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && e.target.id === "wsTopic") { e.preventDefault(); generate(); }
        if (e.key === "Enter" && e.target.classList?.contains("ws-ed")) e.preventDefault();
    });

    renderBuilder();
    renderSheet();
})();

window.addEventListener("load", () => { if (window.UstaziumAccount) window.UstaziumAccount.gate(undefined, { onClose: () => { location.href = "/fragment/instrument.html"; } }); });
