(function () {
"use strict";
const BB = window.BB;
const UA = () => window.UstaziumAccount;
const on = () => !!(UA() && UA().loggedIn());
const MAXB = 1750000;
const timers = {}, pending = {};
let warned = false;
const api = (p, m, b) => UA().api(p, m, b);

const push = (l) => {
    if (!on() || !l) return;
    clearTimeout(timers[l.id]);
    pending[l.id] = l;
    timers[l.id] = setTimeout(() => flush(l.id), 60000);
};
const flush = async (id) => {
    const l = pending[id];
    if (!l) return;
    delete pending[id];
    clearTimeout(timers[id]);
    const body = JSON.stringify(l);
    if (body.length > MAXB) { if (!warned) { warned = true; BB.toast("Сабақ бұлтқа сыймады: суреттер тым үлкен"); } return; }
    try { await api("/boards/" + id, "PUT", l); BB.cloud.ok = true; } catch (e) { if (e.code === "limit") BB.toast("Бұлтта 40 сабақ шегі толды"); }
};
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") Object.keys(pending).forEach(flush); });
const del = async (id) => {
    if (!on()) return;
    clearTimeout(timers[id]);
    try { await api("/boards/" + id, "DELETE"); } catch (e) { }
};
const sync = async (skipId) => {
    if (!on()) return 0;
    let n = 0;
    try {
        const remote = (await api("/boards")).list || [];
        const local = await BB.db.all();
        for (const r of remote) {
            const l = local.find((x) => x.id === r.id);
            if (r.id === skipId) continue;
            if (!l || (r.updated || 0) > (l.updated || 0)) {
                try { const d = (await api("/boards/" + r.id)).data; if (d && Array.isArray(d.slides)) { await BB.db.put("lessons", d); n++; } } catch (e) { }
            }
        }
        local.filter((l) => !remote.some((r) => r.id === l.id) || remote.find((r) => r.id === l.id).updated < l.updated).forEach((l) => push(l));
    } catch (e) { return 0; }
    return n;
};
BB.cloud = { on, push, del, sync, flush, ok: false };
})();
