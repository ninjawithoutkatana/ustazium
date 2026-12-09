(function () {
    "use strict";
    var KOKORO = "https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js";
    var PIPER = "https://cdn.jsdelivr.net/npm/@mintplex-labs/piper-tts-web@1.0.4/+esm";
    var KK_VOICE = "kk_KZ-issai-high";
    var KK_SPEAKER = 0;
    var KOKORO_MODEL = "onnx-community/Kokoro-82M-v1.0-ONNX";
    var EN_VOICE = "af_heart";
    var VER = "v5";
    var FLAG_PREFIX = "ustazium-vp4:";
    var CLIPS = "ustazium-voice-clips-" + VER;
    var W_MODELS = 0.5;
    var WEIGHT = { kk: 0.58, en: 0.42 };
    var SILENT = "data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==";

    var ok = { kk: false, en: false }, usable = false, finished = false, listeners = [];
    var startPromise = null, workerPromise = null, worker = null, pending = {}, seq = 0, queue = { kk: Promise.resolve(), en: Promise.resolve() }, gen = {}, gate = Promise.resolve(), gateRes = null;
    var mem = {}, shared = null, unsaved = 0, storePromise = null;
    var parts = { kk: 0, en: 0 }, clipFrac = 0;

    function put(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
    function noop() {}

    var scr = null, fill = null, pct = null, steps = null;
    function showScreen() {
        if (scr || !document.body) return;
        scr = document.createElement("div");
        scr.className = "uv-screen";
        scr.setAttribute("role", "status");
        scr.innerHTML =
            '<div class="uv-box">' +
            '<div class="uv-stage">' +
            '<svg class="uv-owl" viewBox="0 0 150 130" aria-hidden="true">' +
            '<g stroke="#1f1b3d" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">' +
            '<path d="M30 82q-14 18 4 32l10-6z" fill="#8a6ee8"/><path d="M110 82q14 18-4 32l-10-6z" fill="#8a6ee8"/>' +
            '<ellipse cx="70" cy="78" rx="42" ry="44" fill="#b79cff"/>' +
            '<ellipse cx="70" cy="92" rx="25" ry="26" fill="#fff3d6" stroke="none"/>' +
            '<path d="M30 38L70 20l40 18-40 16z" fill="#1f1b3d"/><path d="M104 40v18" fill="none" stroke="#ffd93d"/><circle cx="104" cy="60" r="4" fill="#ffd93d" stroke="none"/>' +
            '<g class="uv-eyes"><circle cx="53" cy="66" r="14" fill="#fff"/><circle cx="87" cy="66" r="14" fill="#fff"/>' +
            '<circle class="uv-pupil" cx="55" cy="67" r="6" fill="#1f1b3d" stroke="none"/><circle class="uv-pupil" cx="85" cy="67" r="6" fill="#1f1b3d" stroke="none"/></g>' +
            '<path d="M63 78h14l-7 12z" fill="#ffd93d"/>' +
            '<ellipse cx="55" cy="122" rx="9" ry="5" fill="#ffd93d"/><ellipse cx="85" cy="122" rx="9" ry="5" fill="#ffd93d"/>' +
            '<g class="uv-waves" fill="none"><path d="M118 70q7 8 0 16"/><path d="M127 62q13 16 0 32"/><path d="M136 54q19 24 0 48"/></g>' +
            '</g></svg>' +
            '</div>' +
            '<h2 class="uv-title">Сабаққа дайындалудамыз</h2>' +
            '<ol class="uv-steps"><li class="uv-s is-on"><b>1</b><span>Дауыстарды жүктеу</span></li><li class="uv-s"><b>2</b><span>Фразаларды дайындау</span></li></ol>' +
            '<div class="uv-bar"><i class="uv-fill"></i></div>' +
            '<div class="uv-pct">0%</div>' +
            '<p class="uv-note">Бұл тек бірінші ашқанда болады. Келесіде бет бірден ашылады.</p>' +
            '<p class="uv-warn">Жүктеу біткенше бетті жаңартпаңыз және жаппаңыз.</p>' +
            '</div>';
        fill = scr.querySelector(".uv-fill");
        pct = scr.querySelector(".uv-pct");
        steps = scr.querySelectorAll(".uv-s");
        document.body.appendChild(scr);
        document.documentElement.classList.add("uv-lock");
        window.addEventListener("beforeunload", guard);
    }
    function guard(e) { e.preventDefault(); e.returnValue = ""; }
    function hideScreen() {
        window.removeEventListener("beforeunload", guard);
        document.documentElement.classList.remove("uv-lock");
        if (!scr) return;
        var s = scr;
        scr = null;
        s.classList.add("is-done");
        setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 450);
    }
    function phase(n) {
        if (!steps) return;
        steps[0].className = "uv-s " + (n > 1 ? "is-done" : "is-on");
        steps[1].className = "uv-s " + (n > 1 ? "is-on" : "");
    }
    function paint() {
        var m = Math.max(0, Math.min(1, parts.kk * WEIGHT.kk + parts.en * WEIGHT.en));
        var v = m * W_MODELS + Math.max(0, Math.min(1, clipFrac)) * (1 - W_MODELS);
        if (fill) fill.style.width = (v * 100) + "%";
        if (pct) pct.textContent = Math.round(v * 100) + "%";
    }

    function workerMain() {
        var C = self.CFG, kokoro = null;
        function post(m, t) { self.postMessage(m, t || []); }
        function msg(e) { return String((e && e.message) || e); }
        async function loadKokoro() {
            try {
                var m = await import(C.KOKORO), files = {};
                kokoro = await m.KokoroTTS.from_pretrained(C.MODEL, {
                    dtype: "q8", device: "wasm",
                    progress_callback: function (d) {
                        if (!d || !d.file || !d.total) return;
                        files[d.file] = { l: d.loaded || 0, t: d.total };
                        var l = 0, t = 0;
                        for (var u in files) { l += files[u].l; t += files[u].t; }
                        post({ type: "progress", lang: "en", v: t ? Math.min(1, l / t) : 0 });
                    }
                });
                post({ type: "ready", lang: "en" });
            } catch (e) { post({ type: "fail", lang: "en", err: msg(e) }); }
        }
        self.onmessage = async function (e) {
            var m = e.data;
            if (m.type === "init") { loadKokoro(); return; }
            try {
                {
                    var r = await kokoro.generate(m.text, { voice: C.EN });
                    var a = r.audio;
                    post({ type: "audio", id: m.id, samples: a, rate: r.sampling_rate || 24000 }, [a.buffer]);
                }
            } catch (err) { post({ type: "err", id: m.id, err: msg(err) }); }
        };
    }
    var WORKER_SRC = "self.CFG=" + JSON.stringify({
        KOKORO: KOKORO, MODEL: KOKORO_MODEL, EN: EN_VOICE
    }) + ";\n(" + workerMain.toString() + ")();";

    function startWorker() {
        return new Promise(function (resolve) {
            var done = { kk: true, en: false };
            function check() { if (done.kk && done.en) resolve(); }
            var url;
            try {
                url = URL.createObjectURL(new Blob([WORKER_SRC], { type: "text/javascript" }));
                worker = new Worker(url, { type: "module" });
            } catch (e) {
                console.warn("[Ustazium voice] worker", e);
                resolve();
                return;
            }
            var limit = setTimeout(function () { done.kk = true; done.en = true; resolve(); }, 20 * 60 * 1000);
            worker.onerror = function (e) {
                console.warn("[Ustazium voice] worker error", e && e.message);
                done.kk = true; done.en = true; clearTimeout(limit); resolve();
            };
            worker.onmessage = function (e) {
                var m = e.data;
                if (m.type === "progress") { parts[m.lang] = m.v; paint(); }
                else if (m.type === "ready") { ok[m.lang] = true; parts[m.lang] = 1; paint(); done[m.lang] = true; check(); }
                else if (m.type === "fail") { console.warn("[Ustazium voice]", m.lang, m.err); done[m.lang] = true; check(); }
                else if (m.type === "audio") {
                    var r = pending[m.id]; delete pending[m.id];
                    if (r) r.res(m.wav ? new Blob([m.wav], { type: "audio/wav" }) : wav(m.samples, m.rate));
                } else if (m.type === "err") {
                    var q = pending[m.id]; delete pending[m.id];
                    console.warn("[Ustazium voice] synth", m.err);
                    if (q) q.rej(new Error(m.err));
                }
            };
            worker.postMessage({ type: "init" });
        });
    }
    var piper = null, kkId = null;
    function loadPiper() {
        return import(PIPER).then(function (m) {
            piper = m;
            kkId = KK_VOICE;
            return Promise.resolve(piper.stored()).catch(function () { return []; });
        }).then(function (have) {
            if ((have || []).indexOf(kkId) >= 0) return;
            var files = {};
            return piper.download(kkId, function (p) {
                if (!p || !p.total) return;
                files[p.url] = p;
                var l = 0, t = 0;
                for (var u in files) { l += files[u].loaded; t += files[u].total; }
                parts.kk = t ? l / t : 0;
                paint();
            });
        }).then(function () {
            ok.kk = true; parts.kk = 1; paint();
        }).catch(function (e) {
            console.warn("[Ustazium voice] kk", e && e.message);
        });
    }
    function kkPredict(t) {
        var args = { text: kkClean(t), voiceId: kkId, speakerId: KK_SPEAKER };
        return Promise.resolve(piper.predict(args)).catch(function (e) {
            if (!/protobuf|graph|session|fetch|network/i.test(String(e && e.message))) throw e;
            return Promise.resolve(piper.remove ? piper.remove(kkId) : (piper.flush && piper.flush())).catch(noop).then(function () {
                return piper.download(kkId, function () {});
            }).then(function () { return piper.predict(args); });
        });
    }
    function ensureWorker() {
        if (!workerPromise) workerPromise = Promise.all([startWorker(), loadPiper()]);
        return workerPromise;
    }

    function unlock() {
        if (!shared) shared = new Audio();
        if (shared.dataset && shared.dataset.unlocked) return;
        try {
            shared.src = SILENT;
            var p = shared.play();
            if (p && p.catch) p.catch(function () {});
            if (shared.dataset) shared.dataset.unlocked = "1";
        } catch (e) {}
    }

    function segments(text, lang) {
        if (lang !== "kk") return [{ t: text, l: "en" }];
        var out = [], re = /[A-Za-z][A-Za-z'’\-]*(?:[ ,.?!]+[A-Za-z][A-Za-z'’\-]*)*[.?!]?/g, last = 0, m;
        while ((m = re.exec(text))) {
            if (m.index > last) out.push({ t: text.slice(last, m.index), l: "kk" });
            out.push({ t: m[0], l: "en" });
            last = m.index + m[0].length;
        }
        if (last < text.length) out.push({ t: text.slice(last), l: "kk" });
        return out.filter(function (x) { return /[A-Za-zА-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүІіҺһ]/.test(x.t); });
    }

    function kkClean(t) {
        return t.replace(/[—–]/g, ", ").replace(/[«»"()]/g, "").replace(/\s+/g, " ").replace(/^[\s,]+/, "").trim();
    }

    function chunks(text, lang) {
        var out = [];
        segments(text, lang).forEach(function (s) {
            if (s.l !== "kk") { var t = s.t.replace(/\s+/g, " ").trim(); if (t) out.push({ l: "en", t: t }); return; }
            var parts2 = kkClean(s.t).match(/[^.?!…]+[.?!…]*/g) || [];
            parts2.forEach(function (p) {
                p = p.trim();
                if (/[А-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүІіҺһ]/.test(p)) out.push({ l: "kk", t: p });
            });
        });
        return out;
    }

    function wav(samples, rate) {
        var n = samples.length, b = new ArrayBuffer(44 + n * 2), v = new DataView(b);
        function w(o, s) { for (var i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); }
        w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVEfmt ");
        v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
        v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
        w(36, "data"); v.setUint32(40, n * 2, true);
        for (var i = 0; i < n; i++) { var s = Math.max(-1, Math.min(1, samples[i])); v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true); }
        return new Blob([b], { type: "audio/wav" });
    }

    function openStore() {
        if (!storePromise) storePromise = (window.caches ? caches.open(CLIPS) : Promise.reject(new Error("no cache"))).catch(function () { return null; });
        return storePromise;
    }
    function clipKey(l, t) { return location.origin + "/__uv/" + VER + "/" + l + "/" + encodeURIComponent(t); }

    function getClip(l, t) {
        var k = l + "|" + t;
        if (mem[k]) return mem[k];
        var p = openStore().then(function (c) { return c ? c.match(clipKey(l, t)) : null; })
            .then(function (r) { return r ? r.blob() : null; })
            .then(function (b) { if (!b) { delete mem[k]; return null; } return URL.createObjectURL(b); })
            .catch(function () { delete mem[k]; return null; });
        mem[k] = p;
        return p;
    }

    function synth(l, t) {
        var job = queue[l].then(function () {
            if (l === "kk") return kkPredict(t);
            return new Promise(function (res, rej) {
                var id = ++seq;
                pending[id] = { res: res, rej: rej };
                worker.postMessage({ type: "synth", id: id, lang: l, text: t });
            });
        });
        queue[l] = job.catch(noop);
        return job;
    }

    function generate(l, t) {
        var k = l + "|" + t;
        if (gen[k]) return gen[k];
        gen[k] = ensureWorker().then(function () {
            if (!ok[l]) throw new Error("off");
            return synth(l, t);
        }).then(function (blob) {
            var url = URL.createObjectURL(blob);
            mem[k] = Promise.resolve(url);
            return openStore().then(function (c) {
                if (!c) { unsaved++; return url; }
                return c.put(clipKey(l, t), new Response(blob, { headers: { "Content-Type": "audio/wav" } })).then(function () { return url; }, function () { unsaved++; return url; });
            });
        });
        gen[k].catch(function () { delete gen[k]; });
        return gen[k];
    }

    function hash(s) {
        var h = 5381;
        for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
        return (h >>> 0).toString(36);
    }

    function start(items) {
        if (startPromise) return startPromise;
        var list = [], seen = {};
        items.forEach(function (it) {
            chunks(it.t, it.l).forEach(function (c) {
                var k = c.l + "|" + c.t;
                if (!seen[k]) { seen[k] = 1; c.first = !!it.first; list.push(c); }
                else if (it.first) { list.forEach(function (x) { if (x.l + "|" + x.t === k) x.first = true; }); }
            });
        });
        var flagKey = FLAG_PREFIX + location.pathname;
        var sig = hash(VER + "\n" + list.map(function (c) { return c.l + "|" + c.t; }).join("\n"));
        gate = new Promise(function (r) { gateRes = r; });
        function finish() {
            if (gateRes) gateRes();
            usable = usable || ok.kk || ok.en;
            finished = true;
            hideScreen();
            listeners.splice(0).forEach(function (f) { f(usable); });
        }
        startPromise = Promise.all(list.map(function (c) { return getClip(c.l, c.t); })).then(function (urls) {
            var missing = list.filter(function (c, i) { return !urls[i]; });
            if (!missing.length) { usable = true; put(flagKey, sig); finish(); return; }
            put(flagKey, null);
            showScreen();
            return ensureWorker().then(function () {
                if (!ok.en && !ok.kk) { finish(); return; }
                phase(2);
                var block = missing.filter(function (c) { return c.first; });
                if (!block.length) block = missing.slice(0, 6);
                var total = block.length, n = 0;
                clipFrac = 0; paint();
                var lanes = ["kk", "en"].map(function (l) {
                    var mine = missing.filter(function (c) { return c.l === l; });
                    mine.sort(function (a, b) { return (b.first ? 1 : 0) - (a.first ? 1 : 0); });
                    return mine.reduce(function (p, c) {
                        return p.then(function () {
                            var job = ok[l] ? generate(l, c.t).catch(function (e) { console.warn("[Ustazium voice] clip", e && e.message); unsaved++; }) : (unsaved++, Promise.resolve());
                            return job.then(function () {
                                if (block.indexOf(c) >= 0) { n++; clipFrac = n / total; paint(); if (n >= total) finish(); }
                            });
                        });
                    }, Promise.resolve());
                });
                return Promise.all(lanes).then(function () {
                    if (!unsaved && ok.en && ok.kk) put(flagKey, sig);
                    finish();
                });
            });
        }).catch(function (e) { console.warn("[Ustazium voice]", e && e.message); finish(); });
        return startPromise;
    }

    function prepare(text, lang) {
        return gate.then(function () {
            var cs = chunks(text, lang);
            if (!cs.length) throw new Error("off");
            return Promise.all(cs.map(function (c) {
                return getClip(c.l, c.t).then(function (u) { return u || generate(c.l, c.t); });
            }));
        });
    }

    function play(urls, token, alive, onEnd, onFail) {
        if (!shared) shared = new Audio();
        var i = 0;
        function step() {
            if (!alive()) return;
            if (i >= urls.length) { onEnd(); return; }
            shared.onended = null;
            shared.onerror = null;
            shared.src = urls[i++];
            shared.onended = function () { shared.onended = null; shared.onerror = null; step(); };
            shared.onerror = function () { shared.onended = null; shared.onerror = null; onFail(); };
            var p = shared.play();
            if (p && p.catch) p.catch(function () { shared.onended = null; shared.onerror = null; onFail(); });
        }
        step();
    }

    window.UstaziumVoice = {
        start: start,
        ready: function (cb) { if (finished) cb(usable); else listeners.push(cb); },
        isReady: function () { return usable; },
        status: function () { return { kk: ok.kk, en: ok.en, usable: usable }; },
        unlock: unlock,
        prepare: prepare,
        prefetch: function (text, lang) { prepare(text, lang).catch(noop); },
        play: play,
        audio: function () { if (!shared) shared = new Audio(); return shared; }
    };
})();
