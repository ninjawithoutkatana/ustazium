(function () {
"use strict";
if (window.UstaziumLive) return;
const C = () => window.USTAZIUM_LIVE || {};
const K = "ustazium-live-auth";
const ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const configured = () => !!(C().db && C().apiKey);
const base = () => String(C().db).replace(/\/+$/, "");
const idUrl = () => C().idUrl || "https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=" + encodeURIComponent(C().apiKey);
const tokUrl = () => C().tokenUrl || "https://securetoken.googleapis.com/v1/token?key=" + encodeURIComponent(C().apiKey);
const load = () => { try { return JSON.parse(localStorage.getItem(K)) || null; } catch (e) { return null; } };
const keep = (a) => { try { localStorage.setItem(K, JSON.stringify(a)); } catch (e) { } };
let A = load();
let inflight = null;

const fresh = (r) => ({ uid: r.localId || r.user_id, refresh: r.refreshToken || r.refresh_token, token: r.idToken || r.id_token, exp: Date.now() + (Number(r.expiresIn || r.expires_in) || 3600) * 1000 });
const post = async (url, body, form) => {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": form ? "application/x-www-form-urlencoded" : "application/json" }, body: form ? new URLSearchParams(body).toString() : JSON.stringify(body) });
    if (!res.ok) throw new Error("auth");
    return res.json();
};
const auth = () => {
    if (A && A.exp - 90000 > Date.now()) return Promise.resolve(A);
    if (inflight) return inflight;
    inflight = (async () => {
        try {
            if (A && A.refresh) {
                try { const r = fresh(await post(tokUrl(), { grant_type: "refresh_token", refresh_token: A.refresh }, true)); A = r; keep(A); return A; } catch (e) { }
            }
            A = fresh(await post(idUrl(), { returnSecureToken: true }));
            keep(A);
            return A;
        } finally { inflight = null; }
    })();
    return inflight;
};
const url = (path, a, extra) => base() + path + ".json?auth=" + encodeURIComponent(a.token) + (extra || "");
const rest = async (method, path, body) => {
    const a = await auth();
    const res = await fetch(url(path, a), { method, headers: body === undefined ? undefined : { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
    if (res.status === 401 || res.status === 403) { const e = new Error("denied"); e.code = "denied"; throw e; }
    if (!res.ok) throw new Error("http " + res.status);
    return res.json();
};
const SV = { ".sv": "timestamp" };

const put = (obj, path, val) => {
    const seg = path.split("/").filter(Boolean);
    if (!seg.length) return val;
    let o = obj && typeof obj === "object" ? obj : {};
    const root = o;
    for (let i = 0; i < seg.length - 1; i++) {
        if (!o[seg[i]] || typeof o[seg[i]] !== "object") o[seg[i]] = {};
        o = o[seg[i]];
    }
    const last = seg[seg.length - 1];
    if (val === null || val === undefined) delete o[last]; else o[last] = val;
    return root;
};

const watch = (path, cb, onState) => {
    let es = null, stopped = false, tree = null, timer = 0, retry = 0, queued = false;
    const emit = () => {
        if (queued) return;
        queued = true;
        Promise.resolve().then(() => { queued = false; if (!stopped) cb(tree === null || tree === undefined ? null : JSON.parse(JSON.stringify(tree))); });
    };
    const state = (v) => { if (onState) onState(v); };
    const open = async () => {
        if (stopped) return;
        let a;
        try { a = await auth(); } catch (e) { state(false); timer = setTimeout(open, Math.min(15000, 1500 * ++retry)); return; }
        if (stopped) return;
        es = new EventSource(url(path, a));
        es.addEventListener("open", () => { retry = 0; state(true); });
        es.addEventListener("put", (e) => { try { const m = JSON.parse(e.data); tree = put(tree, m.path, m.data); if (m.path === "/" && (m.data === null || m.data === undefined)) tree = null; emit(); } catch (x) { } });
        es.addEventListener("patch", (e) => { try { const m = JSON.parse(e.data); Object.keys(m.data || {}).forEach((k) => { tree = put(tree, (m.path === "/" ? "" : m.path) + "/" + k, m.data[k]); }); emit(); } catch (x) { } });
        const reopen = () => { try { es.close(); } catch (x) { } state(false); if (!stopped) timer = setTimeout(open, Math.min(15000, 800 * ++retry)); };
        es.addEventListener("auth_revoked", () => { A = Object.assign({}, A, { exp: 0 }); reopen(); });
        es.addEventListener("cancel", reopen);
        es.addEventListener("error", () => { if (es.readyState === 2) reopen(); else state(false); });
    };
    open();
    return { stop: () => { stopped = true; clearTimeout(timer); try { es && es.close(); } catch (e) { } } };
};

const code = () => Array.from({ length: 5 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join("");
const norm = (c) => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);

window.UstaziumLive = {
    configured,
    SV,
    norm,
    uid: async () => (await auth()).uid,
    get: (p) => rest("GET", p),
    set: (p, v) => rest("PUT", p, v),
    update: (p, v) => rest("PATCH", p, v),
    remove: (p) => rest("DELETE", p),
    watch,
    offset: async (path) => { const t0 = Date.now(); const v = await rest("PUT", path, SV); return Number(v) - (t0 + Date.now()) / 2; },
    create: async (title, roster) => {
        const uid = await window.UstaziumLive.uid();
        for (let i = 0; i < 6; i++) {
            const c = code();
            if (await rest("GET", "/live/" + c + "/owner")) continue;
            await rest("PUT", "/live/" + c, { owner: uid, created: SV, title: String(title || "").slice(0, 60), roster: roster && roster.length ? roster.slice(0, 100) : null });
            return c;
        }
        throw new Error("busy");
    }
};
})();
