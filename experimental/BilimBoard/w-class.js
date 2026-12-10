(function () {
"use strict";
const BB = window.BB, h = BB.h, reg = BB.reg;
const NAMEF = [{ k: "cls", label: "Сынып", type: "cls", def: "" }, { k: "names", label: "Оқушылар (сынып таңдалмаса)", type: "area", rows: 6, def: "" }];
const btn = (txt, cls, fn) => h("button", { type: "button", class: "bw-btn " + (cls || ""), onclick: fn }, txt);

reg("trafficlight", {
    name: "Бағдаршам", cat: "class", icon: "traffic-light", w: 240, h: 440,
    data: () => ({ on: 2, t0: "Тоқтаңыз", t1: "Дайындалыңыз", t2: "Жұмыс істей беріңіз" }),
    fields: [{ k: "t0", label: "Қызыл мәтіні", type: "text", def: "Тоқтаңыз" }, { k: "t1", label: "Сары мәтіні", type: "text", def: "Дайындалыңыз" }, { k: "t2", label: "Жасыл мәтіні", type: "text", def: "Жұмыс істей беріңіз" }],
    render(c) {
        const d = c.d;
        const COL = [["#ff3b3b", "#5a1a1a"], ["#ffd93d", "#5a4a14"], ["#3ddc6b", "#14421f"]];
        const lbl = h("div", "bw-big", { style: "font-size:20px;min-height:48px;display:flex;align-items:center;justify-content:center" }, d["t" + d.on]);
        const lights = COL.map((cl, i) => h("div", { class: "wtl", "data-i": i, style: "width:96px;height:96px;border-radius:50%;border:4px solid #1f1b3d;cursor:pointer;transition:background-color .25s,box-shadow .25s,transform .2s;background:" + (d.on === i ? cl[0] : cl[1]) + ";box-shadow:" + (d.on === i ? "0 0 36px " + cl[0] : "none") }));
        lights.forEach((l, i) => l.addEventListener("click", () => { d.on = i; c.save(); c.refresh(); }));
        BB.box(c, null, null, h("div", { style: "flex:1;display:flex;flex-direction:column;align-items:center;justify-content:space-around;background:#2b2750;border-radius:16px;padding:10px" }, lights), lbl);
    }
});

reg("voicemeter", {
    name: "Шу өлшегіш", cat: "class", icon: "microphone", w: 380, h: 300,
    data: () => ({ th: 55 }),
    fields: [{ k: "th", label: "Шу шегі (0-100)", type: "num", min: 5, max: 100, def: 55 }],
    render(c) {
        const d = c.d;
        const bar = h("div", { style: "height:100%;width:0%;background:#7ed957;transition:background-color .2s" });
        const mark = h("div", { style: "position:absolute;top:-4px;bottom:-4px;width:5px;background:#1f1b3d;left:" + d.th + "%" });
        const gauge = h("div", { style: "position:relative;height:46px;border:3px solid #1f1b3d;border-radius:14px;background:#f3f3f3;overflow:visible" }, h("div", { style: "position:absolute;inset:0;overflow:hidden;border-radius:10px" }, bar), mark);
        const msg = h("div", "bw-big", { style: "font-size:32px;flex:1;display:flex;align-items:center;justify-content:center;text-align:center" }, "Микрофонды қосыңыз");
        const go = btn("🎤 Қосу", "g", async () => {
            if (stream) { stop(); return; }
            try {
                stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                const AC = window.AudioContext || window.webkitAudioContext;
                ctx = new AC();
                const src = ctx.createMediaStreamSource(stream);
                an = ctx.createAnalyser();
                an.fftSize = 512;
                src.connect(an);
                go.textContent = "■ Тоқтату";
                const buf = new Uint8Array(an.fftSize);
                let sm = 0;
                c.interval(() => {
                    an.getByteTimeDomainData(buf);
                    let sum = 0;
                    for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
                    const lv = Math.min(100, Math.sqrt(sum / buf.length) * 320);
                    sm = sm * 0.7 + lv * 0.3;
                    bar.style.width = sm + "%";
                    const over = sm > d.th;
                    bar.style.background = over ? "#ff3b3b" : sm > d.th * 0.7 ? "#ffd93d" : "#7ed957";
                    BB.t(msg, over ? "Тым қатты! 🤫" : sm > d.th * 0.7 ? "Сәл қатты 😬" : "Тамаша 👍");
                    msg.style.color = over ? "#e5254d" : "#1f1b3d";
                }, 80);
            } catch (e) { msg.textContent = "Микрофонға рұқсат берілмеді"; stream = null; }
        });
        let stream = null, ctx = null, an = null;
        const stop = () => { if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; } if (ctx) { try { ctx.close(); } catch (e) {} ctx = null; } };
        c.onClean(stop);
        BB.box(c, "🎤 Шу деңгейі", "#4cc9f0", gauge, msg, h("div", "bw-row", go));
    }
});

const STAT = [["", "#f3f3f3", "·"], ["p", "#7ed957", "✓"], ["a", "#ff6b9d", "✗"], ["l", "#ffd93d", "⏰"]];
reg("attendance", {
    name: "Қатысу", cat: "class", icon: "circle-check", w: 460, h: 440,
    data: () => ({ st: {} }),
    fields: NAMEF,
    render(c) {
        const d = c.d, names = c.names();
        const cnt = h("div", "bw-row", { style: "font-size:15px" });
        const sum = () => { const n = { p: 0, a: 0, l: 0 }; names.forEach((x) => { if (n[d.st[x]] != null) n[d.st[x]]++; }); BB.t(cnt, "✓ " + n.p + "   ✗ " + n.a + "   ⏰ " + n.l + "   / " + names.length); };
        const list = h("div", "bw-list bw-grow", { style: "display:grid;grid-template-columns:1fr 1fr;gap:6px;align-content:start" });
        names.forEach((nm) => {
            const row = h("div", { style: "display:flex;align-items:center;gap:6px;border:3px solid #1f1b3d;border-radius:10px;padding:4px 8px;cursor:pointer;font-size:15px;overflow:hidden" }, h("span", { style: "width:24px;text-align:center;font-weight:900" }), h("span", { style: "white-space:nowrap;overflow:hidden;text-overflow:ellipsis" }, nm));
            const paint = () => { const s = STAT.find((x) => x[0] === (d.st[nm] || "")); row.style.background = s[1]; BB.t(row.firstChild, s[2]); };
            row.addEventListener("click", () => { const i = STAT.findIndex((x) => x[0] === (d.st[nm] || "")); d.st[nm] = STAT[(i + 1) % STAT.length][0]; paint(); sum(); c.save(); });
            paint();
            list.append(row);
        });
        sum();
        BB.box(c, "✅ Қатысу", "#7ed957", cnt, list, h("div", "bw-row", btn("Барлығы келді", "g sm", () => { names.forEach((x) => { d.st[x] = "p"; }); c.save(); c.refresh(); }), btn("Тазалау", "sm", () => { d.st = {}; c.save(); c.refresh(); })));
    }
});

reg("seating", {
    name: "Отыру схемасы", cat: "class", icon: "chair", w: 680, h: 460,
    data: () => ({ seats: [] }),
    fields: [{ k: "rows", label: "Қатар саны", type: "num", min: 1, max: 8, def: 4 }, { k: "cols", label: "Баған саны", type: "num", min: 1, max: 10, def: 5 }].concat(NAMEF),
    render(c) {
        const d = c.d, n = d.rows * d.cols;
        const names = c.names();
        if (d.seats.length !== n) { d.seats = Array.from({ length: n }, (_, i) => names[i] || ""); }
        let pick = -1;
        const grid = h("div", { style: "flex:1;display:grid;gap:8px;grid-template-columns:repeat(" + d.cols + ",1fr);grid-template-rows:repeat(" + d.rows + ",1fr);min-height:0" });
        const draw = () => {
            grid.innerHTML = "";
            d.seats.forEach((nm, i) => {
                const cell = h("div", { style: "border:3px solid #1f1b3d;border-radius:12px;display:flex;align-items:center;justify-content:center;text-align:center;padding:4px;font-size:15px;cursor:pointer;word-break:break-word;background:" + (i === pick ? "#ffd93d" : nm ? "#bfe9ff" : "#f3f3f3") }, nm || "—");
                cell.addEventListener("click", () => {
                    if (pick < 0) { pick = i; draw(); return; }
                    if (pick !== i) { const t = d.seats[pick]; d.seats[pick] = d.seats[i]; d.seats[i] = t; c.save(); }
                    pick = -1;
                    draw();
                });
                grid.append(cell);
            });
        };
        draw();
        BB.box(c, "🪑 Отыру схемасы", "#bfe9ff", h("div", { style: "text-align:center;background:#1f1b3d;color:#fff;border-radius:8px;padding:2px;font-size:13px" }, "ТАҚТА"), grid,
            h("div", "bw-row", btn("🔀 Араластыру", "y sm", () => { const arr = BB.shuffle(names); d.seats = Array.from({ length: n }, (_, i) => arr[i] || ""); c.save(); pick = -1; draw(); }), btn("Реттеу", "sm", () => { d.seats = Array.from({ length: n }, (_, i) => names[i] || ""); c.save(); pick = -1; draw(); }), btn("Тазалау", "sm", () => { d.seats = Array(n).fill(""); c.save(); pick = -1; draw(); })));
    }
});

reg("namepicker", {
    name: "Оқушы таңдау", cat: "class", icon: "bullseye", w: 460, h: 340,
    data: () => ({ used: [], remove: true }),
    fields: NAMEF.concat([{ k: "remove", label: "Таңдалғанды қайталамау", type: "check", def: true }]),
    render(c) {
        const d = c.d, names = c.names();
        const out = h("div", "bw-big", { style: "flex:1;display:flex;align-items:center;justify-content:center;font-size:54px;word-break:break-word;border:3px dashed #1f1b3d;border-radius:16px;padding:8px" }, "?");
        const info = h("div", { style: "font-size:13px;opacity:.7;text-align:center" });
        const left = () => d.remove ? names.filter((x) => !d.used.includes(x)) : names;
        const upd = () => { info.textContent = "Қалды: " + left().length + " / " + names.length; };
        let busy = false;
        const pickBtn = btn("🎯 Таңдау", "g", () => {
            if (busy) return;
            let pool = left();
            if (!pool.length) { d.used = []; pool = names; }
            const win = pool[BB.rnd(0, pool.length - 1)];
            busy = true;
            out.style.color = "#1f1b3d";
            let n = 0;
            const tick = () => {
                n++;
                if (n > 22) { out.textContent = win; out.style.color = "#e5254d"; if (d.remove) d.used.push(win); c.save(); upd(); busy = false; BB.beep(660, 0.25); return; }
                out.textContent = names[BB.rnd(0, names.length - 1)];
                c.timeout(tick, 50 + n * 9);
            };
            tick();
        });
        BB.box(c, "🎯 Кім жауап береді?", "#ffd93d", out, info, h("div", "bw-row", pickBtn, btn("Қайта бастау", "sm", () => { d.used = []; c.save(); out.textContent = "?"; upd(); })));
        upd();
    }
});

reg("buddies", {
    name: "Жұп таңдау", cat: "class", icon: "user-group", w: 460, h: 420,
    data: () => ({ pairs: [] }),
    fields: NAMEF,
    render(c) {
        const d = c.d, names = c.names();
        const list = h("div", "bw-list bw-grow", { style: "display:grid;grid-template-columns:1fr 1fr;gap:6px;align-content:start" });
        const draw = () => {
            list.innerHTML = "";
            if (!d.pairs.length) list.append(h("div", { class: "bb-hint", style: "grid-column:1/-1" }, "Жұптау батырмасын басыңыз"));
            d.pairs.forEach((p, i) => list.append(h("div", { style: "border:3px solid #1f1b3d;border-radius:10px;padding:6px 10px;font-size:15px;background:" + BB.COLORS[i % 6] }, h("b", "", (i + 1) + ". "), p.join(" + "))));
        };
        BB.box(c, "👭 Жұптар", "#ff6b9d", list, h("div", "bw-row", btn("🔀 Жұптау", "y", () => {
            const a = BB.shuffle(names), p = [];
            for (let i = 0; i < a.length; i += 2) { if (a.length - i === 3) { p.push(a.slice(i)); break; } p.push(a.slice(i, i + 2)); }
            d.pairs = p;
            c.save();
            draw();
        })));
        draw();
    }
});

reg("groupmaker", {
    name: "Топ жасау", cat: "class", icon: "users", w: 440, h: 460,
    data: () => ({ groups: [] }),
    fields: [{ k: "mode", label: "Тәсілі", type: "select", def: "count", opts: [["count", "Топ санымен"], ["size", "Топ мөлшерімен"]] }, { k: "n", label: "Саны", type: "num", min: 1, max: 30, def: 4 }].concat(NAMEF),
    render(c) {
        const d = c.d, names = c.names();
        const box = h("div", "bw-list bw-grow", { style: "display:grid;grid-template-columns:1fr 1fr;gap:8px;align-content:start" });
        const draw = () => {
            box.innerHTML = "";
            if (!d.groups.length) box.append(h("div", { class: "bb-hint", style: "grid-column:1/-1" }, "Топтастыру батырмасын басыңыз"));
            d.groups.forEach((g, i) => box.append(h("div", { style: "border:3px solid #1f1b3d;border-radius:12px;padding:6px 10px;background:" + BB.COLORS[i % 6] + ";font-size:14px" }, h("b", "", "Топ " + (i + 1)), g.map((x) => h("div", "", x)))));
        };
        BB.box(c, "👥 Топтар", "#9b5de5", box, h("div", "bw-row", btn("🔀 Топтастыру", "y", () => {
            const a = BB.shuffle(names);
            const k = d.mode === "size" ? Math.max(1, Math.ceil(a.length / d.n)) : Math.min(d.n, a.length);
            const gs = Array.from({ length: k }, () => []);
            a.forEach((x, i) => gs[i % k].push(x));
            d.groups = gs;
            c.save();
            draw();
        })));
        draw();
    }
});

reg("activity", {
    name: "Тапсырмалар кестесі", cat: "class", icon: "clipboard-list", w: 480, h: 440,
    data: () => ({ steps: "Жылы сөйлесу | 3\nЖаңа тақырып | 10\nЖұппен жұмыс | 8\nҚорытынды | 4" }),
    fields: [{ k: "steps", label: "Әр жолға: Атауы | минут", type: "area", rows: 7, def: "" }],
    render(c) {
        const steps = c.d.steps.split("\n").map((l) => { const p = l.split("|"); return { n: p[0].trim(), m: Math.max(0.1, Number(p[1]) || 1) }; }).filter((x) => x.n);
        let i = 0, left = steps.length ? steps[0].m * 60 : 0, run = false;
        const big = h("div", "bw-big", { style: "font-size:30px;word-break:break-word" });
        const tm = h("div", "bw-big", { style: "font-size:78px" });
        const list = h("div", "bw-list", { style: "max-height:130px" });
        const paint = () => {
            if (!steps.length) { big.textContent = "Қадамдар жоқ"; return; }
            big.textContent = steps[i].n;
            tm.textContent = BB.fmtTime(left);
            list.innerHTML = "";
            steps.forEach((s, k) => list.append(h("div", { style: "font-size:14px;padding:3px 8px;border-radius:8px;border:2px solid #1f1b3d;background:" + (k === i ? "#ffd93d" : k < i ? "#c9f2b8" : "#fff") }, (k < i ? "✓ " : "") + s.n + " — " + s.m + " мин")));
        };
        const set = (k) => { i = Math.max(0, Math.min(steps.length - 1, k)); left = steps[i].m * 60; paint(); };
        c.interval(() => { if (!run || !steps.length) return; left--; if (left <= 0) { BB.alarm(); if (i < steps.length - 1) set(i + 1); else { run = false; left = 0; BB.t(go, "▶ Бастау"); } } paint(); }, 1000);
        const go = btn("▶ Бастау", "g", () => { run = !run; BB.t(go, run ? "⏸ Үзіліс" : "▶ Бастау"); });
        BB.box(c, "📋 Тапсырмалар", "#4cc9f0", big, tm, list, h("div", "bw-row", btn("◀", "sm", () => set(i - 1)), go, btn("▷", "sm", () => set(i + 1))));
        paint();
    }
});

const MODES = [["🤫", "Үнсіз жұмыс", "#bfe9ff"], ["🧍", "Жеке жұмыс", "#ffd93d"], ["🗣️", "Жұппен жұмыс", "#c9f2b8"], ["👥", "Топпен жұмыс", "#ffd1e1"], ["✋", "Қол көтеріңіз", "#d9ccff"], ["👂", "Тыңдаймыз", "#ffd9a8"]];
reg("instruction", {
    name: "Жұмыс түрі", cat: "class", icon: "compass", w: 360, h: 400,
    data: () => ({ mode: 0 }),
    render(c) {
        const d = c.d, m = MODES[d.mode];
        const grid = h("div", { style: "display:grid;grid-template-columns:repeat(6,1fr);gap:4px" }, MODES.map((x, i) => h("button", { type: "button", class: "bw-btn sm", style: "padding:2px;font-size:20px;background:" + (i === d.mode ? "#ffd93d" : "#fff"), onclick: () => { d.mode = i; c.save(); c.refresh(); } }, x[0])));
        BB.box(c, null, null, h("div", { style: "flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;border:3px solid #1f1b3d;border-radius:18px;background:" + m[2] }, h("div", { style: "font-size:130px;line-height:1.1" }, m[0]), h("div", "bw-big", { style: "font-size:30px;margin-top:8px" }, m[1])), grid);
    }
});

const MN = ["Қаңтар", "Ақпан", "Наурыз", "Сәуір", "Мамыр", "Маусым", "Шілде", "Тамыз", "Қыркүйек", "Қазан", "Қараша", "Желтоқсан"];
const WD = ["Дс", "Сс", "Ср", "Бс", "Жм", "Сб", "Жс"];
reg("calendar", {
    name: "Күнтізбе", cat: "class", icon: "calendar-days", w: 360, h: 360,
    data: () => ({}),
    render(c) {
        const now = new Date();
        let y = now.getFullYear(), m = now.getMonth(), sel = now.getDate(), selM = m, selY = y;
        const head = h("div", "bw-big", { style: "font-size:22px;flex:1" });
        const grid = h("div", { style: "display:grid;grid-template-columns:repeat(7,1fr);gap:4px;flex:1" });
        const draw = () => {
            head.textContent = MN[m] + " " + y;
            grid.innerHTML = "";
            WD.forEach((w) => grid.append(h("div", { style: "text-align:center;font-weight:900;font-size:13px;opacity:.7" }, w)));
            const first = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
            for (let i = 0; i < first; i++) grid.append(h("div"));
            for (let dd = 1; dd <= days; dd++) {
                const today = dd === now.getDate() && m === now.getMonth() && y === now.getFullYear();
                const on = dd === sel && m === selM && y === selY;
                grid.append(h("div", { style: "display:flex;align-items:center;justify-content:center;border-radius:10px;font-size:16px;cursor:pointer;border:3px solid " + (today ? "#1f1b3d" : "transparent") + ";background:" + (on ? "#ff6b9d" : today ? "#ffd93d" : "transparent"), onclick: () => { sel = dd; selM = m; selY = y; draw(); } }, String(dd)));
            }
        };
        const nav = (v) => { m += v; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } draw(); };
        BB.box(c, null, null, h("div", "bw-row", btn("◀", "sm", () => nav(-1)), head, btn("▷", "sm", () => nav(1))), grid);
        draw();
    }
});

