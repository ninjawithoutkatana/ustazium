(function () {
"use strict";
const BB = window.BB, h = BB.h, reg = BB.reg;
const UL = () => window.UstaziumLive;
const COL = ["#4cc9f0", "#ffd93d", "#ff6b9d", "#7ed957", "#9b5de5", "#ff9f1c"];
const LET = (i) => String.fromCharCode(65 + i);
const lines = (t) => String(t || "").split("\n").map((x) => x.trim()).filter(Boolean);
const rid = () => Math.random().toString(36).slice(2, 8);
const btn = (t, cls, fn) => h("button", { type: "button", class: "bw-btn " + (cls || ""), onclick: fn }, t);
const ic = (n) => h("i", "fas fa-" + n);

BB.css(`
.tv-head{display:flex;gap:14px;align-items:stretch;flex:none}
.tv-code{display:flex;flex-direction:column;justify-content:center;gap:2px;padding:8px 18px;background:#1f1b3d;color:#fff;border-radius:16px;min-width:0}
.tv-code small{font-weight:800;font-size:12px;opacity:.75;letter-spacing:.04em;text-transform:uppercase}
.tv-code b{font-size:clamp(30px,5.4cqw,54px);letter-spacing:.14em;line-height:1;color:#ffd93d;font-weight:900}
.tv-qr{flex:none;width:96px;height:96px;background:#fff;border:3px solid #1f1b3d;border-radius:12px;padding:3px}
.tv-qr svg{width:100%;height:100%;display:block}
.tv-side{display:flex;flex-direction:column;justify-content:space-between;gap:6px;min-width:0;flex:1}
.tv-url{font-weight:900;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tv-pl{display:flex;flex-wrap:wrap;gap:6px;max-height:50px;overflow:hidden}
.tv-pl span{padding:1px 10px;border:2px solid #1f1b3d;border-radius:999px;background:#fff;font-weight:800;font-size:13px}
.tv-pl .n{background:#ffd93d}
.tv-main{flex:1;min-height:0;display:flex;flex-direction:column;gap:10px;overflow:auto}
.tv-tabs{display:flex;gap:6px;flex:none}
.tv-tab{display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border:3px solid #1f1b3d;border-radius:999px;background:#fff;font-weight:900;font-size:15px;cursor:pointer;color:#1f1b3d}
.tv-tab.on{background:#ffd93d;box-shadow:0 3px 0 #1f1b3d}
.tv-form{display:flex;flex-direction:column;gap:8px}
.tv-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-weight:800}
.tv-row .bw-in{width:auto;min-width:0}
.tv-start{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;flex:1;padding:10px}
.tv-start h3{margin:0;font-size:26px;font-weight:900}
.tv-start p{margin:0;font-weight:700;opacity:.75;max-width:420px}
.tv-q{margin:0;font-size:24px;font-weight:900;line-height:1.2}
.tv-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.tv-badge{padding:2px 12px;border:3px solid #1f1b3d;border-radius:999px;font-weight:900;font-size:14px;background:#7ed957}
.tv-badge.off{background:#ffb3b3}
.tv-bar{position:relative;height:14px;border:3px solid #1f1b3d;border-radius:999px;background:#fff;overflow:hidden;flex:none}
.tv-bar i{position:absolute;inset:0 auto 0 0;background:#ff6b9d}
.tv-res{display:flex;flex-direction:column;gap:8px}
.tv-line{position:relative;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px;border:3px solid #1f1b3d;border-radius:14px;overflow:hidden;background:#fff;font-weight:900;font-size:18px}
.tv-line i{position:absolute;inset:0 auto 0 0;z-index:0;transition:width .35s}
.tv-line span{position:relative;z-index:1}
.tv-line.ok{box-shadow:0 0 0 3px #7ed957}
.tv-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px}
.tv-card{padding:10px 12px;border:3px solid #1f1b3d;border-radius:14px;box-shadow:0 3px 0 #1f1b3d;font-weight:800;font-size:17px;line-height:1.25;overflow-wrap:anywhere}
.tv-card small{display:block;font-weight:900;opacity:.6;font-size:12px;margin-bottom:2px}
.tv-board{display:flex;flex-direction:column;gap:6px}
.tv-board .tv-line:first-child{background:#fff3b0}
.tv-empty{opacity:.6;font-weight:800;text-align:center;padding:14px}
`);

reg("live", {
    name: "Live сабақ", cat: "class", icon: "wifi", w: 780, h: 560, min: [520, 380],
    data: () => ({ code: "", mode: "poll", q: "", opts: "Иә\nЖоқ", correct: 0, secs: 20, scores: {}, cur: null }),
    fields: [{ k: "cls", label: "Сынып (оқушы тізімі)", type: "cls", def: "" }],
    render(c) {
        const d = c.d, U = UL();
        const body = BB.box(c, "Live сабақ", "#ff6b9d");
        body.style.cssText = "display:flex;flex-direction:column;gap:12px;container-type:inline-size";
        if (!U || !U.configured()) {
            body.append(h("div", "tv-start", h("h3", "", "Live әлі қосылмаған"), h("p", "", "script/live-config.js файлына Firebase деректерін жазыңыз.")));
            return;
        }
        const head = h("div", "tv-head"), main = h("div", "tv-main");
        body.append(head, main);
        let tree = null, w = null, off = 0, online = false, view = "", barEl = null, newq = false, closing = false, dead = false;
        let formEl = null, startEl = null;
        const now = () => Date.now() + off;
        const code = () => d.code;
        const stopAll = () => { dead = true; if (w) w.stop(); w = null; };
        c.onClean(stopAll);
        const players = () => Object.entries((tree && tree.players) || {}).map(([uid, p]) => ({ uid, n: p.n || "?", t: p.t || 0 })).sort((a, b) => a.t - b.t);
        const nameOf = (uid) => { const p = tree && tree.players && tree.players[uid]; return p ? p.n : "?"; };
        const act = () => { const a = tree && tree.act; return a && d.cur && a.id === d.cur.id ? a : null; };
        const roster = () => { const k = BB.classes().find((x) => x.id === d.cls); return k && k.students.length ? k.students.slice(0, 100) : null; };

        const qrSvg = (text) => {
            try {
                const q = window.qrcodegen.QrCode.encodeText(text, window.qrcodegen.QrCode.Ecc.MEDIUM);
                const n = q.size, B = 1;
                let p = "";
                for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.getModule(x, y)) p += "M" + (x + B) + "," + (y + B) + "h1v1h-1z";
                const s = BB.s("svg", { viewBox: "0 0 " + (n + B * 2) + " " + (n + B * 2), style: "shape-rendering:crispEdges" }, BB.s("path", { d: p, fill: "#1f1b3d" }));
                return s;
            } catch (e) { return h("span", ""); }
        };
        const link = () => location.origin + "/live/?c=" + code();

        const end = async () => {
            if (!confirm("Live сабақты аяқтайсыз ба?")) return;
            try { await U.update("/live/" + code(), { ended: true }); } catch (e) { }
            stopAll(); d.code = ""; d.cur = null; d.scores = {}; c.save(); c.refresh();
        };

        const paintHead = () => {
            if (!code()) { head.replaceChildren(); head.hidden = true; return; }
            head.hidden = false;
            const pl = players();
            head.replaceChildren(
                h("div", "tv-code", h("small", "", "Сабақ коды"), h("b", "", code())),
                h("div", "tv-qr", qrSvg(link())),
                h("div", "tv-side",
                    h("div", "tv-url", location.host + "/live"),
                    h("div", "tv-pl", h("span", "n", ic("user"), " " + pl.length), pl.slice(-12).map((p) => h("span", "", p.n))),
                    h("div", "bw-row", btn("Аяқтау", "sm", end), h("span", { class: "tv-badge" + (online ? "" : " off") }, online ? "Қосылған" : "Байланыс жоқ"))));
        };

        const startSession = async () => {
            try {
                const r = roster();
                d.code = await U.create(d.cls ? (BB.classes().find((x) => x.id === d.cls) || {}).name : "", r);
                d.scores = {}; d.cur = null; c.save();
                boot();
            } catch (e) { BB.toast(e.code === "denied" ? "Firebase ережелері рұқсат етпейді" : "Қосыла алмады"); }
        };

        const startScreen = () => {
            if (!startEl) startEl = h("div", "tv-start", h("h3", "", "Сыныппен бірге Live сабақ"), h("p", "", "Оқушылар телефоннан кодты енгізіп қосылады. Сауалнама, ашық сұрақ немесе quiz өткізіңіз."), btn("Live бастау", "g", startSession));
            return startEl;
        };

        const launch = async () => {
            const m = d.mode, q = d.q.trim();
            const opts = lines(d.opts).slice(0, 6);
            if (!q) { BB.toast("Сұрақты жазыңыз"); return; }
            if (m !== "open" && opts.length < 2) { BB.toast("Кемінде 2 нұсқа керек"); return; }
            const id = rid();
            const cor = Math.max(0, Math.min(opts.length - 1, Number(d.correct) || 0));
            d.cur = { id, type: m, q, opts: m === "open" ? null : opts, correct: cor, secs: m === "quiz" ? Math.max(5, Math.min(300, Number(d.secs) || 20)) : null };
            c.save();
            newq = false; closing = false;
            const a = { id, type: m, q, status: "open", t0: U.SV };
            if (m !== "open") a.opts = opts;
            if (m === "quiz") a.secs = d.cur.secs;
            try { await U.set("/live/" + code() + "/act", a); } catch (e) { BB.toast("Жіберілмеді"); }
        };

        const close = async () => {
            const a = act();
            if (!a || a.status !== "open" || closing) return;
            closing = true;
            try {
                if (d.cur.type === "quiz") {
                    const ans = (tree.ans && tree.ans[a.id]) || {};
                    Object.entries(ans).forEach(([uid, x]) => {
                        if (x.v !== d.cur.correct) return;
                        const frac = Math.max(0, 1 - (x.t - a.t0) / (a.secs * 1000));
                        const prev = d.scores[uid] || { n: nameOf(uid), p: 0 };
                        d.scores[uid] = { n: nameOf(uid), p: prev.p + 100 + Math.round(100 * frac) };
                    });
                    const flat = {};
                    Object.entries(d.scores).forEach(([u, s]) => { flat[u] = s.p; });
                    await U.update("/live/" + code(), { scores: flat });
                    c.save();
                }
                const patch = { status: "closed" };
                if (d.cur.type === "quiz") patch.correct = d.cur.correct;
                await U.update("/live/" + code() + "/act", patch);
            } catch (e) { closing = false; BB.toast("Жабылмады"); }
        };

        const formView = () => {
            if (formEl) return formEl;
            const tabs = h("div", "tv-tabs");
            const q = h("input", { class: "bw-in", placeholder: "Сұрақ", value: d.q });
            const opts = h("textarea", { class: "bw-in", rows: 5, placeholder: "Нұсқалар (әр жолға біреу)" });
            opts.value = d.opts;
            const cor = h("select", { class: "bw-in" });
            const secs = h("input", { class: "bw-in", type: "number", min: 5, max: 300, value: d.secs, style: "width:80px" });
            const optRow = h("div", "tv-row"), quizRow = h("div", "tv-row", h("span", "", "Дұрыс жауап:"), cor, h("span", "", "Уақыт (сек):"), secs);
            const fillCor = () => { const n = Math.max(2, lines(opts.value).slice(0, 6).length); cor.replaceChildren(...Array.from({ length: n }, (_, i) => h("option", { value: i }, LET(i)))); cor.value = Math.min(d.correct, n - 1); };
            const sync = () => {
                tabs.querySelectorAll(".tv-tab").forEach((b) => b.classList.toggle("on", b.dataset.m === d.mode));
                opts.hidden = d.mode === "open";
                quizRow.hidden = d.mode !== "quiz";
                fillCor();
            };
            [["poll", "chart-column", "Сауалнама"], ["open", "comment-dots", "Ашық сұрақ"], ["quiz", "circle-question", "Quiz"]].forEach(([m, i, t]) => {
                const b = h("button", { type: "button", class: "tv-tab", "data-m": m, onclick: () => { d.mode = m; c.save(); sync(); } }, ic(i), t);
                tabs.append(b);
            });
            q.addEventListener("input", () => { d.q = q.value; c.save(); });
            opts.addEventListener("input", () => { d.opts = opts.value; c.save(); fillCor(); });
            cor.addEventListener("change", () => { d.correct = Number(cor.value); c.save(); });
            secs.addEventListener("input", () => { d.secs = Number(secs.value) || 20; c.save(); });
            formEl = h("div", "tv-form", tabs, q, opts, quizRow, h("div", "tv-row", btn("Іске қосу", "g", launch)));
            sync();
            return formEl;
        };

        const bars = (a, withOk) => {
            const cnt = Array(a.opts.length).fill(0);
            Object.values((tree.ans && tree.ans[a.id]) || {}).forEach((x) => { if (typeof x.v === "number" && cnt[x.v] !== undefined) cnt[x.v]++; });
            const tot = cnt.reduce((x, y) => x + y, 0) || 1;
            return h("div", "tv-res", a.opts.map((o, i) => h("div", { class: "tv-line" + (withOk && i === a.correct ? " ok" : "") },
                h("i", { style: "width:" + Math.round(cnt[i] * 100 / tot) + "%;background:" + COL[i % COL.length] }),
                h("span", "", LET(i) + ". " + o), h("span", "", cnt[i] + " (" + Math.round(cnt[i] * 100 / tot) + "%)"))));
        };

        const runView = (a) => {
            const open = a.status === "open";
            const ans = Object.entries((tree.ans && tree.ans[a.id]) || {});
            const pl = players().length;
            const top = h("div", "tv-top", h("span", { class: "tv-badge" + (open ? "" : " off") }, open ? "Жауап қабылдануда" : "Жабық"), h("span", "tv-badge", { style: "background:#fff" }, ic("check-double"), " " + ans.length + " / " + pl));
            const parts = [top, h("h2", "tv-q", a.q)];
            barEl = null;
            if (open && a.type === "quiz") { const bi = h("i"); barEl = bi; parts.push(h("div", "tv-bar", bi)); }
            if (a.type === "open") {
                const cards = ans.sort((x, y) => (x[1].t || 0) - (y[1].t || 0)).map(([uid, x], i) => h("div", { class: "tv-card", style: "background:color-mix(in srgb," + COL[i % COL.length] + " 35%,#fff)" }, h("small", "", nameOf(uid)), String(x.v)));
                parts.push(cards.length ? h("div", "tv-cards", cards) : h("div", "tv-empty", "Жауаптар күтілуде..."));
            } else if (a.type === "poll") parts.push(bars(a, false));
            else if (open) parts.push(h("div", "tv-empty", "Оқушылар жауап беруде..."));
            else {
                parts.push(bars(a, true));
                const sc = Object.values(d.scores).sort((x, y) => y.p - x.p).slice(0, 5);
                if (sc.length) parts.push(h("div", "tv-board", sc.map((s, i) => h("div", "tv-line", h("span", "", (i + 1) + ". " + s.n), h("span", "", s.p)))));
            }
            parts.push(h("div", "bw-row", open ? btn("Жабу", "g", close) : null, btn("Жаңа сұрақ", open ? "sm" : "g", () => { newq = true; paint(); })));
            return h("div", "tv-form", parts);
        };

        const paint = () => {
            if (dead) return;
            paintHead();
            if (!code()) { main.replaceChildren(startScreen()); return; }
            const a = act();
            if (a && !newq) { main.replaceChildren(runView(a)); view = "run"; }
            else { const f = formView(); if (main.firstChild !== f) main.replaceChildren(f); view = "form"; }
        };

        c.interval(() => {
            const a = act();
            if (!a || a.status !== "open" || a.type !== "quiz" || !a.t0) return;
            const left = a.t0 + a.secs * 1000 - now();
            if (barEl) barEl.style.width = Math.max(0, Math.min(100, left / (a.secs * 10))) + "%";
            if (left <= 0) close();
        }, 250);

        const boot = async () => {
            if (!code()) { paint(); return; }
            try {
                const uid = await U.uid();
                const o = await U.get("/live/" + code() + "/owner");
                if (o !== uid) { d.code = ""; d.cur = null; c.save(); paint(); return; }
                off = await U.offset("/live/" + code() + "/ping");
                const r = roster();
                await U.set("/live/" + code() + "/roster", r);
                if (dead) return;
                w = U.watch("/live/" + code(), (t) => { tree = t || {}; paint(); }, (on) => { online = on; if (!dead) paintHead(); });
            } catch (e) { BB.toast("Live байланысы жоқ"); paint(); }
        };
        paint();
        boot();
    }
});
})();
