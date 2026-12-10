(function () {
"use strict";
const BB = window.BB, h = BB.h, s = BB.s, reg = BB.reg;

BB.box = (c, title, color, ...kids) => {
    const plain = typeof title === "string" ? title.replace(/^(:[a-z0-9-]+:|[^\p{L}\p{N}])+\s*/u, "") : title;
    const ic = title && c.o && BB.tico && BB.SVG[c.o.type] ? BB.tico(c.o.type, "bb-hd") : null;
    const root = h("div", "bw", title ? h("div", "bw-head", { style: "background:" + (color || "#ffd93d") }, ic, ic ? plain : title) : null, h("div", "bw-body", ...kids));
    c.el.append(root);
    return root.querySelector(".bw-body");
};
BB.barBtn = (bar, icon, title, fn) => { const b = h("button", { type: "button", class: "bb-ib", title, onclick: fn }, h("i", "fas fa-" + icon)); bar.append(b); return b; };
const NOCOL = "repeating-conic-gradient(#ccc 0 25%,#fff 0 50%) 50%/10px 10px";
BB.barSw = (bar, list, cur, fn, none, label) => {
    let val = cur || "";
    const dot = h("span", "bb-cdot");
    const paint = () => { dot.style.background = val || NOCOL; };
    paint();
    const btn = h("button", { type: "button", class: "bb-tb bb-cbtn", title: label || "Түс" }, h("span", "", (label || "Түс") + ":"), dot);
    btn.addEventListener("click", () => {
        const set = (v) => { val = v; fn(v); paint(); BB.closePop(); };
        const all = none ? [""].concat(list) : list;
        const grid = h("div", "bb-swatches", all.map((c) => h("button", { type: "button", class: "bb-sw" + (c === val ? " on" : ""), title: c || "Түссіз", style: "background:" + (c || NOCOL), onclick: () => set(c) })));
        const inp = h("input", { type: "color", value: /^#[0-9a-f]{6}$/i.test(val) ? val : "#ffffff" });
        inp.addEventListener("change", () => set(inp.value));
        BB.pop(btn, h("div", "bb-bgpop", h("div", "bb-pop-title", label || "Түс"), grid, h("label", "bb-field bb-fld-row", h("span", "", "Басқа түс"), inp)), "bb-pop-col");
    });
    bar.append(btn);
};
BB.css(".bb-bsw{display:inline-flex;gap:4px;align-items:center}");

const youtube = (u) => {
    const m = String(u).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
    return m ? m[1] : null;
};
BB.youtube = youtube;
const safeUrl = (u) => { u = String(u || "").trim(); if (!u) return ""; if (!/^https?:\/\//i.test(u)) u = "https://" + u; try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ""; } catch (e) { return ""; } };
BB.safeUrl = safeUrl;

const phSync = (t) => { if (t.textContent.length) t.removeAttribute("data-e"); else t.setAttribute("data-e", "1"); };
BB.css(".wt{width:100%;height:100%;padding:12px 16px;outline:none;white-space:pre-wrap;word-break:break-word;overflow:auto;border-radius:10px;line-height:1.25;cursor:text}.wt[data-e]::before{content:attr(data-ph);opacity:.4;pointer-events:none}");
reg("text", {
    name: "Мәтін", cat: "lesson", icon: "font", w: 420, h: 140, fluid: true, min: [80, 40],
    data: () => ({ text: "Мәтін жазыңыз", size: 40, bold: false, color: "#1f1b3d", align: "left", fill: "" }),
    render(c) {
        const d = c.d;
        const t = h("div", { class: "wt", "data-ph": "Мәтін...", contenteditable: c.present() ? false : "true", spellcheck: "false" });
        t.textContent = d.text || "";
        t.style.cssText = "font-size:" + d.size + "px;font-weight:" + (d.bold ? 900 : 600) + ";color:" + d.color + ";text-align:" + d.align + ";background:" + (d.fill || "transparent");
        phSync(t);
        ["input", "compositionstart", "compositionupdate", "compositionend", "keyup"].forEach((ev) => t.addEventListener(ev, () => phSync(t)));
        t.addEventListener("input", () => { d.text = t.innerText.replace(/\n$/, ""); c.save(); });
        t.addEventListener("paste", (e) => { e.preventDefault(); const tx = (e.clipboardData || window.clipboardData).getData("text/plain"); document.execCommand("insertText", false, tx); });
        c.el.append(t);
    },
    bar(c, bar) {
        const d = c.d;
        const lab = h("b", { class: "bb-sz" }, String(d.size));
        BB.barBtn(bar, "minus", "Кішірейту", () => { d.size = Math.max(10, d.size - 4); lab.textContent = d.size; c.save(); c.refresh(); });
        bar.append(lab);
        BB.barBtn(bar, "plus", "Үлкейту", () => { d.size = Math.min(240, d.size + 4); lab.textContent = d.size; c.save(); c.refresh(); });
        BB.barBtn(bar, "bold", "Жуан", () => { d.bold = !d.bold; c.save(); c.refresh(); });
        BB.barBtn(bar, "align-left", "Солға", () => { d.align = "left"; c.save(); c.refresh(); });
        BB.barBtn(bar, "align-center", "Ортаға", () => { d.align = "center"; c.save(); c.refresh(); });
        BB.barBtn(bar, "align-right", "Оңға", () => { d.align = "right"; c.save(); c.refresh(); });
        BB.barSw(bar, BB.COLORS, d.color, (v) => { d.color = v; c.save(); c.refresh(); }, false, "Түс");
        BB.barSw(bar, BB.COLORS.slice(0, 6), d.fill, (v) => { d.fill = v; c.save(); c.refresh(); }, true, "Фон");
    }
});

const NOTE = ["#fff0a8", "#c9f2b8", "#ffd1e1", "#bfe9ff", "#d9ccff", "#ffd9a8"];
reg("sticky", {
    name: "Жазба қағаз", cat: "lesson", icon: "note-sticky", w: 260, h: 240, fluid: true, min: [100, 90],
    data: () => ({ text: "", color: "#fff0a8" }),
    render(c) {
        const d = c.d;
        const t = h("div", { class: "wt", "data-ph": "Жазыңыз...", contenteditable: c.present() ? false : "true", spellcheck: "false", style: "font-size:24px;font-weight:700;color:#1f1b3d;background:" + d.color + ";border:3px solid #1f1b3d;border-radius:6px;box-shadow:4px 5px 0 rgba(31,27,61,.35);padding:14px" });
        t.textContent = d.text;
        phSync(t);
        ["input", "compositionstart", "compositionupdate", "compositionend", "keyup"].forEach((ev) => t.addEventListener(ev, () => phSync(t)));
        t.addEventListener("input", () => { d.text = t.innerText.replace(/\n$/, ""); c.save(); });
        t.addEventListener("paste", (e) => { e.preventDefault(); document.execCommand("insertText", false, (e.clipboardData || window.clipboardData).getData("text/plain")); });
        c.el.append(t);
    },
    bar(c, bar) { BB.barSw(bar, NOTE, c.d.color, (v) => { c.d.color = v; c.save(); c.refresh(); }, false, "Түс"); }
});

reg("image", {
    name: "Сурет", cat: "lesson", icon: "image", w: 420, h: 300, fluid: true, min: [60, 60],
    data: () => ({ src: "", fit: "contain", url: "" }),
    render(c) {
        const d = c.d;
        if (!d.src) {
            c.el.append(h("div", "bw bw-center", { style: "flex-direction:column;gap:10px;border-style:dashed;box-shadow:none;background:rgba(255,255,255,.7)" },
                h("div", { style: "font-size:46px" }, "🖼️"),
                h("button", { type: "button", class: "bw-btn y", onclick: () => BB.pickImage(1400, (src, w, hh) => { d.src = src; const k = Math.min(1, 700 / Math.max(w, hh)); c.o.w = Math.round(w * k); c.o.h = Math.round(hh * k); BB.commit(); BB.renderAll(); }) }, "Сурет таңдау"),
                h("div", { style: "display:flex;gap:6px" }, h("input", { class: "bw-in", placeholder: "https://... сурет сілтемесі", style: "width:210px" }), h("button", { type: "button", class: "bw-btn sm", onclick: () => { const u = BB.safeUrl(c.el.querySelector("input").value); if (u) { d.src = u; c.save(); c.refresh(); } } }, "Қою"))
            ));
            return;
        }
        const img = h("img", { src: d.src, draggable: false, alt: "", style: "width:100%;height:100%;object-fit:" + d.fit + ";display:block;pointer-events:none;border-radius:8px" });
        c.el.append(img);
    },
    bar(c, bar) {
        BB.barBtn(bar, "image", "Басқа сурет", () => BB.pickImage(1400, (src) => { c.d.src = src; c.save(); c.refresh(); }));
        BB.barBtn(bar, "expand", "Толтыру/Сыйғызу", () => { c.d.fit = c.d.fit === "contain" ? "cover" : "contain"; c.save(); c.refresh(); });
    }
});

const videoEl = (d) => {
    const id = youtube(d.url);
    if (id) return h("iframe", { src: "https://www.youtube-nocookie.com/embed/" + id + "?rel=0", allow: "accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen", allowfullscreen: true, style: "width:100%;height:100%;border:0;border-radius:12px;background:#000" });
    const u = safeUrl(d.url);
    if (u && /\.(mp4|webm|ogg)(\?|$)/i.test(u)) return h("video", { src: u, controls: true, style: "width:100%;height:100%;border-radius:12px;background:#000" });
    return null;
};
const urlForm = (c, ph, ico) => {
    const inp = h("input", { class: "bw-in", placeholder: ph, style: "width:100%" });
    return h("div", "bw bw-center", { style: "flex-direction:column;gap:10px;padding:16px" }, h("div", { style: "width:78px;height:78px;border-radius:50%;background:#ffd93d;border:4px solid #1f1b3d;display:flex;align-items:center;justify-content:center;font-size:34px" }, ico), inp, h("button", { type: "button", class: "bw-btn y", onclick: () => { c.d.url = inp.value.trim(); c.save(); c.refresh(); } }, "Қосу"));
};
reg("video", {
    name: "Бейне", cat: "lesson", icon: "▶️", w: 560, h: 315, fluid: true, min: [200, 120],
    data: () => ({ url: "" }),
    render(c) { const v = videoEl(c.d); c.el.append(v || urlForm(c, "YouTube немесе .mp4 сілтемесі", "▶️")); },
    bar(c, bar) { BB.barBtn(bar, "link", "Сілтемені өзгерту", () => { c.d.url = ""; c.save(); c.refresh(); }); }
});
reg("web", {
    name: "Веб-бет", cat: "lesson", icon: "globe", w: 640, h: 400, fluid: true, min: [200, 120],
    data: () => ({ url: "" }),
    render(c) {
        const u = safeUrl(c.d.url);
        if (u) c.el.append(h("iframe", { src: u, referrerpolicy: "no-referrer", sandbox: "allow-scripts allow-same-origin allow-forms allow-popups", style: "width:100%;height:100%;border:3px solid #1f1b3d;border-radius:12px;background:#fff" }));
        else c.el.append(urlForm(c, "https://...", "🌐"));
    },
    bar(c, bar) { BB.barBtn(bar, "link", "Сілтемені өзгерту", () => { c.d.url = ""; c.save(); c.refresh(); }); }
});

const SHAPES = [["rect", "Төртбұрыш"], ["diamond", "Ромб"], ["pentagon", "Бесбұрыш"], ["hexagon", "Алтыбұрыш"], ["cross", "Қосу"], ["round", "Дөңгелек бұрыш"], ["ellipse", "Эллипс"], ["triangle", "Үшбұрыш"], ["star", "Жұлдыз"], ["line", "Сызық"], ["arrow", "Көрсеткі"], ["heart", "Жүрек"]];
reg("shape", {
    name: "Фигура", cat: "lesson", icon: "shapes", w: 260, h: 200, fluid: true, min: [20, 20],
    data: () => ({ kind: "round", fill: "#4cc9f0", stroke: "#1f1b3d", sw: 5 }),
    render(c) {
        const d = c.d;
        const a = { fill: d.fill || "none", stroke: d.stroke, "stroke-width": d.sw, "vector-effect": "non-scaling-stroke", "stroke-linejoin": "round", "stroke-linecap": "round" };
        let g;
        if (d.kind === "rect") g = s("rect", Object.assign({ x: 2, y: 2, width: 96, height: 96 }, a));
        else if (d.kind === "round") g = s("rect", Object.assign({ x: 2, y: 2, width: 96, height: 96, rx: 14, ry: 14 }, a));
        else if (d.kind === "ellipse") g = s("ellipse", Object.assign({ cx: 50, cy: 50, rx: 48, ry: 48 }, a));
        else if (d.kind === "triangle") g = s("polygon", Object.assign({ points: "50,3 97,97 3,97" }, a));
        else if (d.kind === "diamond") g = s("polygon", Object.assign({ points: "50,2 98,50 50,98 2,50" }, a));
        else if (d.kind === "pentagon") g = s("polygon", Object.assign({ points: "50,3 97,38 79,96 21,96 3,38" }, a));
        else if (d.kind === "hexagon") g = s("polygon", Object.assign({ points: "25,4 75,4 98,50 75,96 25,96 2,50" }, a));
        else if (d.kind === "cross") g = s("polygon", Object.assign({ points: "35,3 65,3 65,35 97,35 97,65 65,65 65,97 35,97 35,65 3,65 3,35 35,35" }, a));
        else if (d.kind === "star") g = s("polygon", Object.assign({ points: "50,3 62,36 97,38 69,59 79,94 50,74 21,94 31,59 3,38 38,36" }, a));
        else if (d.kind === "heart") g = s("path", Object.assign({ d: "M50 92 C10 60 2 40 2 28 C2 12 14 4 28 4 C38 4 46 10 50 18 C54 10 62 4 72 4 C86 4 98 12 98 28 C98 40 90 60 50 92 Z" }, a));
        else if (d.kind === "line") g = s("line", Object.assign({ x1: 3, y1: 50, x2: 97, y2: 50 }, a, { fill: "none" }));
        else g = s("g", null, s("line", Object.assign({ x1: 3, y1: 50, x2: 90, y2: 50 }, a, { fill: "none" })), s("polyline", Object.assign({ points: "70,28 97,50 70,72" }, a, { fill: "none" })));
        c.el.append(s("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", width: "100%", height: "100%", style: "display:block;overflow:visible" }, g));
    },
    bar(c, bar) {
        const sel = h("select", { class: "bw-in", onchange: (e) => { c.d.kind = e.target.value; c.save(); c.refresh(); } }, SHAPES.map((x) => h("option", { value: x[0] }, x[1])));
        sel.value = c.d.kind;
        bar.append(sel);
        BB.barSw(bar, BB.COLORS, c.d.fill, (v) => { c.d.fill = v; c.save(); c.refresh(); }, true, "Түс");
        BB.barSw(bar, BB.COLORS, c.d.stroke, (v) => { c.d.stroke = v; c.save(); c.refresh(); }, false, "Жиек");
        BB.barBtn(bar, "minus", "Жиегі жіңішке", () => { c.d.sw = Math.max(0, c.d.sw - 2); c.save(); c.refresh(); });
        BB.barBtn(bar, "plus", "Жиегі жуан", () => { c.d.sw = Math.min(24, c.d.sw + 2); c.save(); c.refresh(); });
    }
});

reg("cover", {
    name: "Жабын", cat: "lesson", icon: "eye-slash", w: 360, h: 220, fluid: true, min: [60, 40],
    data: () => ({ color: "#9b5de5", label: "Ашу үшін басыңыз" }),
    fields: [{ k: "label", label: "Жазу", type: "text", def: "Ашу үшін басыңыз" }, { k: "color", label: "Түсі", type: "color", def: "#9b5de5" }],
    render(c) {
        const e = h("div", "bw bw-center", { style: "background:" + c.d.color + ";color:#fff;font-size:28px;cursor:pointer;text-align:center;padding:12px;transition:opacity .4s;border-radius:14px" }, c.d.label);
        e.addEventListener("click", () => { e.style.opacity = e.style.opacity === "0.08" ? "1" : "0.08"; });
        c.el.append(e);
    }
});

reg("curtain", {
    name: "Перде", cat: "lesson", icon: "masks-theater", w: 720, h: 420, fluid: true, min: [120, 80],
    data: () => ({ color: "#ff6b9d" }),
    fields: [{ k: "color", label: "Түсі", type: "color", def: "#ff6b9d" }],
    render(c) {
        const mk = (side) => h("div", { style: "position:absolute;top:0;bottom:0;" + side + ":0;width:50%;background:repeating-linear-gradient(90deg," + c.d.color + " 0 26px,rgba(0,0,0,.14) 26px 30px);border:3px solid #1f1b3d;transition:transform .8s cubic-bezier(.22,1,.36,1);cursor:pointer" });
        const l = mk("left"), r = mk("right");
        let open = false;
        const tg = () => { open = !open; l.style.transform = open ? "translateX(-92%)" : ""; r.style.transform = open ? "translateX(92%)" : ""; };
        l.addEventListener("click", tg);
        r.addEventListener("click", tg);
        c.el.append(h("div", { style: "position:absolute;inset:0;overflow:hidden;border-radius:10px" }, l, r));
    }
});

reg("spotlight", {
    name: "Прожектор", cat: "lesson", icon: "lightbulb", w: 1280, h: 720, fluid: true, full: true, through: true, min: [300, 200],
    data: () => ({ x: 640, y: 360, r: 150, dim: 85 }),
    fields: [{ k: "r", label: "Радиус", type: "num", min: 30, max: 600, def: 150 }, { k: "dim", label: "Күңгірттік %", type: "num", min: 10, max: 100, def: 85 }],
    render(c) {
        const d = c.d;
        const lay = h("div", { style: "position:absolute;inset:0;pointer-events:none;border-radius:6px" });
        const hd = h("div", { "data-nodrag": true, style: "position:absolute;width:44px;height:44px;margin:-22px;border-radius:50%;background:#ffd93d;border:3px solid #1f1b3d;pointer-events:auto;cursor:move;display:flex;align-items:center;justify-content:center;font-size:20px", text: "✥" });
        const paint = () => {
            lay.style.background = "radial-gradient(circle at " + d.x + "px " + d.y + "px, transparent " + d.r + "px, rgba(0,0,0," + d.dim / 100 + ") " + (d.r + 3) + "px)";
            hd.style.left = d.x + "px";
            hd.style.top = d.y + "px";
        };
        paint();
        hd.addEventListener("pointerdown", (e) => {
            e.preventDefault();
            const k = c.el.getBoundingClientRect().width / c.el.offsetWidth;
            const sx = e.clientX, sy = e.clientY, ox = d.x, oy = d.y;
            const mv = (ev) => { d.x = Math.round(ox + (ev.clientX - sx) / k); d.y = Math.round(oy + (ev.clientY - sy) / k); paint(); };
            const up = () => { document.removeEventListener("pointermove", mv); document.removeEventListener("pointerup", up); c.save(); };
            document.addEventListener("pointermove", mv);
            document.addEventListener("pointerup", up);
        });
        c.el.style.pointerEvents = "none";
        c.el.append(lay, hd);
    },
    bar(c, bar) {
        BB.barBtn(bar, "minus", "Кішірейту", () => { c.d.r = Math.max(30, c.d.r - 20); c.save(); c.refresh(); });
        BB.barBtn(bar, "plus", "Үлкейту", () => { c.d.r = Math.min(600, c.d.r + 20); c.save(); c.refresh(); });
    }
});

reg("tts", {
    name: "Мәтінді оқу", cat: "lesson", icon: "volume-high", w: 440, h: 340,
    data: () => ({ text: "Hello! Welcome to our lesson.", lang: "en", rate: 1 }),
    render(c) {
        const d = c.d;
        if (!["kk", "en", "ru"].includes(d.lang)) d.lang = String(d.lang || "en").slice(0, 2) === "ru" ? "ru" : String(d.lang || "").slice(0, 2) === "kk" ? "kk" : "en";
        const ta = h("textarea", { class: "bw-in bw-grow", style: "resize:none;font-size:20px" });
        ta.value = d.text;
        ta.addEventListener("input", () => { d.text = ta.value; c.save(); });
        const lang = h("select", { class: "bw-in" }, [["kk", "Қазақша"], ["en", "English"], ["ru", "Русский"]].map((x) => h("option", { value: x[0] }, x[1])));
        lang.value = d.lang;
        lang.addEventListener("change", () => { d.lang = lang.value; c.save(); });
        const rate = h("input", { type: "range", min: 0.5, max: 1.5, step: 0.1, value: d.rate, style: "flex:1" });
        rate.addEventListener("input", () => { d.rate = Number(rate.value); c.save(); });
        const stat = h("div", { style: "font-size:13px;font-weight:800;min-height:18px;opacity:.7" });
        const MSG = { load: "Дауыс дайындалуда... (алғашқыда ұзақтау болады)", play: "Оқылуда...", end: "", fail: "Бұл браузер дыбыс шығаруды қолдамайды" };
        const play = () => { if (!d.text.trim()) return; if (!BB.speak(d.text, d.lang, d.rate, (k) => { stat.textContent = MSG[k] || ""; })) BB.toast(MSG.fail); };
        BB.box(c, "🔊 Мәтінді оқу", "#4cc9f0", ta, h("div", "bw-row", lang, h("span", "", "🐢"), rate, h("span", "", "🐇")), stat,
            h("div", "bw-row", h("button", { type: "button", class: "bw-btn g", onclick: play }, "▶ Оқу"), h("button", { type: "button", class: "bw-btn r", onclick: () => { BB.stopSpeak(); stat.textContent = ""; } }, "■ Тоқтату")));
        c.onClean(() => { BB.stopSpeak(); });
    }
});

BB.css(".wflip{width:100%;height:100%;perspective:900px;cursor:pointer}.wflip-in{position:relative;width:100%;height:100%;transition:transform .6s cubic-bezier(.22,1,.36,1);transform-style:preserve-3d}.wflip.on .wflip-in{transform:rotateY(180deg)}.wflip-f{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:flex;align-items:center;justify-content:center;text-align:center;padding:14px;border:3px solid #1f1b3d;border-radius:18px;box-shadow:4px 4px 0 #1f1b3d;font-weight:900;font-size:34px;color:#1f1b3d;word-break:break-word}.wflip-b{transform:rotateY(180deg)}");
reg("flip", {
    name: "Айналатын карта", cat: "lesson", icon: "clone", w: 360, h: 240,
    data: () => ({ front: "Сұрақ", back: "Жауап", c1: "#ffd93d", c2: "#7ed957" }),
    fields: [{ k: "front", label: "Алдыңғы жағы", type: "area", rows: 2, def: "" }, { k: "back", label: "Артқы жағы", type: "area", rows: 2, def: "" }, { k: "c1", label: "Алдыңғы түс", type: "color", def: "#ffd93d" }, { k: "c2", label: "Артқы түс", type: "color", def: "#7ed957" }],
    render(c) {
        const f = h("div", "wflip", h("div", "wflip-in", h("div", { class: "wflip-f", style: "background:" + c.d.c1 }, c.d.front), h("div", { class: "wflip-f wflip-b", style: "background:" + c.d.c2 }, c.d.back)));
        f.addEventListener("click", () => f.classList.toggle("on"));
        c.el.append(f);
    }
});

reg("scoreboard", {
    name: "Есеп тақтасы", cat: "lesson", icon: "trophy", w: 520, h: 300,
    data: () => ({ teams: 2, names: ["1-команда", "2-команда", "3-команда", "4-команда"], scores: [0, 0, 0, 0] }),
    fields: [{ k: "teams", label: "Команда саны", type: "num", min: 1, max: 4, def: 2 }],
    render(c) {
        const d = c.d;
        const COL = ["#ffd93d", "#4cc9f0", "#ff6b9d", "#7ed957"];
        const row = h("div", { style: "display:flex;gap:10px;flex:1;min-height:0" });
        for (let i = 0; i < d.teams; i++) {
            const nm = h("input", { class: "bw-in", value: d.names[i], style: "width:100%;text-align:center;font-size:18px;background:transparent;border-color:transparent" });
            nm.addEventListener("input", () => { d.names[i] = nm.value; c.save(); });
            const sc = h("div", "bw-big", { style: "font-size:84px;flex:1;display:flex;align-items:center;justify-content:center" }, String(d.scores[i]));
            const up = (v) => { d.scores[i] += v; sc.textContent = d.scores[i]; c.save(); };
            row.append(h("div", { style: "flex:1;display:flex;flex-direction:column;gap:6px;border:3px solid #1f1b3d;border-radius:14px;padding:8px;background:" + COL[i] }, nm, sc, h("div", "bw-row", { style: "justify-content:center" }, h("button", { type: "button", class: "bw-btn r sm", onclick: () => up(-1) }, "−"), h("button", { type: "button", class: "bw-btn g sm", onclick: () => up(1) }, "+"), h("button", { type: "button", class: "bw-btn sm", onclick: () => up(5) }, "+5"))));
        }
        BB.box(c, "🏆 Есеп", "#ffd93d", row, h("div", "bw-row", h("button", { type: "button", class: "bw-btn sm", onclick: () => { d.scores = [0, 0, 0, 0]; c.save(); c.refresh(); } }, "Нөлдеу")));
    }
});

reg("answer", {
    name: "Жауап жақтауы", cat: "lesson", icon: "pen-to-square", w: 420, h: 200, fluid: true, min: [100, 60],
    data: () => ({ label: "Жауабыңыз", color: "#1f1b3d" }),
    fields: [{ k: "label", label: "Жазу", type: "text", def: "Жауабыңыз" }, { k: "color", label: "Түсі", type: "color", def: "#1f1b3d" }],
    render(c) { c.el.append(h("div", { style: "width:100%;height:100%;border:4px dashed " + c.d.color + ";border-radius:18px;color:" + c.d.color + ";font-weight:900;font-size:22px;padding:8px 14px;pointer-events:none" }, c.d.label)); }
});

reg("table", {
    name: "Кесте", cat: "lesson", icon: "▦", w: 560, h: 260, fluid: true, min: [120, 60],
    data: () => ({ cells: [["", "", ""], ["", "", ""], ["", "", ""]], head: true, size: 22 }),
    render(c) {
        const d = c.d;
        const tb = h("table", { style: "width:100%;height:100%;border-collapse:collapse;table-layout:fixed;background:#fff;color:#1f1b3d;font-weight:700" });
        d.cells.forEach((r, ri) => {
            const tr = h("tr");
            r.forEach((v, ci) => {
                const td = h(ri === 0 && d.head ? "th" : "td", { contenteditable: c.present() ? false : "true", style: "border:3px solid #1f1b3d;padding:4px 8px;font-size:" + d.size + "px;word-break:break-word;" + (ri === 0 && d.head ? "background:#ffd93d;" : "") });
                td.textContent = v;
                td.addEventListener("input", () => { d.cells[ri][ci] = td.innerText.replace(/\n$/, ""); c.save(); });
                tr.append(td);
            });
            tb.append(tr);
        });
        c.el.append(tb);
    },
    bar(c, bar) {
        const d = c.d;
        const b = (ic, t, lab, fn) => bar.append(h("button", { type: "button", class: "bb-tb", title: t, onclick: () => { fn(); c.save(); c.refresh(); } }, h("i", "fas fa-" + ic), h("span", "", lab)));
        b("plus", "Жол қосу", "Жол", () => d.cells.push(d.cells[0].map(() => "")));
        b("minus", "Жолды алу", "Жол", () => { if (d.cells.length > 1) d.cells.pop(); });
        b("plus", "Баған қосу", "Баған", () => d.cells.forEach((r) => r.push("")));
        b("minus", "Бағанды алу", "Баған", () => { if (d.cells[0].length > 1) d.cells.forEach((r) => r.pop()); });
        BB.barBtn(bar, "heading", "Тақырып жолы", () => { d.head = !d.head; c.save(); c.refresh(); });
    }
});

reg("qr", {
    name: "QR код", cat: "lesson", icon: "▣", w: 300, h: 360,
    data: () => ({ text: "https://ustazium.kz" }),
    render(c) {
        const d = c.d;
        const out = h("div", { style: "flex:1;display:flex;align-items:center;justify-content:center;min-height:0" });
        const draw = () => {
            out.innerHTML = "";
            const t = d.text.trim();
            if (!t) return;
            try {
                const q = window.qrcodegen.QrCode.encodeText(t, window.qrcodegen.QrCode.Ecc.MEDIUM);
                const n = q.size, B = 2;
                let p = "";
                for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.getModule(x, y)) p += "M" + (x + B) + "," + (y + B) + "h1v1h-1z";
                out.append(s("svg", { viewBox: "0 0 " + (n + B * 2) + " " + (n + B * 2), style: "width:100%;height:100%;background:#fff;shape-rendering:crispEdges" }, s("path", { d: p, fill: "#1f1b3d" })));
            } catch (e) { out.textContent = "Мәтін тым ұзын"; }
        };
        const ta = h("input", { class: "bw-in", value: d.text, placeholder: "Сілтеме немесе мәтін" });
        ta.addEventListener("input", () => { d.text = ta.value; c.save(); draw(); });
        BB.box(c, "▣ QR код", "#c9f2b8", out, ta);
        draw();
    }
});

reg("actionbtn", {
    name: "Түйме", cat: "lesson", icon: "circle-dot", w: 260, h: 90,
    data: () => ({ label: "Келесі слайд", mode: "next", url: "", slide: 1, color: "#ffd93d" }),
    fields: [
        { k: "label", label: "Жазу", type: "text", def: "Келесі слайд" },
        { k: "mode", label: "Әрекеті", type: "select", def: "next", opts: [["next", "Келесі слайд"], ["prev", "Алдыңғы слайд"], ["slide", "Слайдқа өту"], ["url", "Сілтемені ашу"], ["sound", "Дыбыс шығару"]] },
        { k: "slide", label: "Слайд нөмірі", type: "num", min: 1, max: 999, def: 1 },
        { k: "url", label: "Сілтеме", type: "text", def: "" },
        { k: "color", label: "Түсі", type: "color", def: "#ffd93d" }
    ],
    render(c) {
        const d = c.d;
        c.el.append(h("button", { type: "button", class: "bw-btn", style: "width:100%;height:100%;font-size:26px;background:" + d.color, onclick: () => {
            if (!c.present()) { BB.toast("Түйме көрсету режимінде жұмыс істейді"); return; }
            const st = BB.state();
            if (d.mode === "next") BB.go(st.cur + 1);
            else if (d.mode === "prev") BB.go(st.cur - 1);
            else if (d.mode === "slide") BB.go(d.slide - 1);
            else if (d.mode === "sound") BB.alarm();
            else { const u = BB.safeUrl(d.url); if (u) window.open(u, "_blank", "noopener"); }
        } }, d.label));
    }
});

reg("openq", {
    name: "Ашық сұрақ", cat: "lesson", icon: "comments", w: 520, h: 400,
    data: () => ({ q: "Сұрақ жазыңыз?", answers: [] }),
    render(c) {
        const d = c.d;
        const q = h("div", { contenteditable: c.present() ? false : "true", style: "font-size:24px;font-weight:900;outline:none;padding:4px 6px;border-radius:8px" });
        q.textContent = d.q;
        q.addEventListener("input", () => { d.q = q.innerText; c.save(); });
        const list = h("div", "bw-list bw-grow", { style: "flex-direction:row;flex-wrap:wrap;align-content:flex-start" });
        const COL = ["#fff0a8", "#c9f2b8", "#ffd1e1", "#bfe9ff", "#d9ccff"];
        const draw = () => {
            list.innerHTML = "";
            d.answers.forEach((a, i) => list.append(h("div", { style: "background:" + COL[i % 5] + ";border:3px solid #1f1b3d;border-radius:10px;padding:6px 10px;font-size:18px;position:relative;padding-right:26px" }, a, h("button", { type: "button", style: "position:absolute;right:4px;top:2px;border:0;background:none;cursor:pointer;font-weight:900;color:#1f1b3d", onclick: () => { d.answers.splice(i, 1); c.save(); draw(); } }, "×"))));
        };
        const inp = h("input", { class: "bw-in", placeholder: "Жауап жазыңыз...", style: "flex:1" });
        const add = () => { const v = inp.value.trim(); if (!v) return; d.answers.push(v); inp.value = ""; c.save(); draw(); };
        inp.addEventListener("keydown", (e) => { if (e.key === "Enter") add(); });
        BB.box(c, "💬 Ашық сұрақ", "#d9ccff", q, list, h("div", "bw-row", inp, h("button", { type: "button", class: "bw-btn g", onclick: add }, "Қосу")));
        draw();
    }
});

reg("poll", {
    name: "Дауыс беру", cat: "lesson", icon: "chart-simple", w: 480, h: 360,
    data: () => ({ q: "Сіздің таңдауыңыз?", opts: "A\nB\nC\nD", votes: [0, 0, 0, 0, 0, 0] }),
    fields: [{ k: "q", label: "Сұрақ", type: "text", def: "" }, { k: "opts", label: "Нұсқалар (әр жолға біреу)", type: "area", rows: 6, def: "" }],
    render(c) {
        const d = c.d;
        const opts = d.opts.split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 6);
        const tot = opts.reduce((a, _, i) => a + (d.votes[i] || 0), 0) || 1;
        const COL = ["#ffd93d", "#4cc9f0", "#ff6b9d", "#7ed957", "#9b5de5", "#ff9f1c"];
        const rows = opts.map((o, i) => {
            const v = d.votes[i] || 0;
            return h("div", { style: "display:flex;align-items:center;gap:8px;cursor:pointer", onclick: () => { d.votes[i] = v + 1; c.save(); c.refresh(); } }, h("b", { style: "width:90px;font-size:17px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" }, o), h("div", { style: "flex:1;height:30px;border:3px solid #1f1b3d;border-radius:10px;overflow:hidden;background:#f3f3f3" }, h("div", { style: "height:100%;width:" + Math.round(v / tot * 100) + "%;background:" + COL[i] + ";transition:width .4s" })), h("b", { style: "width:30px;text-align:right" }, String(v)));
        });
        BB.box(c, "📊 " + d.q, "#ff9f1c", h("div", "bw-list bw-grow", { style: "justify-content:center;gap:10px" }, rows), h("div", "bw-row", h("button", { type: "button", class: "bw-btn sm", onclick: () => { d.votes = [0, 0, 0, 0, 0, 0]; c.save(); c.refresh(); } }, "Нөлдеу")));
    }
});
})();
