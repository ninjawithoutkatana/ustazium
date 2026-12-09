(function () {
    var STORE = "ustazium-lessons-3";
    var $ = function (id) { return document.getElementById(id); };
    var state = { best: 0, done: {} };
    try { var saved = JSON.parse(localStorage.getItem(STORE) || "null"); if (saved) state = Object.assign(state, saved); } catch (e) {}
    function save() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {} }

    var synth = window.speechSynthesis;
    var UV = window.UstaziumVoice || null;
    function say(text) { speakSeq([{ t: text, l: "en-GB" }]); }
    var sharedAudio = null, curAudio = null;
    function stopAudio() { if (curAudio) { curAudio.onended = null; curAudio.onerror = null; try { curAudio.pause(); } catch (e) {} curAudio = null; } }
    function stopSay() { speakToken++; stopAudio(); if (synth) synth.cancel(); }
    var speakToken = 0, voices = [];
    function loadVoices() { if (synth) voices = synth.getVoices() || []; }
    loadVoices();
    if (synth && synth.addEventListener) synth.addEventListener("voiceschanged", loadVoices);
    function pickVoice(lang) {
        var base = lang.slice(0, 2).toLowerCase();
        var v = voices.filter(function (x) { return (x.lang || "").toLowerCase().replace("_", "-").indexOf(base) === 0; });
        if (!v.length && base === "kk") v = voices.filter(function (x) { return (x.lang || "").toLowerCase().indexOf("ru") === 0; });
        return v[0] || null;
    }
    function speakSeq(items, done) {
        var my = ++speakToken, i = 0;
        stopAudio();
        if (synth) synth.cancel();
        function tts(it) {
            if (!synth) { next(); return; }
            var u = new SpeechSynthesisUtterance(it.t);
            var voice = pickVoice(it.l);
            u.lang = voice && voice.lang ? voice.lang : it.l;
            if (voice) u.voice = voice;
            u.rate = it.l === "en-GB" ? 0.85 : 0.92;
            var fired = false, timer = 0;
            function adv() { if (fired) return; fired = true; clearTimeout(timer); next(); }
            u.onend = adv;
            u.onerror = adv;
            timer = setTimeout(adv, it.t.length * 110 + 2500);
            synth.speak(u);
        }
        function fb(it) { tts(it); }
        function engineSay(it) {
            if (!UV) { fb(it); return; }
            UV.prepare(it.t, it.l.slice(0, 2).toLowerCase()).then(function (urls) {
                if (my !== speakToken) return;
                curAudio = UV.audio();
                UV.play(urls, my, function () { return my === speakToken; }, function () { if (my === speakToken) next(); }, function () { if (my === speakToken) fb(it); });
            }).catch(function () { if (my === speakToken) fb(it); });
        }
        function next() {
            if (my !== speakToken) return;
            if (i >= items.length) { if (done) done(); return; }
            var it = items[i++];
            if (!it.src) { engineSay(it); return; }
            if (!sharedAudio) sharedAudio = UV ? UV.audio() : new Audio();
            var a = sharedAudio, over = false;
            stopAudio();
            curAudio = a;
            a.src = it.src;
            function fallback() { if (over || my !== speakToken) return; over = true; engineSay(it); }
            a.onended = function () { if (over) return; over = true; next(); };
            a.onerror = fallback;
            var pr = a.play();
            if (pr && pr.catch) pr.catch(fallback);
        }
        next();
    }

    document.querySelectorAll(".gl-say").forEach(function (b) {
        if (UV) UV.ready(function (ok) { if (!ok && !synth) b.hidden = true; });
        else if (!synth) { b.hidden = true; return; }
        b.addEventListener("click", function () {
            if (UV) UV.unlock();
            say(b.getAttribute("data-say"));
            b.classList.add("is-on");
            setTimeout(function () { b.classList.remove("is-on"); }, 1400);
        });
    });

    var tabIds = ["explain", "video", "slides", "cards", "tasks", "test"];
    var navLinks = Array.prototype.slice.call(document.querySelectorAll(".gl-nav a"));
    var navEl = document.querySelector(".gl-nav");
    function showTab(id, scroll) {
        if (tabIds.indexOf(id) < 0) id = "explain";
        tabIds.forEach(function (t) { var el = $(t); if (el) el.classList.toggle("is-off", t !== id); });
        var cta = $("cta");
        if (cta) cta.classList.toggle("is-off", id !== "explain");
        navLinks.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === "#" + id); });
        var act = document.querySelector(".gl-nav a.is-active");
        if (act && navEl) navEl.scrollTo({ left: act.offsetLeft - 20, behavior: "smooth" });
        if (scroll && navEl) {
            var top = navEl.getBoundingClientRect().top + window.pageYOffset - 12;
            if (window.pageYOffset > top) window.scrollTo({ top: top, behavior: "smooth" });
        }
    }
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
        var id = a.getAttribute("href").slice(1);
        if (tabIds.indexOf(id) < 0) return;
        a.addEventListener("click", function (e) {
            e.preventDefault();
            showTab(id, true);
            try { history.replaceState(null, "", "#" + id); } catch (er) {}
        });
    });
    showTab((location.hash || "").slice(1), false);

    function ic(name, cls, delay) {
        return '<div class="gv-item ' + (cls || "") + '" style="animation-delay:' + (delay || 0) + 's"><svg viewBox="0 0 64 64"><use href="#i-' + name + '"/></svg></div>';
    }
    function ghost(name, delay) {
        return '<div class="gv-item gv-ghost" style="animation-delay:.2s;--d:' + delay + 's"><svg viewBox="0 0 64 64"><use href="#i-' + name + '"/></svg></div>';
    }

    var scenes = [
        { dur: 6000, kz: "Бүгін қазір болып жатқан істі ағылшын тілінде айтуды үйренеміз.", say: "Present Continuous.", cap: "Бүгін қазір болып жатқан істі айтуды үйренеміз",
          html: '<h3 class="gv-title">Present Continuous</h3><p class="gv-sub">right now</p><div class="gv-row">' + ic("tv", "", .6) + ic("ball", "", .9) + ic("book", "", 1.2) + ic("cat", "", 1.5) + '</div>' },
        { dur: 8000, kz: "Қазір болып жатқан іс үшін am, is немесе are қосып, етістікке ing жалғаймыз. Мен қазір кітап оқып жатырмын.", say: "I am reading a book now.", cap: "am / is / are + етістік-ing",
          html: '<div class="gv-row">' + ic("book", "big", .2) + '</div><p class="gv-sentence" style="animation-delay:.9s">I <mark>am reading</mark> a book now.</p>' },
        { dur: 9000, kz: "He, she, it болса is қолданамыз. We, you, they болса are қолданамыз. Ол футбол ойнап жатыр. Олар теледидар көріп жатыр.", say: "He is playing football. They are watching TV.", cap: "he / she / it + is · we / you / they + are",
          html: '<div class="gv-row">' + ic("ball", "big", .2) + ic("tv", "big", .6) + '</div><p class="gv-sentence" style="animation-delay:1.1s">He <mark>is playing</mark> football.</p><p class="gv-sentence" style="animation-delay:2.9s">They <mark>are watching</mark> TV.</p>' },
        { dur: 10500, kz: "Етістікке ing қосамыз. Егер етістік e әрпімен бітсе, e түсіп қалады. Қысқа етістікте соңғы дауыссыз екі есе болады.", say: "Play, playing. Make, making. Run, running.", cap: "Етістікке -ing қосу ережесі",
          html: '<ul class="gv-recap"><li style="--d:.4s"><b>✓</b>play → play<mark>ing</mark></li><li style="--d:1.8s"><b>✓</b>make → mak<mark>ing</mark> (e түседі)</li><li style="--d:3.2s"><b>✓</b>run → run<mark>n</mark>ing (n екеу)</li></ul>' },
        { dur: 9500, kz: "Болымсыз сөйлемде am, is, are сөзінен кейін not қосамыз. Мен ұйықтап жатқан жоқпын. Ол ұйықтап жатқан жоқ.", say: "I am not sleeping. She isn't sleeping. They aren't sleeping.", cap: "Болымсыз: am not / isn't / aren't + етістік-ing",
          html: '<div class="gv-row">' + ghost("cat", 1.1) + '</div><p class="gv-sentence" style="animation-delay:.6s">I <mark class="neg">am not</mark> sleeping.</p><p class="gv-sentence" style="animation-delay:2.9s">She <mark class="neg">isn\'t</mark> sleeping.</p>' },
        { dur: 10500, kz: "Сұрақ қою үшін am, is немесе are сөзін алға шығарамыз. Жауабы: Yes, she is, немесе No, they aren't.", say: "Is she reading? Yes, she is. Are they playing? No, they aren't.", cap: "Сұрақ: Am / Is / Are + бастауыш + етістік-ing?",
          html: '<div class="gv-qa"><p class="gv-q" style="--d:.2s">Is she reading?</p><p class="gv-a yes" style="--d:1.6s">Yes, she is.</p><p class="gv-q" style="--d:3.8s">Are they playing?</p><p class="gv-a" style="--d:5.4s">No, they aren\'t.</p></div>' },
        { dur: 7500, kz: "Керемет! Енді жаттығуларға өтейік.", say: "Great job! Now let's practise.", cap: "Енді жаттығуларға өтейік!",
          html: '<h3 class="gv-title" style="font-size:5.4cqw">Қорытынды</h3><ul class="gv-recap"><li style="--d:.4s"><b>✓</b>am / is / are + етістік-ing</li><li style="--d:1.4s"><b>✓</b>now, at the moment, Look!</li><li style="--d:2.4s"><b>✓</b>am not / isn\'t / aren\'t</li><li style="--d:3.4s"><b>✓</b>Is she …? Are they …?</li></ul>' }
    ];
    var total = scenes.reduce(function (s, x) { return s + x.dur; }, 0);

    function fmt(ms) { var s = Math.round(ms / 1000); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }

    (function video() {
        var stage = $("gvStage"), scene = $("gvScene"), big = $("gvBig"), play = $("gvPlay"), fill = $("gvFill"), track = $("gvTrack"), marks = $("gvMarks"), time = $("gvTime"), soundBtn = $("gvSound");
        if (!stage) return;
        var idx = 0, elapsed = 0, playing = false, started = false, sound = true, speaking = false, last = 0, raf = 0;
        var acc = 0;
        scenes.forEach(function (s, i) { acc += s.dur; if (i < scenes.length - 1) { var m = document.createElement("i"); m.style.left = (acc / total * 100) + "%"; marks.appendChild(m); } });

        function render() {
            var s = scenes[idx];
            scene.innerHTML = s.html + '<p class="gv-caption">' + s.cap + "</p>";
            if (sound && playing) narrate(s);
        }
        function narrate(sc) {
            speaking = true;
            var nx = scenes[scenes.indexOf(sc) + 1];
            speakSeq([{ t: sc.kz, l: "kk-KZ" }, { t: sc.say, l: "en-GB" }], function () { speaking = false; });
            if (UV && nx) { UV.prefetch(nx.say, "en"); }
        }
        function before() { var t = 0; for (var i = 0; i < idx; i++) t += scenes[i].dur; return t; }
        function paint() {
            var t = before() + elapsed;
            fill.style.width = (t / total * 100) + "%";
            time.textContent = fmt(t) + " / " + fmt(total);
        }
        function setPlayIcon() { play.innerHTML = '<i class="fas fa-' + (playing ? "pause" : "play") + '"></i>'; }
        function tick(now) {
            if (!playing) return;
            elapsed += now - last;
            last = now;
            if (elapsed >= scenes[idx].dur && sound && speaking) { elapsed = scenes[idx].dur; paint(); raf = requestAnimationFrame(tick); return; }
            if (elapsed >= scenes[idx].dur) {
                if (idx < scenes.length - 1) { idx++; elapsed = 0; render(); }
                else { playing = false; started = false; idx = scenes.length - 1; elapsed = scenes[idx].dur; stage.classList.add("is-paused"); big.hidden = false; big.firstElementChild.innerHTML = '<i class="fas fa-rotate-left" style="padding-left:0"></i>'; setPlayIcon(); paint(); speaking = false; stopSay(); return; }
            }
            paint();
            raf = requestAnimationFrame(tick);
        }
        function start() {
            if (!started && idx === scenes.length - 1 && elapsed >= scenes[idx].dur) { idx = 0; elapsed = 0; }
            if (!started) { render(); }
            started = true;
            playing = true;
            if (UV) UV.unlock();
            stage.classList.remove("is-paused", "is-poster");
            big.hidden = true;
            if (sound) narrate(scenes[idx]);
            last = performance.now();
            setPlayIcon();
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(tick);
        }
        function pause() { playing = false; speaking = false; stage.classList.add("is-paused"); stopSay(); setPlayIcon(); cancelAnimationFrame(raf); }
        function go(i) {
            idx = Math.max(0, Math.min(scenes.length - 1, i));
            elapsed = 0;
            started = true;
            render();
            paint();
            if (!playing) { start(); } else { last = performance.now(); }
        }
        play.addEventListener("click", function () { playing ? pause() : start(); });
        big.addEventListener("click", function () { if (idx === scenes.length - 1 && elapsed >= scenes[idx].dur) { idx = 0; elapsed = 0; started = false; big.firstElementChild.innerHTML = '<i class="fas fa-play"></i>'; } start(); });
        $("gvPrev").addEventListener("click", function () { go(elapsed > 1500 ? idx : idx - 1); });
        $("gvNext").addEventListener("click", function () { go(idx + 1); });
        track.addEventListener("click", function (e) {
            var r = track.getBoundingClientRect();
            var t = (e.clientX - r.left) / r.width * total, a = 0, i = 0;
            for (; i < scenes.length; i++) { if (t < a + scenes[i].dur) break; a += scenes[i].dur; }
            go(Math.min(i, scenes.length - 1));
        });
        stage.addEventListener("click", function (e) { if (e.target.closest(".gv-big-play")) return; playing ? pause() : start(); });
        soundBtn.addEventListener("click", function () {
            sound = !sound;
            soundBtn.classList.toggle("is-off", !sound);
            soundBtn.innerHTML = '<i class="fas fa-volume-' + (sound ? "high" : "xmark") + '"></i>';
            speaking = false;
            if (sound && playing) narrate(scenes[idx]); else stopSay();
        });
        soundBtn.classList.remove("is-off");
        soundBtn.innerHTML = '<i class="fas fa-volume-high"></i>';
        stage.classList.add("is-paused", "is-poster");
        render();
        paint();
        setPlayIcon();
        if ("IntersectionObserver" in window) {
            new IntersectionObserver(function (en) { if (!en[0].isIntersecting && playing) pause(); }, { threshold: 0.1 }).observe(stage);
        }
    })();

    (function slides() {
        var root = $("gs");
        if (!root) return;
        var list = Array.prototype.slice.call(root.querySelectorAll(".gs-slide")), dots = $("gsDots"), count = $("gsCount"), cur = 0;
        list.forEach(function (s, i) {
            var b = document.createElement("button");
            b.type = "button";
            b.setAttribute("aria-label", "Слайд " + (i + 1));
            b.addEventListener("click", function () { show(i); });
            dots.appendChild(b);
        });
        function show(i) {
            cur = Math.max(0, Math.min(list.length - 1, i));
            list.forEach(function (s, k) { s.classList.toggle("is-on", k === cur); });
            Array.prototype.forEach.call(dots.children, function (d, k) { d.classList.toggle("is-on", k === cur); });
            count.textContent = (cur + 1) + " / " + list.length;
            $("gsPrev").disabled = cur === 0;
            $("gsNext").disabled = cur === list.length - 1;
            $("gsPrev").style.opacity = cur === 0 ? ".45" : "";
            $("gsNext").style.opacity = cur === list.length - 1 ? ".45" : "";
        }
        $("gsPrev").addEventListener("click", function () { show(cur - 1); });
        $("gsNext").addEventListener("click", function () { show(cur + 1); });
        root.tabIndex = 0;
        root.addEventListener("keydown", function (e) {
            if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); show(cur + 1); }
            if (e.key === "ArrowLeft") { e.preventDefault(); show(cur - 1); }
        });
        var sx = 0;
        $("gsStage").addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
        $("gsStage").addEventListener("touchend", function (e) {
            var dx = e.changedTouches[0].clientX - sx;
            if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
        });
        var full = $("gsFull");
        if (!root.requestFullscreen) full.hidden = true;
        full.addEventListener("click", function () {
            if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen();
        });
        document.addEventListener("fullscreenchange", function () {
            full.innerHTML = '<i class="fas fa-' + (document.fullscreenElement ? "compress" : "expand") + '"></i>';
        });
        show(0);
    })();

    (function flashcards() {
        var cards = [
            { tag: "Сөйлем", art: "book", f: "Мен қазір кітап оқып жатырмын.", b: "I am reading a book now.", say: 1 },
            { tag: "Сөйлем", art: "ball", f: "Ол футбол ойнап жатыр.", b: "He is playing football.", say: 1 },
            { tag: "Сөйлем", art: "milk", f: "Мысық сүт ішіп жатыр.", b: "The cat is drinking milk.", say: 1 },
            { tag: "Сөйлем", art: "tv", f: "Біз теледидар көріп жатырмыз.", b: "We are watching TV.", say: 1 },
            { tag: "Сұрақ", art: "cup", f: "Сен не істеп жатырсың?", b: "What are you doing?", say: 1 },
            { tag: "Сұрақ", art: "dog", f: "Ит ұйықтап жатыр ма?", b: "Is the dog sleeping?", say: 1 },
            { tag: "Ереже", f: "Present Continuous формуласы қандай?", b: "am / is / are + етістік-ing", sb: "She is reading." },
            { tag: "Ереже", f: "e әрпімен біткен етістікке ing қалай жалғанады?", b: "e түсіп қалады", sb: "make → making, write → writing" },
            { tag: "Ереже", f: "run, sit, swim етістіктеріне ing қалай жалғанады?", b: "Соңғы дауыссыз екі еселенеді", sb: "running, sitting, swimming" },
            { tag: "Ереже", f: "Қандай сигнал сөздер қолданылады?", b: "now, at the moment, Look!, Listen!", sb: "Look! It is raining." },
            { tag: "Қатені тап", f: "He play football now.", sf: "Қатесін түзетіңіз", b: "He is playing football now.", say: 1 },
            { tag: "Қатені тап", f: "They are play chess.", sf: "Қатесін түзетіңіз", b: "They are playing chess.", say: 1 }
        ];
        var queue, known, flipped;
        var card = $("gfCard");
        if (!card) return;
        function reset() { queue = cards.map(function (c, i) { return i; }); known = 0; flipped = false; $("gfDone").classList.remove("is-on"); $("gfStage").classList.remove("is-off"); show(); }
        function show() {
            card.classList.remove("is-flipped");
            flipped = false;
            var c = cards[queue[0]];
            $("gfTagF").textContent = c.tag;
            $("gfTagB").textContent = c.tag;
            $("gfFront").textContent = c.f;
            $("gfSubF").textContent = c.sf || "";
            $("gfBack").textContent = c.b;
            $("gfSubB").textContent = c.sb || "";
            $("gfArt").innerHTML = c.art ? '<svg viewBox="0 0 64 64"><use href="#i-' + c.art + '"/></svg>' : "";
            $("gfArt").style.display = c.art ? "" : "none";
            $("gfCount").textContent = known + " / " + cards.length;
            $("gfBar").style.width = (known / cards.length * 100) + "%";
        }
        function finish() {
            $("gfStage").classList.add("is-off");
            $("gfDone").classList.add("is-on");
            $("gfDoneTitle").textContent = "Керемет!";
            $("gfDoneText").textContent = "Барлық " + cards.length + " карта үйренілді";
            $("gfBar").style.width = "100%";
            $("gfCount").textContent = cards.length + " / " + cards.length;
            state.done.cards = true;
            save();
        }
        card.addEventListener("click", function () { flipped = !flipped; card.classList.toggle("is-flipped", flipped); });
        $("gfNext").addEventListener("click", function () { queue.push(queue.shift()); show(); });
        $("gfPrev").addEventListener("click", function () { queue.unshift(queue.pop()); show(); });
        $("gfAgain").addEventListener("click", function () { queue.push(queue.shift()); show(); });
        $("gfKnow").addEventListener("click", function () {
            queue.shift();
            known++;
            if (!queue.length) finish(); else show();
        });
        $("gfRestart").addEventListener("click", reset);
        reset();
    })();

    function norm(s) {
        return s.toLowerCase().replace(/[’`]/g, "'").replace(/[.?!]+$/g, "").replace(/\s+/g, " ").trim();
    }
    function el(tag, cls, html) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (html != null) e.innerHTML = html;
        return e;
    }
    function shuffle(a) {
        var r = a.slice();
        for (var i = r.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = r[i]; r[i] = r[j]; r[j] = t; }
        return r;
    }

    var tabsEl = $("gxTabs"), panelsEl = $("gxPanels");
    var exercises = [];
    function addExercise(def) {
        var i = exercises.length;
        exercises.push(def);
        var tab = el("button", "gx-tab", '<i class="' + def.icon + '"></i> ' + def.name + ' <i class="fas fa-circle-check done"></i>');
        tab.type = "button";
        if (state.done[def.key]) tab.classList.add("is-done");
        tab.addEventListener("click", function () { activate(i); });
        tabsEl.appendChild(tab);
        var panel = el("div", "gx-panel");
        panel.innerHTML = "<h3>" + def.title + '</h3><p class="gx-desc">' + def.desc + "</p>";
        panelsEl.appendChild(panel);
        def.tab = tab;
        def.panel = panel;
        def.build(panel, function (ok, scoreText) {
            if (ok) { state.done[def.key] = true; tab.classList.add("is-done"); save(); }
        });
    }
    function activate(i) {
        exercises.forEach(function (d, k) { d.tab.classList.toggle("is-active", k === i); d.panel.classList.toggle("is-active", k === i); });
    }
    function footer(panel, total, finish, onReset) {
        var box = el("div", "gx-actions");
        var retry = el("button", "gl-btn", '<i class="fas fa-rotate-left"></i> Қайта');
        retry.type = "button";
        var score = el("span", "gx-score");
        box.appendChild(retry);
        box.appendChild(score);
        panel.appendChild(box);
        var ok = 0, answered = 0;
        retry.addEventListener("click", function () { ok = 0; answered = 0; score.textContent = ""; onReset(); });
        return {
            answer: function (q, good, fb) {
                if (q.dataset.done) return;
                q.dataset.done = "1";
                mark(q, good, fb);
                answered++;
                if (good) ok++;
                if (answered === total) { result(score, total, { ok: ok }); finish(ok === total); }
            }
        };
    }
    function mark(q, ok, fb) {
        q.classList.remove("is-ok", "is-bad");
        q.classList.add(ok ? "is-ok" : "is-bad");
        var f = q.querySelector(".gx-fb");
        if (f) f.textContent = ok ? "Дұрыс!" : fb;
    }
    function clearMark(q) {
        q.classList.remove("is-ok", "is-bad");
        delete q.dataset.done;
    }
    function result(score, n, done) {
        score.textContent = "Нәтиже: " + done.ok + " / " + n + (done.ok === n ? " 🎉" : "");
    }

    var ex1 = [
        { t: "Look! She ___ a picture.", o: ["draws", "is drawing"], a: "is drawing", e: "Look! — қазір болып жатқан іс, сондықтан is drawing." },
        { t: "I ___ to music now.", o: ["listen", "am listening"], a: "am listening", e: "now — Present Continuous: am listening." },
        { t: "They ___ football at the moment.", o: ["are playing", "play"], a: "are playing", e: "at the moment — қазір, сондықтан are playing." },
        { t: "My dad ___ the car now.", o: ["is washing", "washes"], a: "is washing", e: "now болса, is washing." },
        { t: "We ___ English now.", o: ["study", "are studying"], a: "are studying", e: "we + are + studying." },
        { t: "Listen! The baby ___.", o: ["is crying", "cries"], a: "is crying", e: "Listen! — қазір болып жатқан іс: is crying." },
        { t: "The children ___ in the park now.", o: ["are running", "run"], a: "are running", e: "run → running, n екеу болады." },
        { t: "He ___ a letter at the moment.", o: ["writes", "is writing"], a: "is writing", e: "write → writing, e түсіп қалады." }
    ];
    addExercise({
        key: "ex1", icon: "fas fa-list-check", name: "Етістік", title: "1-жаттығу. Дұрыс етістікті таңдаңыз",
        desc: "Сөйлемді толықтыратын дұрыс сөзді таңдаңыз.",
        build: function (panel, finish) {
            var list = el("div", "gx-list");
            var qs = ex1.map(function (d, i) {
                var q = el("div", "gx-q");
                q.innerHTML = '<div class="gx-qtext"><span class="gx-qnum">' + (i + 1) + '</span><span>' + d.t.replace("___", '<span class="gx-blank">&nbsp;&nbsp;?&nbsp;&nbsp;</span>') + '</span></div><div class="gx-opts"></div><div class="gx-fb"></div>';
                var box = q.querySelector(".gx-opts");
                d.o.forEach(function (o) {
                    var b = el("button", "gx-opt", o);
                    b.type = "button";
                    b.addEventListener("click", function () {
                        if (q.dataset.done) return;
                        box.querySelectorAll(".gx-opt").forEach(function (x) { x.classList.remove("is-picked"); x.disabled = true; });
                        b.classList.add("is-picked");
                        q.querySelector(".gx-blank").textContent = o;
                        f.answer(q, o === d.a, d.e);
                    });
                    box.appendChild(b);
                });
                list.appendChild(q);
                return q;
            });
            panel.appendChild(list);
            var f = footer(panel, qs.length, finish, function () {
                qs.forEach(function (q) {
                    clearMark(q);
                    q.querySelector(".gx-blank").innerHTML = "&nbsp;&nbsp;?&nbsp;&nbsp;";
                    q.querySelectorAll(".gx-opt").forEach(function (b) { b.disabled = false; b.classList.remove("is-picked"); });
                });
            });
        }
    });

    var ex2 = [
        { t: "I ___ reading a book.", a: "am", e: "I болса, am қолданылады." },
        { t: "She ___ sleeping now.", a: "is", e: "she болса, is қолданылады." },
        { t: "They ___ playing chess.", a: "are", e: "they болса, are қолданылады." },
        { t: "He ___ watching TV. (✘)", a: "isn't", e: "he-мен болымсыз сөйлемде — isn't." },
        { t: "We ___ eating lunch. (✘)", a: "aren't", e: "we-мен болымсыз сөйлемде — aren't." },
        { t: "I ___ running. (✘)", a: "am not", e: "I-мен болымсыз сөйлемде — am not." },
        { t: "The cat ___ drinking milk.", a: "is", e: "The cat = it, сондықтан is." },
        { t: "You ___ listening to music.", a: "are", e: "you болса, are қолданылады." }
    ];
    addExercise({
        key: "ex2", icon: "fas fa-pen-to-square", name: "am / is / are", title: "2-жаттығу. am, is, are, am not, isn't немесе aren't?",
        desc: "Бос орынға дұрыс сөзді тізімнен таңдаңыз.",
        build: function (panel, finish) {
            var list = el("div", "gx-list");
            var qs = ex2.map(function (d, i) {
                var q = el("div", "gx-q");
                var parts = d.t.split("___");
                q.innerHTML = '<div class="gx-qtext"><span class="gx-qnum">' + (i + 1) + '</span><span>' + parts[0] + '<select class="gx-select"><option value="">…</option><option>am</option><option>is</option><option>are</option><option>am not</option><option>isn\'t</option><option>aren\'t</option></select>' + parts[1] + '</span></div><div class="gx-fb"></div>';
                var sel = q.querySelector("select");
                sel.addEventListener("change", function () {
                    if (!sel.value || q.dataset.done) return;
                    sel.disabled = true;
                    f.answer(q, sel.value === d.a, d.e);
                });
                list.appendChild(q);
                return q;
            });
            panel.appendChild(list);
            var f = footer(panel, qs.length, finish, function () {
                qs.forEach(function (q) { clearMark(q); var s = q.querySelector("select"); s.disabled = false; s.value = ""; });
            });
        }
    });

    var ex3 = [
        { w: ["She", "is", "reading", "a", "book"], a: "She is reading a book." },
        { w: ["I", "am", "not", "sleeping"], a: "I am not sleeping." },
        { w: ["Are", "they", "playing", "chess"], a: "Are they playing chess?" },
        { w: ["The", "cat", "is", "drinking", "milk"], a: "The cat is drinking milk." },
        { w: ["He", "isn't", "watching", "TV", "now"], a: "He isn't watching TV now." }
    ];
    addExercise({
        key: "ex3", icon: "fas fa-arrow-down-a-z", name: "Сөйлем құрау", title: "3-жаттығу. Сөйлем құрастырыңыз",
        desc: "Сөздерді басып, дұрыс ретпен тізіңіз. Қате қойған сөзді қайта бассаңыз, орнына қайтады.",
        build: function (panel, finish) {
            var list = el("div", "gx-list");
            var items = ex3.map(function (d, i) {
                var q = el("div", "gx-q");
                q.innerHTML = '<div class="gx-qtext"><span class="gx-qnum">' + (i + 1) + '</span><span>Сөйлемді құрастырыңыз</span></div><div class="gx-answer"></div><div class="gx-bank"></div><div class="gx-fb"></div>';
                var ans = q.querySelector(".gx-answer"), bank = q.querySelector(".gx-bank");
                var order = shuffle(d.w);
                function fill() {
                    order.forEach(function (w) {
                        var t = el("button", "gx-tile", w);
                        t.type = "button";
                        t.addEventListener("click", function () {
                            if (q.dataset.done) return;
                            if (t.parentNode === bank) ans.appendChild(t); else bank.appendChild(t);
                            if (!bank.children.length) {
                                var got = Array.prototype.map.call(ans.children, function (x) { return x.textContent; }).join(" ");
                                ans.querySelectorAll(".gx-tile").forEach(function (x) { x.disabled = true; });
                                f.answer(q, norm(got) === norm(d.a), "Дұрыс жауабы: " + d.a);
                            }
                        });
                        bank.appendChild(t);
                    });
                }
                fill();
                list.appendChild(q);
                return { q: q, ans: ans, bank: bank, d: d, refill: function () { ans.innerHTML = ""; bank.innerHTML = ""; order = shuffle(d.w); fill(); } };
            });
            panel.appendChild(list);
            var f = footer(panel, items.length, finish, function () {
                items.forEach(function (it) { clearMark(it.q); it.refill(); });
            });
        }
    });

    addExercise({
        key: "ex4", icon: "fas fa-eye", name: "Суретке қара", title: "4-жаттығу. Қазір кім не істеп жатыр?",
        desc: "Суретті қарап, сөйлем дұрыс (True) па, әлде бұрыс (False) па, соны таңдаңыз.",
        build: function (panel, finish) {
            var scene = el("div", "gx-scene");
            scene.innerHTML = '<svg viewBox="0 0 480 340" role="img" aria-label="Қазір кім не істеп жатыр"><g transform="translate(16 14)"><rect x="4" y="5" width="448" height="52" rx="16" fill="#1f1b3d"/><rect width="448" height="52" rx="16" fill="#ffe98a" stroke="#1f1b3d" stroke-width="4"/><text x="18" y="35" font-family="Nunito,system-ui,sans-serif" font-weight="900" font-size="22" fill="#1f1b3d">Aibek</text><use href="#i-ball" x="106" y="6" width="40" height="40"/><text x="160" y="35" font-family="Nunito,system-ui,sans-serif" font-weight="800" font-size="21" fill="#1f1b3d">is playing football</text></g><g transform="translate(16 78)"><rect x="4" y="5" width="448" height="52" rx="16" fill="#1f1b3d"/><rect width="448" height="52" rx="16" fill="#bfe9ff" stroke="#1f1b3d" stroke-width="4"/><text x="18" y="35" font-family="Nunito,system-ui,sans-serif" font-weight="900" font-size="22" fill="#1f1b3d">Dana</text><use href="#i-book" x="106" y="6" width="40" height="40"/><text x="160" y="35" font-family="Nunito,system-ui,sans-serif" font-weight="800" font-size="21" fill="#1f1b3d">is reading a book</text></g><g transform="translate(16 142)"><rect x="4" y="5" width="448" height="52" rx="16" fill="#1f1b3d"/><rect width="448" height="52" rx="16" fill="#c9f2e6" stroke="#1f1b3d" stroke-width="4"/><text x="18" y="35" font-family="Nunito,system-ui,sans-serif" font-weight="900" font-size="22" fill="#1f1b3d">The cat</text><use href="#i-milk" x="106" y="6" width="40" height="40"/><text x="160" y="35" font-family="Nunito,system-ui,sans-serif" font-weight="800" font-size="21" fill="#1f1b3d">is drinking milk</text></g><g transform="translate(16 206)"><rect x="4" y="5" width="448" height="52" rx="16" fill="#1f1b3d"/><rect width="448" height="52" rx="16" fill="#ffc4dd" stroke="#1f1b3d" stroke-width="4"/><text x="18" y="35" font-family="Nunito,system-ui,sans-serif" font-weight="900" font-size="22" fill="#1f1b3d">Mum</text><use href="#i-tv" x="106" y="6" width="40" height="40"/><text x="160" y="35" font-family="Nunito,system-ui,sans-serif" font-weight="800" font-size="21" fill="#1f1b3d">is watching TV</text></g><g transform="translate(16 270)"><rect x="4" y="5" width="448" height="52" rx="16" fill="#1f1b3d"/><rect width="448" height="52" rx="16" fill="#d9ccff" stroke="#1f1b3d" stroke-width="4"/><text x="18" y="35" font-family="Nunito,system-ui,sans-serif" font-weight="900" font-size="22" fill="#1f1b3d">Dad</text><use href="#i-cup" x="106" y="6" width="40" height="40"/><text x="160" y="35" font-family="Nunito,system-ui,sans-serif" font-weight="800" font-size="21" fill="#1f1b3d">is drinking tea</text></g></svg>';
            panel.appendChild(scene);
            var data = [
                { t: "Aibek is playing football.", a: true, e: "Айбек футбол ойнап жатыр." },
                { t: "Dana is watching TV.", a: false, e: "Дана кітап оқып жатыр." },
                { t: "The cat is drinking milk.", a: true, e: "Мысық сүт ішіп жатыр." },
                { t: "Mum is reading a book.", a: false, e: "Анасы теледидар көріп жатыр." },
                { t: "Dad is drinking tea.", a: true, e: "Әкесі шай ішіп жатыр." },
                { t: "The cat isn't drinking milk.", a: false, e: "Мысық сүт ішіп жатыр." }
            ];
            var list = el("div", "gx-list");
            var qs = data.map(function (d, i) {
                var q = el("div", "gx-q");
                q.innerHTML = '<div class="gx-qtext"><span class="gx-qnum">' + (i + 1) + '</span><span>' + d.t + '</span></div><div class="gx-tf"></div><div class="gx-fb"></div>';
                var box = q.querySelector(".gx-tf");
                [["True", true, "fa-check"], ["False", false, "fa-xmark"]].forEach(function (o) {
                    var b = el("button", "gx-opt", '<i class="fas ' + o[2] + '"></i> ' + o[0]);
                    b.type = "button";
                    b.addEventListener("click", function () {
                        if (q.dataset.done) return;
                        box.querySelectorAll(".gx-opt").forEach(function (x) { x.classList.remove("is-picked"); x.disabled = true; });
                        b.classList.add("is-picked");
                        f.answer(q, o[1] === d.a, d.e);
                    });
                    box.appendChild(b);
                });
                list.appendChild(q);
                return q;
            });
            panel.appendChild(list);
            var f = footer(panel, qs.length, finish, function () {
                qs.forEach(function (q) {
                    clearMark(q);
                    q.querySelectorAll(".gx-opt").forEach(function (b) { b.disabled = false; b.classList.remove("is-picked"); });
                });
            });
        }
    });

    var ex5 = [
        { t: "Болымсыз етіп жазыңыз: She is sleeping.", a: ["she isn't sleeping", "she is not sleeping", "she's not sleeping"], s: "She isn't sleeping." },
        { t: "Болымсыз етіп жазыңыз: They are playing chess.", a: ["they aren't playing chess", "they are not playing chess", "they're not playing chess"], s: "They aren't playing chess." },
        { t: "Сұрақ етіп жазыңыз: You are reading.", a: ["are you reading"], s: "Are you reading?" },
        { t: "Сұрақ етіп жазыңыз: He is running.", a: ["is he running"], s: "Is he running?" },
        { t: "Ағылшынша жазыңыз: Мен қазір сурет салып жатырмын. (I, draw a picture)", a: ["i am drawing a picture", "i'm drawing a picture"], s: "I am drawing a picture." }
    ];
    addExercise({
        key: "ex5", icon: "fas fa-keyboard", name: "Жазу", title: "5-жаттығу. Өзіңіз жазыңыз",
        desc: "Тапсырма бойынша сөйлемді толық жазыңыз. Бас әріп пен тыныс белгісі тексерілмейді.",
        build: function (panel, finish) {
            var list = el("div", "gx-list");
            var qs = ex5.map(function (d, i) {
                var q = el("div", "gx-q");
                q.innerHTML = '<div class="gx-qtext"><span class="gx-qnum">' + (i + 1) + '</span><span>' + d.t + '</span></div><input class="gx-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="…"><div class="gx-fb"></div>';
                var inp = q.querySelector("input");
                function settle(good) {
                    if (q.dataset.done) return;
                    inp.disabled = true;
                    f.answer(q, good, "Дұрыс жауабы: " + d.s);
                }
                inp.addEventListener("input", function () { if (d.a.indexOf(norm(inp.value)) !== -1) settle(true); });
                inp.addEventListener("keydown", function (e) { if (e.key === "Enter" && inp.value.trim()) settle(d.a.indexOf(norm(inp.value)) !== -1); });
                inp.addEventListener("blur", function () { if (inp.value.trim()) settle(d.a.indexOf(norm(inp.value)) !== -1); });
                list.appendChild(q);
                return q;
            });
            panel.appendChild(list);
            var f = footer(panel, qs.length, finish, function () {
                qs.forEach(function (q) { clearMark(q); var inp = q.querySelector("input"); inp.disabled = false; inp.value = ""; });
            });
        }
    });
    activate(0);

    var test = [
        { q: "Look! The baby ___.", o: ["sleeps", "is sleeping", "sleep"], a: 1, e: "Look! — қазір болып жатқан іс: is sleeping." },
        { q: "They ___ football now.", o: ["is playing", "are playing", "play"], a: 1, e: "They-мен are қолданылады: are playing." },
        { q: "I ___ a letter at the moment.", o: ["am writing", "is writing", "write"], a: 0, e: "I-мен am қолданылады, write → writing." },
        { q: "___ she listening to music?", o: ["Is", "Are", "Does"], a: 0, e: "she болса, Is she …?" },
        { q: "Дұрыс сөйлемді таңдаңыз:", o: ["He is run.", "He is running.", "He running."], a: 1, e: "run → running, n екеу болады, am / is / are түспейді." },
        { q: "We ___ watching TV. (✘)", o: ["isn't", "aren't", "don't"], a: 1, e: "We-мен болымсыз сөйлемде — aren't." },
        { q: "She ___ a cake now.", o: ["is making", "is makeing", "makes"], a: 0, e: "make → making, e түсіп қалады." },
        { q: "Are you reading? (иә)", o: ["Yes, I am.", "Yes, I do.", "Yes, you are."], a: 0, e: "Are you …? деген сұраққа: Yes, I am." },
        { q: "Дұрыс сұрақты таңдаңыз:", o: ["Is they dancing?", "Are they dancing?", "Do they dancing?"], a: 1, e: "they болса, Are they …?" },
        { q: "Present Continuous-пен қолданылатын сигнал сөз:", o: ["every day", "now", "usually"], a: 1, e: "now — қазір болып жатқан іс. every day, usually — Present Simple." }
    ];
    (function runTest() {
        var body = $("gtBody");
        if (!body) return;
        var i = 0, score = 0, locked = false;
        var q = $("gtQuestion"), opts = $("gtOptions"), exp = $("gtExplain"), next = $("gtNext");
        function bestText() { $("gtBest").textContent = state.best ? "Ең жақсы нәтиже: " + state.best + " / " + test.length : ""; }
        function render() {
            locked = false;
            var d = test[i];
            q.textContent = d.q;
            opts.innerHTML = "";
            exp.classList.remove("is-on");
            next.hidden = true;
            $("gtBar").style.width = (i / test.length * 100) + "%";
            $("gtCount").textContent = (i + 1) + " / " + test.length;
            d.o.forEach(function (o, k) {
                var b = el("button", "gt-opt", '<span class="l">' + "ABC"[k] + "</span><span>" + o + "</span>");
                b.type = "button";
                b.addEventListener("click", function () {
                    if (locked) return;
                    locked = true;
                    var good = k === d.a;
                    if (good) score++;
                    Array.prototype.forEach.call(opts.children, function (x, m) {
                        x.disabled = true;
                        if (m === d.a) x.classList.add("is-right");
                    });
                    if (!good) b.classList.add("is-wrong");
                    exp.textContent = (good ? "Дұрыс! " : "Қате. ") + d.e;
                    exp.classList.add("is-on");
                    next.hidden = false;
                    next.innerHTML = i === test.length - 1 ? 'Нәтижені көру <i class="fas fa-flag-checkered"></i>' : 'Келесі <i class="fas fa-arrow-right"></i>';
                });
                opts.appendChild(b);
            });
        }
        function finish() {
            body.classList.add("is-off");
            var r = $("gtResult");
            r.classList.add("is-on");
            var stars = score >= 9 ? 3 : score >= 7 ? 2 : score >= 5 ? 1 : 0;
            Array.prototype.forEach.call($("gtStars").children, function (s, k) { s.classList.toggle("on", k < stars); s.style.setProperty("--d", (k * 0.25) + "s"); });
            $("gtTitle").textContent = score + " / " + test.length;
            $("gtText").textContent = stars === 3 ? "Тамаша! Тақырыпты өте жақсы меңгердіңіз." : stars === 2 ? "Жақсы нәтиже! Бірнеше қатені қайталап шығыңыз." : stars === 1 ? "Жаман емес. Түсіндірме мен флешкарталарды қайталап, қайта тапсырыңыз." : "Түсіндірмені қайта оқып, жаттығуларды орындап көріңіз.";
            if (score > state.best) { state.best = score; }
            state.done.test = true;
            save();
            bestText();
        }
        next.addEventListener("click", function () { if (i === test.length - 1) finish(); else { i++; render(); } });
        $("gtRetry").addEventListener("click", function () {
            i = 0; score = 0;
            body.classList.remove("is-off");
            $("gtResult").classList.remove("is-on");
            render();
        });
        render();
    })();
    if (UV && UV.start) {
        var vi = [];
        document.querySelectorAll(".gl-say").forEach(function (b) { var t = b.getAttribute("data-say"); if (t) vi.push({ t: t, l: "en", first: true }); });
        scenes.forEach(function (sc, i) { vi.push({ t: sc.kz, l: "kk", first: i < 2 }); vi.push({ t: sc.say, l: "en", first: i < 2 }); });
        UV.start(vi);
    }
})();
