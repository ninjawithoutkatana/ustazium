(function () {
    var STORE = "ustazium-lessons-1";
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
        { dur: 6000, kz: "Бүгін заттардың бар-жоғын ағылшын тілінде айтуды үйренеміз.", say: "There is, there are, some and any.", cap: "Бүгін заттардың бар-жоғын айтуды үйренеміз",
          html: '<h3 class="gv-title">There is · There are</h3><p class="gv-sub">some and any</p><div class="gv-row">' + ic("lamp", "", .6) + ic("book", "", .9) + ic("cat", "", 1.2) + ic("apple", "", 1.5) + '</div>' },
        { dur: 7500, kz: "Бір ғана зат болса, There is қолданамыз. Мысалы, үстелдің үстінде шам бар.", say: "There is a lamp on the table.", cap: "Бір зат болса — There is",
          html: '<div class="gv-row">' + ic("lamp", "big", .2) + '</div><p class="gv-sentence" style="animation-delay:.9s">There <mark>is</mark> a lamp on the table.</p>' },
        { dur: 8000, kz: "Зат көп болса, There are дейміз. Сөреде үш кітап бар.", say: "There are three books on the shelf.", cap: "Көп зат болса — There are",
          html: '<div class="gv-row">' + ic("book", "big", .2) + ic("book", "big", .6) + ic("book", "big", 1) + '</div><p class="gv-sentence" style="animation-delay:1.5s">There <mark>are</mark> three books.</p>' },
        { dur: 9500, kz: "Зат жоқ болса, isn't немесе aren't қолданамыз. Бөлмеде теледидар жоқ, иттер де жоқ.", say: "There isn't a TV. There aren't any dogs.", cap: "Жоқ болса — isn't / aren't",
          html: '<div class="gv-row">' + ghost("tv", 1.1) + ghost("dog", 3.4) + '</div><p class="gv-sentence" style="animation-delay:.6s">There <mark class="neg">isn\'t</mark> a TV.</p><p class="gv-sentence" style="animation-delay:2.9s">There <mark class="neg">aren\'t</mark> any dogs.</p>' },
        { dur: 10500, kz: "Сұрақ қою үшін Is немесе Are сөзін алға шығарамыз. Жауабы: Yes, there is, немесе No, there aren't.", say: "Is there a cat? Yes, there is. Are there any dogs? No, there aren't.", cap: "Сұрақ: Is / Are + there …?",
          html: '<div class="gv-qa"><p class="gv-q" style="--d:.2s">Is there a cat?</p><p class="gv-a yes" style="--d:1.6s">Yes, there is.</p><p class="gv-q" style="--d:3.8s">Are there any dogs?</p><p class="gv-a" style="--d:5.4s">No, there aren\'t.</p></div>' },
        { dur: 11500, kz: "Some болымды сөйлемде тұрады, ал any болымсыз сөйлемде және сұрақта қолданылады.", say: "Some in positive sentences. Any in negatives and questions.", cap: "some — оң сөйлемде, any — болымсыз және сұрақта",
          html: '<div class="gv-cols"><div class="gv-col some" style="--d:.2s"><h4>some</h4><p class="d1" style="--d1:1.2s">There are some apples.</p><p class="d2" style="--d2:2.6s">Would you like some tea?</p></div><div class="gv-col any" style="--d:4s"><h4>any</h4><p class="d1" style="--d1:5.2s">There aren\'t any apples.</p><p class="d2" style="--d2:6.6s">Is there any milk?</p></div></div>' },
        { dur: 7500, kz: "Керемет! Енді жаттығуларға өтейік.", say: "Great job! Now let's practise.", cap: "Енді жаттығуларға өтейік!",
          html: '<h3 class="gv-title" style="font-size:5.4cqw">Қорытынды</h3><ul class="gv-recap"><li style="--d:.4s"><b>✓</b>There is + бір зат</li><li style="--d:1.4s"><b>✓</b>There are + көп зат</li><li style="--d:2.4s"><b>✓</b>isn\'t / aren\'t + any</li><li style="--d:3.4s"><b>✓</b>Is / Are there any …?</li></ul>' }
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
            { tag: "Сөйлем", art: "lamp", f: "Үстелде шам бар.", b: "There is a lamp on the table.", say: 1 },
            { tag: "Сөйлем", art: "book", f: "Сөреде үш кітап бар.", b: "There are three books on the shelf.", say: 1 },
            { tag: "Сөйлем", art: "tv", f: "Бөлмеде теледидар жоқ.", b: "There isn't a TV in the room.", say: 1 },
            { tag: "Сөйлем", art: "dog", f: "Бақшада иттер жоқ.", b: "There aren't any dogs in the garden.", say: 1 },
            { tag: "Сұрақ", art: "milk", f: "Тоңазытқышта сүт бар ма?", b: "Is there any milk in the fridge?", say: 1 },
            { tag: "Сұрақ", art: "apple", f: "Қапта алмалар бар ма?", b: "Are there any apples in the bag?", say: 1 },
            { tag: "Ереже", f: "There is қашан қолданылады?", b: "Жекеше және санауға келмейтін зат есімнен бұрын", sb: "There is a cat. There is some milk." },
            { tag: "Ереже", f: "There are қашан қолданылады?", b: "Көпше зат есімнен бұрын", sb: "There are two cats." },
            { tag: "Ереже", f: "some қашан қолданылады?", b: "Болымды сөйлемде, ұсыныс пен өтініште", sb: "There are some apples. Would you like some tea?" },
            { tag: "Ереже", f: "any қашан қолданылады?", b: "Болымсыз сөйлемде және сұрақта", sb: "There aren't any apples. Are there any apples?" },
            { tag: "Қатені тап", f: "There is two books.", sf: "Қатесін түзетіңіз", b: "There are two books.", say: 1 },
            { tag: "Қатені тап", f: "Is there some milk?", sf: "Қатесін түзетіңіз", b: "Is there any milk?", say: 1 }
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
        { t: "There ___ a cat on the sofa.", o: ["is", "are"], a: "is", e: "Бір зат — There is." },
        { t: "There ___ three apples in the bowl.", o: ["is", "are"], a: "are", e: "Көпше зат — There are." },
        { t: "There ___ some milk in the fridge.", o: ["is", "are"], a: "is", e: "Санауға келмейтін зат (milk) — There is." },
        { t: "___ there a computer in the classroom?", o: ["Is", "Are"], a: "Is", e: "Жекеше зат — Is there …?" },
        { t: "There ___ any pencils on the desk.", o: ["isn't", "aren't"], a: "aren't", e: "pencils — көпше, болымсыз форма: aren't." },
        { t: "There ___ a TV in my room.", o: ["isn't", "aren't"], a: "isn't", e: "a TV — жекеше, болымсыз форма: isn't." },
        { t: "___ there any students in the hall?", o: ["Is", "Are"], a: "Are", e: "students — көпше, сондықтан Are there any …?" },
        { t: "There ___ five desks in the classroom.", o: ["is", "are"], a: "are", e: "Көпше зат — There are." }
    ];
    addExercise({
        key: "ex1", icon: "fas fa-list-check", name: "Is / Are", title: "1-жаттығу. is немесе are?",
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
        { t: "There is ___ egg in the box.", a: "an", e: "egg дауысты дыбыстан басталады: an." },
        { t: "There are ___ apples on the table.", a: "some", e: "Болымды сөйлемде көпше зат — some." },
        { t: "There isn't ___ milk in the cup.", a: "any", e: "Болымсыз сөйлемде — any." },
        { t: "Is there ___ park near your house?", a: "a", e: "park — жекеше, дауыссыздан басталады: a." },
        { t: "Are there ___ bananas in the bag?", a: "any", e: "Жалпы сұрақта — any." },
        { t: "There is ___ orange on the plate.", a: "an", e: "orange дауысты дыбыстан басталады: an." },
        { t: "There aren't ___ cars in the street.", a: "any", e: "Болымсыз сөйлемде — any." },
        { t: "Can I have ___ water, please?", a: "some", e: "Өтініште — some." }
    ];
    addExercise({
        key: "ex2", icon: "fas fa-pen-to-square", name: "a / an / some / any", title: "2-жаттығу. a, an, some немесе any?",
        desc: "Бос орынға дұрыс сөзді тізімнен таңдаңыз.",
        build: function (panel, finish) {
            var list = el("div", "gx-list");
            var qs = ex2.map(function (d, i) {
                var q = el("div", "gx-q");
                var parts = d.t.split("___");
                q.innerHTML = '<div class="gx-qtext"><span class="gx-qnum">' + (i + 1) + '</span><span>' + parts[0] + '<select class="gx-select"><option value="">…</option><option>a</option><option>an</option><option>some</option><option>any</option></select>' + parts[1] + '</span></div><div class="gx-fb"></div>';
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
        { w: ["There", "is", "a", "lamp", "on", "the", "table"], a: "There is a lamp on the table." },
        { w: ["There", "are", "two", "cats", "in", "the", "garden"], a: "There are two cats in the garden." },
        { w: ["Are", "there", "any", "books", "on", "the", "shelf"], a: "Are there any books on the shelf?" },
        { w: ["There", "isn't", "any", "milk", "in", "the", "fridge"], a: "There isn't any milk in the fridge." },
        { w: ["Is", "there", "a", "park", "near", "your", "house"], a: "Is there a park near your house?" }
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
        key: "ex4", icon: "fas fa-eye", name: "Суретке қарап", title: "4-жаттығу. Суретке қараңыз",
        desc: "Бөлмеге мұқият қарап, сөйлем дұрыс (True) па, әлде бұрыс (False) па, соны таңдаңыз.",
        build: function (panel, finish) {
            var scene = el("div", "gx-scene");
            var src = document.getElementById("room-svg");
            if (src) { var c = src.cloneNode(true); c.removeAttribute("id"); scene.appendChild(c); }
            panel.appendChild(scene);
            var data = [
                { t: "There is a lamp on the table.", a: true, e: "Үстелдің үстінде шам бар." },
                { t: "There are three books on the shelf.", a: true, e: "Сөреде үш кітап тұр." },
                { t: "There is a TV in the room.", a: false, e: "Бөлмеде теледидар жоқ: There isn't a TV." },
                { t: "There are two chairs in the room.", a: true, e: "Бөлмеде екі орындық бар." },
                { t: "There are some dogs in the room.", a: false, e: "Иттер жоқ: There aren't any dogs." },
                { t: "There are four apples in the bowl.", a: false, e: "Тостағанда екі алма ғана бар." }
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
        { t: "Болымсыз етіп жазыңыз: There is a cat in the box.", a: ["there isn't a cat in the box", "there is not a cat in the box", "there's not a cat in the box"], s: "There isn't a cat in the box." },
        { t: "Болымсыз етіп жазыңыз: There are some apples on the table.", a: ["there aren't any apples on the table", "there are not any apples on the table"], s: "There aren't any apples on the table." },
        { t: "Сұрақ етіп жазыңыз: There is a bank near here.", a: ["is there a bank near here"], s: "Is there a bank near here?" },
        { t: "Сұрақ етіп жазыңыз: There are some books in the bag.", a: ["are there any books in the bag"], s: "Are there any books in the bag?" },
        { t: "Ағылшынша жазыңыз: Бөлмеде екі терезе бар. (in the room)", a: ["there are two windows in the room"], s: "There are two windows in the room." }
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
        { q: "There ___ an umbrella by the door.", o: ["is", "are", "any"], a: 0, e: "an umbrella — жекеше зат, сондықтан There is." },
        { q: "___ there any milk in the cup?", o: ["Is", "Are", "Have"], a: 0, e: "milk — санауға келмейтін зат: Is there any milk?" },
        { q: "There aren't ___ eggs in the basket.", o: ["some", "any", "a"], a: 1, e: "Болымсыз сөйлемде any қолданылады." },
        { q: "There ___ some children in the park.", o: ["is", "are", "isn't"], a: 1, e: "children — көпше, сондықтан There are." },
        { q: "Дұрыс сөйлемді таңдаңыз:", o: ["There is two books.", "There are two books.", "There are a book."], a: 1, e: "Екі кітап — көпше: There are two books." },
        { q: "Дұрыс сұрақты таңдаңыз:", o: ["Are there some cookies?", "Is there any cookies?", "Are there any cookies?"], a: 2, e: "Жалпы сұрақта any, көпше болса Are there …?" },
        { q: "«Бөлмеде диван жоқ» ағылшынша:", o: ["There isn't a sofa in the room.", "There aren't a sofa in the room.", "There isn't some sofa in the room."], a: 0, e: "a sofa — жекеше: There isn't a sofa." },
        { q: "Would you like ___ coffee?", o: ["some", "any", "a"], a: 0, e: "Ұсыныста some айтылады." },
        { q: "There ___ any sugar in the jar.", o: ["isn't", "aren't", "are"], a: 0, e: "sugar — санауға келмейтін: There isn't any sugar." },
        { q: "Are there any cats in the garden? (жоқ)", o: ["No, there isn't.", "No, there aren't.", "No, they aren't."], a: 1, e: "Are there …? деген сұраққа: No, there aren't." }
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
