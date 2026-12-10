(function () {
"use strict";
const BB = window.BB, h = BB.h, s = BB.s, reg = BB.reg;
const btn = (txt, cls, fn) => h("button", { type: "button", class: "bw-btn " + (cls || ""), onclick: fn }, txt);
const p2 = (n) => String(n).padStart(2, "0");

reg("clocka", {
    name: "Аналог сағат", cat: "time", icon: "clock", w: 340, h: 400,
    data: () => ({ live: true, mins: 600, numbers: true, secs: true }),
    fields: [{ k: "numbers", label: "Сандарды көрсету", type: "check", def: true }, { k: "secs", label: "Секунд тілі", type: "check", def: true }],
    render(c) {
        const d = c.d;
        const svg = s("svg", { viewBox: "0 0 300 300", style: "width:100%;flex:1;min-height:0;touch-action:none" });
        svg.append(s("circle", { cx: 150, cy: 150, r: 142, fill: "#fff", stroke: "#1f1b3d", "stroke-width": 8 }));
        for (let i = 0; i < 60; i++) {
            const a = i * 6 * Math.PI / 180, big = i % 5 === 0, r1 = big ? 120 : 128, r2 = 136;
            svg.append(s("line", { x1: 150 + Math.sin(a) * r1, y1: 150 - Math.cos(a) * r1, x2: 150 + Math.sin(a) * r2, y2: 150 - Math.cos(a) * r2, stroke: "#1f1b3d", "stroke-width": big ? 4 : 1.5 }));
        }
        if (d.numbers) for (let i = 1; i <= 12; i++) { const a = i * 30 * Math.PI / 180; svg.append(s("text", { x: 150 + Math.sin(a) * 100, y: 150 - Math.cos(a) * 100 + 10, "text-anchor": "middle", "font-size": 28, "font-weight": 900, fill: "#1f1b3d", "pointer-events": "none" }, String(i))); }
        const hh = s("line", { x1: 150, y1: 150, x2: 150, y2: 85, stroke: "#1f1b3d", "stroke-width": 11, "stroke-linecap": "round", "data-nodrag": 1 });
        const mm = s("line", { x1: 150, y1: 150, x2: 150, y2: 48, stroke: "#ff6b9d", "stroke-width": 7, "stroke-linecap": "round", "data-nodrag": 1 });
        const ss = s("line", { x1: 150, y1: 165, x2: 150, y2: 40, stroke: "#4cc9f0", "stroke-width": 3, "stroke-linecap": "round", "pointer-events": "none" });
        svg.append(hh, mm, d.secs ? ss : null, s("circle", { cx: 150, cy: 150, r: 9, fill: "#1f1b3d", "pointer-events": "none" }));
        const dig = h("div", "bw-big", { style: "font-size:34px" });
        const now = () => { const t = new Date(); return t.getHours() * 60 + t.getMinutes() + t.getSeconds() / 60; };
        const paint = () => {
            const t = d.live ? now() : d.mins, sec = new Date().getSeconds();
            hh.setAttribute("transform", "rotate(" + ((t % 720) / 720 * 360) + " 150 150)");
            mm.setAttribute("transform", "rotate(" + ((t % 60) * 6) + " 150 150)");
            ss.setAttribute("transform", "rotate(" + (sec * 6) + " 150 150)");
            const T = Math.floor(t);
            dig.textContent = p2(Math.floor(T / 60) % 24) + ":" + p2(T % 60);
        };
        let drag = null;
        const pt = (e) => { const r = svg.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * 300 - 150, y = (e.clientY - r.top) / r.height * 300 - 150; return (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360; };
        const grab = (which) => (e) => { e.preventDefault(); drag = which; if (d.live) { d.mins = now(); d.live = false; } svg.setPointerCapture(e.pointerId); };
        hh.addEventListener("pointerdown", grab("h"));
        mm.addEventListener("pointerdown", grab("m"));
        svg.addEventListener("pointermove", (e) => {
            if (!drag) return;
            const a = pt(e);
            if (drag === "h") d.mins = Math.floor(d.mins / 720) * 720 + a / 360 * 720;
            else { const hr = Math.floor((d.mins % 720) / 60); d.mins = Math.floor(d.mins / 720) * 720 + hr * 60 + a / 6; }
            paint();
        });
        const end = () => { if (drag) { drag = null; c.save(); } };
        svg.addEventListener("pointerup", end);
        svg.addEventListener("pointercancel", end);
        BB.box(c, null, null, svg, dig, h("div", "bw-row", { style: "justify-content:center" }, btn("Нақты уақыт", "sm g", () => { d.live = true; c.save(); paint(); }), btn("+1 сағат", "sm", () => { if (d.live) { d.mins = now(); d.live = false; } d.mins += 60; paint(); c.save(); })));
        paint();
        c.interval(paint, 1000);
    }
});

reg("clockd", {
    name: "Цифрлы сағат", cat: "time", icon: "clock", w: 340, h: 170,
    data: () => ({ h24: true, secs: true, date: true }),
    fields: [{ k: "h24", label: "24 сағаттық", type: "check", def: true }, { k: "secs", label: "Секунд", type: "check", def: true }, { k: "date", label: "Күні", type: "check", def: true }],
    render(c) {
        const d = c.d;
        const tm = h("div", "bw-big", { style: "font-size:70px;font-variant-numeric:tabular-nums" });
        const dt = h("div", "bw-big", { style: "font-size:18px;opacity:.75" });
        const paint = () => {
            const t = new Date();
            let hr = t.getHours(), suf = "";
            if (!d.h24) { suf = hr >= 12 ? " PM" : " AM"; hr = hr % 12 || 12; }
            tm.textContent = p2(hr) + ":" + p2(t.getMinutes()) + (d.secs ? ":" + p2(t.getSeconds()) : "") + suf;
            dt.textContent = d.date ? ["Жексенбі", "Дүйсенбі", "Сейсенбі", "Сәрсенбі", "Бейсенбі", "Жұма", "Сенбі"][t.getDay()] + ", " + t.getDate() + " " + ["қаңтар", "ақпан", "наурыз", "сәуір", "мамыр", "маусым", "шілде", "тамыз", "қыркүйек", "қазан", "қараша", "желтоқсан"][t.getMonth()] : "";
        };
        BB.box(c, null, null, h("div", { style: "flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;background:#1f1b3d;color:#7ed957;border-radius:12px" }, tm, h("div", { style: "color:#fff" }, dt)));
        paint();
        c.interval(paint, 500);
    }
});

reg("stopwatch", {
    name: "Секундомер", cat: "time", icon: "stopwatch", w: 360, h: 380,
    data: () => ({}),
    render(c) {
        let t0 = 0, acc = 0, run = false;
        const laps = [];
        const disp = h("div", "bw-big", { style: "font-size:64px;font-variant-numeric:tabular-nums;padding:6px 0" });
        const list = h("div", "bw-list bw-grow", { style: "font-size:15px" });
        const el = () => acc + (run ? performance.now() - t0 : 0);
        const fmt = (ms) => p2(Math.floor(ms / 60000)) + ":" + p2(Math.floor(ms / 1000) % 60) + "." + p2(Math.floor(ms / 10) % 100);
        const go = btn("▶ Бастау", "g", () => { if (run) { acc += performance.now() - t0; run = false; BB.t(go, "▶ Жалғастыру"); } else { t0 = performance.now(); run = true; BB.t(go, "⏸ Тоқтату"); } });
        BB.box(c, "⏱️ Секундомер", "#ffd93d", disp, h("div", "bw-row", { style: "justify-content:center" }, go, btn("🏁 Айналым", "sm", () => { if (!run && !acc) return; laps.unshift(el()); list.prepend(h("div", "", (laps.length) + ". " + fmt(laps[0]))); }), btn("↺", "r sm", () => { run = false; acc = 0; laps.length = 0; list.innerHTML = ""; BB.t(go, "▶ Бастау"); disp.textContent = fmt(0); })), list);
        disp.textContent = fmt(0);
        c.interval(() => { if (run) disp.textContent = fmt(el()); }, 40);
    }
});

reg("timer", {
    name: "Таймер", cat: "time", icon: "hourglass-half", w: 360, h: 400,
    data: () => ({ min: 5, sec: 0, sound: true }),
    fields: [{ k: "min", label: "Минут", type: "num", min: 0, max: 180, def: 5 }, { k: "sec", label: "Секунд", type: "num", min: 0, max: 59, def: 0 }, { k: "sound", label: "Дыбыс", type: "check", def: true }],
    render(c) {
        const d = c.d, total = Math.max(1, d.min * 60 + d.sec);
        let left = total, run = false, last = 0;
        const R = 110, C = 2 * Math.PI * R;
        const ring = s("circle", { cx: 130, cy: 130, r: R, fill: "none", stroke: "#4cc9f0", "stroke-width": 20, "stroke-linecap": "round", transform: "rotate(-90 130 130)", "stroke-dasharray": C, "stroke-dashoffset": 0 });
        const tx = s("text", { x: 130, y: 148, "text-anchor": "middle", "font-size": 58, "font-weight": 900, fill: "#1f1b3d" });
        const svg = s("svg", { viewBox: "0 0 260 260", style: "width:100%;flex:1;min-height:0" }, s("circle", { cx: 130, cy: 130, r: R, fill: "#fff", stroke: "#e5e5e5", "stroke-width": 20 }), ring, tx);
        const paint = () => {
            tx.textContent = BB.fmtTime(Math.ceil(left));
            ring.setAttribute("stroke-dashoffset", C * (1 - left / total));
            ring.setAttribute("stroke", left <= 10 && run ? "#ff6b9d" : "#4cc9f0");
        };
        const go = btn("▶ Бастау", "g", () => {
            if (left <= 0) left = total;
            run = !run;
            last = performance.now();
            BB.t(go, run ? "⏸ Үзіліс" : "▶ Бастау");
        });
        const pre = h("div", "bw-row", { style: "justify-content:center" }, [1, 3, 5, 10].map((m) => btn(m + "м", "sm", () => { d.min = m; d.sec = 0; c.save(); c.refresh(); })));
        c.interval(() => {
            if (!run) return;
            const n = performance.now();
            left -= (n - last) / 1000;
            last = n;
            if (left <= 0) { left = 0; run = false; BB.t(go, "▶ Бастау"); if (d.sound) BB.alarm(); svg.animate([{ transform: "scale(1)" }, { transform: "scale(1.08)" }, { transform: "scale(1)" }], { duration: 500, iterations: 4 }); }
            paint();
        }, 100);
        BB.box(c, null, null, svg, h("div", "bw-row", { style: "justify-content:center" }, go, btn("↺", "r sm", () => { run = false; left = total; BB.t(go, "▶ Бастау"); paint(); }), btn("+1м", "sm", () => { left += 60; paint(); })), pre);
        paint();
    }
});

reg("hourglass", {
    name: "Құм сағат", cat: "time", icon: "hourglass-half", w: 280, h: 420,
    data: () => ({ min: 2 }),
    fields: [{ k: "min", label: "Минут", type: "num", min: 1, max: 60, def: 2 }],
    render(c) {
        const total = c.d.min * 60;
        let t0 = performance.now(), run = true, fin = false;
        const top = s("rect", { x: 40, width: 120, fill: "#ffd93d", "clip-path": "url(#hgT" + c.o.id + ")" });
        const bot = s("rect", { x: 40, width: 120, fill: "#ffd93d", "clip-path": "url(#hgB" + c.o.id + ")" });
        const drip = s("line", { x1: 100, y1: 118, x2: 100, y2: 210, stroke: "#ffd93d", "stroke-width": 3 });
        const defs = s("defs", null, s("clipPath", { id: "hgT" + c.o.id }, s("polygon", { points: "42,22 158,22 104,112 96,112" })), s("clipPath", { id: "hgB" + c.o.id }, s("polygon", { points: "96,118 104,118 158,208 42,208" })));
        const svg = s("svg", { viewBox: "0 0 200 230", style: "width:100%;flex:1;min-height:0" }, defs, top, bot, drip,
            s("path", { d: "M36 14 H164 M36 216 H164 M42 22 L96 112 L96 118 L42 208 M158 22 L104 112 L104 118 L158 208", fill: "none", stroke: "#1f1b3d", "stroke-width": 7, "stroke-linecap": "round", "stroke-linejoin": "round" }));
        const lbl = h("div", "bw-big", { style: "font-size:28px" });
        const paint = () => {
            const e = Math.min(1, (performance.now() - t0) / 1000 / total);
            const th = 90 * (1 - e), bh = 90 * e;
            top.setAttribute("y", 112 - th);
            top.setAttribute("height", th);
            bot.setAttribute("y", 208 - bh);
            bot.setAttribute("height", bh);
            drip.style.opacity = e < 1 && run ? 1 : 0;
            lbl.textContent = BB.fmtTime(total * (1 - e));
            if (e >= 1 && !fin) { fin = true; BB.alarm(); }
        };
        c.interval(paint, 100);
        BB.box(c, null, null, svg, lbl, h("div", "bw-row", { style: "justify-content:center" }, btn("🔄 Аудару", "y", () => { t0 = performance.now(); fin = false; paint(); })));
        paint();
    }
});

reg("daynight", {
    name: "Күн мен түн", cat: "time", icon: "circle-half-stroke", w: 380, h: 320,
    data: () => ({ t: 12 }),
    render(c) {
        const d = c.d;
        const sky = h("div", { style: "flex:1;position:relative;border:3px solid #1f1b3d;border-radius:14px;overflow:hidden;transition:background .4s" });
        const orb = h("div", { style: "position:absolute;width:56px;height:56px;margin:-28px;border-radius:50%;font-size:40px;display:flex;align-items:center;justify-content:center" });
        const ground = h("div", { style: "position:absolute;left:0;right:0;bottom:0;height:22%;background:#2ea44f;border-top:3px solid #1f1b3d" });
        const lab = h("div", "bw-big", { style: "font-size:26px" });
        sky.append(orb, ground);
        const paint = () => {
            const t = d.t, day = t >= 6 && t < 18;
            const k = day ? (t - 6) / 12 : ((t + 6) % 24) / 12;
            const a = Math.PI * k;
            BB.t(orb, day ? "☀️" : "🌙");
            orb.style.left = (50 - Math.cos(a) * 42) + "%";
            orb.style.top = (72 - Math.sin(a) * 58) + "%";
            const dusk = t >= 5 && t < 7 || t >= 17 && t < 19;
            sky.style.background = day ? (dusk ? "linear-gradient(#ff9f1c,#ffd9a8)" : "linear-gradient(#4cc9f0,#bfe9ff)") : (dusk ? "linear-gradient(#5b3fd1,#ff9f1c)" : "linear-gradient(#0d0a24,#2b2750)");
            lab.textContent = p2(Math.floor(t)) + ":" + p2(Math.round((t % 1) * 60) % 60) + (day ? " — күндіз" : " — түн");
        };
        const rg = h("input", { type: "range", min: 0, max: 23.5, step: 0.25, value: d.t, "data-nodrag": 1 });
        rg.addEventListener("input", () => { d.t = Number(rg.value); paint(); });
        rg.addEventListener("change", () => c.save());
        BB.box(c, null, null, sky, rg, lab);
        paint();
    }
});
})();
