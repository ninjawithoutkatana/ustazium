(function () {
"use strict";
const UL = window.UstaziumLive;
const app = document.getElementById("lvApp");
const conn = document.getElementById("lvConn");
const COL = ["#4cc9f0", "#ffd93d", "#ff6b9d", "#7ed957", "#9b5de5", "#ff9f1c"];
const SK = "ustazium-live-me";
const h = (tag, cls, ...kids) => {
    const e = document.createElement(tag);
    if (cls && typeof cls === "object") { Object.entries(cls).forEach(([k, v]) => { if (k === "class") e.className = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); }); }
    else if (cls) e.className = cls;
    kids.flat().forEach((k) => { if (k !== null && k !== undefined && k !== false) e.append(k.nodeType ? k : document.createTextNode(String(k))); });
    return e;
};
const ic = (n) => h("i", "fas fa-" + n);
const put = (...k) => { app.replaceChildren(...k.flat()); };
const me = { code: "", uid: "", name: "", off: 0 };
let stop = null, last = "", sel = null, sent = null, tick = 0;

const msg = (title, sub, extra) => put(h("div", "lv-card lv-wait", h("h1", "lv-h", title), sub ? h("p", "lv-sub", sub) : null, extra || null));
const dots = () => h("div", "lv-dots", h("i"), h("i"), h("i"));
const now = () => Date.now() + me.off;

const start = async () => {
    if (!UL.configured()) { msg("Live қосылмаған", "Мұғалімге хабарлаңыз"); return; }
    const q = new URLSearchParams(location.search);
    const saved = (() => { try { return JSON.parse(sessionStorage.getItem(SK)) || {}; } catch (e) { return {}; } })();
    const code = UL.norm(q.get("c") || saved.code || "");
    if (saved.code === code && saved.name) { me.name = saved.name; join(code, true); } else joinScreen(code);
};

const joinScreen = (code, err) => {
    const ci = h("input", { class: "lv-in lv-code", placeholder: "КОД", maxlength: "8", autocomplete: "off", autocapitalize: "characters", inputmode: "text", "aria-label": "Сабақ коды", value: code || "" });
    const ni = h("input", { class: "lv-in", placeholder: "Атың", maxlength: "30", autocomplete: "off", "aria-label": "Атың" });
    const er = h("p", "lv-err"); er.hidden = !err; er.textContent = err || "";
    const roster = h("div", "lv-chips"); roster.hidden = true;
    const go = h("button", { class: "lv-btn go", type: "button" }, "Қосылу");
    const loadRoster = async () => {
        const c = UL.norm(ci.value);
        roster.replaceChildren(); roster.hidden = true;
        if (c.length < 4) return;
        try {
            const r = await UL.get("/live/" + c + "/roster");
            if (Array.isArray(r) && r.length) {
                roster.hidden = false;
                r.forEach((n) => { const b = h("button", { type: "button", class: "lv-chip" }, n); b.addEventListener("click", () => { ni.value = n; roster.querySelectorAll(".lv-chip").forEach((x) => x.classList.toggle("on", x === b)); }); roster.append(b); });
            }
        } catch (e) { }
    };
    ci.addEventListener("input", () => { ci.value = UL.norm(ci.value); if (ci.value.length >= 4) loadRoster(); });
    const submit = async () => {
        const c = UL.norm(ci.value), n = ni.value.trim().slice(0, 30);
        if (c.length < 4) { er.hidden = false; er.textContent = "Кодты енгіз"; return; }
        if (!n) { er.hidden = false; er.textContent = "Атыңды жаз"; return; }
        go.disabled = true;
        me.name = n;
        const ok = await join(c, false);
        if (!ok) go.disabled = false;
    };
    go.addEventListener("click", submit);
    [ci, ni].forEach((i) => i.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); }));
    put(h("div", "lv-card", h("h1", "lv-h", "Сабаққа қосыл"), h("p", "lv-sub", "Мұғалім тақтада көрсеткен кодты енгіз"), ci, roster, ni, er, go));
    if (code) loadRoster();
    (code ? ni : ci).focus();
};

const join = async (code, quiet) => {
    try {
        me.uid = await UL.uid();
        const owner = await UL.get("/live/" + code + "/owner");
        if (!owner) { if (quiet) { sessionStorage.removeItem(SK); joinScreen(""); } else joinScreen(code, "Мұндай сабақ табылмады"); return false; }
        const t0 = Date.now();
        const res = await UL.set("/live/" + code + "/players/" + me.uid, { n: me.name, t: UL.SV });
        me.off = Number(res && res.t) - (t0 + Date.now()) / 2 || 0;
        me.code = code;
        try { sessionStorage.setItem(SK, JSON.stringify({ code, name: me.name })); } catch (e) { }
        history.replaceState(null, "", "?c=" + code);
        watch();
        return true;
    } catch (e) {
        if (quiet) joinScreen(code); else joinScreen(code, e.code === "denied" ? "Сабақ жабық" : "Байланыс жоқ, қайталап көр");
        return false;
    }
};

const watch = () => {
    if (stop) stop.stop();
    msg("Қосылдың!", "Мұғалім сұрақты бастағанша күт", dots());
    stop = UL.watch("/live/" + me.code, view, (on) => { conn.hidden = false; conn.classList.toggle("off", !on); conn.title = on ? "Қосылған" : "Байланыс үзілді"; });
};

const letter = (i) => String.fromCharCode(65 + i);
const counts = (s, n) => { const a = Array(n).fill(0); Object.values((s.ans && s.ans[s.act.id]) || {}).forEach((x) => { if (typeof x.v === "number" && a[x.v] !== undefined) a[x.v]++; }); return a; };
const who = () => h("div", "lv-who", ic("user"), me.name);

