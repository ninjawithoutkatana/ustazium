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
.tv-body [hidden]{display:none!important}
.tv-body .bw-btn:hover,.tv-body .bw-btn:active{transform:none}
.tv-body .bw-btn.g:hover{background:#6bc84a}
.tv-body .bw-btn:not(.g):hover{background:#ffd93d}
.tv-body .bw-btn{flex:none}
.tv-body{padding:14px 18px!important;gap:10px!important;container-type:inline-size;overflow:hidden}
.tv-head{display:flex;gap:14px;align-items:stretch;flex:none;flex-wrap:wrap}
.tv-code{display:flex;flex-direction:column;justify-content:center;gap:4px;padding:10px 22px;background:linear-gradient(135deg,#2b2560,#1f1b3d);color:#fff;border-radius:18px;border:3px solid #1f1b3d;box-shadow:0 4px 0 rgba(31,27,61,.35);min-width:0}
.tv-code small{font-weight:800;font-size:12px;opacity:.7;letter-spacing:.08em;text-transform:uppercase}
.tv-code b{font-size:clamp(34px,6cqw,60px);letter-spacing:.16em;line-height:1;color:#ffd93d;font-weight:900;text-shadow:0 3px 0 rgba(0,0,0,.3)}
.tv-qr{flex:none;width:104px;height:104px;background:#fff;border:3px solid #1f1b3d;border-radius:16px;padding:5px;box-shadow:0 4px 0 rgba(31,27,61,.35)}
.tv-qr svg{width:100%;height:100%;display:block}
.tv-side{display:flex;flex-direction:column;justify-content:space-between;gap:8px;min-width:200px;flex:1}
.tv-url{display:inline-flex;align-items:center;gap:8px;font-weight:900;font-size:17px;color:#1f1b3d}
.tv-url i{color:#ff6b9d}
.tv-pl{display:flex;flex-wrap:wrap;gap:6px;max-height:56px;overflow:hidden;align-items:center}
.tv-pl span{padding:2px 11px;border:2px solid #1f1b3d;border-radius:999px;background:#fff;font-weight:800;font-size:14px}
.tv-pl .n{background:#ffd93d;display:inline-flex;gap:6px;align-items:center}
.tv-pl .none{border-style:dashed;background:transparent;opacity:.6}
.tv-ctl{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.tv-main{flex:1;min-height:0;display:flex;flex-direction:column;gap:12px;overflow:auto;padding:4px 12px 16px 12px;margin:0 -12px}
.tv-tasks{display:flex;gap:8px;padding-bottom:4px;flex-wrap:wrap;align-items:center}
.tv-task{min-width:40px;height:40px;padding:0 12px;border:3px solid #1f1b3d;border-radius:12px;background:#fff;font-weight:900;font-size:17px;cursor:pointer;color:#1f1b3d;font-family:inherit;display:inline-flex;gap:6px;align-items:center;justify-content:center}
.tv-task.on{background:#ffd93d;box-shadow:0 3px 0 #1f1b3d}
.tv-task.ran:not(.on){background:#dff5d2}
.tv-task.add{background:#4cc9f0;color:#fff}
.tv-task.del{margin-left:auto;background:transparent;border-color:transparent;opacity:.55}
.tv-task.del:hover{opacity:1;color:#e5254d}
.tv-tabs{display:flex;gap:4px;flex:none;padding:4px 4px 7px;background:#f1ecff;border:3px solid #1f1b3d;border-radius:16px;align-self:flex-start}
.tv-tab{display:inline-flex;align-items:center;gap:8px;padding:6px 16px;border:0;border-radius:11px;background:transparent;font-weight:900;font-size:16px;cursor:pointer;color:#1f1b3d;font-family:inherit;transition:background .15s}
.tv-tab:hover{background:#e0d6ff}
.tv-tab.on{background:#ff6b9d;color:#fff;box-shadow:0 3px 0 #1f1b3d}
.tv-form{display:flex;flex-direction:column;gap:10px}
.tv-in{border:3px solid #1f1b3d;border-radius:14px;padding:10px 14px;font-weight:800;font-size:19px;background:#fff;color:#1f1b3d;font-family:inherit;outline:none;width:100%;box-sizing:border-box}
.tv-in:focus{box-shadow:0 0 0 4px #ffd93d}
.tv-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}
.tv-o{display:flex;align-items:center;gap:8px;padding:6px 8px;border:3px solid #1f1b3d;border-radius:14px;background:#fff}
.tv-o .l{flex:none;width:34px;height:34px;border-radius:10px;border:3px solid #1f1b3d;font-weight:900;font-size:16px;display:flex;align-items:center;justify-content:center;cursor:default;color:#1f1b3d;font-family:inherit;padding:0}
.tv-o.q .l{cursor:pointer}
.tv-o.q .l:hover{transform:scale(1.08)}
.tv-o.cor{box-shadow:0 0 0 4px #7ed957}
.tv-o input{flex:1;min-width:0;border:0;outline:none;font-weight:800;font-size:17px;background:transparent;color:#1f1b3d;font-family:inherit}
.tv-o .x{flex:none;border:0;background:transparent;cursor:pointer;color:#1f1b3d;opacity:.45;font-size:15px;padding:4px}
.tv-o .x:hover{opacity:1;color:#e5254d}
.tv-add{align-self:flex-start}
.tv-hint{font-weight:800;font-size:14px;opacity:.7;display:flex;align-items:center;gap:6px}
.tv-secs{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-weight:800}
.tv-sec{padding:3px 12px;border:3px solid #1f1b3d;border-radius:999px;background:#fff;font-weight:900;font-size:15px;cursor:pointer;color:#1f1b3d;font-family:inherit}
.tv-sec.on{background:#ffd93d;box-shadow:0 3px 0 #1f1b3d}
.tv-go{align-self:flex-start;margin-bottom:6px;font-size:20px!important;padding:10px 26px!important;border-radius:16px!important}
.tv-start .tv-go{align-self:center}
.tv-start{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;text-align:center;flex:1;padding:10px}
.tv-start .ico{width:92px;height:92px;border-radius:28px;background:linear-gradient(135deg,#ff6b9d,#ffd93d);border:3px solid #1f1b3d;box-shadow:0 6px 0 rgba(31,27,61,.35);display:flex;align-items:center;justify-content:center;font-size:42px;color:#fff;transform:rotate(-6deg)}
.tv-start h3{margin:0;font-size:30px;font-weight:900;color:#1f1b3d}
.tv-start p{margin:0;font-weight:700;opacity:.7;max-width:460px;font-size:17px}
.tv-steps{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.tv-steps span{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border:3px solid #1f1b3d;border-radius:999px;font-weight:900;font-size:15px;background:#fff}
.tv-steps b{width:24px;height:24px;border-radius:50%;background:#4cc9f0;display:flex;align-items:center;justify-content:center;font-size:14px;border:2px solid #1f1b3d}
.tv-steps span:nth-child(2) b{background:#ffd93d}.tv-steps span:nth-child(3) b{background:#7ed957}
.tv-q{margin:0;font-size:28px;font-weight:900;line-height:1.2;color:#1f1b3d}
.tv-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.tv-badge{display:inline-flex;align-items:center;gap:6px;padding:3px 14px;border:3px solid #1f1b3d;border-radius:999px;font-weight:900;font-size:14px;background:#7ed957;color:#1f1b3d}
.tv-badge.off{background:#ffb3b3}
.tv-badge.w{background:#fff}
.tv-bar{position:relative;height:16px;border:3px solid #1f1b3d;border-radius:999px;background:#fff;overflow:hidden;flex:none}
.tv-bar i{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#ffd93d,#ff6b9d)}
.tv-res{display:flex;flex-direction:column;gap:10px}
.tv-line{position:relative;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;border:3px solid #1f1b3d;border-radius:16px;overflow:hidden;background:#fff;font-weight:900;font-size:19px;color:#1f1b3d}
.tv-line i{position:absolute;inset:0 auto 0 0;z-index:0;transition:width .4s;opacity:.85}
.tv-line span{position:relative;z-index:1}
.tv-line.ok{box-shadow:0 0 0 4px #7ed957}
.tv-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px}
.tv-card{padding:12px 14px;border:3px solid #1f1b3d;border-radius:16px;box-shadow:0 4px 0 rgba(31,27,61,.35);font-weight:800;font-size:18px;line-height:1.25;overflow-wrap:anywhere;color:#1f1b3d}
.tv-card small{display:block;font-weight:900;opacity:.6;font-size:12px;margin-bottom:3px}
.tv-board{display:flex;flex-direction:column;gap:8px}
.tv-board h4{margin:4px 0 0;font-size:17px;font-weight:900;display:flex;gap:8px;align-items:center;color:#1f1b3d}
.tv-board h4 i{color:#ffb400}
.tv-board .tv-line:nth-child(2){background:#fff3b0}
.tv-empty{opacity:.6;font-weight:800;text-align:center;padding:24px;display:flex;flex-direction:column;gap:8px;align-items:center;font-size:18px}
.tv-empty i{font-size:30px}
`);

reg("live", {
    name: "Live сабақ", cat: "class", icon: "wifi", w: 780, h: 660, min: [520, 420],
    data: () => ({ code: "", tasks: [], sel: 0, scores: {}, cur: null }),
    fields: [{ k: "cls", label: "Сынып (оқушы тізімі)", type: "cls", def: "" }],
    render(c) {
        const d = c.d, U = UL();
        const body = BB.box(c, "Live сабақ", "#ff6b9d");
        body.classList.add("tv-body");
        if (!U || !U.configured()) {
            body.append(h("div", "tv-start", h("div", "ico", ic("plug-circle-xmark")), h("h3", "", "Live әлі қосылмаған"), h("p", "", "script/live-config.js файлына Firebase деректерін жазыңыз.")));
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
        const newTask = () => ({ id: rid(), mode: "poll", q: "", opts: "Иә\nЖоқ", correct: 0, secs: 20, ran: false });
        if (!Array.isArray(d.tasks) || !d.tasks.length) {
            const t = newTask();
            if (d.q !== undefined) { t.mode = d.mode || "poll"; t.q = d.q || ""; t.opts = d.opts || t.opts; t.correct = d.correct || 0; t.secs = d.secs || 20; }
            d.tasks = [t]; d.sel = 0; ["mode", "q", "opts", "correct", "secs"].forEach((k) => { delete d[k]; });
        }
        const T = () => d.tasks[Math.max(0, Math.min(d.tasks.length - 1, d.sel || 0))];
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
                    h("div", "tv-url", ic("mobile-screen"), location.host + "/live"),
                    h("div", "tv-pl", h("span", "n", ic("user-group"), String(pl.length)), pl.length ? pl.slice(-10).map((p) => h("span", "", p.n)) : h("span", "none", "Оқушылар қосылуда...")),
                    h("div", "tv-ctl", btn("Аяқтау", "sm", end), h("span", { class: "tv-badge" + (online ? "" : " off") }, ic(online ? "wifi" : "triangle-exclamation"), online ? "Қосылған" : "Байланыс жоқ"))));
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
            if (!startEl) startEl = h("div", "tv-start", h("div", "ico", ic("wifi")), h("h3", "", "Сыныппен бірге Live сабақ"), h("p", "", "Оқушылар телефоннан қосылып, сауалнамаға, ашық сұраққа және quiz-ге жауап береді."),
                h("div", "tv-steps", h("span", "", h("b", "", "1"), "Код пен QR"), h("span", "", h("b", "", "2"), "Телефоннан қосылу"), h("span", "", h("b", "", "3"), "Жауап беру")),
                btn([ic("play"), "Live бастау"], "g tv-go", startSession));
            return startEl;
        };

        const launch = async () => {
            const t = T(), m = t.mode, q = t.q.trim();
            const opts = lines(t.opts).slice(0, 6);
            if (!q) { BB.toast("Сұрақты жазыңыз"); return; }
            if (m !== "open" && opts.length < 2) { BB.toast("Кемінде 2 нұсқа керек"); return; }
            const id = rid();
            const cor = Math.max(0, Math.min(opts.length - 1, Number(t.correct) || 0));
            d.cur = { id, type: m, q, opts: m === "open" ? null : opts, correct: cor, secs: m === "quiz" ? Math.max(5, Math.min(300, Number(t.secs) || 20)) : null };
            t.ran = true;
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

        const pick = (i) => { d.sel = i; c.save(); formEl = null; newq = false; paint(); };
        const strip = () => h("div", "tv-tasks", d.tasks.map((x, i) => h("button", { type: "button", class: "tv-task" + (i === d.sel ? " on" : "") + (x.ran ? " ran" : ""), title: x.q || "Тапсырма " + (i + 1), onclick: () => pick(i) }, x.ran ? ic("check") : null, String(i + 1))),
            h("button", { type: "button", class: "tv-task add", title: "Тапсырма қосу", onclick: () => { if (d.tasks.length >= 30) return; d.tasks.push(newTask()); pick(d.tasks.length - 1); } }, ic("plus")),
            d.tasks.length > 1 ? h("button", { type: "button", class: "tv-task del", title: "Тапсырманы өшіру", onclick: () => { d.tasks.splice(d.sel, 1); pick(Math.max(0, d.sel - 1)); } }, ic("trash")) : null);

        const formView = () => {
            if (formEl) return formEl;
            const t = T();
            const tabs = h("div", "tv-tabs");
            const q = h("input", { class: "tv-in", placeholder: "Сұрақты жазыңыз...", value: t.q });
            const grid = h("div", "tv-opts");
            const add = btn([ic("plus"), "Нұсқа"], "sm tv-add", () => { const l = lines(t.opts); if (l.length < 6) { l.push(""); setOpts(l, true); } });
            const hint = h("div", "tv-hint", ic("circle-info"), "Дұрыс жауапты әріпті басып белгілеңіз");
            const secs = h("div", "tv-secs", h("span", "", "Уақыт:"), [10, 20, 30, 60].map((n) => h("button", { type: "button", class: "tv-sec", "data-s": n, onclick: () => { t.secs = n; c.save(); sync(); } }, n + " с")));
            const raw = () => Array.from(grid.querySelectorAll("input")).map((i) => i.value);
            const setOpts = (arr, focus) => { t.opts = arr.join("\n"); c.save(); paintOpts(arr, focus); };
            const paintOpts = (arr, focus) => {
                const quiz = t.mode === "quiz";
                if (t.correct >= arr.length) t.correct = 0;
                grid.replaceChildren(...arr.map((v, i) => {
                    const l = h("button", { type: "button", class: "l", style: "background:" + COL[i % COL.length], title: quiz ? "Дұрыс жауап" : "" }, quiz && t.correct === i ? ic("check") : LET(i));
                    const inp = h("input", { placeholder: "Нұсқа " + LET(i), value: v, maxlength: "80" });
                    inp.addEventListener("input", () => { t.opts = raw().join("\n"); c.save(); });
                    const row = h("div", "tv-o" + (quiz ? " q" : "") + (quiz && t.correct === i ? " cor" : ""), l, inp, arr.length > 2 ? h("button", { type: "button", class: "x", title: "Өшіру", onclick: () => { const r = raw(); r.splice(i, 1); if (t.correct >= i && t.correct > 0) t.correct--; setOpts(r); } }, ic("xmark")) : null);
                    if (quiz) l.addEventListener("click", () => { t.correct = i; c.save(); paintOpts(raw()); });
                    return row;
                }));
                add.hidden = arr.length >= 6;
                if (focus) { const all = grid.querySelectorAll("input"); all[all.length - 1].focus(); }
            };
            const sync = () => {
                tabs.querySelectorAll(".tv-tab").forEach((b) => b.classList.toggle("on", b.dataset.m === t.mode));
                const open = t.mode === "open", quiz = t.mode === "quiz";
                grid.hidden = open; add.hidden = open || lines(t.opts).length >= 6; hint.hidden = !quiz; secs.hidden = !quiz;
                secs.querySelectorAll(".tv-sec").forEach((b) => b.classList.toggle("on", Number(b.dataset.s) === Number(t.secs)));
                if (!open) { let l = String(t.opts || "").split("\n"); while (l.length < 2) l.push(""); paintOpts(l.slice(0, 6)); }
            };
            [["poll", "chart-column", "Сауалнама"], ["open", "comment-dots", "Ашық сұрақ"], ["quiz", "trophy", "Quiz"]].forEach(([m, i, tt]) => {
                tabs.append(h("button", { type: "button", class: "tv-tab", "data-m": m, onclick: () => { t.mode = m; c.save(); sync(); } }, ic(i), tt));
            });
            q.addEventListener("input", () => { t.q = q.value; c.save(); });
            formEl = h("div", "tv-form", strip(), tabs, q, grid, add, hint, secs, btn([ic("play"), "Іске қосу"], "g tv-go", launch));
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
            const top = h("div", "tv-top", h("span", { class: "tv-badge" + (open ? "" : " off") }, open ? "Жауап қабылдануда" : "Жабық"), h("span", "tv-badge w", ic("check-double"), ans.length + " / " + pl));
            const parts = [top, h("h2", "tv-q", a.q)];
            barEl = null;
            if (open && a.type === "quiz") { const bi = h("i"); barEl = bi; parts.push(h("div", "tv-bar", bi)); }
            if (a.type === "open") {
                const cards = ans.sort((x, y) => (x[1].t || 0) - (y[1].t || 0)).map(([uid, x], i) => h("div", { class: "tv-card", style: "background:color-mix(in srgb," + COL[i % COL.length] + " 35%,#fff)" }, h("small", "", nameOf(uid)), String(x.v)));
                parts.push(cards.length ? h("div", "tv-cards", cards) : h("div", "tv-empty", ic("hourglass-half"), "Жауаптар күтілуде..."));
            } else if (a.type === "poll") parts.push(bars(a, false));
            else if (open) parts.push(h("div", "tv-empty", ic("hourglass-half"), "Оқушылар жауап беруде..."));
            else {
                parts.push(bars(a, true));
                const sc = Object.values(d.scores).sort((x, y) => y.p - x.p).slice(0, 5);
                if (sc.length) parts.push(h("div", "tv-board", h("h4", "", ic("trophy"), "Рейтинг"), sc.map((s, i) => h("div", "tv-line", h("span", "", (i + 1) + ". " + s.n), h("span", "", s.p + " ұпай")))));
            }
            parts.push(h("div", "bw-row", open ? btn([ic("lock"), "Жабу"], "g", close) : null, btn([ic(d.sel < d.tasks.length - 1 ? "forward" : "plus"), d.sel < d.tasks.length - 1 ? "Келесі тапсырма" : "Жаңа тапсырма"], open ? "sm" : "g", () => { if (d.sel < d.tasks.length - 1) d.sel++; else d.tasks.push(newTask()), d.sel = d.tasks.length - 1; c.save(); formEl = null; newq = true; paint(); })));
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
