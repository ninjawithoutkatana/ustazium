(function () {
    var STORE = "ustazium-lessons-2";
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
        { dur: 6000, kz: "Бүгін күн сайын қайталанатын істерді ағылшын тілінде айтуды үйренеміз.", say: "Present Simple.", cap: "Бүгін әдеттер мен күн тәртібін айтуды үйренеміз",
          html: '<h3 class="gv-title">Present Simple</h3><p class="gv-sub">every day</p><div class="gv-row">' + ic("clock", "", .6) + ic("sun", "", .9) + ic("bag", "", 1.2) + ic("ball", "", 1.5) + '</div>' },
        { dur: 7500, kz: "Мен, сен, біз, олар болса, етістік өзгермейді. Мысалы, мен күн сайын футбол ойнаймын.", say: "I play football every day.", cap: "I / you / we / they + етістік",
          html: '<div class="gv-row">' + ic("ball", "big", .2) + '</div><p class="gv-sentence" style="animation-delay:.9s">I <mark>play</mark> football every day.</p>' },
        { dur: 8000, kz: "Ол болса, етістіктің соңына жалғау қосамыз. Ол футбол ойнайды, ол сүт ішеді.", say: "She plays football. The cat drinks milk.", cap: "he / she / it + етістік + s",
          html: '<div class="gv-row">' + ic("ball", "big", .2) + ic("milk", "big", .6) + '</div><p class="gv-sentence" style="animation-delay:1.1s">She <mark>plays</mark> football.</p><p class="gv-sentence" style="animation-delay:2.6s">The cat <mark>drinks</mark> milk.</p>' },
        { dur: 9500, kz: "Болымсыз сөйлемде don't немесе doesn't қолданамыз. Мен шай ішпеймін, ол шай ішпейді.", say: "I don't drink tea. She doesn't drink tea.", cap: "Болымсыз: don't / doesn't + етістік",
          html: '<div class="gv-row">' + ghost("cup", 1.1) + '</div><p class="gv-sentence" style="animation-delay:.6s">I <mark class="neg">don\'t</mark> drink tea.</p><p class="gv-sentence" style="animation-delay:2.9s">She <mark class="neg">doesn\'t</mark> drink tea.</p>' },
        { dur: 10500, kz: "Сұрақ қою үшін Do немесе Does сөзін алға шығарамыз. Жауабы: Yes, I do, немесе No, she doesn't.", say: "Do you like cats? Yes, I do. Does she like dogs? No, she doesn't.", cap: "Сұрақ: Do / Does + бастауыш + етістік …?",
          html: '<div class="gv-qa"><p class="gv-q" style="--d:.2s">Do you like cats?</p><p class="gv-a yes" style="--d:1.6s">Yes, I do.</p><p class="gv-q" style="--d:3.8s">Does she like dogs?</p><p class="gv-a" style="--d:5.4s">No, she doesn\'t.</p></div>' },
        { dur: 11500, kz: "Жиілік сөздері істің қаншалықты жиі болатынын көрсетеді: always, usually, often, sometimes, never.", say: "Always, usually, often, sometimes, never.", cap: "Жиілік сөздері етістіктен бұрын тұрады",
          html: '<ul class="gv-recap"><li style="--d:.4s"><b>✓</b>always — әрдайым (100%)</li><li style="--d:1.6s"><b>✓</b>usually — әдетте</li><li style="--d:2.8s"><b>✓</b>often — жиі</li><li style="--d:4s"><b>✓</b>sometimes — кейде</li><li style="--d:5.2s"><b>✗</b>never — ешқашан (0%)</li></ul>' },
        { dur: 7500, kz: "Керемет! Енді жаттығуларға өтейік.", say: "Great job! Now let's practise.", cap: "Енді жаттығуларға өтейік!",
          html: '<h3 class="gv-title" style="font-size:5.4cqw">Қорытынды</h3><ul class="gv-recap"><li style="--d:.4s"><b>✓</b>I / you / we / they + етістік</li><li style="--d:1.4s"><b>✓</b>he / she / it + s</li><li style="--d:2.4s"><b>✓</b>don\'t / doesn\'t + етістік</li><li style="--d:3.4s"><b>✓</b>Do / Does …?</li></ul>' }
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
            { tag: "Сөйлем", art: "clock", f: "Мен сағат жетіде тұрамын.", b: "I get up at seven o'clock.", say: 1 },
            { tag: "Сөйлем", art: "ball", f: "Ол футбол ойнайды.", b: "She plays football.", say: 1 },
            { tag: "Сөйлем", art: "cat", f: "Мысық сүт ішеді.", b: "The cat drinks milk.", say: 1 },
            { tag: "Сөйлем", art: "bag", f: "Біз күн сайын мектепке барамыз.", b: "We go to school every day.", say: 1 },
            { tag: "Сұрақ", art: "tv", f: "Сен теледидар көресің бе?", b: "Do you watch TV?", say: 1 },
            { tag: "Сұрақ", art: "dog", f: "Оның иті бар ма?", b: "Does he have a dog?", say: 1 },
            { tag: "Ереже", f: "he / she / it болса, етістікке не қосылады?", b: "-s немесе -es жалғауы", sb: "She plays. He watches. It studies." },
            { tag: "Ереже", f: "don't қашан қолданылады?", b: "I, you, we, they есімдіктерімен болымсыз сөйлемде", sb: "I don't like tea." },
            { tag: "Ереже", f: "doesn't қашан қолданылады?", b: "he, she, it есімдіктерімен болымсыз сөйлемде; етістікке -s жалғанбайды", sb: "She doesn't like tea." },
            { tag: "Ереже", f: "Жиілік сөздері қайда тұрады?", b: "Негізгі етістіктен бұрын", sb: "I always get up early." },
            { tag: "Қатені тап", f: "He play football.", sf: "Қатесін түзетіңіз", b: "He plays football.", say: 1 },
            { tag: "Қатені тап", f: "She doesn't likes milk.", sf: "Қатесін түзетіңіз", b: "She doesn't like milk.", say: 1 }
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
        { t: "She ___ tennis on Monday.", o: ["play", "plays"], a: "plays", e: "she болса, етістікке -s жалғанады: plays." },
        { t: "I ___ to school by bus.", o: ["go", "goes"], a: "go", e: "I болса, етістік өзгермейді: go." },
        { t: "My brother ___ computer games.", o: ["like", "likes"], a: "likes", e: "My brother = he, сондықтан likes." },
        { t: "They ___ English every day.", o: ["study", "studies"], a: "study", e: "They болса, етістік өзгермейді: study." },
        { t: "The cat ___ milk.", o: ["drink", "drinks"], a: "drinks", e: "The cat = it, сондықтан drinks." },
        { t: "We ___ football after school.", o: ["play", "plays"], a: "play", e: "We болса, етістік өзгермейді: play." },
        { t: "He ___ his teeth every morning.", o: ["brush", "brushes"], a: "brushes", e: "brush -sh-пен аяқталады, сондықтан -es: brushes." },
        { t: "My mother ___ in a hospital.", o: ["work", "works"], a: "works", e: "My mother = she, сондықтан works." }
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
        { t: "___ you like pizza?", a: "do", e: "you-мен сұрақта Do қолданылады." },
        { t: "She ___ like milk. (✘)", a: "doesn't", e: "she-мен болымсыз сөйлемде — doesn't." },
        { t: "___ he play the guitar?", a: "does", e: "he-мен сұрақта Does қолданылады." },
        { t: "We ___ watch TV in the morning. (✘)", a: "don't", e: "we-мен болымсыз сөйлемде — don't." },
        { t: "My dad ___ work on Sunday. (✘)", a: "doesn't", e: "My dad = he, сондықтан doesn't." },
        { t: "___ your friends live in Astana?", a: "do", e: "your friends = they, сондықтан Do." },
        { t: "The sun ___ rise in the west. (✘)", a: "doesn't", e: "The sun = it, сондықтан doesn't." },
        { t: "___ Aigerim go to school by bus?", a: "does", e: "Aigerim = she, сондықтан Does." }
    ];
    addExercise({
        key: "ex2", icon: "fas fa-pen-to-square", name: "do / does", title: "2-жаттығу. do, does, don't немесе doesn't?",
        desc: "Бос орынға дұрыс сөзді тізімнен таңдаңыз.",
        build: function (panel, finish) {
            var list = el("div", "gx-list");
            var qs = ex2.map(function (d, i) {
                var q = el("div", "gx-q");
                var parts = d.t.split("___");
                q.innerHTML = '<div class="gx-qtext"><span class="gx-qnum">' + (i + 1) + '</span><span>' + parts[0] + '<select class="gx-select"><option value="">…</option><option>do</option><option>does</option><option>don\'t</option><option>doesn\'t</option></select>' + parts[1] + '</span></div><div class="gx-fb"></div>';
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
        { w: ["She", "plays", "tennis", "on", "Monday"], a: "She plays tennis on Monday." },
        { w: ["I", "don't", "like", "cold", "milk"], a: "I don't like cold milk." },
        { w: ["Does", "he", "watch", "TV", "every", "evening"], a: "Does he watch TV every evening?" },
        { w: ["They", "always", "do", "their", "homework"], a: "They always do their homework." },
        { w: ["My", "sister", "doesn't", "eat", "fish"], a: "My sister doesn't eat fish." }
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
        key: "ex4", icon: "fas fa-eye", name: "Күн тәртібі", title: "4-жаттығу. Том күнін қараңыз",
        desc: "Томның күн тәртібін қарап, сөйлем дұрыс (True) па, әлде бұрыс (False) па, соны таңдаңыз.",
        build: function (panel, finish) {
            var scene = el("div", "gx-scene");
            scene.innerHTML = '<svg viewBox="0 0 480 340" role="img" aria-label="Томның күн тәртібі"><g transform="translate(16 14)"><rect x="4" y="5" width="448" height="52" rx="16" fill="#1f1b3d"/><rect width="448" height="52" rx="16" fill="#ffe98a" stroke="#1f1b3d" stroke-width="4"/><text x="18" y="35" font-family="Nunito,system-ui,sans-serif" font-weight="900" font-size="24" fill="#1f1b3d">07:00</text><use href="#i-sun" x="106" y="6" width="40" height="40"/><text x="160" y="35" font-family="Nunito,system-ui,sans-serif" font-weight="800" font-size="22" fill="#1f1b3d">Tom gets up</text></g><g transform="translate(16 78)"><rect x="4" y="5" width="448" height="52" rx="16" fill="#1f1b3d"/><rect width="448" height="52" rx="16" fill="#bfe9ff" stroke="#1f1b3d" stroke-width="4"/><text x="18" y="35" font-family="Nunito,system-ui,sans-serif" font-weight="900" font-size="24" fill="#1f1b3d">08:00</text><use href="#i-bag" x="106" y="6" width="40" height="40"/><text x="160" y="35" font-family="Nunito,system-ui,sans-serif" font-weight="800" font-size="22" fill="#1f1b3d">Tom goes to school</text></g><g transform="translate(16 142)"><rect x="4" y="5" width="448" height="52" rx="16" fill="#1f1b3d"/><rect width="448" height="52" rx="16" fill="#c9f2e6" stroke="#1f1b3d" stroke-width="4"/><text x="18" y="35" font-family="Nunito,system-ui,sans-serif" font-weight="900" font-size="24" fill="#1f1b3d">15:00</text><use href="#i-ball" x="106" y="6" width="40" height="40"/><text x="160" y="35" font-family="Nunito,system-ui,sans-serif" font-weight="800" font-size="22" fill="#1f1b3d">Tom plays football</text></g><g transform="translate(16 206)"><rect x="4" y="5" width="448" height="52" rx="16" fill="#1f1b3d"/><rect width="448" height="52" rx="16" fill="#ffc4dd" stroke="#1f1b3d" stroke-width="4"/><text x="18" y="35" font-family="Nunito,system-ui,sans-serif" font-weight="900" font-size="24" fill="#1f1b3d">18:00</text><use href="#i-book" x="106" y="6" width="40" height="40"/><text x="160" y="35" font-family="Nunito,system-ui,sans-serif" font-weight="800" font-size="22" fill="#1f1b3d">Tom does his homework</text></g><g transform="translate(16 270)"><rect x="4" y="5" width="448" height="52" rx="16" fill="#1f1b3d"/><rect width="448" height="52" rx="16" fill="#d9ccff" stroke="#1f1b3d" stroke-width="4"/><text x="18" y="35" font-family="Nunito,system-ui,sans-serif" font-weight="900" font-size="24" fill="#1f1b3d">20:00</text><use href="#i-tv" x="106" y="6" width="40" height="40"/><text x="160" y="35" font-family="Nunito,system-ui,sans-serif" font-weight="800" font-size="22" fill="#1f1b3d">Tom watches TV</text></g></svg>';
            panel.appendChild(scene);
            var data = [
                { t: "Tom gets up at seven o'clock.", a: true, e: "Сағат 07:00-де тұрады." },
                { t: "He goes to school at nine o'clock.", a: false, e: "Ол сағат сегізде мектепке барады." },
                { t: "Tom plays football at three o'clock.", a: true, e: "15:00-де футбол ойнайды." },
                { t: "He does his homework in the morning.", a: false, e: "Ол үй тапсырмасын кешке, сағат алтыда орындайды." },
                { t: "Tom watches TV at eight o'clock.", a: true, e: "20:00-де теледидар көреді." },
                { t: "Tom doesn't play football.", a: false, e: "Ол сағат үште футбол ойнайды." }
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
        { t: "Болымсыз етіп жазыңыз: She likes tea.", a: ["she doesn't like tea", "she does not like tea"], s: "She doesn't like tea." },
        { t: "Болымсыз етіп жазыңыз: They play football.", a: ["they don't play football", "they do not play football"], s: "They don't play football." },
        { t: "Сұрақ етіп жазыңыз: You speak English.", a: ["do you speak english"], s: "Do you speak English?" },
        { t: "Сұрақ етіп жазыңыз: He lives in Almaty.", a: ["does he live in almaty"], s: "Does he live in Almaty?" },
        { t: "Ағылшынша жазыңыз: Ол күн сайын мектепке барады. (she, school)", a: ["she goes to school every day", "every day she goes to school"], s: "She goes to school every day." }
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
        { q: "She ___ to school by bus.", o: ["go", "goes", "going"], a: 1, e: "she болса, етістікке -es жалғанады: goes." },
        { q: "They ___ watch TV in the morning.", o: ["don't", "doesn't", "aren't"], a: 0, e: "They-мен болымсыз сөйлемде — don't." },
        { q: "___ your sister like music?", o: ["Do", "Does", "Is"], a: 1, e: "your sister = she, сондықтан Does." },
        { q: "Дұрыс сөйлемді таңдаңыз:", o: ["He play tennis.", "He plays tennis.", "He playing tennis."], a: 1, e: "he болса, етістікке -s жалғанады: plays." },
        { q: "Дұрыс сөйлемді таңдаңыз:", o: ["She doesn't likes milk.", "She don't like milk.", "She doesn't like milk."], a: 2, e: "doesn't-тен кейін етістік өзгермейді: like." },
        { q: "My mother ___ in a bank.", o: ["work", "works", "working"], a: 1, e: "My mother = she, сондықтан works." },
        { q: "Дұрыс сұрақты таңдаңыз:", o: ["Does he plays chess?", "Do he play chess?", "Does he play chess?"], a: 2, e: "Does-тан кейін етістік бастапқы түрінде тұрады." },
        { q: "«Мен ешқашан кеш тұрмаймын» ағылшынша:", o: ["I never get up late.", "I get never up late.", "I don't never get up late."], a: 0, e: "never етістіктен бұрын тұрады." },
        { q: "Do you like pizza? (иә)", o: ["Yes, I do.", "Yes, I like.", "Yes, you do."], a: 0, e: "Do you …? деген сұраққа: Yes, I do." },
        { q: "She ___ her homework every day.", o: ["do", "does", "doing"], a: 1, e: "she болса, do етістігі does болады." }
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
