(function () {
"use strict";

const W = {};
const BB = window.BB = { W };
const CATS = [["lesson", "Сабақ", "book-open"], ["class", "Сынып", "chalkboard-user"], ["time", "Уақыт", "stopwatch"], ["math", "Математика", "calculator"], ["game", "Ойындар", "dice"]];
const CAT_COLOR = { lesson: "#4cc9f0", class: "#7ed957", time: "#ffd93d", math: "#ff9f1c", game: "#ff6b9d" };
BB.CATS = CATS;
BB.EMO = {"📚":"book-open","👩‍🏫":"chalkboard-user","⏱️":"stopwatch","🧮":"calculator","🎲":"dice","🚦":"traffic-light","🎤":"microphone","🤫":"volume-xmark","😬":"face-grimace","👍":"thumbs-up","✓":"check","✗":"xmark","⏰":"bell","✅":"circle-check","🪑":"chair","🔀":"shuffle","🎯":"bullseye","👭":"user-group","👥":"users","📋":"clipboard-list","⏸":"pause","🧍":"person","🗣️":"comment-dots","✋":"hand","👂":"ear-listen","🧭":"compass","📅":"calendar-days","⭐":"star","🎡":"life-ring","🎉":"wand-magic-sparkles","🔢":"hashtag","🎰":"play","🧠":"brain","🔄":"arrows-rotate","🎱":"circle-dot","🤔":"scale-balanced","❓":"circle-question","🏅":"medal","🗂️":"layer-group","🪵":"tree","🪨":"mountain","🍎":"apple-whole","🔩":"gear","🎈":"cloud","🪙":"coins","🤖":"robot","🔤":"font","📝":"note-sticky","🖼️":"image","🌐":"globe","🔷":"shapes","🙈":"eye-slash","🎭":"masks-theater","🔦":"lightbulb","✥":"up-down-left-right","🔊":"volume-high","🐢":"hourglass-half","🐇":"bolt","🃏":"clone","🏆":"trophy","✍️":"pen-to-square","🔘":"circle-dot","💬":"comments","📊":"chart-simple","📏":"ruler-horizontal","📐":"ruler-combined","🔟":"table-cells","🧱":"cubes","🫧":"diagram-project","🔴":"circle","🥧":"chart-pie","📈":"chart-line","🌡️":"temperature-half","➕":"plus","💰":"coins","🕒":"clock","🏁":"flag-checkered","⏲️":"hourglass-half","⏳":"hourglass-half","🌓":"circle-half-stroke","☀️":"sun","🌙":"moon","▶":"play","▷":"angle-right","■":"stop","◀":"angle-left"};
BB.EMO = Object.fromEntries(Object.entries(BB.EMO).map(([k, v]) => [k.replace(/\uFE0F/g, ""), v]));
const EMO_RX = new RegExp(":[a-z][a-z0-9-]*:|" + Object.keys(BB.EMO).sort((a, b) => b.length - a.length).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g");
const rich = (str) => {
    str = String(str).replace(/\uFE0F/g, "");
    EMO_RX.lastIndex = 0;
    if (!EMO_RX.test(str)) return [str];
    const out = []; let last = 0, m;
    EMO_RX.lastIndex = 0;
    while ((m = EMO_RX.exec(str))) { if (m.index > last) out.push(str.slice(last, m.index)); const i = document.createElement("i"); i.className = "fas fa-" + (m[0][0] === ":" ? m[0].slice(1, -1) : BB.EMO[m[0]]); out.push(i); last = m.index + m[0].length; }
    if (last < str.length) out.push(str.slice(last));
    return out;
};
BB.ico = (n, cls) => { const i = document.createElement("i"); i.className = "fas fa-" + n + (cls ? " " + cls : ""); return i; };
BB.t = (e, str) => { e.textContent = ""; rich(str).forEach((x) => e.append(x.nodeType ? x : document.createTextNode(x))); };
BB.reg = (type, def) => { def.type = type; W[type] = def; };

const h = (t, a, ...k) => {
    const e = document.createElement(t);
    if (typeof a === "string" && k.length && k[0] && typeof k[0] === "object" && !k[0].nodeType && !Array.isArray(k[0])) { a = Object.assign({ class: a }, k.shift()); }
    if (a) {
        if (typeof a === "string") e.className = a;
        else for (const x in a) {
            const v = a[x];
            if (x === "class") e.className = v;
            else if (x === "style") e.style.cssText = v;
            else if (x === "html") e.innerHTML = v;
            else if (x === "text") e.textContent = v;
            else if (x.slice(0, 2) === "on") e.addEventListener(x.slice(2), v);
            else if (v === true) e.setAttribute(x, "");
            else if (v !== false && v != null) e.setAttribute(x, v);
        }
    }
    for (const c of k.flat(Infinity)) if (c != null && c !== false) { if (c.nodeType) e.append(c); else rich(c).forEach((x) => e.append(x.nodeType ? x : document.createTextNode(x))); }
    return e;
};
const s = (t, a, ...k) => {
    const e = document.createElementNS("http://www.w3.org/2000/svg", t);
    if (a) for (const x in a) { if (x.slice(0, 2) === "on") e.addEventListener(x.slice(2), a[x]); else if (a[x] != null && a[x] !== false) e.setAttribute(x, a[x]); }
    for (const c of k.flat(Infinity)) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
    return e;
};
BB.h = h;
BB.css = (t) => { document.head.append(h("style", null, t)); };
BB.s = s;
const $ = (q, r) => (r || document).querySelector(q);
const uid = () => Math.random().toString(36).slice(2, 9);
BB.uid = uid;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
BB.clamp = clamp;
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
BB.rnd = rnd;
BB.shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
BB.COLORS = ["#ffd93d", "#ff6b9d", "#7ed957", "#4cc9f0", "#9b5de5", "#ff9f1c", "#ffffff", "#1f1b3d"];

let toastT = 0;
BB.toast = (msg) => {
    const t = $("#bbToast");
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove("on"), 2200);
};

let actx = null;
BB.beep = (f, d, type) => {
    try {
        actx = actx || new (window.AudioContext || window.webkitAudioContext)();
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type || "sine";
        o.frequency.value = f || 880;
        g.gain.value = 0.15;
        o.connect(g);
        g.connect(actx.destination);
        o.start();
        g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + (d || 0.4));
        o.stop(actx.currentTime + (d || 0.4));
    } catch (e) {}
};
BB.alarm = () => { BB.beep(880, 0.25, "square"); setTimeout(() => BB.beep(880, 0.25, "square"), 300); setTimeout(() => BB.beep(1175, 0.5, "square"), 600); };

let spTok = 0, spVoices = [];
const loadV = () => { try { spVoices = speechSynthesis.getVoices() || []; } catch (e) {} };
try { loadV(); speechSynthesis.addEventListener("voiceschanged", loadV); } catch (e) {}
const resetRate = () => { const UV = window.UstaziumVoice; if (UV) { try { const a = UV.audio(); a.defaultPlaybackRate = 1; a.playbackRate = 1; } catch (e) {} } };
BB.stopSpeak = () => {
    spTok++;
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
    const UV = window.UstaziumVoice;
    if (UV) { try { const a = UV.audio(); a.onended = null; a.onerror = null; a.pause(); } catch (e) {} resetRate(); }
};
BB.speak = (text, lang, rate, st) => {
    BB.stopSpeak();
    const my = spTok, l = String(lang || "en").slice(0, 2).toLowerCase(), say = (k) => { if (st && my === spTok) st(k); };
    const fb = () => {
        try {
            if (!window.speechSynthesis) { say("fail"); return; }
            const base = l === "kk" ? "ru" : l;
            const v = spVoices.find((x) => (x.lang || "").toLowerCase().replace("_", "-").indexOf(base) === 0);
            const u = new SpeechSynthesisUtterance(text);
            u.lang = v && v.lang ? v.lang : (l === "kk" ? "ru-RU" : l === "ru" ? "ru-RU" : "en-US");
            if (v) u.voice = v;
            u.rate = rate || 1;
            u.onend = () => say("end");
            u.onerror = () => say("end");
            say("play");
            speechSynthesis.speak(u);
        } catch (e) { say("fail"); }
    };
    const UV = window.UstaziumVoice;
    if (UV && (l === "kk" || l === "en")) {
        UV.unlock();
        say("load");
        UV.prepare(text, l).then((urls) => {
            if (my !== spTok) return;
            const a = UV.audio();
            a.defaultPlaybackRate = rate || 1;
            a.playbackRate = rate || 1;
            say("play");
            UV.play(urls, my, () => my === spTok, () => { resetRate(); say("end"); }, () => { if (my === spTok) { resetRate(); fb(); } });
        }).catch(() => { if (my === spTok) fb(); });
        return true;
    }
    if (!window.speechSynthesis) return false;
    fb();
    return true;
};

BB.fmtTime = (sec) => { sec = Math.max(0, Math.round(sec)); return String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0"); };

const DB = { db: null, mem: { lessons: {}, meta: {} } };
const dbOpen = () => new Promise((res) => {
    try {
        const r = indexedDB.open("ustazium-bilimboard", 1);
        r.onupgradeneeded = () => { r.result.createObjectStore("lessons", { keyPath: "id" }); r.result.createObjectStore("meta"); };
        r.onsuccess = () => { DB.db = r.result; res(); };
        r.onerror = () => res();
        r.onblocked = () => res();
    } catch (e) { res(); }
});
const rq = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const store = (n, m) => DB.db.transaction(n, m || "readonly").objectStore(n);
const dbAll = async () => DB.db ? rq(store("lessons").getAll()) : Object.values(DB.mem.lessons);
const dbGet = async (n, k) => DB.db ? rq(store(n).get(k)) : DB.mem[n][k];
const dbPut = async (n, v, k) => { if (DB.db) { await rq(n === "lessons" ? store(n, "readwrite").put(v) : store(n, "readwrite").put(v, k)); } else if (n === "lessons") DB.mem.lessons[v.id] = JSON.parse(JSON.stringify(v)); else DB.mem[n][k] = v; };
BB.db = { all: () => dbAll(), put: (n, v, k) => dbPut(n, v, k) };
const dbDel = async (n, k) => { if (DB.db) await rq(store(n, "readwrite").delete(k)); else delete DB.mem[n][k]; };

let lesson = null, cur = 0, selId = null, tool = "select", present = false;
let classes = [];
let hist = [], hi = -1, commitT = 0, saveT = 0;
const inst = {};
let penColor = "#e5254d", penSize = 6;
let wsearch = "", wcat = "all";
const stage = () => $("#bbStage");
const objsEl = () => $("#bbObjs");
const ink = () => $("#bbInk");

BB.state = () => ({ lesson, cur, selId, tool, present, classes });
BB.isPresent = () => present;
BB.classes = () => classes;

const newSlide = (bg) => ({ id: uid(), bg: bg || { c: "#fffdf6", p: "" }, objs: [], ink: [] });
const slide = () => lesson.slides[cur];

const mkObj = (type, x, y, w, hh, d) => {
    const def = W[type];
    const o = { id: uid(), type, x: x, y: y, w: w || def.w, h: hh || def.h, r: 0, d: Object.assign({}, def.data ? def.data() : {}, d || {}) };
    for (const f of def.fields || []) if (o.d[f.k] === undefined) o.d[f.k] = f.def;
    return o;
};
BB.mkObj = mkObj;

const TEMPLATES = {
    blank: { name: "Бос сабақ", slides: () => [newSlide()] },
    agenda: {
        name: "Күн тәртібі",
        slides: () => {
            const a = newSlide({ c: "#fff0a8", p: "" });
            a.objs.push(mkObj("text", 80, 50, 760, 110, { text: "Қош келдіңіз!", size: 72, bold: true, color: "#1f1b3d", align: "left", fill: "" }));
            a.objs.push(mkObj("text", 80, 190, 700, 330, { text: "1. Жылы сөйлесу\n2. Жаңа тақырып\n3. Практика\n4. Рефлексия", size: 44, bold: false, color: "#1f1b3d", align: "left", fill: "" }));
            a.objs.push(mkObj("calendar", 880, 70, 340, 340));
            a.objs.push(mkObj("clockd", 900, 450, 300, 150));
            return [a];
        }
    },
    lesson: {
        name: "Сабақ құрылымы",
        slides: () => {
            const a = newSlide({ c: "#d9ccff", p: "" });
            a.objs.push(mkObj("text", 60, 40, 1100, 100, { text: "Жылы сөйлесу", size: 64, bold: true, color: "#1f1b3d", align: "left", fill: "" }));
            a.objs.push(mkObj("timer", 60, 200, 360, 280, { min: 3, sec: 0 }));
            a.objs.push(mkObj("namepicker", 470, 200, 440, 330));
            a.objs.push(mkObj("trafficlight", 970, 160, 220, 420));
            const b = newSlide({ c: "#c9f2b8", p: "grid" });
            b.objs.push(mkObj("text", 60, 40, 1100, 100, { text: "Негізгі бөлім", size: 64, bold: true, color: "#1f1b3d", align: "left", fill: "" }));
            b.objs.push(mkObj("text", 60, 170, 700, 420, { text: "Тақырыбыңызды осы жерге жазыңыз", size: 40, bold: false, color: "#1f1b3d", align: "left", fill: "" }));
            b.objs.push(mkObj("groupmaker", 800, 170, 420, 440));
            const c = newSlide({ c: "#ffd1e1", p: "" });
            c.objs.push(mkObj("text", 60, 40, 1100, 100, { text: "Рефлексия", size: 64, bold: true, color: "#1f1b3d", align: "left", fill: "" }));
            c.objs.push(mkObj("wheel", 60, 170, 520, 520));
            c.objs.push(mkObj("scoreboard", 700, 200, 520, 300));
            return [a, b, c];
        }
    }
};
BB.TEMPLATES = TEMPLATES;

const newLesson = (tpl) => {
    const t = TEMPLATES[tpl || "blank"];
    return { id: uid(), name: tpl && tpl !== "blank" ? t.name : "Жаңа сабақ", slides: t.slides(), created: Date.now(), updated: Date.now() };
};
BB.newLesson = newLesson;

const stamp = (txt) => { const e = $("#bbSaved"); if (e) e.textContent = txt; };
const saveNow = async () => {
    if (!lesson) return;
    lesson.updated = Date.now();
    try { await dbPut("lessons", lesson); await dbPut("meta", lesson.id, "last"); stamp(BB.cloud && BB.cloud.on() ? "Сақталды · бұлт" : "Сақталды"); if (BB.cloud) BB.cloud.push(lesson); } catch (e) { stamp("Сақталмады"); }
};
BB.saveNow = saveNow;
const scheduleSave = () => { stamp("..."); clearTimeout(saveT); saveT = setTimeout(saveNow, 500); };

const serial = () => JSON.stringify(lesson.slides);
const commit = () => {
    clearTimeout(commitT);
    const sr = serial();
    if (hist[hi] === sr) return;
    hist = hist.slice(0, hi + 1);
    hist.push(sr);
    if (hist.length > 60) hist.shift();
    hi = hist.length - 1;
    updUndo();
    scheduleSave();
};
const touch = () => { clearTimeout(commitT); commitT = setTimeout(commit, 400); scheduleSave(); };
BB.commit = commit;
BB.touch = touch;
const updUndo = () => { $("#bbUndo").disabled = hi <= 0; $("#bbRedo").disabled = hi >= hist.length - 1; };
const restore = () => {
    lesson.slides = JSON.parse(hist[hi]);
    cur = clamp(cur, 0, lesson.slides.length - 1);
    selId = null;
    renderAll();
    updUndo();
    scheduleSave();
};
const undo = () => { commit(); if (hi > 0) { hi--; restore(); } };
const redo = () => { if (hi < hist.length - 1) { hi++; restore(); } };
BB.undo = undo;
BB.redo = redo;

let scale = 1;
const fit = () => {
    const wk = $("#bbWork");
    const r = wk.getBoundingClientRect();
    const m = present ? 0 : 36;
    scale = Math.max(0.1, Math.min((r.width - m) / 1280, (r.height - m) / 720));
    const wrap = $("#bbWrap");
    wrap.style.width = 1280 * scale + "px";
    wrap.style.height = 720 * scale + "px";
    stage().style.transform = "scale(" + scale + ")";
};
BB.fit = fit;
const sc = () => stage().getBoundingClientRect().width / 1280 || 1;
BB.local = (el, e) => { const r = el.getBoundingClientRect(); return { x: (e.clientX - r.left) * (el.offsetWidth / r.width), y: (e.clientY - r.top) * (el.offsetHeight / r.height) }; };

const PAT_NAMES = [["", "Таза"], ["small", "Ұсақ тор"], ["lines", "Жолақ"], ["block", "Жазу жолағы"], ["dots", "Нүкте"], ["coords", "Координата"]];
const PAT_ALIAS = { grid: "small", dots: "dots", lines: "lines" };
const patSvg = (key, m) => {
    key = PAT_ALIAS[key] || key;
    const B = "#6f6ff2", G = "#c9c9d6", R = "#f26b6b", K = "#3a3560";
    const ln = (x1, y1, x2, y2, col, w, extra) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + col + '" stroke-width="' + w * m + '"' + (extra || "") + "/>";
    let s = "";
    const grid = (st, w) => { for (let x = st; x < 1280; x += st) s += ln(x, 0, x, 720, B, w); for (let y = st; y < 720; y += st) s += ln(0, y, 1280, y, B, w); s += ln(120, 0, 120, 720, R, w * 1.3); };
    if (key === "squares") grid(80, 1.6);
    else if (key === "small") grid(40, 1.3);
    else if (key === "lines") { for (let y = 72; y < 720; y += 72) s += ln(0, y, 1280, y, B, 1.6); s += ln(120, 0, 120, 720, R, 2); }
    else if (key === "block") { for (let g = 0; g < 720; g += 180) { for (let i = 1; i < 6; i++) { const y = g + i * 30; if (y < 720) s += ln(0, y, 1280, y, i === 2 || i === 4 ? B : G, i === 2 || i === 4 ? 1.8 : 1.2); } } s += ln(120, 0, 120, 720, R, 2); }
    else if (key === "dots") { const st = m > 1 ? 120 : 60, r = m > 1 ? 9 : 3.2; for (let x = st; x < 1280; x += st) for (let y = st; y < 720; y += st) s += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#a9a9bd"/>'; }
    else if (key === "coords") {
        for (let x = 640 % 40; x < 1280; x += 40) s += ln(x, 0, x, 720, "#dcdce8", 1);
        for (let y = 360 % 40; y < 720; y += 40) s += ln(0, y, 1280, y, "#dcdce8", 1);
        s += ln(0, 360, 1280, 360, K, 2.2) + ln(640, 0, 640, 720, K, 2.2);
        s += '<polyline points="' + (1256 - 4 * m) + "," + (360 - 8 * m) + " 1272,360 " + (1256 - 4 * m) + "," + (360 + 8 * m) + '" fill="none" stroke="' + K + '" stroke-width="' + 2.2 * m + '"/>';
        s += '<polyline points="' + (640 - 8 * m) + "," + (16 + 4 * m) + " 640,8 " + (640 + 8 * m) + "," + (16 + 4 * m) + '" fill="none" stroke="' + K + '" stroke-width="' + 2.2 * m + '"/>';
        if (m < 3) for (let i = -7; i <= 7; i++) if (i) { s += '<text x="' + (640 + i * 80) + '" y="384" font-size="17" text-anchor="middle" fill="' + K + '" font-family="sans-serif">' + i + "</text>"; if (i > -4 && i < 4) s += '<text x="624" y="' + (366 - i * 80) + '" font-size="17" text-anchor="end" fill="' + K + '" font-family="sans-serif">' + i + "</text>"; }
    }
    return key ? "url(\"data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" preserveAspectRatio="none">' + s + "</svg>") + "\")" : "none";
};
const applyBg = (el, bg) => {
    el.style.backgroundColor = bg.c || "#fff";
    if (bg.g) { el.style.backgroundImage = bg.g; el.style.backgroundSize = "cover"; el.style.backgroundPosition = "center"; }
    else if (bg.img) { el.style.backgroundImage = "url(" + bg.img + ")"; el.style.backgroundSize = "cover"; el.style.backgroundPosition = "center"; }
    else { el.style.backgroundImage = patSvg(bg.p || "", el.dataset.pm ? +el.dataset.pm : 1); el.style.backgroundSize = "100% 100%"; el.style.backgroundPosition = "0 0"; }
};

const makeCtx = (o, def, content) => {
    const cleanups = [];
    const resizers = [];
    const ctx = {
        o, d: o.d, def, el: content, cleanups, resizers,
        save: () => touch(),
        refresh: () => { runCleanups(ctx); content.innerHTML = ""; def.render(ctx); },
        interval: (fn, ms) => { const id = setInterval(fn, ms); cleanups.push(() => clearInterval(id)); return id; },
        timeout: (fn, ms) => { const id = setTimeout(fn, ms); cleanups.push(() => clearTimeout(id)); return id; },
        raf: (fn) => { let on = true; const loop = (t) => { if (!on) return; fn(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop); cleanups.push(() => { on = false; }); },
        onClean: (fn) => cleanups.push(fn),
        onResize: (fn) => resizers.push(fn),
        size: () => ({ w: def.fluid ? o.w : def.w, h: def.fluid ? o.h : def.h }),
        local: (e) => BB.local(content, e),
        present: () => present,
        names: () => BB.names(o.d)
    };
    return ctx;
};
const runCleanups = (ctx) => { const c = ctx.cleanups.splice(0); c.forEach((f) => { try { f(); } catch (e) {} }); ctx.resizers.length = 0; };

const geo = (o, root, def) => {
    root.style.left = o.x + "px";
    root.style.top = o.y + "px";
    root.style.width = o.w + "px";
    root.style.height = o.h + "px";
    root.style.transform = o.r ? "rotate(" + o.r + "deg)" : "";
    root.classList.toggle("low", o.y < 34);
    if (!def.fluid) {
        const fitEl = root.querySelector(".bb-fit");
        const k = o.w / def.w;
        fitEl.style.transform = "scale(" + k + ")";
    }
};

const buildObj = (o, z) => {
    const def = W[o.type];
    if (!def) return null;
    const grip = h("div", "bb-grip", h("span", "bb-gname", BB.tico && BB.SVG[def.type] ? BB.tico(def.type, "bb-sm") : BB.ico(def.icon), " " + def.name));
    const body = h("div", "bb-body");
    let content = body;
    if (!def.fluid) {
        content = h("div", "bb-fit");
        content.style.width = def.w + "px";
        content.style.height = def.h + "px";
        body.append(content);
    }
    const rs = h("div", "bb-rs");
    const root = h("div", "bb-o" + (def.fluid ? " fluid" : "") + (def.through ? " through" : "") + (o.lock ? " locked" : ""), grip, body, rs);
    root.dataset.id = o.id;
    root.style.zIndex = z + 1;
    geo(o, root, def);
    const ctx = makeCtx(o, def, content);
    inst[o.id] = { o, root, ctx, def };
    try { def.render(ctx); } catch (e) { console.error("widget", o.type, e); content.textContent = "Қате: " + o.type; }
    return root;
};

const destroyAll = () => {
    for (const id in inst) { runCleanups(inst[id].ctx); delete inst[id]; }
    objsEl().innerHTML = "";
};

const redrawInk = () => {
    const c = ink(), g = c.getContext("2d");
    g.clearRect(0, 0, 1280, 720);
    for (const st of slide().ink) drawStroke(g, st);
};
const drawStroke = (g, st, from) => {
    g.save();
    g.lineCap = "round";
    g.lineJoin = "round";
    g.strokeStyle = st.c;
    g.lineWidth = st.w;
    g.globalAlpha = st.t === "hl" ? 0.38 : 1;
    const p = st.p;
    g.beginPath();
    if (p.length === 1) { g.arc(p[0][0], p[0][1], st.w / 2, 0, 7); g.fillStyle = st.c; g.fill(); }
    else {
        const a = from || 0;
        g.moveTo(p[a][0], p[a][1]);
        for (let i = a + 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]);
        g.stroke();
    }
    g.restore();
};

const renderStage = () => {
    destroyAll();
    const sl = slide();
    applyBg(stage(), sl.bg);
    sl.objs.forEach((o, i) => { const r = buildObj(o, i); if (r) objsEl().append(r); });
    redrawInk();
    if (selId && !inst[selId]) selId = null;
    paintSel();
};

const thumbBg = (el, bg) => applyBg(el, bg);
const renderSlides = () => {
    const box = $("#bbSlides");
    box.innerHTML = "";
    lesson.slides.forEach((sl, i) => {
        const th = h("div", "bb-th" + (i === cur ? " on" : ""), h("span", "bb-thn", String(i + 1)));
        th.draggable = true;
        th.dataset.i = i;
        const pv = h("div", "bb-thp");
        thumbBg(pv, sl.bg);
        sl.objs.forEach((o) => {
            const d = W[o.type];
            pv.append(h("i", { style: "left:" + (o.x / 12.8) + "%;top:" + (o.y / 7.2) + "%;width:" + (o.w / 12.8) + "%;height:" + (o.h / 7.2) + "%;background:" + (CAT_COLOR[d && d.cat] || "#ccc") }));
        });
        th.append(pv);
        th.addEventListener("click", () => go(i));
        th.addEventListener("dragstart", (e) => { e.dataTransfer.setData("text/bb-slide", String(i)); e.dataTransfer.effectAllowed = "move"; });
        th.addEventListener("dragover", (e) => { if (e.dataTransfer.types.includes("text/bb-slide")) { e.preventDefault(); th.classList.add("over"); } });
        th.addEventListener("dragleave", () => th.classList.remove("over"));
        th.addEventListener("drop", (e) => {
            th.classList.remove("over");
            const from = Number(e.dataTransfer.getData("text/bb-slide"));
            if (Number.isNaN(from) || from === i) return;
            e.preventDefault();
            const [m] = lesson.slides.splice(from, 1);
            lesson.slides.splice(i, 0, m);
            cur = i;
            commit();
            renderAll();
        });
        box.append(th);
    });
    const on = box.querySelector(".on");
    if (on && on.scrollIntoView) on.scrollIntoView({ block: "nearest" });
};

const go = (i) => {
    i = clamp(i, 0, lesson.slides.length - 1);
    if (i === cur && inst) { renderSlides(); return; }
    commit();
    cur = i;
    selId = null;
    renderAll();
};
BB.go = go;
const renderAll = () => {
    renderStage();
    renderSlides();
    renderInsp();
    renderPBar();
    $("#bbName").value = lesson.name;
};
BB.renderAll = renderAll;

const slideOps = {
    add: () => { commit(); lesson.slides.splice(cur + 1, 0, newSlide(slide().bg && { c: slide().bg.c, p: slide().bg.p })); cur++; commit(); renderAll(); },
    dup: () => { commit(); const c = JSON.parse(JSON.stringify(slide())); c.id = uid(); c.objs.forEach((o) => { o.id = uid(); }); lesson.slides.splice(cur + 1, 0, c); cur++; commit(); renderAll(); },
    del: () => {
        if (lesson.slides.length === 1) { lesson.slides[0] = newSlide(); commit(); renderAll(); return; }
        commit();
        lesson.slides.splice(cur, 1);
        cur = clamp(cur, 0, lesson.slides.length - 1);
        commit();
        renderAll();
    },
    up: () => { if (cur > 0) { commit(); const [m] = lesson.slides.splice(cur, 1); lesson.slides.splice(--cur, 0, m); commit(); renderAll(); } },
    down: () => { if (cur < lesson.slides.length - 1) { commit(); const [m] = lesson.slides.splice(cur, 1); lesson.slides.splice(++cur, 0, m); commit(); renderAll(); } }
};
BB.slideOps = slideOps;

const addObj = (type, opt) => {
    const def = W[type];
    if (!def) return null;
    opt = opt || {};
    const n = slide().objs.length;
    const o = mkObj(type, 0, 0, opt.w, opt.h, opt.d);
    o.x = opt.x != null ? opt.x : clamp(640 - o.w / 2 + (n % 6) * 26, 10, 1280 - o.w - 10);
    o.y = opt.y != null ? opt.y : clamp(360 - o.h / 2 + (n % 6) * 22, 10, 720 - o.h - 10);
    if (def.full) { o.x = 0; o.y = 0; o.w = 1280; o.h = 720; }
    slide().objs.push(o);
    commit();
    const r = buildObj(o, slide().objs.length - 1);
    objsEl().append(r);
    select(o.id);
    renderSlides();
    return o;
};
BB.addObj = addObj;

const findObj = (id) => slide().objs.find((o) => o.id === id);
const delObj = (id) => {
    const i = slide().objs.findIndex((o) => o.id === id);
    if (i < 0) return;
    slide().objs.splice(i, 1);
    selId = null;
    commit();
    renderStage();
    renderSlides();
    renderInsp();
};
const dupObj = (id) => {
    const o = findObj(id);
    if (!o) return;
    const c = JSON.parse(JSON.stringify(o));
    c.id = uid();
    c.x = clamp(c.x + 30, 0, 1200);
    c.y = clamp(c.y + 30, 0, 660);
    slide().objs.push(c);
    selId = c.id;
    commit();
    renderStage();
    renderSlides();
    renderInsp();
};
const order = (id, dir) => {
    const a = slide().objs, i = a.findIndex((o) => o.id === id);
    if (i < 0) return;
    const [m] = a.splice(i, 1);
    if (dir > 0) a.push(m); else a.unshift(m);
    commit();
    renderStage();
    renderSlides();
};
BB.delObj = delObj;
BB.dupObj = dupObj;
BB.findObj = findObj;

const select = (id) => { selId = id; paintSel(); renderInsp(); };
BB.select = select;
const paintSel = () => {
    objsEl().querySelectorAll(".bb-o").forEach((r) => r.classList.toggle("sel", r.dataset.id === selId));
};

const renderInsp = () => {
    const bar = $("#bbInsp");
    bar.innerHTML = "";
    const o = selId && !present ? findObj(selId) : null;
    bar.hidden = !o;
    if (!o) return;
    const i = inst[o.id];
    const def = i.def;
    const b = (ic, t, fn, cls) => h("button", { type: "button", class: "bb-ib" + (cls ? " " + cls : ""), title: t, onclick: fn }, h("i", "fas fa-" + ic));
    bar.append(h("b", "bb-iname", BB.tico && BB.SVG[def.type] ? BB.tico(def.type, "bb-sm") : BB.ico(def.icon), " " + def.name));
    if (def.bar) { const ex = h("div", "bb-iextra"); def.bar(i.ctx, ex); bar.append(ex); }
    const g = (...k) => h("div", "bb-igroup", ...k);
    bar.append(
        g(b("clone", "Көшіру (Ctrl+D)", () => dupObj(o.id)),
            b("arrow-up", "Алдыға шығару", () => order(o.id, 1)),
            b("arrow-down", "Артқа жіберу", () => order(o.id, -1))),
        g(b("align-center", "Көлденең ортаға", () => { o.x = Math.round((1280 - o.w) / 2); geo(o, i.root, def); touch(); }),
            b("grip-lines", "Тік ортаға", () => { o.y = Math.round((720 - o.h) / 2); geo(o, i.root, def); touch(); }),
            b("rotate-left", "Солға бұру", () => { o.r = ((o.r || 0) - 15) % 360; geo(o, i.root, def); touch(); }),
            b("rotate-right", "Оңға бұру", () => { o.r = ((o.r || 0) + 15) % 360; geo(o, i.root, def); touch(); })),
        g(b(o.lock ? "lock" : "lock-open", "Құлыптау", () => { o.lock = !o.lock; i.root.classList.toggle("locked", !!o.lock); commit(); renderInsp(); }, o.lock ? "bb-on" : ""))
    );
    bar.append(h("span", "bb-grow"));
    if (def.fields || def.settings) bar.append(h("button", { type: "button", class: "bb-tb bb-set", onclick: (e) => openSettings(o.id, e.currentTarget) }, h("i", "fas fa-sliders"), h("span", "", "Баптау")));
    bar.append(b("trash", "Жою (Delete)", () => delObj(o.id), "bb-danger"));
};

const closePop = () => { const p = $(".bb-pop"); if (p) p.remove(); document.removeEventListener("pointerdown", popOut, true); };
const popOut = (e) => { const p = $(".bb-pop"); if (p && !p.contains(e.target) && !(p._anchor && p._anchor.contains(e.target))) closePop(); };
BB.pop = (anchor, content, cls) => {
    closePop();
    const p = h("div", "bb-pop " + (cls || ""), content);
    p._anchor = anchor;
    $("#bbOverlay").append(p);
    const r = anchor.getBoundingClientRect();
    const pw = p.offsetWidth, ph = p.offsetHeight;
    p.style.left = clamp(r.left, 8, innerWidth - pw - 8) + "px";
    p.style.top = clamp(r.bottom + 6, 8, innerHeight - ph - 8) + "px";
    setTimeout(() => document.addEventListener("pointerdown", popOut, true), 0);
    return p;
};
BB.closePop = closePop;

const modalClose = () => { const m = $(".bb-modal"); if (m) m.remove(); };
BB.modal = (title, build, wide) => {
    modalClose();
    const body = h("div", "bb-modal-body");
    const m = h("div", "bb-modal", h("div", "bb-modal-bg"), h("div", "bb-dialog" + (wide ? " wide" : ""), h("div", "bb-dialog-head", h("b", "", title), h("button", { type: "button", class: "bb-ib", onclick: modalClose, "aria-label": "Жабу" }, h("i", "fas fa-xmark"))), body));
    m.querySelector(".bb-modal-bg").addEventListener("click", modalClose);
    $("#bbOverlay").append(m);
    build(body, modalClose);
    return m;
};
BB.modalClose = modalClose;

BB.form = (fields, d, onChange) => {
    const box = h("div", "bb-form");
    fields.forEach((f) => {
        let inp;
        const done = () => onChange && onChange(f.k);
        if (f.type === "num") { inp = h("input", { type: "number", value: d[f.k], min: f.min, max: f.max, step: f.step || 1 }); inp.addEventListener("change", () => { let v = Number(inp.value); if (Number.isNaN(v)) v = f.def; d[f.k] = clamp(v, f.min != null ? f.min : -1e9, f.max != null ? f.max : 1e9); inp.value = d[f.k]; done(); }); }
        else if (f.type === "area") { inp = h("textarea", { rows: f.rows || 5 }); inp.value = d[f.k]; inp.addEventListener("change", () => { d[f.k] = inp.value; done(); }); }
        else if (f.type === "select") { inp = h("select", null, f.opts.map((o) => h("option", { value: o[0] }, o[1]))); inp.value = d[f.k]; inp.addEventListener("change", () => { const v = inp.value; d[f.k] = typeof f.def === "number" ? Number(v) : v; done(); }); }
        else if (f.type === "check") { inp = h("input", { type: "checkbox" }); inp.checked = !!d[f.k]; inp.addEventListener("change", () => { d[f.k] = inp.checked; done(); }); }
        else if (f.type === "color") { inp = h("input", { type: "color" }); inp.value = d[f.k]; inp.addEventListener("change", () => { d[f.k] = inp.value; done(); }); }
        else if (f.type === "cls") { inp = h("select", null, h("option", { value: "" }, "Қолмен енгізу"), classes.map((c) => h("option", { value: c.id }, c.name))); inp.value = d[f.k] || ""; inp.addEventListener("change", () => { d[f.k] = inp.value; done(); }); }
        else { inp = h("input", { type: "text", value: d[f.k] }); inp.addEventListener("change", () => { d[f.k] = inp.value; done(); }); }
        box.append(h("label", "bb-field" + (f.type === "check" ? " chk" : ""), h("span", "", f.label), inp));
    });
    return box;
};

const openSettings = (id, anchor) => {
    const i = inst[id];
    if (!i) return;
    const form = i.def.fields ? BB.form(i.def.fields, i.o.d, () => { touch(); i.ctx.refresh(); }) : h("div");
    if (i.def.settings) i.def.settings(i.ctx, form);
    BB.pop(anchor, [h("div", "bb-pop-title", i.def.name), form], "settings");
};

BB.names = (d) => {
    if (d.cls) { const c = classes.find((x) => x.id === d.cls); if (c && c.students.length) return c.students.slice(); }
    const t = (d.names || "").split("\n").map((x) => x.trim()).filter(Boolean);
    if (t.length) return t;
    return Array.from({ length: 12 }, (_, k) => "Оқушы " + (k + 1));
};

const interactive = (t) => t.closest("input,textarea,button,select,a,[contenteditable='true'],canvas,[data-nodrag],label,summary,iframe,video");
const startDrag = (e, o, mode) => {
    const i = inst[o.id];
    if (!i) return;
    const k = sc();
    const sx = e.clientX, sy = e.clientY, ox = o.x, oy = o.y, ow = o.w, oh = o.h;
    const ratio = oh / ow;
    stage().classList.add("dragging");
    let moved = false;
    const guides = (gx, gy) => {
        let a = stage().querySelector(".bb-gx"), b2 = stage().querySelector(".bb-gy");
        if (!a) { a = h("div", "bb-guide bb-gx"); b2 = h("div", "bb-guide bb-gy"); stage().append(a, b2); }
        a.style.display = gx == null ? "none" : "block"; if (gx != null) a.style.left = gx + "px";
        b2.style.display = gy == null ? "none" : "block"; if (gy != null) b2.style.top = gy + "px";
    };
    const mv = (ev) => {
        const dx = (ev.clientX - sx) / k, dy = (ev.clientY - sy) / k;
        if (!moved && Math.abs(dx) + Math.abs(dy) < 3) return;
        moved = true;
        if (mode === "move") {
            o.x = Math.round(clamp(ox + dx, -o.w + 70, 1280 - 70));
            o.y = Math.round(clamp(oy + dy, -o.h + 50, 720 - 50));
            let gx = null, gy = null;
            if (!ev.altKey) {
                const sn = (pos, size, max) => { for (const [off, tg] of [[0, 0], [size / 2, max / 2], [size, max]]) if (Math.abs(pos + off - tg) < 8) return [tg - off, tg]; return null; };
                const sx2 = sn(o.x, o.w, 1280), sy2 = sn(o.y, o.h, 720);
                if (sx2) { o.x = Math.round(sx2[0]); gx = sx2[1]; }
                if (sy2) { o.y = Math.round(sy2[0]); gy = sy2[1]; }
            }
            guides(gx, gy);
        } else {
            const min = i.def.min || [60, 40];
            if (i.def.fluid) { o.w = Math.round(Math.max(min[0], ow + dx)); o.h = Math.round(Math.max(min[1], oh + dy)); }
            else { o.w = Math.round(Math.max(60, ow + Math.max(dx, dy / ratio))); o.h = Math.round(o.w * ratio); }
        }
        geo(o, i.root, i.def);
        if (mode !== "move" && i.def.fluid) i.ctx.resizers.forEach((f) => f({ w: o.w, h: o.h }));
    };
    const up = () => {
        document.removeEventListener("pointermove", mv);
        document.removeEventListener("pointerup", up);
        document.removeEventListener("pointercancel", up);
        stage().classList.remove("dragging");
        stage().querySelectorAll(".bb-guide").forEach((x) => x.remove());
        if (moved) { commit(); renderSlides(); }
    };
    document.addEventListener("pointermove", mv);
    document.addEventListener("pointerup", up);
    document.addEventListener("pointercancel", up);
};

const initStageEvents = () => {
    const st = stage();
    st.addEventListener("pointerdown", (e) => {
        if (present || tool !== "select") return;
        const root = e.target.closest(".bb-o");
        if (!root) { if (selId) select(null); return; }
        const o = findObj(root.dataset.id);
        if (!o) return;
        if (selId !== o.id) select(o.id);
        if (o.lock) return;
        if (e.target.closest(".bb-rs")) { e.preventDefault(); startDrag(e, o, "resize"); return; }
        if (e.target.closest(".bb-grip")) { e.preventDefault(); startDrag(e, o, "move"); return; }
        if (!interactive(e.target)) startDrag(e, o, "move");
    });
    st.addEventListener("dragover", (e) => { if (e.dataTransfer.types.includes("text/bb-widget")) e.preventDefault(); });
    st.addEventListener("drop", (e) => {
        const t = e.dataTransfer.getData("text/bb-widget");
        if (!t || !W[t]) return;
        e.preventDefault();
        const r = st.getBoundingClientRect(), k = sc();
        const def = W[t];
        addObj(t, { x: Math.round((e.clientX - r.left) / k - def.w / 2), y: Math.round((e.clientY - r.top) / k - def.h / 2) });
    });
};

const initInk = () => {
    const c = ink();
    let stroke = null, last = 0;
    const pt = (e) => { const r = c.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 1280), Math.round((e.clientY - r.top) / r.height * 720)]; };
    const dseg = (p, a, b) => {
        const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy;
        let t = l ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l : 0;
        t = clamp(t, 0, 1);
        return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
    };
    const erase = (p) => {
        const sl = slide(), n = sl.ink.length;
        sl.ink = sl.ink.filter((st) => { const q = st.p; if (q.length === 1) return Math.hypot(q[0][0] - p[0], q[0][1] - p[1]) > 22; for (let i = 1; i < q.length; i++) if (dseg(p, q[i - 1], q[i]) < 22 + st.w / 2) return false; return true; });
        if (sl.ink.length !== n) { redrawInk(); return true; }
        return false;
    };
    const laser = $("#bbLaser");
    let lt = 0;
    const showLaser = (e) => {
        const r = stage().getBoundingClientRect(), k = sc();
        laser.style.left = (e.clientX - r.left) / k + "px";
        laser.style.top = (e.clientY - r.top) / k + "px";
        laser.classList.add("on");
        clearTimeout(lt);
        lt = setTimeout(() => laser.classList.remove("on"), 900);
    };
    c.addEventListener("pointerdown", (e) => {
        if (tool === "select") return;
        e.preventDefault();
        c.setPointerCapture(e.pointerId);
        if (tool === "laser") { stroke = "laser"; showLaser(e); return; }
        const p = pt(e);
        if (tool === "eraser") { stroke = "erase"; erase(p); return; }
        stroke = { t: tool === "hl" ? "hl" : "pen", c: tool === "hl" ? penColor : penColor, w: tool === "hl" ? penSize * 3 : penSize, p: [p] };
        last = 0;
        slide().ink.push(stroke);
        drawStroke(c.getContext("2d"), stroke);
    });
    c.addEventListener("pointermove", (e) => {
        if (tool === "laser") { showLaser(e); return; }
        if (!stroke) return;
        const p = pt(e);
        if (stroke === "erase") { erase(p); return; }
        const q = stroke.p, a = q[q.length - 1];
        if (Math.hypot(p[0] - a[0], p[1] - a[1]) < 1.5) return;
        q.push(p);
        if (stroke.t === "hl") { redrawInk(); } else { const g = c.getContext("2d"); drawStroke(g, stroke, q.length - 2); }
    });
    const end = () => {
        if (!stroke || stroke === "laser") { stroke = null; return; }
        const wasErase = stroke === "erase";
        stroke = null;
        if (!wasErase) redrawInk();
        commit();
    };
    c.addEventListener("pointerup", end);
    c.addEventListener("pointercancel", end);
};

const setTool = (t) => {
    tool = t;
    $("#bbInk").classList.toggle("on", t !== "select");
    $("#bbInk").dataset.tool = t;
    document.querySelectorAll("button[data-tool]").forEach((b) => b.classList.toggle("on", b.dataset.tool === t));
    if (t !== "select") select(null);
    renderPBar();
};
BB.setTool = setTool;

BB.pickImage = (maxDim, cb) => {
    const inp = h("input", { type: "file", accept: "image/*" });
    inp.addEventListener("change", () => {
        const f = inp.files[0];
        if (!f) return;
        const fr = new FileReader();
        fr.onload = () => {
            const img = new Image();
            img.onload = () => {
                const k = Math.min(1, maxDim / Math.max(img.width, img.height));
                const c = document.createElement("canvas");
                c.width = Math.round(img.width * k);
                c.height = Math.round(img.height * k);
                c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
                const png = f.type === "image/png" || f.type === "image/svg+xml" || f.type === "image/gif";
                cb(c.toDataURL(png ? "image/png" : "image/jpeg", 0.86), c.width, c.height);
            };
            img.onerror = () => BB.toast("Сурет ашылмады");
            img.src = fr.result;
        };
        fr.readAsDataURL(f);
    });
    inp.click();
};

const BG_SOLID = ["#fffdf6", "#ffffff", "#fff0a8", "#c9f2b8", "#bfe9ff", "#ffd1e1", "#d9ccff", "#ffd8a8", "#2d5a46", "#1f1b3d"];
const BG_GRAD = [
    ["Аспан", "linear-gradient(180deg,#8fd8ff,#e8f8ff)", "#bfe9ff"],
    ["Күн батуы", "linear-gradient(180deg,#ff9f6b,#ffd9a0 60%,#fff3c9)", "#ffd9a0"],
    ["Жайлау", "linear-gradient(180deg,#bfe9ff 0%,#bfe9ff 62%,#7ed957 62%,#5fbf3f 100%)", "#bfe9ff"],
    ["Ғарыш", "radial-gradient(circle at 30% 30%,#4b2e9c,#1b1445 70%)", "#1b1445"],
    ["Кәмпит", "linear-gradient(135deg,#ffb3d1,#ffe29a)", "#ffd1e1"],
    ["Мұхит", "linear-gradient(180deg,#4cc9f0,#1d6fb8)", "#4cc9f0"],
    ["Орман", "linear-gradient(180deg,#d9f5c4,#7ed957)", "#c9f2b8"],
    ["Тақта", "radial-gradient(circle at 50% 40%,#3f7a60,#244a39)", "#2d5a46"]
];
const bgPop = (anchor) => {
    const sl = slide();
    const set = (bg) => { sl.bg = bg; applyBg(stage(), bg); commit(); renderSlides(); wrap.querySelectorAll(".bb-bgt,.bb-sw").forEach((x) => x.classList.remove("on")); };
    const tile = (cls, style, title, fn) => h("button", { type: "button", class: cls, style, title, onclick: (e) => { fn(); e.currentTarget.classList.add("on"); } });
    const wrap = h("div", "bb-bgpop",
        h("div", "bb-pop-title", "Түс"),
        h("div", "bb-swatches", BG_SOLID.map((c) => tile("bb-sw" + (sl.bg.c === c && !sl.bg.g && !sl.bg.img ? " on" : ""), "background:" + c, "", () => set({ c, p: sl.bg.p || "" })))),
        h("label", "bb-field bb-fld-row", h("span", "", "Басқа түс"), h("input", { type: "color", value: sl.bg.c && sl.bg.c[0] === "#" ? sl.bg.c : "#ffffff", onchange: (e) => set({ c: e.target.value, p: sl.bg.p || "" }) })),
        h("div", "bb-pop-title", "Көріністер"),
        h("div", "bb-bggrid", BG_GRAD.map((g) => tile("bb-bgt" + (sl.bg.g === g[1] ? " on" : ""), "background:" + g[1], g[0], () => set({ c: g[2], p: "", g: g[1] })))),
        h("div", "bb-pop-title", "Өрнек"),
        h("div", "bb-patgrid", PAT_NAMES.map((p) => {
            const t = tile("bb-bgt bb-bgp" + (((PAT_ALIAS[sl.bg.p] || sl.bg.p || "") === p[0]) && !sl.bg.g && !sl.bg.img ? " on" : ""), "", p[1], () => set({ c: sl.bg.c, p: p[0] }));
            t.dataset.pm = "7";
            applyBg(t, { c: "#ffffff", p: p[0] });
            return h("div", "bb-patcell", t, h("span", "", p[1]));
        })),
        h("div", "bb-bgact",
            h("button", { type: "button", class: "bb-tb", onclick: () => BB.pickImage(1600, (src) => set({ c: sl.bg.c, p: "", img: src })) }, h("i", "fas fa-image"), h("span", "", "Сурет қою")),
            h("button", { type: "button", class: "bb-tb", onclick: () => { lesson.slides.forEach((x) => { x.bg = JSON.parse(JSON.stringify(sl.bg)); }); commit(); renderSlides(); BB.toast("Барлық слайдқа қолданылды"); } }, h("i", "fas fa-clone"), h("span", "", "Барлығына")))
    );
    BB.pop(anchor, wrap, "bb-pop-bg");
};

const SHAPE_TILES = [
    ["rect", "Төртбұрыш", '<rect x="12" y="16" width="40" height="32"/>'],
    ["round", "Дөңгелек бұрыш", '<rect x="12" y="16" width="40" height="32" rx="10"/>'],
    ["ellipse", "Эллипс", '<ellipse cx="32" cy="32" rx="22" ry="17"/>'],
    ["triangle", "Үшбұрыш", '<polygon points="32,12 54,52 10,52"/>'],
    ["diamond", "Ромб", '<polygon points="32,10 54,32 32,54 10,32"/>'],
    ["pentagon", "Бесбұрыш", '<polygon points="32,10 54,26 46,52 18,52 10,26"/>'],
    ["hexagon", "Алтыбұрыш", '<polygon points="20,12 44,12 56,32 44,52 20,52 8,32"/>'],
    ["star", "Жұлдыз", '<polygon points="32,8 39,25 57,26 43,38 48,56 32,46 16,56 21,38 7,26 25,25"/>'],
    ["heart", "Жүрек", '<path d="M32 54C12 40 8 30 8 22 8 14 14 10 20 10c5 0 9 3 12 8 3-5 7-8 12-8 6 0 12 4 12 12 0 8-4 18-24 32z"/>'],
    ["cross", "Қосу", '<polygon points="24,10 40,10 40,24 54,24 54,40 40,40 40,54 24,54 24,40 10,40 10,24 24,24"/>'],
    ["line", "Сызық", '<line x1="10" y1="32" x2="54" y2="32"/>'],
    ["arrow", "Көрсеткі", '<line x1="10" y1="32" x2="52" y2="32"/><polyline points="40,18 54,32 40,46" fill="none"/>']
];
const shapePop = (anchor) => {
    const cols = ["#4cc9f0", "#ffd93d", "#ff6b9d", "#7ed957", "#9b5de5", "#ff9f1c"];
    let i = 0;
    const wrap = h("div", "bb-shapepop",
        h("div", "bb-pop-title", "Фигура қосу"),
        h("div", "bb-shgrid", SHAPE_TILES.map((s) => {
            const col = cols[i++ % cols.length];
            const b = h("button", { type: "button", class: "bb-sht", title: s[1], onclick: () => { closePop(); addObj("shape", { d: { kind: s[0], fill: s[0] === "line" || s[0] === "arrow" ? "none" : col, stroke: "#1f1b3d", sw: 5 } }); } });
            b.innerHTML = '<svg viewBox="0 0 64 64" fill="' + (s[0] === "line" || s[0] === "arrow" ? "none" : col) + '" stroke="#1f1b3d" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">' + s[2] + "</svg>";
            return b;
        }))
    );
    BB.pop(anchor, wrap, "bb-pop-shape");
};

const penPop = (anchor) => {
    const cols = ["#e5254d", "#1f1b3d", "#2b7de9", "#2ea44f", "#ff9f1c", "#9b5de5", "#ffffff", "#ffd93d"];
    const wrap = h("div", "bb-bgpop",
        h("div", "bb-pop-title", "Қалам түсі"),
        h("div", "bb-swatches", cols.map((c) => h("button", { type: "button", class: "bb-sw" + (c === penColor ? " on" : ""), style: "background:" + c, onclick: (e) => { penColor = c; wrap.querySelectorAll(".bb-sw").forEach((x) => x.classList.toggle("on", x === e.currentTarget)); paintToolDot(); } }))),
        h("div", "bb-pop-title", "Қалыңдығы"),
        h("div", "bb-pats", [3, 6, 12, 20].map((n) => h("button", { type: "button", class: "bb-tb" + (n === penSize ? " on" : ""), onclick: (e) => { penSize = n; wrap.querySelectorAll(".bb-pats .bb-tb").forEach((x) => x.classList.toggle("on", x === e.currentTarget)); } }, String(n)))),
        h("button", { type: "button", class: "bb-tb", onclick: () => { slide().ink = []; redrawInk(); commit(); closePop(); } }, h("i", "fas fa-broom"), h("span", "", "Сызбаларды тазалау"))
    );
    BB.pop(anchor, wrap);
};
const paintToolDot = () => { const d = $("#bbPenDot"); if (d) d.style.background = penColor; };

const buildTools = () => {
    const box = $("#bbTools");
    const t = (key, ic, text) => h("button", { type: "button", class: "bb-tb" + (key === tool ? " on" : ""), "data-tool": key, onclick: () => setTool(key) }, h("i", "fas fa-" + ic), h("span", "", text));
    box.append(
        h("button", { type: "button", class: "bb-tb", id: "bbTogSlides", onclick: () => document.body.classList.toggle("hide-slides") }, h("i", "fas fa-table-columns"), h("span", "", "Слайдтар")),
        h("span", "bb-sep"),
        t("select", "arrow-pointer", "Таңдау"),
        t("pen", "pen", "Қалам"),
        t("hl", "highlighter", "Маркер"),
        t("eraser", "eraser", "Өшіргіш"),
        t("laser", "bullseye", "Лазер"),
        h("button", { type: "button", class: "bb-ib", id: "bbPenBtn", title: "Қалам түсі мен қалыңдығы", onclick: (e) => penPop(e.currentTarget) }, h("span", { class: "bb-pendot", id: "bbPenDot", style: "background:" + penColor })),
        h("span", "bb-sep"),
        h("button", { type: "button", class: "bb-tb", onclick: () => addObj("text") }, h("i", "fas fa-font"), h("span", "", "Мәтін")),
        h("button", { type: "button", class: "bb-tb", onclick: () => addObj("sticky") }, h("i", "fas fa-note-sticky"), h("span", "", "Жазба")),
        h("button", { type: "button", class: "bb-tb", onclick: () => addObj("image") }, h("i", "fas fa-image"), h("span", "", "Сурет")),
        h("button", { type: "button", class: "bb-tb", onclick: (e) => shapePop(e.currentTarget) }, h("i", "fas fa-shapes"), h("span", "", "Фигура")),
        h("button", { type: "button", class: "bb-tb", onclick: (e) => bgPop(e.currentTarget) }, h("i", "fas fa-fill-drip"), h("span", "", "Фон")),
        h("span", "bb-grow"),
        h("button", { type: "button", class: "bb-tb bb-menu-btn", id: "bbMenuBtn", onclick: () => toggleMenu() }, h("i", "fas fa-grip"), h("span", "", "Интерактив"))    );
};

const toggleMenu = (on) => {
    const v = on == null ? !document.body.classList.contains("menu-open") : on;
    document.body.classList.toggle("menu-open", v);
    const b = $("#bbMenuBtn"); if (b) b.classList.toggle("on", v);
    if (v) { const s = $("#bbSearch"); if (s && innerWidth > 900) s.focus({ preventScroll: true }); }
};
const renderPanel = () => {
    const cats = $("#bbCats"), list = $("#bbList");
    cats.innerHTML = "";
    const q = wsearch.trim().toLowerCase();
    const chip = (key, name, svg, n) => cats.append(h("button", { type: "button", class: "bb-cat" + (!q && key === wcat ? " on" : ""), onclick: () => { wcat = key; wsearch = ""; $("#bbSearch").value = ""; renderPanel(); list.scrollTop = 0; } },
        svg ? h("span", { class: "bb-svgi bb-cat-i", html: svg }) : "", h("span", "", name), h("em", "", n)));
    chip("all", "Барлығы", "", Object.keys(W).length);
    CATS.forEach((c) => chip(c[0], c[1], (BB.CATSVG && BB.CATSVG[c[0]]) || "", Object.values(W).filter((d) => d.cat === c[0]).length));
    list.innerHTML = "";
    const card = (d) => {
        const it = h("button", { type: "button", class: "bb-w", draggable: true, title: d.name, "data-type": d.type, style: "--c:" + (CAT_COLOR[d.cat] || "#4cc9f0"), onclick: () => { addObj(d.type); toggleMenu(false); } }, h("span", "bb-wi", BB.tico(d.type)), h("span", "bb-wn", d.name));
        it.addEventListener("dragstart", (e) => { e.dataTransfer.setData("text/bb-widget", d.type); e.dataTransfer.effectAllowed = "copy"; setTimeout(() => document.body.classList.add("menu-drag"), 0); });
        it.addEventListener("dragend", () => { document.body.classList.remove("menu-drag"); toggleMenu(false); });
        return it;
    };
    const all = Object.values(W);
    const sec = (c, items) => list.append(h("section", "bb-sec", h("div", "bb-sec-h", h("i", { style: "--c:" + CAT_COLOR[c[0]] }), h("span", "", c[1]), h("em", "", items.length)), h("div", "bb-sec-g", items.map(card))));
    if (q) {
        const m = all.filter((d) => d.name.toLowerCase().includes(q) || d.type.includes(q));
        if (m.length) list.append(h("div", "bb-sec-g", m.map(card)));
    } else CATS.filter((c) => wcat === "all" || c[0] === wcat).forEach((c) => sec(c, all.filter((d) => d.cat === c[0])));
    if (!list.children.length) list.append(h("div", "bb-empty", "Табылмады"));
};

const setPresent = (on) => {
    present = on;
    document.body.classList.toggle("present", on);
    if (on) {
        select(null);
        setTool("select");
        const el = document.documentElement;
        if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    } else if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    renderStage();
    renderInsp();
    renderPBar();
    setTimeout(fit, 30);
    fit();
};
BB.setPresent = setPresent;

const renderPBar = () => {
    const bar = $("#bbPBar");
    bar.innerHTML = "";
    if (!present) return;
    const t = (key, ic) => h("button", { type: "button", class: "bb-ib" + (tool === key ? " bb-on" : ""), "data-tool": key, title: key, onclick: () => setTool(key) }, h("i", "fas fa-" + ic));
    bar.append(
        h("button", { type: "button", class: "bb-ib", title: "Алдыңғы", onclick: () => go(cur - 1) }, h("i", "fas fa-chevron-left")),
        h("span", "bb-pcount", (cur + 1) + " / " + lesson.slides.length),
        h("button", { type: "button", class: "bb-ib", title: "Келесі", onclick: () => go(cur + 1) }, h("i", "fas fa-chevron-right")),
        h("span", "bb-sep"),
        t("select", "arrow-pointer"), t("pen", "pen"), t("hl", "highlighter"), t("eraser", "eraser"), t("laser", "bullseye"),
        h("button", { type: "button", class: "bb-ib", title: "Қалам түсі", onclick: (e) => penPop(e.currentTarget) }, h("span", { class: "bb-pendot", style: "background:" + penColor })),
        h("span", "bb-sep"),
        h("button", { type: "button", class: "bb-ib bb-danger", title: "Шығу (Esc)", id: "bbExit", onclick: () => setPresent(false) }, h("i", "fas fa-xmark"))
    );
};

const exportLesson = (l) => {
    const blob = new Blob([JSON.stringify({ bilimboard: 1, lesson: l })], { type: "application/json" });
    const a = h("a", { href: URL.createObjectURL(blob), download: (l.name || "lesson").replace(/[^\wЀ-ӿӨөҢңҚқҒғҰұҮүҺһІі -]/g, "_") + ".bilimboard.json" });
    document.body.append(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
};
const importLesson = (cb) => {
    const inp = h("input", { type: "file", accept: ".json,application/json" });
    inp.addEventListener("change", () => {
        const f = inp.files[0];
        if (!f) return;
        const fr = new FileReader();
        fr.onload = () => {
            try {
                const j = JSON.parse(fr.result);
                const l = j.lesson;
                if (!l || !Array.isArray(l.slides)) throw 0;
                l.id = uid();
                l.name = (l.name || "Сабақ") + " (импорт)";
                l.slides.forEach((sl) => { sl.id = uid(); sl.objs = (sl.objs || []).filter((o) => W[o.type]); sl.ink = sl.ink || []; sl.bg = sl.bg || { c: "#fffdf6", p: "" }; });
                if (!l.slides.length) l.slides = [newSlide()];
                cb(l);
            } catch (e) { BB.toast("Файл дұрыс емес"); }
        };
        fr.readAsText(f);
    });
    inp.click();
};

const openLesson = async (l) => {
    if (lesson) { commit(); await saveNow(); }
    lesson = l;
    cur = 0;
    selId = null;
    hist = [serial()];
    hi = 0;
    renderAll();
    updUndo();
    await saveNow();
    fit();
};
BB.openLesson = openLesson;

const libThumb = (l) => {
    const sl = l.slides[0] || { bg: {}, objs: [] };
    const pv = h("div", "bb-lthumb");
    applyBg(pv, sl.bg || {});
    (sl.objs || []).forEach((o) => {
        const d = W[o.type];
        pv.append(h("i", { style: "left:" + (o.x / 12.8) + "%;top:" + (o.y / 7.2) + "%;width:" + (o.w / 12.8) + "%;height:" + (o.h / 7.2) + "%;background:" + (CAT_COLOR[d && d.cat] || "#ccc") }));
    });
    return pv;
};
const openLibrary = () => {
    BB.modal("Менің сабақтарым", (body, close) => {
        const list = h("div", "bb-lib");
        const tplRow = h("div", "bb-tpls", h("b", "", "Жаңа сабақ:"), Object.keys(TEMPLATES).map((k) => h("button", { type: "button", class: "bb-tb", onclick: async () => { close(); await openLesson(newLesson(k)); } }, h("i", "fas fa-plus"), h("span", "", TEMPLATES[k].name))), h("button", { type: "button", class: "bb-tb", onclick: () => importLesson(async (l) => { close(); await openLesson(l); }) }, h("i", "fas fa-file-import"), h("span", "", "Импорттау")));
        const ua = UA() && UA().loggedIn() ? UA().user() : null;
        if (ua) tplRow.append(h("a", { class: "bb-tb bb-acc", href: "/fragment/profile.html", title: "Кабинет" }, h("i", "fas fa-user"), h("span", "", ua.name || ua.email || "Аккаунт")));
        body.append(tplRow, list);
        dbAll().then((all) => {
            all.sort((a, b) => b.updated - a.updated);
            if (!all.length) list.append(h("div", "bb-empty", "Сабақ жоқ"));
            all.forEach((l) => {
                const card = h("div", "bb-lcard" + (l.id === lesson.id ? " on" : ""),
                    libThumb(l),
                    h("div", "bb-lname", l.name),
                    h("div", "bb-lmeta", l.slides.length + " слайд · " + new Date(l.updated).toLocaleDateString("kk-KZ")),
                    h("div", "bb-lact",
                        h("button", { type: "button", class: "bb-tb", onclick: async () => { close(); await openLesson(l.id === lesson.id ? lesson : l); } }, "Ашу"),
                        h("button", { type: "button", class: "bb-ib", title: "Көшіру", onclick: async () => { const c = JSON.parse(JSON.stringify(l)); c.id = uid(); c.name = l.name + " (көшірме)"; c.slides.forEach((sl) => { sl.id = uid(); sl.objs.forEach((o) => { o.id = uid(); }); }); await dbPut("lessons", c); close(); openLibrary(); } }, h("i", "fas fa-clone")),
                        h("button", { type: "button", class: "bb-ib", title: "Жүктеп алу", onclick: () => exportLesson(l.id === lesson.id ? lesson : l) }, h("i", "fas fa-download")),
                        h("button", { type: "button", class: "bb-ib bb-danger", title: "Жою", onclick: async () => {
                            if (!confirm("Сабақ жойылсын ба?")) return;
                            await dbDel("lessons", l.id); if (BB.cloud) BB.cloud.del(l.id);
                            if (l.id === lesson.id) { const rest = (await dbAll()); close(); await openLesson(rest[0] || newLesson("blank")); } else { close(); openLibrary(); }
                        } }, h("i", "fas fa-trash"))
                    ));
                list.append(card);
            });
        });
    }, true);
};

const UA = () => window.UstaziumAccount;
let savingCls = false, clsLink = false;
const fromAccount = () => JSON.parse(JSON.stringify(UA().classes.list()));
const saveClasses = () => {
    dbPut("meta", JSON.parse(JSON.stringify(classes)), "classes");
    if (!UA() || !clsLink) return;
    savingCls = true;
    try {
        const A = UA().classes;
        classes.forEach((c) => {
            if (A.get(c.id)) A.update(c.id, { name: c.name, students: c.students });
            else { const n = A.add(c.name, c.students); c.id = n.id; }
        });
        A.list().filter((a) => !classes.some((c) => c.id === a.id)).forEach((a) => A.remove(a.id));
    } finally { savingCls = false; }
};
const openClasses = () => {
    BB.modal("Сыныптар", (body) => {
        const draw = () => {
            body.innerHTML = "";
            body.append(h("p", "bb-hint", "Оқушы тізімі Қатысу, Топ жасау, Отыру схемасы сияқты құралдарда қолданылады. Бір жолға бір есім жазыңыз."));
            classes.forEach((c) => {
                const nm = h("input", { type: "text", value: c.name, class: "bb-cn" });
                const ta = h("textarea", { rows: 4 });
                ta.value = c.students.join("\n");
                const sv = () => { c.name = nm.value.trim() || "Сынып"; c.students = ta.value.split("\n").map((x) => x.trim()).filter(Boolean); saveClasses(); };
                nm.addEventListener("change", sv);
                ta.addEventListener("change", sv);
                body.append(h("div", "bb-cls", nm, ta, h("div", "bb-cls-bar", h("span", "bb-hint", c.students.length + " оқушы"), h("button", { type: "button", class: "bb-tb bb-danger", onclick: () => { classes = classes.filter((x) => x !== c); saveClasses(); draw(); } }, h("i", "fas fa-trash"), h("span", "", "Жою")))));
            });
            body.append(h("button", { type: "button", class: "bb-tb bb-go", onclick: () => { classes.push({ id: uid(), name: "Жаңа сынып", students: [] }); saveClasses(); draw(); } }, h("i", "fas fa-plus"), h("span", "", "Сынып қосу")));
        };
        draw();
    });
};

const onKey = (e) => {
    const t = e.target;
    const typing = t && t.closest && t.closest("input,textarea,select,[contenteditable='true']");
    if (e.key === "Escape") {
        if ($(".bb-modal")) { modalClose(); return; }
        if ($(".bb-pop")) { closePop(); return; }
        if (document.body.classList.contains("menu-open")) { toggleMenu(false); return; }
        if (present) { setPresent(false); return; }
        if (selId) select(null);
        return;
    }
    if (typing) return;
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if (mod && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); return; }
    if (mod && e.key.toLowerCase() === "c" && selId && !present) { const o = findObj(selId); if (o) { BB.clip = JSON.stringify(o); BB.toast("Көшірілді"); } return; }
    if (mod && e.key.toLowerCase() === "v" && BB.clip && !present) { e.preventDefault(); const c = JSON.parse(BB.clip); c.id = uid(); c.x = clamp(c.x + 30, 0, 1200); c.y = clamp(c.y + 30, 0, 660); BB.clip = JSON.stringify(c); slide().objs.push(c); selId = c.id; commit(); renderStage(); renderSlides(); renderInsp(); return; }
    if (mod && e.key.toLowerCase() === "d" && selId) { e.preventDefault(); dupObj(selId); return; }
    if (present) {
        if (["ArrowRight", "PageDown", " ", "Enter"].includes(e.key)) { e.preventDefault(); go(cur + 1); }
        else if (["ArrowLeft", "PageUp", "Backspace"].includes(e.key)) { e.preventDefault(); go(cur - 1); }
        return;
    }
    if (selId) {
        const o = findObj(selId);
        if (!o) return;
        if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); delObj(selId); return; }
        const st = e.shiftKey ? 10 : 2;
        const mv = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }[e.key];
        if (mv && !o.lock) { e.preventDefault(); o.x += mv[0]; o.y += mv[1]; geo(o, inst[o.id].root, inst[o.id].def); touch(); }
    }
};