reg("stars", {
    name: "Мадақтау жұлдыздары", cat: "class", icon: "star", w: 520, h: 420,
    data: () => ({ pts: {} }),
    fields: NAMEF,
    render(c) {
        const d = c.d, names = c.names();
        const grid = h("div", "bw-list bw-grow", { style: "display:grid;grid-template-columns:1fr 1fr;gap:6px;align-content:start" });
        names.forEach((nm) => {
            const v = h("b", { style: "min-width:26px;text-align:center" }, String(d.pts[nm] || 0));
            const up = (k) => { d.pts[nm] = Math.max(0, (d.pts[nm] || 0) + k); v.textContent = d.pts[nm]; c.save(); };
            grid.append(h("div", { style: "display:flex;align-items:center;gap:6px;border:3px solid #1f1b3d;border-radius:10px;padding:3px 8px;font-size:15px" }, h("span", { style: "flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" }, nm), h("button", { type: "button", class: "bw-btn sm", style: "padding:0 8px", onclick: () => up(-1) }, "−"), "⭐", v, h("button", { type: "button", class: "bw-btn sm g", style: "padding:0 8px", onclick: () => up(1) }, "+")));
        });
        BB.box(c, "⭐ Мадақтау", "#ffd93d", grid, h("div", "bw-row", btn("Нөлдеу", "sm", () => { d.pts = {}; c.save(); c.refresh(); })));
    }
});
})();
