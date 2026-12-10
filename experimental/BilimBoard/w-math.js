(function () {
"use strict";
const BB = window.BB, h = BB.h, s = BB.s, reg = BB.reg;
const btn = (txt, cls, fn) => h("button", { type: "button", class: "bw-btn " + (cls || ""), onclick: fn }, txt);

reg("ruler", {
    name: "Сызғыш", cat: "math", icon: "ruler-horizontal", w: 780, h: 110,
    data: () => ({ unit: "cm" }),
    fields: [{ k: "unit", label: "Өлшем", type: "select", def: "cm", opts: [["cm", "Сантиметр"], ["in", "Дюйм"]] }],
    render(c) {
        const cm = c.d.unit === "cm", n = cm ? 30 : 12, step = cm ? 24 : 60;
        const svg = s("svg", { viewBox: "0 0 780 110", style: "width:100%;height:100%;display:block" });
        svg.append(s("rect", { x: 2, y: 2, width: 776, height: 106, rx: 10, fill: "rgba(255,217,61,.92)", stroke: "#1f1b3d", "stroke-width": 4 }));
        const sub = cm ? 10 : 8;
        for (let i = 0; i <= n * sub; i++) {
            const x = 30 + i * step / sub, major = i % sub === 0, mid = i % (sub / 2) === 0;
            svg.append(s("line", { x1: x, y1: 4, x2: x, y2: major ? 44 : mid ? 32 : 22, stroke: "#1f1b3d", "stroke-width": major ? 3 : 1.4 }));
            if (major) svg.append(s("text", { x, y: 72, "text-anchor": "middle", "font-size": cm ? 17 : 22, "font-weight": 900, fill: "#1f1b3d" }, String(i / sub)));
        }
        svg.append(s("text", { x: 740, y: 98, "text-anchor": "end", "font-size": 16, "font-weight": 900, fill: "#1f1b3d" }, cm ? "см" : "inch"));
        c.el.append(svg);
    }
});

reg("protractor", {
    name: "Транспортир", cat: "math", icon: "ruler-combined", w: 460, h: 250,
    data: () => ({}),
    render(c) {
        const svg = s("svg", { viewBox: "0 0 460 250", style: "width:100%;height:100%;display:block" });
        svg.append(s("path", { d: "M20 230 A210 210 0 0 1 440 230 Z", fill: "rgba(76,201,240,.45)", stroke: "#1f1b3d", "stroke-width": 4 }), s("path", { d: "M110 230 A120 120 0 0 1 350 230", fill: "rgba(255,255,255,.55)", stroke: "#1f1b3d", "stroke-width": 2 }));
        for (let a = 0; a <= 180; a++) {
            const r = a * Math.PI / 180, big = a % 10 === 0, mid = a % 5 === 0, r2 = 210, r1 = big ? 188 : mid ? 196 : 202;
            svg.append(s("line", { x1: 230 - Math.cos(r) * r1, y1: 230 - Math.sin(r) * r1, x2: 230 - Math.cos(r) * r2, y2: 230 - Math.sin(r) * r2, stroke: "#1f1b3d", "stroke-width": big ? 2.2 : 1 }));
            if (big) {
                svg.append(s("text", { x: 230 - Math.cos(r) * 170, y: 230 - Math.sin(r) * 170 + 5, "text-anchor": "middle", "font-size": 13, "font-weight": 800, fill: "#1f1b3d", transform: "rotate(" + (a - 90) + " " + (230 - Math.cos(r) * 170) + " " + (230 - Math.sin(r) * 170) + ")" }, String(a)));
                svg.append(s("text", { x: 230 - Math.cos(r) * 140, y: 230 - Math.sin(r) * 140 + 5, "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: "#5b3fd1", transform: "rotate(" + (a - 90) + " " + (230 - Math.cos(r) * 140) + " " + (230 - Math.sin(r) * 140) + ")" }, String(180 - a)));
            }
        }
        svg.append(s("circle", { cx: 230, cy: 230, r: 6, fill: "#1f1b3d" }), s("line", { x1: 10, y1: 230, x2: 450, y2: 230, stroke: "#1f1b3d", "stroke-width": 3 }));
        c.el.append(svg);
    }
});

reg("calc", {
    name: "Калькулятор", cat: "math", icon: "calculator", w: 300, h: 440,
    data: () => ({}),
    render(c) {
        let cur = "0", acc = null, op = null, fresh = true;
        const scr = h("div", "bw-big", { style: "font-size:44px;text-align:right;background:#1f1b3d;color:#7ed957;border-radius:12px;padding:12px;overflow:hidden;white-space:nowrap" });
        const show = () => { scr.textContent = cur; scr.style.fontSize = cur.length > 9 ? "26px" : cur.length > 6 ? "34px" : "44px"; };
        const calc = (a, b, o) => o === "+" ? a + b : o === "−" ? a - b : o === "×" ? a * b : b === 0 ? NaN : a / b;
        const fmt = (n) => Number.isFinite(n) ? String(Math.round(n * 1e9) / 1e9) : "Қате";
        const press = (k) => {
            if (/\d/.test(k)) { cur = fresh || cur === "0" ? k : cur + k; fresh = false; }
            else if (k === ".") { if (fresh) { cur = "0."; fresh = false; } else if (!cur.includes(".")) cur += "."; }
            else if (k === "C") { cur = "0"; acc = null; op = null; fresh = true; }
            else if (k === "±") { cur = cur[0] === "-" ? cur.slice(1) : cur === "0" ? cur : "-" + cur; }
            else if (k === "%") { cur = fmt(Number(cur) / 100); }
            else if (k === "⌫") { cur = cur.length > 1 && cur !== "Қате" ? cur.slice(0, -1) : "0"; }
            else if (k === "=") { if (op != null && acc != null) { cur = fmt(calc(acc, Number(cur), op)); acc = null; op = null; fresh = true; } }
            else { if (op != null && acc != null && !fresh) { cur = fmt(calc(acc, Number(cur), op)); } acc = Number(cur); op = k; fresh = true; }
            show();
        };
        const keys = ["C", "±", "%", "÷", "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "⌫", "0", ".", "="];
        const grid = h("div", { style: "flex:1;display:grid;grid-template-columns:repeat(4,1fr);gap:6px" }, keys.map((k) => h("button", { type: "button", class: "bw-btn", style: "font-size:24px;padding:0;background:" + (/[÷×−+=]/.test(k) ? "#ffd93d" : /[C±%⌫]/.test(k) ? "#ffd1e1" : "#fff"), onclick: () => press(k) }, k)));
        BB.box(c, null, null, scr, grid);
        show();
    }
});

reg("tenframe", {
    name: "Ондық кесте", cat: "math", icon: "table-cells", w: 440, h: 300,
    data: () => ({ cells: Array(20).fill(0) }),
    fields: [{ k: "frames", label: "Кесте саны", type: "select", def: 1, opts: [[1, "1 (10 ұяшық)"], [2, "2 (20 ұяшық)"]] }, { k: "color", label: "Түсі", type: "color", def: "#ff6b9d" }],
    render(c) {
        const d = c.d, fr = Number(d.frames) || 1;
        const tot = h("div", "bw-big", { style: "font-size:36px" });
        const upd = () => { tot.textContent = d.cells.slice(0, fr * 10).reduce((a, b) => a + b, 0); };
        const wrap = h("div", { style: "flex:1;display:flex;flex-direction:column;gap:10px;min-height:0" });
        for (let f = 0; f < fr; f++) {
            const g = h("div", { style: "flex:1;display:grid;grid-template-columns:repeat(5,1fr);grid-template-rows:1fr 1fr;border:3px solid #1f1b3d;border-radius:10px;overflow:hidden;background:#1f1b3d;gap:3px" });
            for (let i = 0; i < 10; i++) {
                const idx = f * 10 + i;
                const cell = h("div", { style: "background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer" });
                const paint = () => { cell.innerHTML = ""; if (d.cells[idx]) cell.append(h("div", { style: "width:70%;aspect-ratio:1;border-radius:50%;background:" + (d.color || "#ff6b9d") + ";border:3px solid #1f1b3d;max-height:90%" })); };
                cell.addEventListener("click", () => { d.cells[idx] = d.cells[idx] ? 0 : 1; paint(); upd(); c.save(); });
                paint();
                g.append(cell);
            }
            wrap.append(g);
        }
        BB.box(c, null, null, wrap, h("div", "bw-row", { style: "justify-content:space-between" }, tot, btn("Тазалау", "sm", () => { d.cells = Array(20).fill(0); c.save(); c.refresh(); })));
        upd();
    }
});

reg("placevalue", {
    name: "Разрядтар", cat: "math", icon: "cubes", w: 600, h: 420,
    data: () => ({ v: [0, 0, 0, 0] }),
    render(c) {
        const d = c.d;
        const names = ["Мыңдық", "Жүздік", "Ондық", "Бірлік"], cols = ["#ff9f1c", "#ff6b9d", "#4cc9f0", "#7ed957"];
        const tot = h("div", "bw-big", { style: "font-size:46px" });
        const row = h("div", { style: "flex:1;display:flex;gap:8px;min-height:0" });
        const draw = () => {
            tot.textContent = String(d.v[0] * 1000 + d.v[1] * 100 + d.v[2] * 10 + d.v[3]);
            row.innerHTML = "";
            d.v.forEach((n, i) => {
                const vis = h("div", { style: "flex:1;display:flex;flex-wrap:wrap;gap:3px;align-content:flex-start;justify-content:center;padding:4px;overflow:hidden;border:3px solid #1f1b3d;border-radius:10px;background:#fff;min-height:0" });
                for (let k = 0; k < n; k++) vis.append(h("div", { style: "background:" + cols[i] + ";border:2px solid #1f1b3d;border-radius:3px;" + (i === 3 ? "width:16px;height:16px" : i === 2 ? "width:12px;height:56px" : i === 1 ? "width:46px;height:46px" : "width:46px;height:46px;box-shadow:3px 3px 0 #1f1b3d") }));
                const mk = (dir) => btn(dir > 0 ? "+" : "−", dir > 0 ? "g sm" : "r sm", () => {
                    if (dir > 0) { if (d.v[i] < 9) d.v[i]++; else if (i > 0 && d.v[i - 1] < 9) { d.v[i] = 0; d.v[i - 1]++; } }
                    else if (d.v[i] > 0) d.v[i]--;
                    else if (i > 0 && d.v[i - 1] > 0) { d.v[i - 1]--; d.v[i] = 9; }
                    c.save();
                    draw();
                });
                row.append(h("div", { style: "flex:1;display:flex;flex-direction:column;gap:6px;min-width:0" }, h("div", "bw-big", { style: "font-size:16px;background:" + cols[i] + ";border:3px solid #1f1b3d;border-radius:10px;padding:4px" }, names[i]), vis, h("div", { style: "display:flex;gap:4px;justify-content:center;align-items:center" }, mk(-1), h("b", { style: "font-size:24px;min-width:20px;text-align:center" }, String(n)), mk(1))));
            });
        };
        BB.box(c, "🧱 Разрядтар", "#ff9f1c", tot, row, h("div", "bw-row", btn("Тазалау", "sm", () => { d.v = [0, 0, 0, 0]; c.save(); draw(); })));
        draw();
    }
});

reg("bonds", {
    name: "Сан құрамы", cat: "math", icon: "diagram-project", w: 380, h: 320,
    data: () => ({ whole: 10, a: 4, b: 6, hide: "b" }),
    fields: [{ k: "whole", label: "Бүтін", type: "num", min: 0, max: 999, def: 10 }, { k: "a", label: "1-бөлік", type: "num", min: 0, max: 999, def: 4 }, { k: "b", label: "2-бөлік", type: "num", min: 0, max: 999, def: 6 }, { k: "hide", label: "Жасырын сан", type: "select", def: "b", opts: [["", "Жоқ"], ["whole", "Бүтін"], ["a", "1-бөлік"], ["b", "2-бөлік"]] }],
    render(c) {
        const d = c.d;
        const svg = s("svg", { viewBox: "0 0 380 320", style: "width:100%;height:100%;display:block" });
        svg.append(s("line", { x1: 190, y1: 100, x2: 90, y2: 220, stroke: "#1f1b3d", "stroke-width": 6 }), s("line", { x1: 190, y1: 100, x2: 290, y2: 220, stroke: "#1f1b3d", "stroke-width": 6 }));
        const node = (key, x, y, col) => {
            const g = s("g", { style: "cursor:pointer" }, s("circle", { cx: x, cy: y, r: 62, fill: col, stroke: "#1f1b3d", "stroke-width": 6 }));
            const t = s("text", { x, y: y + 20, "text-anchor": "middle", "font-size": 58, "font-weight": 900, fill: "#1f1b3d" }, d.hide === key ? "?" : String(d[key]));
            g.append(t);
            g.addEventListener("click", () => { if (d.hide === key) { d.hide = ""; c.refresh(); } });
            svg.append(g);
        };
        node("whole", 190, 70, "#ffd93d");
        node("a", 90, 245, "#c9f2b8");
        node("b", 290, 245, "#bfe9ff");
        c.el.append(svg);
    }
});

reg("abacus", {
    name: "Абак", cat: "math", icon: "circle", w: 600, h: 260,
    data: () => ({ rows: [0, 0] }),
    render(c) {
        const d = c.d;
        const tot = h("div", "bw-big", { style: "font-size:32px" });
        const board = h("div", { style: "flex:1;display:flex;flex-direction:column;justify-content:space-around;background:#e9d3a8;border:3px solid #1f1b3d;border-radius:12px;padding:10px 16px" });
        const draw = () => {
            board.innerHTML = "";
            tot.textContent = d.rows[0] + d.rows[1];
            d.rows.forEach((n, r) => {
                const rod = h("div", { style: "position:relative;height:42px;display:flex;align-items:center" }, h("div", { style: "position:absolute;left:0;right:0;top:50%;height:6px;margin-top:-3px;background:#1f1b3d;border-radius:3px" }));
                const wrap = h("div", { style: "position:relative;width:100%;display:flex;align-items:center;gap:2px" });
                for (let i = 0; i < 10; i++) {
                    const left = i < n;
                    const bead = h("div", { style: "width:7.6%;aspect-ratio:1;border-radius:50%;border:3px solid #1f1b3d;cursor:pointer;background:" + (i < 5 ? "#ff3b3b" : "#fff") + ";transition:margin .3s cubic-bezier(.22,1,.36,1);" + (left ? "" : "margin-left:" + (i === n ? "6%" : "0")) });
                    bead.addEventListener("click", () => { d.rows[r] = d.rows[r] === i + 1 ? i : i + 1; c.save(); draw(); });
                    wrap.append(bead);
                }
                rod.append(wrap);
                board.append(rod);
            });
        };
        BB.box(c, null, null, board, h("div", "bw-row", { style: "justify-content:space-between" }, tot, btn("Тазалау", "sm", () => { d.rows = [0, 0]; c.save(); draw(); })));
        draw();
    }
});

reg("numberline", {
    name: "Сан түзуі", cat: "math", icon: "↔️", w: 860, h: 230,
    data: () => ({ pts: [] }),
    fields: [{ k: "min", label: "Ең кіші", type: "num", min: -1000, max: 1000, def: 0 }, { k: "max", label: "Ең үлкен", type: "num", min: -1000, max: 1000, def: 20 }, { k: "step", label: "Қадам", type: "num", min: 1, max: 100, def: 1 }],
    render(c) {
        const d = c.d;
        const mn = Math.min(d.min, d.max - 1), mx = Math.max(d.max, mn + 1), st = Math.max(1, d.step);
        const W = 800, X0 = 30;
        const svg = s("svg", { viewBox: "0 0 860 190", style: "width:100%;flex:1;min-height:0;cursor:pointer" });
        const xOf = (v) => X0 + (v - mn) / (mx - mn) * W;
        svg.append(s("line", { x1: X0 - 10, y1: 120, x2: X0 + W + 10, y2: 120, stroke: "#1f1b3d", "stroke-width": 5, "stroke-linecap": "round" }));
        const cnt = Math.round((mx - mn) / st);
        const every = cnt > 40 ? Math.ceil(cnt / 20) : 1;
        for (let i = 0; i <= cnt; i++) {
            const v = mn + i * st, x = xOf(v);
            svg.append(s("line", { x1: x, y1: 108, x2: x, y2: 132, stroke: "#1f1b3d", "stroke-width": 3 }));
            if (i % every === 0) svg.append(s("text", { x, y: 160, "text-anchor": "middle", "font-size": 20, "font-weight": 800, fill: "#1f1b3d" }, String(v)));
        }
        d.pts.forEach((v, i) => {
            const x = xOf(v);
            if (i > 0) {
                const pv = d.pts[i - 1], px = xOf(pv), mid = (x + px) / 2, up = x > px, ry = Math.min(Math.abs(x - px) / 2, 60);
                svg.append(s("path", { d: "M" + px + " 116 Q" + mid + " " + (116 - ry * 1.6) + " " + x + " 116", fill: "none", stroke: "#ff6b9d", "stroke-width": 4 }), s("text", { x: mid, y: 116 - ry * 0.8 - 8, "text-anchor": "middle", "font-size": 18, "font-weight": 900, fill: "#e5254d" }, (up ? "+" : "") + (v - pv)));
            }
            const dot = s("circle", { cx: x, cy: 120, r: 11, fill: "#ffd93d", stroke: "#1f1b3d", "stroke-width": 4, style: "cursor:pointer" });
            dot.addEventListener("click", (e) => { e.stopPropagation(); d.pts.splice(i, 1); c.save(); c.refresh(); });
            svg.append(dot);
        });
        svg.addEventListener("click", (e) => {
            const r = svg.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width * 860;
            let v = mn + (px - X0) / W * (mx - mn);
            v = Math.round((v - mn) / st) * st + mn;
            if (v < mn || v > mx || d.pts.length >= 14) return;
            d.pts.push(v);
            c.save();
            c.refresh();
        });
        BB.box(c, null, null, svg, h("div", "bw-row", h("span", { style: "font-size:14px;opacity:.7" }, "Түзуді басыңыз: нүкте мен секіру доғасы пайда болады"), btn("Тазалау", "sm", () => { d.pts = []; c.save(); c.refresh(); })));
    }
});

reg("fraction", {
    name: "Бөлшек", cat: "math", icon: "chart-pie", w: 400, h: 440,
    data: () => ({ on: [] }),
    fields: [{ k: "den", label: "Бөлік саны", type: "num", min: 1, max: 12, def: 4 }, { k: "shape", label: "Түрі", type: "select", def: "circle", opts: [["circle", "Дөңгелек"], ["bar", "Жолақ"]] }],
    render(c) {
        const d = c.d, n = Math.max(1, d.den);
        const on = new Set(d.on.filter((i) => i < n));
        const txt = h("div", "bw-big", { style: "font-size:46px" });
        const upd = () => { txt.textContent = on.size + "/" + n; d.on = [...on]; };
        const svg = s("svg", { viewBox: "0 0 300 300", style: "width:100%;flex:1;min-height:0" });
        const toggle = (i, el) => { if (on.has(i)) on.delete(i); else on.add(i); el.setAttribute("fill", on.has(i) ? "#ff6b9d" : "#fff"); upd(); c.save(); };
        if (d.shape === "bar") {
            for (let i = 0; i < n; i++) { const r = s("rect", { x: 10 + i * 280 / n, y: 90, width: 280 / n, height: 120, fill: on.has(i) ? "#ff6b9d" : "#fff", stroke: "#1f1b3d", "stroke-width": 4, style: "cursor:pointer" }); r.addEventListener("click", () => toggle(i, r)); svg.append(r); }
        } else if (n === 1) {
            const r = s("circle", { cx: 150, cy: 150, r: 130, fill: on.has(0) ? "#ff6b9d" : "#fff", stroke: "#1f1b3d", "stroke-width": 4, style: "cursor:pointer" });
            r.addEventListener("click", () => toggle(0, r));
            svg.append(r);
        } else {
            for (let i = 0; i < n; i++) {
                const a0 = i / n * 2 * Math.PI - Math.PI / 2, a1 = (i + 1) / n * 2 * Math.PI - Math.PI / 2;
                const p = s("path", { d: "M150 150 L" + (150 + 130 * Math.cos(a0)) + " " + (150 + 130 * Math.sin(a0)) + " A130 130 0 " + (a1 - a0 > Math.PI ? 1 : 0) + " 1 " + (150 + 130 * Math.cos(a1)) + " " + (150 + 130 * Math.sin(a1)) + " Z", fill: on.has(i) ? "#ff6b9d" : "#fff", stroke: "#1f1b3d", "stroke-width": 4, "stroke-linejoin": "round", style: "cursor:pointer" });
                p.addEventListener("click", () => toggle(i, p));
                svg.append(p);
            }
        }
        BB.box(c, null, null, svg, txt);
        upd();
    }
});

reg("chart", {
    name: "Диаграмма", cat: "math", icon: "chart-line", w: 600, h: 440,
    data: () => ({}),
    fields: [{ k: "type", label: "Түрі", type: "select", def: "bar", opts: [["bar", "Бағанды"], ["pie", "Дөңгелек"], ["line", "Сызықты"]] }, { k: "title", label: "Атауы", type: "text", def: "Диаграмма" }, { k: "data", label: "Деректер (әр жолға: атауы, мәні)", type: "area", rows: 7, def: "Дс, 5\nСс, 8\nСр, 3\nБс, 9\nЖм, 6" }],
    render(c) {
        const d = c.d;
        const rows = d.data.split("\n").map((l) => { const i = l.lastIndexOf(","); return i < 0 ? null : { n: l.slice(0, i).trim(), v: Number(l.slice(i + 1)) }; }).filter((r) => r && Number.isFinite(r.v) && r.v >= 0).slice(0, 14);
        const COL = ["#ffd93d", "#4cc9f0", "#ff6b9d", "#7ed957", "#9b5de5", "#ff9f1c", "#2b7de9", "#e5254d"];
        const svg = s("svg", { viewBox: "0 0 560 340", style: "width:100%;flex:1;min-height:0" });
        const mx = Math.max(1, ...rows.map((r) => r.v));
        if (!rows.length) svg.append(s("text", { x: 280, y: 170, "text-anchor": "middle", "font-size": 22, fill: "#888" }, "Деректер жоқ"));
        else if (d.type === "pie") {
            const tot = rows.reduce((a, r) => a + r.v, 0) || 1;
            let a = -Math.PI / 2;
            rows.forEach((r, i) => {
                const b = a + r.v / tot * 2 * Math.PI;
                if (r.v > 0) {
                    const full = rows.filter((x) => x.v > 0).length === 1;
                    svg.append(full ? s("circle", { cx: 170, cy: 170, r: 150, fill: COL[i % 8], stroke: "#1f1b3d", "stroke-width": 3 }) : s("path", { d: "M170 170 L" + (170 + 150 * Math.cos(a)) + " " + (170 + 150 * Math.sin(a)) + " A150 150 0 " + (b - a > Math.PI ? 1 : 0) + " 1 " + (170 + 150 * Math.cos(b)) + " " + (170 + 150 * Math.sin(b)) + " Z", fill: COL[i % 8], stroke: "#1f1b3d", "stroke-width": 3, "stroke-linejoin": "round" }));
                }
                a = b;
                svg.append(s("rect", { x: 350, y: 20 + i * 22, width: 16, height: 16, fill: COL[i % 8], stroke: "#1f1b3d", "stroke-width": 2 }), s("text", { x: 374, y: 33 + i * 22, "font-size": 15, "font-weight": 800, fill: "#1f1b3d" }, r.n + " — " + r.v + " (" + Math.round(r.v / tot * 100) + "%)"));
            });
        } else {
            const L = 44, B = 300, T = 20, Wd = 500, Hh = B - T;
            for (let g = 0; g <= 4; g++) { const y = B - Hh * g / 4; svg.append(s("line", { x1: L, y1: y, x2: L + Wd, y2: y, stroke: "#ddd", "stroke-width": 1.5 }), s("text", { x: L - 6, y: y + 5, "text-anchor": "end", "font-size": 13, fill: "#555" }, String(Math.round(mx * g / 4 * 10) / 10))); }
            svg.append(s("line", { x1: L, y1: B, x2: L + Wd, y2: B, stroke: "#1f1b3d", "stroke-width": 3 }), s("line", { x1: L, y1: T, x2: L, y2: B, stroke: "#1f1b3d", "stroke-width": 3 }));
            const bw = Wd / rows.length;
            const pts = rows.map((r, i) => [L + bw * i + bw / 2, B - Hh * r.v / mx]);
            if (d.type === "line") svg.append(s("polyline", { points: pts.map((p) => p.join(",")).join(" "), fill: "none", stroke: "#ff6b9d", "stroke-width": 5, "stroke-linejoin": "round" }));
            rows.forEach((r, i) => {
                const x = pts[i][0], y = pts[i][1];
                if (d.type === "bar") svg.append(s("rect", { x: x - bw * 0.36, y, width: bw * 0.72, height: B - y, fill: COL[i % 8], stroke: "#1f1b3d", "stroke-width": 3 }));
                else svg.append(s("circle", { cx: x, cy: y, r: 7, fill: "#ffd93d", stroke: "#1f1b3d", "stroke-width": 3 }));
                svg.append(s("text", { x, y: y - 8, "text-anchor": "middle", "font-size": 14, "font-weight": 900, fill: "#1f1b3d" }, String(r.v)), s("text", { x, y: B + 20, "text-anchor": "middle", "font-size": 14, "font-weight": 800, fill: "#1f1b3d" }, r.n.slice(0, 10)));
            });
        }
        BB.box(c, "📈 " + d.title, "#9b5de5", svg);
    }
});

reg("thermo", {
    name: "Термометр", cat: "math", icon: "temperature-half", w: 220, h: 440,
    data: () => ({ v: 20 }),
    render(c) {
        const d = c.d, MN = -20, MX = 50, T0 = 30, T1 = 330;
        const svg = s("svg", { viewBox: "0 0 200 400", style: "width:100%;flex:1;min-height:0;touch-action:none", "data-nodrag": 1 });
        const yOf = (v) => T1 - (v - MN) / (MX - MN) * (T1 - T0);
        svg.append(s("rect", { x: 70, y: 20, width: 36, height: 330, rx: 18, fill: "#fff", stroke: "#1f1b3d", "stroke-width": 5 }), s("circle", { cx: 88, cy: 355, r: 30, fill: "#fff", stroke: "#1f1b3d", "stroke-width": 5 }));
        const col = s("rect", { x: 80, width: 16, fill: "#ff3b3b" });
        svg.append(s("circle", { cx: 88, cy: 355, r: 21, fill: "#ff3b3b" }), col);
        for (let v = MN; v <= MX; v += 10) svg.append(s("line", { x1: 112, y1: yOf(v), x2: 130, y2: yOf(v), stroke: "#1f1b3d", "stroke-width": 3 }), s("text", { x: 136, y: yOf(v) + 5, "font-size": 16, "font-weight": 800, fill: "#1f1b3d" }, String(v)));
        const txt = h("div", "bw-big", { style: "font-size:40px" });
        const paint = () => { col.setAttribute("y", yOf(d.v)); col.setAttribute("height", 355 - yOf(d.v)); txt.textContent = d.v + " °C"; };
        let drag = false;
        const set = (e) => { const r = svg.getBoundingClientRect(); const y = (e.clientY - r.top) / r.height * 400; d.v = Math.round(Math.max(MN, Math.min(MX, MN + (T1 - y) / (T1 - T0) * (MX - MN)))); paint(); };
        svg.addEventListener("pointerdown", (e) => { drag = true; svg.setPointerCapture(e.pointerId); set(e); });
        svg.addEventListener("pointermove", (e) => { if (drag) set(e); });
        svg.addEventListener("pointerup", () => { drag = false; c.save(); });
        BB.box(c, null, null, svg, txt);
        paint();
    }
});

reg("mathgen", {
    name: "Есеп генераторы", cat: "math", icon: "plus", w: 520, h: 440,
    data: () => ({ items: [], show: false }),
    fields: [{ k: "op", label: "Амал", type: "select", def: "+", opts: [["+", "Қосу"], ["−", "Азайту"], ["×", "Көбейту"], ["÷", "Бөлу"], ["mix", "Араласқан"]] }, { k: "min", label: "Ең кіші сан", type: "num", min: 0, max: 1000, def: 1 }, { k: "max", label: "Ең үлкен сан", type: "num", min: 1, max: 1000, def: 20 }, { k: "count", label: "Есеп саны", type: "num", min: 1, max: 12, def: 8 }],
    render(c) {
        const d = c.d, lo = Math.min(d.min, d.max), hi = Math.max(d.min, d.max);
        const gen = () => {
            d.items = Array.from({ length: d.count }, () => {
                const op = d.op === "mix" ? ["+", "−", "×", "÷"][BB.rnd(0, 3)] : d.op;
                let a = BB.rnd(lo, hi), b = BB.rnd(lo, hi);
                if (op === "−" && b > a) [a, b] = [b, a];
                if (op === "÷") { b = Math.max(1, b); a = b * BB.rnd(Math.max(1, Math.floor(lo / b)), Math.max(1, Math.floor(hi / b))); }
                const r = op === "+" ? a + b : op === "−" ? a - b : op === "×" ? a * b : a / b;
                return { q: a + " " + op + " " + b + " = ", a: String(r) };
            });
            d.show = false;
        };
        if (!d.items.length) gen();
        const grid = h("div", "bw-list bw-grow", { style: "display:grid;grid-template-columns:1fr 1fr;gap:8px;align-content:start" });
        d.items.forEach((it) => {
            const ans = h("span", { style: "color:#e5254d;" + (d.show ? "" : "visibility:hidden") }, it.a);
            const cell = h("div", { style: "border:3px solid #1f1b3d;border-radius:12px;padding:8px 12px;font-size:26px;font-weight:900;cursor:pointer;background:#fff0a8" }, it.q, ans);
            cell.addEventListener("click", () => { ans.style.visibility = ans.style.visibility === "hidden" ? "visible" : "hidden"; });
            grid.append(cell);
        });
        BB.box(c, "➕ Есептер", "#ff9f1c", grid, h("div", "bw-row", btn("🔄 Жаңа есептер", "y", () => { gen(); c.save(); c.refresh(); }), btn(d.show ? "Жауаптарды жасыру" : "Жауаптарды көрсету", "sm", () => { d.show = !d.show; c.save(); c.refresh(); })));
    }
});

const COINS = [1, 2, 5, 10, 20, 50, 100, 200];
const NOTES = [500, 1000, 2000, 5000, 10000];
reg("money", {
    name: "Ақша", cat: "math", icon: "coins", w: 620, h: 460,
    data: () => ({ tray: [] }),
    fields: [{ k: "price", label: "Тауар бағасы ₸ (0 — жоқ)", type: "num", min: 0, max: 1000000, def: 0 }],
    render(c) {
        const d = c.d;
        const tot = h("div", "bw-big", { style: "font-size:40px" });
        const info = h("div", { style: "font-size:20px;font-weight:900;text-align:center;min-height:26px" });
        const tray = h("div", { style: "flex:1;display:flex;flex-wrap:wrap;gap:6px;align-content:flex-start;border:3px dashed #1f1b3d;border-radius:12px;padding:8px;overflow:auto;background:#f6fff0" });
        const draw = () => {
            const sum = d.tray.reduce((a, b) => a + b, 0);
            tot.textContent = sum + " ₸";
            tray.innerHTML = "";
            d.tray.forEach((v, i) => tray.append(chip(v, () => { d.tray.splice(i, 1); c.save(); draw(); })));
            if (d.price > 0) { BB.t(info, "Баға: " + d.price + " ₸ — " + (sum === d.price ? "дәл! ✅" : sum > d.price ? "қайтарым: " + (sum - d.price) + " ₸" : "жетпейді: " + (d.price - sum) + " ₸")); info.style.color = sum === d.price ? "#2ea44f" : "#1f1b3d"; } else info.textContent = "";
        };
        const chip = (v, fn) => { const note = v >= 500; return h("button", { type: "button", style: "cursor:pointer;font-weight:900;font-family:inherit;color:#1f1b3d;border:3px solid #1f1b3d;" + (note ? "width:96px;height:48px;border-radius:6px;background:linear-gradient(135deg,#c9f2b8,#7ed957);font-size:16px" : "width:" + (38 + Math.min(v, 200) / 8) + "px;height:" + (38 + Math.min(v, 200) / 8) + "px;border-radius:50%;background:radial-gradient(#ffe680,#e0b020);font-size:14px"), onclick: fn }, String(v)); };
        const pal = h("div", { style: "display:flex;flex-wrap:wrap;gap:6px;align-items:center" }, COINS.map((v) => chip(v, () => { d.tray.push(v); c.save(); draw(); })), NOTES.map((v) => chip(v, () => { d.tray.push(v); c.save(); draw(); })));
        BB.box(c, "💰 Ақша", "#7ed957", pal, tray, h("div", "bw-row", { style: "justify-content:space-between" }, tot, btn("Тазалау", "sm r", () => { d.tray = []; c.save(); draw(); })), info);
        draw();
    }
});
})();