BB.start = async () => {
    await dbOpen();
    classes = (await dbGet("meta", "classes")) || [];
    if (UA()) {
        let ready = true;
        if (UA().loggedIn() && !UA().classes.list().length) {
            ready = false;
            let rem = null;
            try { rem = (await UA().api("/data")).data; } catch (e) { rem = undefined; }
            if (rem && rem.classes && rem.classes.length) {
                await new Promise((res) => { const t = setTimeout(res, 4000); window.addEventListener("ustazium:classes", () => { clearTimeout(t); res(); }, { once: true }); });
                ready = UA().classes.list().length > 0;
                if (!ready) classes = JSON.parse(JSON.stringify(rem.classes));
            } else if (rem === null || (rem && !(rem.classes && rem.classes.length))) ready = true;
        }
        clsLink = ready;
        if (ready) {
            if (!UA().classes.list().length && classes.length) { savingCls = true; classes.forEach((c) => { const n = UA().classes.add(c.name, c.students); c.id = n.id; }); savingCls = false; }
            else classes = fromAccount();
        }
        window.addEventListener("ustazium:classes", () => { if (!savingCls) { classes = fromAccount(); clsLink = true; if (lesson) renderAll(); } });
    }
    buildTools();
    renderPanel();
    initStageEvents();
    initInk();
    $("#bbSearch").addEventListener("input", (e) => { wsearch = e.target.value; renderPanel(); });
    $("#bbPanelClose").addEventListener("click", () => toggleMenu(false));
    $("#bbUndo").addEventListener("click", undo);
    $("#bbRedo").addEventListener("click", redo);
    $("#bbLib").addEventListener("click", openLibrary);
    $("#bbCls").addEventListener("click", openClasses);
    $("#bbPresent").addEventListener("click", () => setPresent(true));
    $("#sAdd").addEventListener("click", slideOps.add);
    $("#sDup").addEventListener("click", slideOps.dup);
    $("#sUp").addEventListener("click", slideOps.up);
    $("#sDown").addEventListener("click", slideOps.down);
    $("#sDel").addEventListener("click", slideOps.del);
    $("#bbName").addEventListener("input", (e) => { lesson.name = e.target.value.slice(0, 60); scheduleSave(); });
    document.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && present) setPresent(false); });
    window.addEventListener("resize", fit);
    new ResizeObserver(fit).observe($("#bbWork"));
    window.addEventListener("beforeunload", () => { clearTimeout(saveT); if (lesson) { commit(); saveNow(); } });
    if (innerWidth < 1000) document.body.classList.add("hide-slides");
    document.addEventListener("pointerdown", (e) => { if (document.body.classList.contains("menu-open") && !e.target.closest("#bbPanel,#bbMenuBtn")) toggleMenu(false); });
    const last = await dbGet("meta", "last");
    let l = last ? (await dbAll()).find((x) => x.id === last) : null;
    if (!l) { const all = await dbAll(); l = all.sort((a, b) => b.updated - a.updated)[0]; }
    lesson = l || newLesson("agenda");
    cur = 0;
    hist = [serial()];
    hi = 0;
    renderAll();
    updUndo();
    fit();
    await saveNow();
    document.body.classList.add("ready");
    if (BB.cloud && BB.cloud.on()) BB.cloud.sync(lesson.id).then((n) => { if (n) BB.toast("Бұлттан " + n + " сабақ жүктелді"); });
};
})();