const view = (s) => {
    clearInterval(tick);
    if (!s) { sessionStorage.removeItem(SK); joinScreen("", "Сабақ жабылды"); if (stop) stop.stop(); return; }
    if (s.ended) { msg("Сабақ аяқталды", "Рақмет! Тағы кездескенше"); return; }
    const a = s.act;
    if (!a || !a.id) { const k = "wait"; if (last !== k) { last = k; msg("Қосылдың!", "Мұғалім сұрақты бастағанша күт", dots()); } return; }
    const mine = s.ans && s.ans[a.id] && s.ans[a.id][me.uid];
    const key = a.id + "|" + a.status + "|" + (mine ? "1" : "0");
    if (last === key && a.type === "open" && a.status === "open") return;
    if (last !== key) { sent = mine ? mine.v : null; sel = mine ? mine.v : null; }
    last = key;
    const opts = Array.isArray(a.opts) ? a.opts : Object.values(a.opts || {});
    const closed = a.status !== "open";
    if (a.type === "open") return openView(a, mine, closed);
    choiceView(s, a, opts, mine, closed);
};

const answer = async (a, v) => {
    try { await UL.set("/live/" + me.code + "/ans/" + a.id + "/" + me.uid, { v, t: UL.SV }); return true; } catch (e) { return false; }
};

const choiceView = (s, a, opts, mine, closed) => {
    const quiz = a.type === "quiz";
    const list = h("div", "lv-opts");
    const cnt = closed ? counts(s, opts.length) : null;
    const total = cnt ? cnt.reduce((x, y) => x + y, 0) : 0;
    opts.forEach((o, i) => {
        const c = COL[i % COL.length];
        const b = h("button", { type: "button", class: "lv-opt", style: "--c:" + c }, h("b", "", letter(i)), h("span", "", o));
        if (!closed) {
            if (sel === i) b.classList.add("sel");
            if (quiz && mine) b.disabled = true;
            b.addEventListener("click", async () => {
                if (quiz && sent !== null) return;
                sel = i;
                list.querySelectorAll(".lv-opt").forEach((x, j) => x.classList.toggle("sel", j === i));
                if (await answer(a, i)) { sent = i; if (quiz) list.querySelectorAll(".lv-opt").forEach((x) => { x.disabled = true; }); }
            });
        } else if (quiz) {
            b.disabled = true;
            if (i === a.correct) b.classList.add("ok"); else if (i === sent) b.classList.add("bad"); else b.classList.add("dim");
        } else {
            b.disabled = true;
            if (i === sent) b.classList.add("sel");
        }
        list.append(b);
    });
    const parts = [who(), h("h2", "lv-q", a.q)];
    if (!closed && quiz && a.secs) {
        const bar = h("i"), wrap = h("div", "lv-bar", bar);
        const upd = () => { const left = a.t0 + a.secs * 1000 - now(); bar.style.width = Math.max(0, Math.min(100, left / (a.secs * 10))) + "%"; };
        upd(); tick = setInterval(upd, 200);
        parts.push(wrap);
    }
    parts.push(list);
    if (!closed) {
        const ok = h("div", "lv-ok", ic(mine || sent !== null ? "check" : "hand-pointer"), mine || sent !== null ? "Жауап жіберілді" : "Жауабыңды таңда");
        ok.id = "lvOk"; parts.push(ok);
    } else if (quiz) {
        const good = sent === a.correct;
        const p = s.scores && s.scores[me.uid];
        parts.push(h("div", "lv-big", ic(sent === null ? "clock" : good ? "face-grin-stars" : "face-sad-tear")));
        parts.push(h("div", "lv-ok", sent === null ? "Жауап бермедің" : good ? "Дұрыс!" : "Дұрыс жауап: " + letter(a.correct)));
        if (p) parts.push(h("div", "lv-pts", ic("star"), " " + p + " ұпай"));
    } else {
        parts.push(h("div", "lv-res", opts.map((o, i) => h("div", { class: "lv-row" + (i === sent ? " me" : ""), style: "--c:" + COL[i % COL.length] }, h("i", { style: "width:" + (total ? Math.round(cnt[i] * 100 / total) : 0) + "%" }), h("span", "", letter(i) + ". " + o), h("span", "", cnt[i])))));
    }
    put(h("div", "lv-card", parts));
};

const openView = (a, mine, closed) => {
    const ta = h("textarea", { class: "lv-in", maxlength: "300", placeholder: "Жауабыңды жаз..." });
    ta.value = mine && typeof mine.v === "string" ? mine.v : "";
    const st = h("div", "lv-ok", ""); st.hidden = true;
    const go = h("button", { class: "lv-btn go", type: "button" }, mine ? "Қайта жіберу" : "Жіберу");
    go.addEventListener("click", async () => {
        const v = ta.value.trim();
        if (!v) return;
        go.disabled = true;
        const ok = await answer(a, v);
        go.disabled = false;
        st.hidden = false; st.replaceChildren(ok ? ic("check") : "", ok ? "Жауап жіберілді" : "Жіберілмеді, қайталап көр");
        if (ok) go.textContent = "Қайта жіберу";
    });
    if (closed) { ta.disabled = true; st.hidden = false; st.replaceChildren(mine ? ic("check") : "", mine ? "Жауабың қабылданды" : "Сұрақ жабылды"); }
    put(h("div", "lv-card", who(), h("h2", "lv-q", a.q), ta, closed ? null : go, st));
};

start();
})();
