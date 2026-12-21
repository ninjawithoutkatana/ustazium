(function () {
    var KEY = "ustazium_sentence_data";
    var MAX_ITEMS = 40, MAX_WORDS = 20;
    var DEFAULT_DESC = "Сөздерді басып, сөйлемді дұрыс ретке қойыңыз.";
    var data = load();
    var state = [];
    var checked = false, editing = false;

    var $ = function (id) { return document.getElementById(id); };
    function el(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined) n.textContent = text;
        return n;
    }

    function sample() {
        return {
            title: "Present Simple",
            desc: "Сөздерді дұрыс ретке қойып, сөйлем құраңыз.",
            items: [
                { s: "She goes to school every day.", h: "Ол күн сайын мектепке барады." },
                { s: "My brother plays football on Sundays.", h: "Менің ағам жексенбіде футбол ойнайды." },
                { s: "We do not watch TV in the morning.", h: "Біз таңертең теледидар көрмейміз." },
                { s: "Does your teacher speak English?", h: "Мұғалімің ағылшынша сөйлей ме?" },
                { s: "They usually have lunch at school.", h: "Олар әдетте мектепте түскі ас ішеді." }
            ]
        };
    }
    function valid(d) { return d && Array.isArray(d.items) && d.items.length && d.items.every(function (x) { return x && typeof x.s === "string"; }); }
    function load() {
        try { var d = JSON.parse(localStorage.getItem(KEY)); if (valid(d)) return d; } catch (e) {}
        return { title: "", desc: "", items: [] };
    }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }

    function tokens(s) { return s.trim().split(/\s+/).filter(Boolean).slice(0, MAX_WORDS); }
    function toText(d) { return d.items.map(function (x) { return x.h ? x.s + " | " + x.h : x.s; }).join("\n"); }
    function parse(text) {
        var out = [];
        text.split(/\r?\n/).forEach(function (line) {
            var i = line.indexOf("|");
            var s = (i < 0 ? line : line.slice(0, i)).trim().replace(/\s+/g, " ");
            var h = i < 0 ? "" : line.slice(i + 1).trim();
            if (s && tokens(s).length > 1) out.push({ s: s, h: h.slice(0, 140) });
        });
        return out.slice(0, MAX_ITEMS);
    }

    function shuffled(list) {
        var a = list.map(function (t, i) { return { t: t, id: i }; });
        var distinct = new Set(list).size > 1;
        for (var tries = 0; tries < 20; tries++) {
            for (var i = a.length - 1; i > 0; i--) {
                var j = Math.floor(Math.random() * (i + 1));
                var x = a[i]; a[i] = a[j]; a[j] = x;
            }
            if (!distinct || a.some(function (w, k) { return w.t !== list[k]; })) break;
        }
        return a;
    }

    function reset() {
        state = data.items.map(function (it) { return { pool: shuffled(tokens(it.s)), ans: [], mark: null }; });
        checked = false;
        $("snBadge").style.display = "none";
        render();
    }

    function chip(w, cls, onClick) {
        var b = el("button", "sn-chip" + (cls ? " " + cls : ""), w.t);
        b.type = "button";
        b.addEventListener("click", onClick);
        return b;
    }

    function render() {
        var board = $("snBoard");
        board.replaceChildren();
        if (!data.items.length) {
            var hint = el("div", "gap-empty-hint");
            var ic = el("i", "fas fa-edit");
            ic.style.fontSize = "2.2rem"; ic.style.opacity = "0.6";
            hint.append(ic, el("div", "", "Алаң бос. Тапсырма құрастыру үшін жоғарыдағы батырманы басыңыз."));
            board.append(hint);
            return;
        }
                data.items.forEach(function (it, n) {
            var st = state[n];
            var rowCls = "sn-item" + (st.mark === true ? " correct" : st.mark === false ? " wrong" : "");
            var row = el("div", rowCls);
            var head = el("div", "sn-head");
            head.append(el("span", "sn-num", String(n + 1)), el("span", "sn-hint", it.h || "Сөйлемді құрастырыңыз"));
            var A = el("div", "sn-answer" + (st.ans.length ? "" : " empty"));
            var P = el("div", "sn-pool");
            st.ans.forEach(function (w, i) {
                var cls = st.cells ? (st.cells[i] ? "ok" : "bad") : "";
                A.append(chip(w, cls, function () {
                    st.ans.splice(i, 1); st.pool.push(w); st.mark = null; st.cells = null; render();
                }));
            });
            st.pool.forEach(function (w, i) {
                P.append(chip(w, "", function () {
                    st.pool.splice(i, 1); st.ans.push(w); st.mark = null; st.cells = null; render();
                }));
            });
            row.append(head, A, P);
            board.append(row);
        });
    }

    function check() {
        if (!data.items.length) return;
        var good = 0;
        state.forEach(function (st, n) {
            var right = tokens(data.items[n].s);
            st.cells = st.ans.map(function (w, i) { return w.t === right[i]; });
            var full = st.ans.length === right.length;
            st.mark = full && st.cells.every(Boolean);
            if (st.mark) good++;
        });
        checked = true;
        var total = data.items.length, b = $("snBadge");
        b.style.display = "inline-block";
        if (good === total) b.innerHTML = '<span style="color: #28a745;"><i class="fas fa-trophy"></i> Тамаша! Барлық ' + total + ' сөйлем дұрыс құрастырылды!</span>';
        else b.innerHTML = "Нәтиже: <strong>" + good + " / " + total + "</strong> дұрыс сөйлем.";
        render();
    }

    function showTitle() {
        $("snTitle").textContent = data.title || "Сөйлем құрастыру";
        $("snDesc").textContent = data.items.length ? (data.desc || DEFAULT_DESC) : "Сақталған тапсырма жоқ. Жаңа тапсырма жасау үшін «Тапсырма құрастыру» батырмасын басыңыз.";
    }

    function setMode(edit) {
        editing = edit;
        $("snPlay").style.display = edit ? "none" : "block";
        $("snEdit").style.display = edit ? "block" : "none";
        $("snModeBtn").innerHTML = edit ? '<i class="fas fa-play"></i> Алаңға оралу' : '<i class="fas fa-pen"></i> Тапсырма құрастыру';
        if (edit) {
            $("snInTitle").value = data.title || "";
            $("snInDesc").value = data.desc || "";
            $("snInList").value = toText(data);
            $("snEditMsg").textContent = "";
        } else { showTitle(); reset(); }
    }

    document.addEventListener("DOMContentLoaded", function () {
        showTitle();
        reset();
        $("snModeBtn").addEventListener("click", function () { setMode(!editing); });
        $("snClear").addEventListener("click", reset);
        $("snCheck").addEventListener("click", function () {
            check();
        });
        $("snSample").addEventListener("click", function () {
            var d = sample();
            $("snInTitle").value = d.title; $("snInDesc").value = d.desc; $("snInList").value = toText(d);
        });
        $("snSave").addEventListener("click", function () {
            var items = parse($("snInList").value);
            if (!items.length) { $("snEditMsg").textContent = "Кемінде бір сөйлем жазыңыз (екі сөзден кем болмасын)."; return; }
            data = { title: $("snInTitle").value.trim().slice(0, 80), desc: $("snInDesc").value.trim().slice(0, 140), items: items };
            save();
            setMode(false);
        });
    });
})();
