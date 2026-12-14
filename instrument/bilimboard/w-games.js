(function () {
"use strict";
const BB = window.BB, h = BB.h, s = BB.s, reg = BB.reg;
const btn = (txt, cls, fn) => h("button", { type: "button", class: "bw-btn " + (cls || ""), onclick: fn }, txt);
const COL = ["#ffd93d", "#4cc9f0", "#ff6b9d", "#7ed957", "#9b5de5", "#ff9f1c", "#2b7de9", "#e5254d"];

const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const dieEl = (v) => {
    const g = h("div", { style: "width:100px;height:100px;background:#fff;border:4px solid #1f1b3d;border-radius:18px;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);padding:12px;box-shadow:3px 3px 0 #1f1b3d" });
    for (let i = 0; i < 9; i++) g.append(h("div", { style: "display:flex;align-items:center;justify-content:center" }, PIPS[v].includes(i) ? h("div", { style: "width:20px;height:20px;border-radius:50%;background:#1f1b3d" }) : null));
    return g;
};
reg("dice", {
    name: "Сүйек", cat: "game", icon: "dice", w: 420, h: 300,
    data: () => ({ vals: [3, 5, 1] }),
    fields: [{ k: "n", label: "Сүйек саны", type: "num", min: 1, max: 3, def: 2 }],
    render(c) {
        const d = c.d, n = Math.max(1, Math.min(3, d.n));
        const row = h("div", { style: "flex:1;display:flex;gap:14px;align-items:center;justify-content:center" });
        const sum = h("div", "bw-big", { style: "font-size:34px" });
        const draw = (vals) => { row.innerHTML = ""; vals.forEach((v) => row.append(dieEl(v))); sum.textContent = n > 1 ? "Қосындысы: " + vals.reduce((a, b) => a + b, 0) : ""; };
        let busy = false;
        const roll = () => {
            if (busy) return;
            busy = true;
            let k = 0;
            const tick = () => {
                k++;
                const vals = Array.from({ length: n }, () => BB.rnd(1, 6));
                draw(vals);
                if (k > 12) { d.vals = vals; c.save(); busy = false; BB.beep(520, 0.1); return; }
                c.timeout(tick, 40 + k * 12);
            };
            tick();
        };
        BB.box(c, null, null, row, sum, h("div", "bw-row", { style: "justify-content:center" }, btn("🎲 Лақтыру", "g", roll)));
        draw(d.vals.slice(0, n).concat(Array(3).fill(1)).slice(0, n));
    }
});

reg("wheel", {
    name: "Сынақ дөңгелегі", cat: "game", icon: "life-ring", w: 520, h: 580,
    data: () => ({ opts: "Иә\nЖоқ\nМүмкін\nҚайта\nБонус", remove: false }),
    fields: [{ k: "opts", label: "Нұсқалар (әр жолға біреу)", type: "area", rows: 8, def: "" }, { k: "remove", label: "Шыққанды алып тастау", type: "check", def: false }],
    render(c) {
        const d = c.d;
        const opts = d.opts.split("\n").map((x) => x.trim()).filter(Boolean);
        const cv = h("canvas", { width: 460, height: 460, style: "width:100%;flex:1;min-height:0;object-fit:contain" });
        const res = h("div", "bw-big", { style: "font-size:32px;min-height:40px;color:#e5254d;word-break:break-word" });
        let rot = 0, spin = false;
        const draw = () => {
            const g = cv.getContext("2d"), n = Math.max(1, opts.length), R = 210;
            g.clearRect(0, 0, 460, 460);
            g.save();
            g.translate(230, 236);
            g.rotate(rot);
            for (let i = 0; i < n; i++) {
                const a0 = i / n * 2 * Math.PI, a1 = (i + 1) / n * 2 * Math.PI;
                g.beginPath();
                g.moveTo(0, 0);
                g.arc(0, 0, R, a0, a1);
                g.closePath();
                g.fillStyle = COL[i % 8];
                g.fill();
                g.lineWidth = 4;
                g.strokeStyle = "#1f1b3d";
                g.stroke();
                g.save();
                g.rotate((a0 + a1) / 2);
                g.fillStyle = "#1f1b3d";
                let fs = n > 12 ? 16 : n > 7 ? 21 : 26;
                g.font = "900 " + fs + "px Nunito, sans-serif";
                const mw = R - 52, txt = (opts[i] || "").slice(0, 22);
                const wd0 = g.measureText(txt).width;
                if (wd0 > mw) { fs = Math.max(11, Math.floor(fs * mw / wd0)); g.font = "900 " + fs + "px Nunito, sans-serif"; }
                g.textAlign = "right";
                g.textBaseline = "middle";
                g.fillText(txt, R - 16, 0);
                g.restore();
            }
            g.beginPath();
            g.arc(0, 0, 22, 0, 7);
            g.fillStyle = "#fff";
            g.fill();
            g.stroke();
            g.restore();
            g.beginPath();
            g.moveTo(230, 40);
            g.lineTo(212, 4);
            g.lineTo(248, 4);
            g.closePath();
            g.fillStyle = "#1f1b3d";
            g.fill();
        };
        const go = () => {
            if (spin || !opts.length) return;
            spin = true;
            res.textContent = "";
            const n = opts.length, win = BB.rnd(0, n - 1);
            const target = -Math.PI / 2 - ((win + 0.5) / n) * 2 * Math.PI + (BB.rnd(-30, 30) / 100) * (2 * Math.PI / n);
            const start = rot, turns = Math.PI * 2 * BB.rnd(5, 7);
            let end = target;
            while (end > start - turns) end -= 2 * Math.PI;
            const dur = 4200, t0 = performance.now();
            let lastTick = -1;
            const step = (t) => {
                const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
                rot = start + (end - start) * e;
                const seg = Math.floor(((((-rot - Math.PI / 2) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI) * n);
                if (seg !== lastTick) { lastTick = seg; if (k < 0.97) BB.beep(300 + (seg % 5) * 40, 0.04, "square"); }
                draw();
                if (k < 1) requestAnimationFrame(step);
                else {
                    spin = false;
                    BB.t(res, "🎉 " + opts[win]);
                    BB.beep(880, 0.4);
                    if (d.remove && opts.length > 1) { opts.splice(win, 1); d.opts = opts.join("\n"); c.save(); }
                }
            };
            requestAnimationFrame(step);
        };
        cv.addEventListener("click", go);
        cv.style.cursor = "pointer";
        BB.box(c, null, null, cv, res, h("div", "bw-row", { style: "justify-content:center" }, btn("🎡 Айналдыру", "g", go), btn("Қайта жүктеу", "sm", () => { c.refresh(); })));
        draw();
    }
});

reg("numgen", {
    name: "Сан таңдау", cat: "game", icon: "hashtag", w: 360, h: 320,
    data: () => ({ hist: [] }),
    fields: [{ k: "min", label: "Ең кіші", type: "num", min: -9999, max: 9999, def: 1 }, { k: "max", label: "Ең үлкен", type: "num", min: -9999, max: 9999, def: 30 }, { k: "uniq", label: "Қайталамау", type: "check", def: true }],
    render(c) {
        const d = c.d, lo = Math.min(d.min, d.max), hi = Math.max(d.min, d.max);
        const out = h("div", "bw-big", { style: "font-size:120px;flex:1;display:flex;align-items:center;justify-content:center;border:3px dashed #1f1b3d;border-radius:16px" }, d.hist.length ? String(d.hist[d.hist.length - 1]) : "?");
        const hist = h("div", { style: "font-size:14px;opacity:.7;text-align:center;overflow:hidden;white-space:nowrap;text-overflow:ellipsis" }, d.hist.slice(-12).join(", "));
        let busy = false;
        BB.box(c, "🔢 " + lo + " — " + hi, "#ffd93d", out, hist, h("div", "bw-row", { style: "justify-content:center" }, btn("🎰 Таңдау", "g", () => {
            if (busy) return;
            let pool = [];
            for (let i = lo; i <= hi; i++) if (!d.uniq || !d.hist.includes(i)) pool.push(i);
            if (!pool.length) { d.hist = []; pool = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i); }
            const win = pool[BB.rnd(0, pool.length - 1)];
            busy = true;
            let k = 0;
            const tick = () => { k++; if (k > 14) { out.textContent = win; d.hist.push(win); if (d.hist.length > 200) d.hist.shift(); hist.textContent = d.hist.slice(-12).join(", "); c.save(); busy = false; BB.beep(700, 0.15); return; } out.textContent = BB.rnd(lo, hi); c.timeout(tick, 40 + k * 10); };
            tick();
        }), btn("Нөлдеу", "sm", () => { d.hist = []; c.save(); c.refresh(); })));
    }
});

reg("memory", {
    name: "Жад ойыны", cat: "game", icon: "brain", w: 600, h: 500,
    data: () => ({}),
    fields: [{ k: "pairs", label: "Жұптар (әр жолға: A = B)", type: "area", rows: 9, def: "cat = мысық\ndog = ит\nbook = кітап\nsun = күн\nwater = су\napple = алма" }],
    render(c) {
        const pairs = c.d.pairs.split("\n").map((l) => l.split("=").map((x) => x.trim())).filter((p) => p[0] && p[1]).slice(0, 10);
        const cards = BB.shuffle(pairs.flatMap((p, i) => [{ t: p[0], k: i }, { t: p[1], k: i }]));
        const cols = cards.length <= 12 ? 4 : cards.length <= 16 ? 4 : 5;
        const grid = h("div", { style: "flex:1;display:grid;gap:8px;grid-template-columns:repeat(" + cols + ",1fr);align-content:stretch;min-height:0" });
        const info = h("div", { style: "font-weight:900;font-size:18px" });
        let open = [], moves = 0, found = 0, lock = false;
        cards.forEach((cd) => {
            const el = h("div", { style: "border:3px solid #1f1b3d;border-radius:12px;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:900;font-size:20px;cursor:pointer;padding:4px;word-break:break-word;background:#9b5de5;color:#fff;transition:transform .3s,background-color .3s", text: "?" });
            el.addEventListener("click", () => {
                if (lock || cd.done || open.includes(cd)) return;
                cd.el = el;
                el.textContent = cd.t;
                el.style.background = "#ffd93d";
                el.style.color = "#1f1b3d";
                open.push(cd);
                if (open.length === 2) {
                    moves++;
                    lock = true;
                    const [a, b] = open;
                    if (a.k === b.k) { a.done = b.done = true; a.el.style.background = b.el.style.background = "#7ed957"; found++; open = []; lock = false; BB.beep(660, 0.12); if (found === pairs.length) { BB.alarm(); } }
                    else c.timeout(() => { [a, b].forEach((x) => { x.el.textContent = "?"; x.el.style.background = "#9b5de5"; x.el.style.color = "#fff"; }); open = []; lock = false; }, 900);
                }
                BB.t(info, "Қадам: " + moves + "   Табылды: " + found + "/" + pairs.length + (found === pairs.length ? "  🎉" : ""));
            });
            grid.append(el);
        });
        info.textContent = pairs.length ? "Қадам: 0   Табылды: 0/" + pairs.length : "Жұптар жоқ";
        BB.box(c, "🧠 Жад ойыны", "#9b5de5", grid, h("div", "bw-row", { style: "justify-content:space-between" }, info, btn("🔄 Қайта", "sm y", () => c.refresh())));
    }
});

reg("bingo", {
    name: "Бинго", cat: "game", icon: "circle-dot", w: 600, h: 520,
    data: () => ({ called: [] }),
    fields: [{ k: "max", label: "Сандар 1-ден ... дейін (1-90)", type: "num", min: 5, max: 90, def: 75 }, { k: "words", label: "Не сандар емес, сөздер (әр жолға біреу, бос — сандар)", type: "area", rows: 5, def: "" }],
    render(c) {
        const d = c.d;
        const words = (d.words || "").split("\n").map((x) => x.trim()).filter(Boolean);
        const items = words.length ? words : Array.from({ length: d.max }, (_, i) => String(i + 1));
        d.called = d.called.filter((x) => items.includes(x));
        const cur = h("div", "bw-big", { style: "font-size:80px;min-height:100px;display:flex;align-items:center;justify-content:center;color:#e5254d;word-break:break-word" }, d.called.length ? d.called[d.called.length - 1] : "?");
        const cols = words.length ? 4 : 10;
        const grid = h("div", { style: "flex:1;display:grid;gap:4px;grid-template-columns:repeat(" + cols + ",1fr);min-height:0;overflow:auto;align-content:stretch;grid-auto-rows:minmax(0,1fr)" });
        const cells = {};
        items.forEach((x) => { const el = h("div", { style: "display:flex;align-items:center;justify-content:center;border:2px solid #1f1b3d;border-radius:6px;text-align:center;font-weight:900;font-size:" + (words.length ? 18 : 19) + "px;padding:2px;background:" + (d.called.includes(x) ? "#ffd93d" : "#fff") }, x); cells[x] = el; grid.append(el); });
        BB.box(c, "🎱 Бинго", "#ff6b9d", cur, grid, h("div", "bw-row", { style: "justify-content:center" }, btn("🎱 Келесі", "g", () => {
            const pool = items.filter((x) => !d.called.includes(x));
            if (!pool.length) { cur.textContent = "Бітті!"; return; }
            const w = pool[BB.rnd(0, pool.length - 1)];
            d.called.push(w);
            cur.textContent = w;
            cells[w].style.background = "#ffd93d";
            BB.beep(600, 0.12);
            c.save();
        }), btn("Қайта бастау", "sm", () => { d.called = []; c.save(); c.refresh(); })));
    }
});

const WYR = ["Ұшуды | Көрінбей қалуды", "Әрқашан жаз болуды | Әрқашан қыс болуды", "Барлық тілді білуді | Барлық аспапта ойнай алуды", "Өте жылдам жүгіруді | Өте күшті болуды", "Кітап жазуды | Фильм түсіруді", "Теңізде тұруды | Тауда тұруды", "Хайуанаттармен сөйлесуді | Уақытты тоқтатуды", "Күніне 1 сағат аз ұйықтауды | Күніне 1 сағат көп ойнауды"];
reg("wyr", {
    name: "Қайсысын таңдайсың?", cat: "game", icon: "scale-balanced", w: 620, h: 380,
    data: () => ({ i: 0, v: [0, 0] }),
    fields: [{ k: "custom", label: "Өз сұрақтарыңыз (әр жолға: A | B)", type: "area", rows: 6, def: "" }],
    render(c) {
        const d = c.d;
        const list = (d.custom || "").split("\n").map((l) => l.trim()).filter((l) => l.includes("|")).concat(d.custom ? [] : WYR);
        const q = (list[d.i % list.length] || WYR[0]).split("|").map((x) => x.trim());
        const tot = (d.v[0] + d.v[1]) || 1;
        const side = (k) => h("div", { style: "flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;border:3px solid #1f1b3d;border-radius:18px;padding:12px;cursor:pointer;text-align:center;font-size:26px;font-weight:900;background:" + (k ? "#bfe9ff" : "#ffd1e1"), onclick: () => { d.v[k]++; c.save(); c.refresh(); } }, q[k], h("div", { style: "font-size:40px;color:#e5254d" }, Math.round(d.v[k] / tot * 100) + "%"), h("div", { style: "font-size:16px;opacity:.7" }, String(d.v[k]) + " дауыс"));
        BB.box(c, "🤔 Қайсысын таңдайсың?", "#4cc9f0", h("div", { style: "flex:1;display:flex;gap:10px;min-height:0" }, side(0), side(1)), h("div", "bw-row", { style: "justify-content:center" }, btn("🔀 Келесі", "y", () => { d.i = (d.i + 1) % list.length; d.v = [0, 0]; c.save(); c.refresh(); })));
    }
});

reg("quiz", {
    name: "Сынып викторинасы", cat: "game", icon: "circle-question", w: 640, h: 500,
    data: () => ({}),
    fields: [{ k: "qs", label: "Сұрақтар (әр жолға: Сұрақ | A | B | C | D | дұрыс нөмір)", type: "area", rows: 9, def: "Қазақстанның астанасы? | Астана | Алматы | Шымкент | Ақтау | 1\n2 + 2 × 2 = ? | 8 | 6 | 4 | 10 | 2\nҚай жануар ұша алады? | Ит | Сиыр | Торғай | Балық | 3" }],
    render(c) {
        const qs = c.d.qs.split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((p) => p.length >= 6).map((p) => ({ q: p[0], o: p.slice(1, 5), a: Math.max(1, Math.min(4, Number(p[5]) || 1)) - 1 }));
        let i = 0, score = 0, done = false;
        const box = h("div", { style: "flex:1;display:flex;flex-direction:column;gap:10px;min-height:0" });
        const draw = () => {
            box.innerHTML = "";
            if (!qs.length) { box.textContent = "Сұрақтар жоқ"; return; }
            if (i >= qs.length) { box.append(h("div", "bw-big", { style: "font-size:44px;flex:1;display:flex;align-items:center;justify-content:center;text-align:center" }, "Нәтиже: " + score + " / " + qs.length + " 🎉")); return; }
            const q = qs[i];
            done = false;
            box.append(h("div", "bw-big", { style: "font-size:28px;min-height:80px;display:flex;align-items:center;justify-content:center;text-align:center" }, (i + 1) + ". " + q.q));
            const g = h("div", { style: "flex:1;display:grid;grid-template-columns:1fr 1fr;gap:10px" });
            q.o.forEach((t, k) => {
                const b = h("button", { type: "button", class: "bw-btn", style: "font-size:22px;background:" + COL[k], onclick: () => {
                    if (done) return;
                    done = true;
                    if (k === q.a) { score++; b.style.background = "#7ed957"; BB.beep(740, 0.2); } else { b.style.background = "#e5254d"; b.style.color = "#fff"; g.children[q.a].style.background = "#7ed957"; BB.beep(200, 0.3, "sawtooth"); }
                } }, String.fromCharCode(65 + k) + ". " + t);
                g.append(b);
            });
            box.append(g);
        };
        BB.box(c, "❓ Викторина", "#ff9f1c", box, h("div", "bw-row", { style: "justify-content:space-between" }, h("span", { style: "font-weight:900" }, ""), btn("Келесі ▷", "sm y", () => { if (i < qs.length) { i++; draw(); } }), btn("Қайта", "sm", () => { i = 0; score = 0; draw(); })));
        draw();
    }
});

reg("gameshow", {
    name: "Тақырыптар ойыны", cat: "game", icon: "medal", w: 760, h: 520,
    data: () => ({ used: {} }),
    fields: [{ k: "board", label: "Санаттар (әр жолға: Санат | сұрақ ~ жауап | ...)", type: "area", rows: 9, def: "Математика | 2+2? ~ 4 | 5×5? ~ 25 | 100/4? ~ 25 | 9² ? ~ 81\nГеография | Қазақстан астанасы? ~ Астана | Ең ұзын өзен? ~ Нил | Ең үлкен мұхит? ~ Тынық | Эверест қай елде? ~ Непал\nТіл | cat — қазақша? ~ мысық | 'apple' = ? ~ алма | dog = ? ~ ит | book = ? ~ кітап" }],
    render(c) {
        const d = c.d;
        const cats = d.board.split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((p) => p.length > 1).slice(0, 6).map((p) => ({ n: p[0], q: p.slice(1, 6).map((x) => { const t = x.split("~"); return { q: (t[0] || "").trim(), a: (t[1] || "").trim() }; }) }));
        const root = h("div", { style: "flex:1;position:relative;min-height:0;display:flex" });
        const rows = Math.max(1, ...cats.map((x) => x.q.length));
        const grid = h("div", { style: "flex:1;display:grid;gap:6px;grid-template-columns:repeat(" + Math.max(1, cats.length) + ",1fr);grid-template-rows:auto repeat(" + rows + ",1fr)" });
        cats.forEach((cat) => grid.append(h("div", "bw-big", { style: "font-size:16px;background:#1f1b3d;color:#ffd93d;border-radius:10px;padding:8px 4px;display:flex;align-items:center;justify-content:center" }, cat.n)));
        for (let r = 0; r < rows; r++) cats.forEach((cat, ci) => {
            const key = ci + "_" + r, it = cat.q[r];
            const cell = h("div", { style: "border:3px solid #1f1b3d;border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:28px;cursor:pointer;background:" + (d.used[key] ? "#ddd" : "#4cc9f0") + ";color:" + (d.used[key] ? "#999" : "#1f1b3d") }, it ? String((r + 1) * 100) : "");
            if (it) cell.addEventListener("click", () => {
                d.used[key] = 1;
                c.save();
                let stage = 0;
                const ov = h("div", { style: "position:absolute;inset:0;background:#2b2750;color:#fff;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:20px;text-align:center;cursor:pointer;z-index:5" }, h("div", { style: "font-size:40px;font-weight:900" }, it.q), h("div", { style: "font-size:18px;opacity:.7" }, "Жауап үшін басыңыз"));
                ov.addEventListener("click", () => { stage++; if (stage === 1) { ov.innerHTML = ""; ov.append(h("div", { style: "font-size:30px;opacity:.7" }, it.q), h("div", { style: "font-size:56px;font-weight:900;color:#7ed957" }, it.a)); } else { ov.remove(); c.refresh(); } });
                root.append(ov);
            });
            grid.append(cell);
        });
        root.append(grid);
        BB.box(c, "🏅 Тақырыптар ойыны", "#e5254d", root, h("div", "bw-row", btn("Қайта бастау", "sm", () => { d.used = {}; c.save(); c.refresh(); })));
    }
});

reg("sort", {
    name: "Сұрыптау", cat: "game", icon: "layer-group", w: 680, h: 460,
    data: () => ({}),
    fields: [{ k: "a", label: "1-топ атауы", type: "text", def: "Жүзеді" }, { k: "b", label: "2-топ атауы", type: "text", def: "Батады" }, { k: "items", label: "Элементтер (әр жолға: Атауы | 1 немесе 2)", type: "area", rows: 9, def: "Ағаш | 1\nТас | 2\nАлма | 1\nШеге | 2\nШар | 1\nТеңге | 2" }],
    render(c) {
        const d = c.d;
        const items = d.items.split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((p) => p[0]).slice(0, 14).map((p) => ({ t: p[0], g: p[1] === "2" ? 1 : 0 }));
        const zones = [0, 1].map((k) => h("div", { "data-zone": k, style: "flex:1;border:3px dashed #1f1b3d;border-radius:14px;padding:6px;display:flex;flex-direction:column;gap:6px;background:" + (k ? "#bfe9ff" : "#c9f2b8") }, h("div", "bw-big", { style: "font-size:20px" }, k ? d.b : d.a)));
        const pool = h("div", { style: "display:flex;flex-wrap:wrap;gap:8px;min-height:64px;align-content:flex-start;padding:6px;border:3px solid #1f1b3d;border-radius:12px;background:#fff0a8" });
        const score = h("div", { style: "font-weight:900" });
        let ok = 0, bad = 0;
        items.forEach((it) => {
            const el = h("div", { "data-nodrag": 1, style: "padding:6px 12px;border:3px solid #1f1b3d;border-radius:10px;background:#fff;font-weight:900;font-size:18px;cursor:grab;touch-action:none;user-select:none;position:relative;z-index:1" }, it.t);
            el.addEventListener("pointerdown", (e) => {
                e.preventDefault();
                el.setPointerCapture(e.pointerId);
                const k = c.el.getBoundingClientRect().width / c.el.offsetWidth;
                const sx = e.clientX, sy = e.clientY;
                el.style.zIndex = 50;
                el.style.transition = "none";
                const mv = (ev) => { el.style.transform = "translate(" + (ev.clientX - sx) / k + "px," + (ev.clientY - sy) / k + "px)"; };
                const up = (ev) => {
                    el.removeEventListener("pointermove", mv);
                    el.removeEventListener("pointerup", up);
                    el.style.visibility = "hidden";
                    const under = document.elementFromPoint(ev.clientX, ev.clientY);
                    el.style.visibility = "";
                    const z = under && under.closest("[data-zone]");
                    el.style.transform = "";
                    el.style.zIndex = 1;
                    if (z && c.el.contains(z)) {
                        const right = Number(z.dataset.zone) === it.g;
                        el.style.background = right ? "#7ed957" : "#ff6b9d";
                        el.style.cursor = "default";
                        if (right) { z.append(el); el.style.pointerEvents = "none"; ok++; BB.beep(700, 0.12); } else { bad++; BB.beep(200, 0.25, "sawtooth"); c.timeout(() => { el.style.background = "#fff"; }, 700); }
                        BB.t(score, "✓ " + ok + "   ✗ " + bad + (ok === items.length ? "  🎉" : ""));
                    }
                };
                el.addEventListener("pointermove", mv);
                el.addEventListener("pointerup", up);
            });
            pool.append(el);
        });
        BB.t(score, "✓ 0   ✗ 0");
        BB.box(c, "🗂️ Сұрыптау", "#7ed957", h("div", { style: "flex:1;display:flex;gap:10px;min-height:0" }, zones), pool, h("div", "bw-row", { style: "justify-content:space-between" }, score, btn("🔄 Қайта", "sm y", () => c.refresh())));
    }
});

const ROBOT = [
    (g) => g.append(s("rect", { x: 60, y: 8, width: 80, height: 64, rx: 14, fill: "#bfe9ff", stroke: "#1f1b3d", "stroke-width": 5 }), s("circle", { cx: 82, cy: 38, r: 7, fill: "#1f1b3d" }), s("circle", { cx: 118, cy: 38, r: 7, fill: "#1f1b3d" })),
    (g) => g.append(s("line", { x1: 100, y1: 8, x2: 100, y2: -10, stroke: "#1f1b3d", "stroke-width": 5 }), s("circle", { cx: 100, cy: -14, r: 6, fill: "#ff6b9d", stroke: "#1f1b3d", "stroke-width": 4 })),
    (g) => g.append(s("rect", { x: 66, y: 80, width: 68, height: 80, rx: 12, fill: "#ffd93d", stroke: "#1f1b3d", "stroke-width": 5 })),
    (g) => g.append(s("line", { x1: 66, y1: 94, x2: 30, y2: 130, stroke: "#1f1b3d", "stroke-width": 9, "stroke-linecap": "round" })),
    (g) => g.append(s("line", { x1: 134, y1: 94, x2: 170, y2: 130, stroke: "#1f1b3d", "stroke-width": 9, "stroke-linecap": "round" })),
    (g) => g.append(s("line", { x1: 82, y1: 160, x2: 78, y2: 205, stroke: "#1f1b3d", "stroke-width": 9, "stroke-linecap": "round" })),
    (g) => g.append(s("line", { x1: 118, y1: 160, x2: 122, y2: 205, stroke: "#1f1b3d", "stroke-width": 9, "stroke-linecap": "round" }))
];
const KZ = "АӘБВГҒДЕЁЖЗИЙКҚЛМНҢОӨПРСТУҰҮФХҺЦЧШЩЪЫІЬЭЮЯ".split("");
const EN = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
reg("hangman", {
    name: "Роботты құтқар", cat: "game", icon: "robot", w: 560, h: 500,
    data: () => ({}),
    fields: [{ k: "word", label: "Сөз", type: "text", def: "CLASSROOM" }, { k: "hint", label: "Көмек", type: "text", def: "Place where we study" }],
    render(c) {
        const word = (c.d.word || "WORD").toUpperCase().trim();
        const latin = /^[A-Z\s]+$/.test(word);
        const letters = latin ? EN : KZ;
        const guessed = new Set();
        let wrong = 0;
        const MAX = ROBOT.length;
        const g = s("g", { transform: "translate(20,24)" });
        const svg = s("svg", { viewBox: "0 0 240 260", style: "width:100%;flex:1;min-height:0" }, g);
        const wd = h("div", "bw-big", { style: "font-size:40px;letter-spacing:6px;min-height:50px;word-break:break-word" });
        const msg = h("div", { style: "text-align:center;font-weight:900;min-height:24px" });
        const kb = h("div", { style: "display:flex;flex-wrap:wrap;gap:4px;justify-content:center" });
        const paint = () => {
            wd.textContent = word.split("").map((ch) => ch === " " ? "  " : guessed.has(ch) ? ch : "_").join(" ");
            g.innerHTML = "";
            const gh = s("g", { opacity: 0.13 });
            ROBOT.forEach((f) => f(gh));
            g.append(gh);
            for (let i = 0; i < wrong; i++) ROBOT[i](g);
            const won = word.split("").every((ch) => ch === " " || guessed.has(ch));
            if (won) BB.t(msg, "Жарайсың! Робот құтқарылды 🎉");
            else if (wrong >= MAX) { msg.textContent = "Робот жиналды... Сөз: " + word; wd.textContent = word; }
            else msg.textContent = c.d.hint ? "Көмек: " + c.d.hint : "";
            kb.querySelectorAll("button").forEach((b) => { b.disabled = won || wrong >= MAX || guessed.has(b.dataset.l); });
        };
        letters.forEach((l) => kb.append(h("button", { type: "button", class: "bw-btn sm", "data-l": l, style: "padding:2px 8px;min-width:30px", onclick: () => { guessed.add(l); if (!word.includes(l)) { wrong++; BB.beep(220, 0.2, "sawtooth"); } else BB.beep(700, 0.1); paint(); } }, l)));
        BB.box(c, "🤖 Роботты құтқар", "#4cc9f0", h("div", { style: "flex:1;display:flex;gap:10px;min-height:0" }, svg, h("div", { style: "flex:1.2;display:flex;flex-direction:column;justify-content:center;gap:10px" }, wd, msg)), kb);
        paint();
    }
});
})();
