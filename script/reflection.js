(function () {
    "use strict";
    var API = window.USTAZIUM_ACCOUNTS_API || "https://ustazium-accounts.ninjawithoutkatana.workers.dev";
    var FIELDS = ["idea", "step", "view", "wish"];

    function sendForm() {
        var form = document.getElementById("rfForm");
        var err = document.getElementById("rfErr");
        var btn = document.getElementById("rfSend");
        var thanks = document.getElementById("rfThanks");
        var ids = { idea: "rfIdea", step: "rfStep", view: "rfView", wish: "rfWish" };
        form.addEventListener("submit", function (e) {
            e.preventDefault();
            var data = { name: document.getElementById("rfName").value, site: document.getElementById("rfSite").value };
            var filled = 0;
            FIELDS.forEach(function (f) {
                data[f] = document.getElementById(ids[f]).value.trim();
                if (data[f].length > 1) filled++;
            });
            if (!filled) { err.textContent = "Кем дегенде бір өрісті толтырыңыз."; return; }
            err.textContent = "";
            btn.disabled = true;
            fetch(API + "/reflection", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
                .then(function (r) {
                    if (r.status === 429) throw new Error("Тым жиі жіберілді. Сәл күте тұрыңыз.");
                    if (!r.ok) throw new Error("Жіберілмеді. Қайталап көріңіз.");
                    form.reset();
                    form.hidden = true;
                    thanks.hidden = false;
                    window.scrollTo(0, 0);
                })
                .catch(function (x) { err.textContent = x && x.message && x.message.indexOf("Failed") < 0 ? x.message : "Байланыс жоқ. Қайталап көріңіз."; })
                .then(function () { btn.disabled = false; });
        });
        document.getElementById("rfAgain").addEventListener("click", function () {
            thanks.hidden = true;
            form.hidden = false;
        });
    }

    function drawQr() {
        var canvas = document.getElementById("rfQr");
        var url = "https://ustazium.kz/reflection.html";
        document.getElementById("rfQrLink").href = url;
        if (typeof qrcodegen === "undefined") return;
        var qr = qrcodegen.QrCode.encodeText(url, qrcodegen.QrCode.Ecc.MEDIUM);
        var border = 2, scale = Math.floor(190 / (qr.size + border * 2)) || 1, n = (qr.size + border * 2) * scale;
        canvas.width = n; canvas.height = n;
        var ctx = canvas.getContext("2d");
        ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, n, n);
        ctx.fillStyle = "#000";
        for (var y = 0; y < qr.size; y++) for (var x = 0; x < qr.size; x++) if (qr.getModule(x, y)) ctx.fillRect((x + border) * scale, (y + border) * scale, scale, scale);
    }

    function live() {
        drawQr();
        var lists = {}, counts = {}, seen = {}, since = 0, total = 0, first = true;
        FIELDS.forEach(function (f) {
            lists[f] = document.querySelector('[data-f="' + f + '"]');
            counts[f] = document.querySelector('[data-n="' + f + '"]');
            counts[f].textContent = "0";
            lists[f].appendChild(Object.assign(document.createElement("p"), { className: "rf-empty", textContent: "Жауап күтілуде..." }));
        });
        var totalEl = document.getElementById("rfTotal");

        function add(item, fresh) {
            FIELDS.forEach(function (f) {
                var text = item[f];
                if (!text) return;
                var list = lists[f];
                var empty = list.querySelector(".rf-empty");
                if (empty) empty.remove();
                var note = document.createElement("div");
                note.className = "rf-note" + (fresh ? " is-new" : "");
                note.textContent = text;
                if (item.name) { var s = document.createElement("small"); s.textContent = item.name; note.appendChild(s); }
                list.insertBefore(note, list.firstChild);
                counts[f].textContent = String(Number(counts[f].textContent) + 1);
            });
        }
        function reset() {
            seen = {}; since = 0; total = 0; first = true;
            FIELDS.forEach(function (f) {
                lists[f].innerHTML = "";
                lists[f].appendChild(Object.assign(document.createElement("p"), { className: "rf-empty", textContent: "Жауап күтілуде..." }));
                counts[f].textContent = "0";
            });
        }
        function tick() {
            fetch(API + "/reflection?since=" + since, { cache: "no-store" })
                .then(function (r) { return r.json(); })
                .then(function (d) {
                    if (typeof d.total !== "number") return;
                    if (d.total < total) { reset(); return tick(); }
                    d.items.forEach(function (it) {
                        if (seen[it.id]) return;
                        seen[it.id] = 1;
                        add(it, !first);
                        if (it.t > since) since = it.t;
                    });
                    total = d.total;
                    totalEl.textContent = String(total);
                    first = false;
                })
                .catch(function () { })
                .then(function () { setTimeout(tick, 3000); });
        }
        tick();
    }

    if (document.body.getAttribute("data-view") === "result") live(); else sendForm();
})();
