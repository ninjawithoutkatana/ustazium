(function () {
"use strict";
const BB = window.BB, h = BB.h, s = BB.s, reg = BB.reg;
const btn = (t, cls, fn) => h("button", { type: "button", class: "bw-btn " + (cls || ""), onclick: fn }, t);
const lines = (t) => String(t || "").split("\n").map((x) => x.trim()).filter(Boolean);
const p2 = (n) => String(n).padStart(2, "0");
const COL = ["#ffd93d", "#4cc9f0", "#ff6b9d", "#7ed957", "#9b5de5", "#ff9f1c", "#2b7de9", "#e5254d", "#14b8a6", "#f97316", "#84cc16", "#a855f7"];
const SQ = "width:26px;height:26px;border:3px solid #1f1b3d;border-radius:8px;display:flex;align-items:center;justify-content:center;background:#fff;flex:none;font-size:14px";
const ROW = "display:flex;align-items:center;gap:10px;padding:6px 10px;border:3px solid #1f1b3d;border-radius:12px;cursor:pointer;";

reg("checklist", {
    name: "Тапсырмалар тізімі", cat: "lesson", icon: "list-check", w: 420, h: 420,
    fields: [{ k: "title", label: "Атауы", type: "text", def: "Бүгінгі жоспар" }, { k: "items", label: "Тармақтар (әр жолға біреу)", type: "area", rows: 8, def: "Сәлемдесу\nТақырыпты талқылау\nЖаттығу\nҚорытынды" }],
    data: () => ({ done: {} }),
    render(c) {
        const d = c.d, it = lines(d.items);
        const cnt = h("div", { style: "font-weight:900;font-size:14px" });
        const list = h("div", "bw-list bw-grow");
        const upd = () => { cnt.textContent = it.filter((x) => d.done[x]).length + " / " + it.length; };
        it.forEach((x) => {
            const box = h("span", { style: SQ }), tx = h("span", { style: "flex:1;font-weight:800;font-size:18px" }, x);
            const row = h("div", { style: ROW + "background:#fff" }, box, tx);
            const paint = () => { const on = !!d.done[x]; box.style.background = on ? "#7ed957" : "#fff"; box.replaceChildren(on ? BB.ico("check") : ""); tx.style.textDecoration = on ? "line-through" : "none"; tx.style.opacity = on ? 0.55 : 1; };
            row.addEventListener("click", () => { d.done[x] = !d.done[x]; paint(); upd(); c.save(); });
            paint();
            list.append(row);
        });
        upd();
        BB.box(c, "📋 " + d.title, "#7ed957", cnt, list, h("div", "bw-row", btn("Тазалау", "sm", () => { d.done = {}; c.save(); c.refresh(); })));
    }
});

reg("schedule", {
    name: "Күн тәртібі", cat: "class", icon: "calendar-check", w: 460, h: 440,
    fields: [{ k: "items", label: "Кесте (әр жолға: 09:00 | Атауы)", type: "area", rows: 9, def: "09:00 | Сәлемдесу\n09:05 | Үй жұмысын тексеру\n09:15 | Жаңа тақырып\n09:35 | Бекіту\n09:45 | Рефлексия" }],
    render(c) {
        const d = c.d;
        const it = lines(d.items).map((l) => { const p = l.split("|").map((x) => x.trim()); const m = /^(\d{1,2})[:.](\d{2})$/.exec(p[0]); return { t: p[0], n: p[1] || "", m: m ? +m[1] * 60 + +m[2] : null }; });
        const list = h("div", "bw-list bw-grow");
        const rows = it.map((x) => { const r = h("div", { style: ROW + "cursor:default" }, h("b", { style: "min-width:58px;font-size:18px" }, x.t), h("span", { style: "flex:1;font-size:18px;font-weight:800" }, x.n)); list.append(r); return r; });
        const paint = () => {
            const t = new Date(), now = t.getHours() * 60 + t.getMinutes();
            let cur = -1;
            it.forEach((x, i) => { if (x.m != null && x.m <= now) cur = i; });
            rows.forEach((r, i) => { r.style.background = i === cur ? "#ffd93d" : i < cur ? "#c9f2b8" : "#fff"; r.style.opacity = i < cur ? 0.7 : 1; });
        };
        BB.box(c, "📅 Күн тәртібі", "#4cc9f0", list);
        paint();
        c.interval(paint, 15000);
    }
});

reg("countdown", {
    name: "Күнге дейін", cat: "time", icon: "calendar-day", w: 440, h: 320,
    fields: [{ k: "label", label: "Атауы", type: "text", def: "Жаңа жылға дейін" }, { k: "date", label: "Күні (ЖЖЖЖ-АА-КК)", type: "text", def: (new Date().getFullYear() + 1) + "-01-01" }],
    render(c) {
        const d = c.d;
        const big = h("div", "bw-big", { style: "font-size:84px" }), sub = h("div", "bw-big", { style: "font-size:30px" }), cap = h("div", "bw-big", { style: "font-size:20px;opacity:.7" });
        const paint = () => {
            const t = new Date(d.date + "T00:00:00").getTime();
            if (isNaN(t)) { big.textContent = "?"; sub.textContent = "Күнді дұрыс енгізіңіз"; cap.textContent = ""; return; }
            const ms = t - Date.now();
            if (ms <= 0) { big.textContent = "0"; sub.textContent = "Уақыт келді!"; cap.textContent = ""; return; }
            const days = Math.floor(ms / 864e5), r = ms % 864e5;
            big.textContent = days; cap.textContent = "күн";
            sub.textContent = p2(Math.floor(r / 36e5)) + ":" + p2(Math.floor(r % 36e5 / 6e4)) + ":" + p2(Math.floor(r % 6e4 / 1e3));
        };
        BB.box(c, "📅 " + d.label, "#ffd93d", h("div", { style: "flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px" }, big, cap, sub));
        paint();
        c.interval(paint, 1000);
    }
});

reg("coin", {
    name: "Тиын", cat: "game", icon: "coins", w: 340, h: 430,
    data: () => ({ a: 0, b: 0, side: 0 }),
    render(c) {
        const d = c.d;
        const coin = h("div", { style: "width:170px;height:170px;border-radius:50%;background:#ffd93d;border:6px solid #1f1b3d;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:28px;box-shadow:4px 4px 0 #1f1b3d;transition:transform .07s" });
        const stat = h("div", "bw-big", { style: "font-size:18px" });
        const show = () => { coin.textContent = d.side ? "Сан" : "Елтаңба"; stat.textContent = "Елтаңба: " + d.a + "   Сан: " + d.b; };
        let busy = false;
        const flip = () => {
            if (busy) return;
            busy = true;
            let k = 0;
            const tick = () => {
                k++;
                coin.style.transform = k % 2 ? "scaleX(.12)" : "scaleX(1)";
                coin.textContent = BB.rnd(0, 1) ? "Сан" : "Елтаңба";
                if (k > 11) { coin.style.transform = "scaleX(1)"; d.side = BB.rnd(0, 1); if (d.side) d.b++; else d.a++; show(); c.save(); busy = false; BB.beep(600, 0.08); return; }
                c.timeout(tick, 70);
            };
            tick();
        };
        BB.box(c, null, null, h("div", "bw-center", { style: "flex:1" }, coin), stat, h("div", "bw-row", { style: "justify-content:center" }, btn(":coins: Лақтыру", "g", flip), btn("Нөлдеу", "sm", () => { d.a = 0; d.b = 0; show(); c.save(); })));
        show();
    }
});

reg("spinner", {
    name: "Көрсеткі", cat: "game", icon: "compass", w: 460, h: 540,
    fields: [{ k: "n", label: "Бөлік саны", type: "num", min: 2, max: 12, def: 6 }],
    render(c) {
        const d = c.d, n = Math.max(2, Math.min(12, d.n || 6)), w = 360 / n;
        const svg = s("svg", { viewBox: "0 0 300 300", style: "width:100%;flex:1;min-height:0" });
        const g = s("g", { style: "transform-origin:150px 150px;transform:rotate(0deg)" });
        for (let i = 0; i < n; i++) {
            const a0 = (i * w - 90) * Math.PI / 180, a1 = ((i + 1) * w - 90) * Math.PI / 180, am = (a0 + a1) / 2;
            g.append(s("path", { d: "M150 150 L" + (150 + 140 * Math.cos(a0)) + " " + (150 + 140 * Math.sin(a0)) + " A140 140 0 0 1 " + (150 + 140 * Math.cos(a1)) + " " + (150 + 140 * Math.sin(a1)) + " Z", fill: COL[i % COL.length], stroke: "#1f1b3d", "stroke-width": 4 }));
            g.append(s("text", { x: 150 + 95 * Math.cos(am), y: 150 + 95 * Math.sin(am) + 9, "text-anchor": "middle", "font-size": 26, "font-weight": 900, fill: "#1f1b3d" }, i + 1));
        }
        svg.append(g, s("polygon", { points: "150,18 136,-6 164,-6", fill: "#1f1b3d", transform: "translate(0,22)" }), s("circle", { cx: 150, cy: 150, r: 12, fill: "#1f1b3d" }));
        const res = h("div", "bw-big", { style: "font-size:30px;min-height:34px" });
        let ang = 0, busy = false;
        const go = () => {
            if (busy) return;
            busy = true; res.textContent = "";
            ang += 360 * 4 + BB.rnd(0, 359);
            g.style.transition = "transform 3.4s cubic-bezier(.12,.7,.2,1)";
            g.style.transform = "rotate(" + ang + "deg)";
            c.timeout(() => { const i = Math.floor(((360 - ang % 360) % 360) / w); res.textContent = "Нәтиже: " + (i + 1); busy = false; BB.beep(660, 0.12); }, 3500);
        };
        BB.box(c, null, null, svg, res, h("div", "bw-row", { style: "justify-content:center" }, btn(":arrows-rotate: Айналдыру", "g", go)));
    }
});

const ALPHA = { kk: "АӘБВГҒДЕЖЗИЙКҚЛМНҢОӨПРСТУҰҮФХҺЦЧШЫІЭЮЯ".split(""), en: "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""), ru: "АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ".split("") };
reg("letterpick", {
    name: "Әріп таңдау", cat: "game", icon: "spell-check", w: 360, h: 360,
    fields: [{ k: "lang", label: "Әліпби", type: "select", opts: [["kk", "Қазақша"], ["en", "English"], ["ru", "Русский"]], def: "kk" }],
    data: () => ({ hist: [] }),
    render(c) {
        const d = c.d, A = ALPHA[d.lang] || ALPHA.kk;
        const out = h("div", "bw-big", { style: "font-size:150px;flex:1;display:flex;align-items:center;justify-content:center" }, "?");
        const hist = h("div", { style: "font-size:18px;font-weight:800;text-align:center;min-height:24px;opacity:.7" }, d.hist.join(" "));
        let busy = false;
        const go = () => {
            if (busy) return;
            busy = true;
            let k = 0;
            const tick = () => {
                k++;
                const v = A[BB.rnd(0, A.length - 1)];
                out.textContent = v;
                if (k > 14) { d.hist.push(v); if (d.hist.length > 12) d.hist.shift(); hist.textContent = d.hist.join(" "); c.save(); busy = false; BB.beep(520, 0.1); return; }
                c.timeout(tick, 40 + k * 8);
            };
            tick();
        };
        BB.box(c, ":spell-check: Әріп", "#ff9f1c", out, hist, h("div", "bw-row", { style: "justify-content:center" }, btn(":shuffle: Таңдау", "g", go), btn("Тазалау", "sm", () => { d.hist = []; hist.textContent = ""; c.save(); })));
    }
});

reg("anagram", {
    name: "Анаграмма", cat: "game", icon: "puzzle-piece", w: 560, h: 380,
    fields: [{ k: "words", label: "Сөздер (әр жолға біреу)", type: "area", rows: 8, def: "мектеп\nкітап\nоқушы\nмұғалім\nсабақ" }],
    data: () => ({ i: 0 }),
    render(c) {
        const d = c.d, ws = lines(d.words);
        const out = h("div", { style: "flex:1;display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap" });
        const info = h("div", { style: "text-align:center;font-weight:800;font-size:18px;min-height:24px" });
        let shown = false;
        const mix = (w) => { let r = w; for (let k = 0; k < 8 && r === w && w.length > 1; k++) r = BB.shuffle(w.split("")).join(""); return r; };
        let cur = "";
        const draw = () => {
            out.innerHTML = "";
            if (!ws.length) { info.textContent = "Сөздер жоқ"; return; }
            const w = ws[d.i % ws.length];
            if (!cur) cur = mix(w);
            (shown ? w : cur).split("").forEach((ch, i) => out.append(h("div", { style: "width:58px;height:70px;display:flex;align-items:center;justify-content:center;border:4px solid #1f1b3d;border-radius:14px;font-size:36px;font-weight:900;text-transform:uppercase;box-shadow:3px 3px 0 #1f1b3d;background:" + COL[i % COL.length] }, ch)));
            info.textContent = (d.i % ws.length + 1) + " / " + ws.length;
        };
        BB.box(c, ":puzzle-piece: Анаграмма", "#9b5de5", out, info, h("div", "bw-row", { style: "justify-content:center" },
            btn(":eye: Жауап", "sm", () => { shown = !shown; draw(); }),
            btn(":shuffle: Араластыру", "sm", () => { cur = ""; shown = false; draw(); }),
            btn("Келесі ▷", "y", () => { d.i = (d.i + 1) % Math.max(1, ws.length); cur = ""; shown = false; c.save(); draw(); })));
        draw();
    }
});

reg("tictactoe", {
    name: "Крестики-нолики", cat: "game", icon: "table-cells-large", w: 420, h: 520,
    data: () => ({ b: Array(9).fill(""), t: "X" }),
    render(c) {
        const d = c.d;
        const L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
        const info = h("div", "bw-big", { style: "font-size:26px;min-height:30px" });
        const grid = h("div", { style: "flex:1;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);gap:6px;min-height:0" });
        const win = () => L.find((l) => d.b[l[0]] && d.b[l[0]] === d.b[l[1]] && d.b[l[0]] === d.b[l[2]]);
        const cells = d.b.map((v, i) => { const e = h("button", { type: "button", style: "border:4px solid #1f1b3d;border-radius:14px;background:#fff;font-size:64px;font-weight:900;cursor:pointer;color:#1f1b3d", onclick: () => { if (d.b[i] || win()) return; d.b[i] = d.t; d.t = d.t === "X" ? "O" : "X"; c.save(); paint(); BB.beep(d.b[i] === "X" ? 500 : 400, 0.06); } }); grid.append(e); return e; });
        const paint = () => {
            const w = win();
            cells.forEach((e, i) => { e.textContent = d.b[i]; e.style.color = d.b[i] === "X" ? "#e5254d" : "#2b7de9"; e.style.background = w && w.includes(i) ? "#c9f2b8" : "#fff"; });
            info.textContent = w ? d.b[w[0]] + " жеңді!" : d.b.every((x) => x) ? "Тең" : "Жүріс: " + d.t;
        };
        BB.box(c, null, null, info, grid, h("div", "bw-row", { style: "justify-content:center" }, btn(":arrows-rotate: Қайта", "y", () => { d.b = Array(9).fill(""); d.t = "X"; c.save(); c.refresh(); })));
        paint();
    }
});

reg("timestable", {
    name: "Көбейту кестесі", cat: "math", icon: "table", w: 560, h: 620,
    fields: [{ k: "n", label: "Өлшемі", type: "num", min: 5, max: 12, def: 10 }],
    render(c) {
        const d = c.d, n = Math.max(5, Math.min(12, d.n || 10));
        const info = h("div", "bw-big", { style: "font-size:30px;min-height:34px" }, "Көбейту кестесі");
        const grid = h("div", { style: "flex:1;display:grid;gap:2px;min-height:0;grid-template-columns:repeat(" + (n + 1) + ",1fr);grid-template-rows:repeat(" + (n + 1) + ",1fr)" });
        const cells = [];
        for (let r = 0; r <= n; r++) for (let q = 0; q <= n; q++) {
            const head = r === 0 || q === 0;
            const e = h("div", { style: "display:flex;align-items:center;justify-content:center;font-weight:900;font-size:" + (n > 10 ? 12 : 15) + "px;border-radius:6px;cursor:pointer;user-select:none;background:" + (head ? (r === 0 && q === 0 ? "#fff" : "#ffd93d") : "#fff") + ";border:2px solid #1f1b3d" }, r === 0 && q === 0 ? "×" : r === 0 ? q : q === 0 ? r : r * q);
            cells.push({ e, r, q, head });
            if (!(r === 0 && q === 0)) e.addEventListener("click", () => mark(r || 0, q || 0, head));
            grid.append(e);
        }
        const mark = (r, q, head) => {
            cells.forEach((x) => { if (!x.head) x.e.style.background = "#fff"; });
            if (head) { cells.forEach((x) => { if (!x.head && ((r && x.r === r) || (q && x.q === q))) x.e.style.background = "#bfe9ff"; }); info.textContent = r ? r + " × ... " : "... × " + q; return; }
            cells.forEach((x) => { if (!x.head && (x.r === r || x.q === q)) x.e.style.background = "#fff3b0"; });
            cells.find((x) => x.r === r && x.q === q).e.style.background = "#7ed957";
            info.textContent = r + " × " + q + " = " + r * q;
        };
        BB.box(c, null, null, info, grid);
    }
});

reg("hundred", {
    name: "100 кестесі", cat: "math", icon: "border-all", w: 560, h: 620,
    fields: [{ k: "mult", label: "Еселіктерді бояу (0 — өшіру)", type: "num", min: 0, max: 20, def: 0 }],
    data: () => ({ on: {} }),
    render(c) {
        const d = c.d;
        const grid = h("div", { style: "flex:1;display:grid;grid-template-columns:repeat(10,1fr);gap:3px;min-height:0" });
        for (let i = 1; i <= 100; i++) {
            const e = h("div", { style: "display:flex;align-items:center;justify-content:center;font-weight:900;font-size:16px;border:2px solid #1f1b3d;border-radius:6px;cursor:pointer;user-select:none" }, i);
            const paint = () => { e.style.background = d.on[i] ? "#ff6b9d" : d.mult > 0 && i % d.mult === 0 ? "#ffd93d" : "#fff"; };
            e.addEventListener("click", () => { d.on[i] = !d.on[i]; paint(); c.save(); });
            paint();
            grid.append(e);
        }
        BB.box(c, null, null, grid, h("div", "bw-row", btn("Тазалау", "sm", () => { d.on = {}; c.save(); c.refresh(); })));
    }
});

reg("coords", {
    name: "Координата жазықтығы", cat: "math", icon: "location-crosshairs", w: 600, h: 640,
    fields: [{ k: "r", label: "Ауқым (±)", type: "num", min: 4, max: 12, def: 8 }],
    data: () => ({ pts: [] }),
    render(c) {
        const d = c.d, R = Math.max(4, Math.min(12, d.r || 8)), S = 600, u = S / (2 * R + 2), o = S / 2;
        const svg = s("svg", { viewBox: "0 0 " + S + " " + S, style: "width:100%;flex:1;min-height:0;cursor:crosshair;background:#fff", "data-nodrag": 1 });
        for (let i = -R; i <= R; i++) {
            svg.append(s("line", { x1: o + i * u, y1: o - R * u, x2: o + i * u, y2: o + R * u, stroke: i ? "#c9c3e6" : "#1f1b3d", "stroke-width": i ? 1 : 3 }), s("line", { x1: o - R * u, y1: o - i * u, x2: o + R * u, y2: o - i * u, stroke: i ? "#c9c3e6" : "#1f1b3d", "stroke-width": i ? 1 : 3 }));
            if (i) svg.append(s("text", { x: o + i * u, y: o + 16, "text-anchor": "middle", "font-size": 12, "font-weight": 800, fill: "#1f1b3d" }, i), s("text", { x: o - 6, y: o - i * u + 4, "text-anchor": "end", "font-size": 12, "font-weight": 800, fill: "#1f1b3d" }, i));
        }
        const pg = s("g");
        const info = h("div", { style: "font-weight:900;font-size:16px;min-height:22px" });
        const draw = () => {
            pg.innerHTML = "";
            d.pts.forEach((p, i) => { pg.append(s("circle", { cx: o + p[0] * u, cy: o - p[1] * u, r: 9, fill: COL[i % COL.length], stroke: "#1f1b3d", "stroke-width": 3 })); pg.append(s("text", { x: o + p[0] * u + 12, y: o - p[1] * u - 10, "font-size": 14, "font-weight": 900, fill: "#1f1b3d" }, String.fromCharCode(65 + i % 26))); });
            info.textContent = d.pts.map((p, i) => String.fromCharCode(65 + i % 26) + "(" + p[0] + "; " + p[1] + ")").join("  ");
        };
        svg.append(pg);
        svg.addEventListener("pointerdown", (e) => {
            const r = svg.getBoundingClientRect(), k = Math.min(r.width, r.height) / S, ox = r.left + (r.width - S * k) / 2, oy = r.top + (r.height - S * k) / 2;
            const x = Math.round(((e.clientX - ox) / k - o) / u), y = -Math.round(((e.clientY - oy) / k - o) / u);
            if (Math.abs(x) > R || Math.abs(y) > R) return;
            const i = d.pts.findIndex((p) => p[0] === x && p[1] === y);
            if (i >= 0) d.pts.splice(i, 1); else d.pts.push([x, y]);
            draw(); c.save();
        });
        BB.box(c, null, null, svg, info, h("div", "bw-row", btn("Тазалау", "sm", () => { d.pts = []; draw(); c.save(); })));
        draw();
    }
});

reg("matching", {
    name: "Сәйкестендіру", cat: "game", icon: "link", w: 640, h: 480,
    fields: [{ k: "pairs", label: "Жұптар (әр жолға: сол | оң)", type: "area", rows: 8, def: "Алма | Apple\nКітап | Book\nМектеп | School\nМұғалім | Teacher\nОқушы | Student" }],
    render(c) {
        const d = c.d;
        const ps = lines(d.pairs).map((l) => l.split("|").map((x) => x.trim())).filter((p) => p[0] && p[1]).slice(0, 8);
        const left = ps.map((p, i) => ({ t: p[0], i })), right = BB.shuffle(ps.map((p, i) => ({ t: p[1], i })));
        const info = h("div", { style: "font-weight:900;font-size:16px" });
        let sel = null, found = 0;
        const mk = (x, side) => {
            const e = h("button", { type: "button", style: "padding:10px;border:4px solid #1f1b3d;border-radius:14px;background:#fff;font-size:20px;font-weight:900;cursor:pointer;color:#1f1b3d;flex:1;min-height:0" }, x.t);
            e.addEventListener("click", () => {
                if (e.disabled) return;
                if (side === 0) { if (sel) sel.e.style.background = "#fff"; sel = { x, e }; e.style.background = "#ffd93d"; return; }
                if (!sel) return;
                if (sel.x.i === x.i) { sel.e.style.background = e.style.background = "#7ed957"; sel.e.disabled = e.disabled = true; found++; sel = null; info.textContent = found + " / " + ps.length; BB.beep(660, 0.08); }
                else { e.style.background = "#ff6b9d"; const o = e; c.timeout(() => { if (!o.disabled) o.style.background = "#fff"; }, 400); BB.beep(200, 0.1); }
            });
            return e;
        };
        const col = (arr, side) => h("div", { style: "flex:1;display:flex;flex-direction:column;gap:8px;min-height:0" }, arr.map((x) => mk(x, side)));
        info.textContent = "0 / " + ps.length;
        BB.box(c, ":link: Сәйкестендіру", "#ff6b9d", h("div", { style: "flex:1;display:flex;gap:30px;min-height:0" }, col(left, 0), col(right, 1)), h("div", "bw-row", { style: "justify-content:space-between" }, info, btn(":arrows-rotate: Қайта", "sm y", () => c.refresh())));
    }
});

const MOODS = [["face-angry", "#e5254d"], ["face-frown", "#ff9f1c"], ["face-meh", "#ffd93d"], ["face-smile", "#7ed957"], ["face-grin-stars", "#4cc9f0"]];
reg("mood", {
    name: "Көңіл-күй", cat: "class", icon: "face-smile", w: 520, h: 360,
    fields: [{ k: "q", label: "Сұрақ", type: "text", def: "Бүгін көңіл-күйің қандай?" }],
    data: () => ({ v: [0, 0, 0, 0, 0] }),
    render(c) {
        const d = c.d;
        const row = h("div", { style: "flex:1;display:flex;gap:8px;align-items:stretch;min-height:0" });
        const draw = () => {
            row.innerHTML = "";
            const mx = Math.max(1, ...d.v);
            MOODS.forEach((m, i) => row.append(h("button", { type: "button", style: "flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px;border:3px solid #1f1b3d;border-radius:14px;background:#fff;cursor:pointer;padding:6px;color:#1f1b3d;min-width:0", onclick: () => { d.v[i]++; c.save(); draw(); } },
                h("b", { style: "font-size:20px" }, d.v[i]),
                h("div", { style: "width:70%;border:3px solid #1f1b3d;border-radius:8px 8px 0 0;background:" + m[1] + ";height:" + Math.round(d.v[i] / mx * 100) + "px;min-height:4px" }),
                h("i", { class: "fas fa-" + m[0], style: "font-size:40px;color:" + m[1] }))));
        };
        BB.box(c, ":face-smile: " + d.q, "#ffd93d", row, h("div", "bw-row", btn("Нөлдеу", "sm", () => { d.v = [0, 0, 0, 0, 0]; c.save(); draw(); })));
        draw();
    }
});

reg("progress", {
    name: "Прогресс", cat: "class", icon: "bars-progress", w: 560, h: 220,
    fields: [{ k: "label", label: "Атауы", type: "text", def: "Сабақ барысы" }, { k: "step", label: "Қадам (%)", type: "num", min: 1, max: 50, def: 10 }],
    data: () => ({ v: 0 }),
    render(c) {
        const d = c.d, st = Math.max(1, d.step || 10);
        const bar = h("div", { style: "height:100%;width:0;background:#7ed957;transition:width .3s;border-radius:10px 0 0 10px" });
        const val = h("div", "bw-big", { style: "font-size:34px" });
        const set = (v) => { d.v = Math.max(0, Math.min(100, v)); bar.style.width = d.v + "%"; bar.style.borderRadius = d.v >= 100 ? "10px" : "10px 0 0 10px"; val.textContent = d.v + "%"; c.save(); };
        BB.box(c, ":bars-progress: " + d.label, "#4cc9f0", h("div", { style: "flex:1;border:4px solid #1f1b3d;border-radius:14px;background:#f3f3f3;overflow:hidden;min-height:26px" }, bar), val, h("div", "bw-row", { style: "justify-content:center" }, btn("−", "r", () => set(d.v - st)), btn("+", "g", () => set(d.v + st)), btn("Нөлдеу", "sm", () => set(0))));
        bar.style.width = d.v + "%"; val.textContent = d.v + "%";
    }
});

reg("clockquiz", {
    name: "Сағатты оқы", cat: "time", icon: "clock-rotate-left", w: 380, h: 480,
    fields: [{ k: "step", label: "Минут қадамы", type: "select", opts: [["5", "5 минут"], ["15", "15 минут"], ["30", "30 минут"], ["1", "1 минут"]], def: "5" }],
    data: () => ({ t: 0 }),
    render(c) {
        const d = c.d, st = +d.step || 5;
        const svg = s("svg", { viewBox: "0 0 300 300", style: "width:100%;flex:1;min-height:0" });
        svg.append(s("circle", { cx: 150, cy: 150, r: 142, fill: "#fff", stroke: "#1f1b3d", "stroke-width": 8 }));
        for (let i = 0; i < 60; i++) { const a = i * 6 * Math.PI / 180, big = i % 5 === 0, r1 = big ? 120 : 128; svg.append(s("line", { x1: 150 + Math.sin(a) * r1, y1: 150 - Math.cos(a) * r1, x2: 150 + Math.sin(a) * 136, y2: 150 - Math.cos(a) * 136, stroke: "#1f1b3d", "stroke-width": big ? 4 : 1.5 })); }
        for (let i = 1; i <= 12; i++) { const a = i * 30 * Math.PI / 180; svg.append(s("text", { x: 150 + Math.sin(a) * 100, y: 150 - Math.cos(a) * 100 + 10, "text-anchor": "middle", "font-size": 28, "font-weight": 900, fill: "#1f1b3d" }, i)); }
        const hh = s("line", { x1: 150, y1: 150, x2: 150, y2: 85, stroke: "#1f1b3d", "stroke-width": 11, "stroke-linecap": "round" });
        const mm = s("line", { x1: 150, y1: 150, x2: 150, y2: 48, stroke: "#ff6b9d", "stroke-width": 7, "stroke-linecap": "round" });
        svg.append(hh, mm, s("circle", { cx: 150, cy: 150, r: 9, fill: "#1f1b3d" }));
        const ans = h("div", "bw-big", { style: "font-size:40px;min-height:44px" });
        let shown = false;
        const paint = () => {
            const m = d.t % 60, hr = Math.floor(d.t / 60) % 12;
            hh.setAttribute("transform", "rotate(" + (hr * 30 + m / 2) + " 150 150)"); mm.setAttribute("transform", "rotate(" + m * 6 + " 150 150)");
            ans.textContent = shown ? p2(hr || 12) + ":" + p2(m) : "";
        };
        const next = () => { const k = Math.floor(60 / st); d.t = BB.rnd(0, 11) * 60 + BB.rnd(0, k - 1) * st; shown = false; c.save(); paint(); };
        BB.box(c, null, null, svg, ans, h("div", "bw-row", { style: "justify-content:center" }, btn(":eye: Жауап", "sm", () => { shown = !shown; paint(); }), btn(":shuffle: Жаңа", "y", next)));
        if (!d.t) next(); else paint();
    }
});
})();
