(function () {
	"use strict";

	var LS = window.localStorage;
	try { if (LS.getItem("ustazium-token") && !window.UstaziumAccount) { var as = document.createElement("script"); as.src = "/script/account.js"; as.async = true; document.documentElement.appendChild(as); } } catch (e) {}
	function get(k, d) { try { var v = LS.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
	function set(k, v) { try { LS.setItem(k, v); } catch (e) {} }
	function getJSON(k, d) { try { return JSON.parse(get(k, "")) || d; } catch (e) { return d; } }

	var root = document.documentElement;

	var theme = get("ustazium-theme", null) || "light";
	root.setAttribute("data-theme", theme);

	var UI = "/visual/icon/ui/ui_", IC = "/visual/icon/icon_";
	function ico(n, cls) { return '<i class="ui-ico' + (cls ? " " + cls : "") + '" style="--ico:url(' + UI + n + '.svg)" aria-hidden="true"></i>'; }
	function toolImg(f) { return '<img class="ui-tool" src="' + IC + f + '.svg" alt="" width="28" height="28" loading="lazy">'; }
	var TOOLS = [
		{ s: "scorekeeper", t: "Бағалау журналы", i: "score", k: "журнал баға оценки дескриптор" },
		{ s: "scorecalculate", t: "Тоқсандық сапа пайызын есептеу (жоғары)", i: "percent_upper", k: "сапа пайыз тоқсан фб аб бжб тжб" },
		{ s: "scorecalculate-lower", t: "Тоқсандық сапа пайызын есептеу (төмен)", i: "percent_lower", k: "сапа пайыз тоқсан төмен" },
		{ s: "owljump", t: "Үкі ұшады", i: "owljump", k: "үкі ұшады ұшу ойын викторина froggy jumps owl jump үкі ұшу қақпа" },
		{ s: "wordsearch", t: "Филворд", i: "wordsearch", k: "филворд сөз іздеу поиск слов wordsearch word search ойын әріп" },
		{ s: "million", t: "Миллион баспалдағы", i: "million", k: "миллион викторина ойын подсказки викторина million кім миллионер" },
		{ s: "board", t: "Сұрақ тақтасы", i: "board", k: "jeopardy свояк игра сетка тақта board ойын команда" },
		{ s: "bilimboard", t: "Ustazium BilimBoard — интерактивті тақта", i: "bilimboard", k: "bilimboard білімборд интерактивті тақта слайд сабақ live whiteboard" },
		{ s: "classroom", t: "Интерактивті сынып тақтасы", i: "classroom", k: "класс доска тақта classroom урок сабақ" },
		{ s: "oiqor", t: "OiQor — жасанды интеллект чаты", i: "oiqor", k: "чат ии ai жи" },
		{ s: "worksheet", t: "Жұмыс парағы генераторы", i: "worksheet", k: "рабочий лист worksheet тапсырма парақ печать" },
		{ s: "imagegenerator", t: "Сурет генераторы", i: "imagegenerator", k: "сурет картинка ai image" },
		{ s: "gamegenerator", t: "Ойын генераторы", i: "gamegenerator", k: "ойын генератор игра game ai жи" },
		{ s: "textkit", t: "Мәтін көмекшісі", i: "textkit", k: "мәтін деңгей тест текст docx text level quiz ai жи" },
		{ s: "qrgenerator", t: "QR код генераторы", i: "qr", k: "qr код" },
		{ s: "wordcloud", t: "Сөздер бұлты", i: "wordcloud", k: "облако слов бұлт" },
		{ s: "wheelofnames", t: "Атаулар дөңгелегі", i: "wheel", k: "колесо имён дөңгелек рандом" },
		{ s: "teamrandomizer", t: "Топқа бөлу", i: "team", k: "команда группа топ" },
		{ s: "quizmaker", t: "Тест құрастыру", i: "quiz", k: "тест квиз викторина" },
		{ s: "matching", t: "Жұптастыру", i: "matching", k: "сәйкестендіру пары" },
		{ s: "openfield", t: "Өрісті ашу", i: "openfield", k: "открой поле" },
		{ s: "crossword", t: "Сөзжұмбақ", i: "crossword", k: "сөзжұмбақ кроссворд" },
		{ s: "fillgaps", t: "Бос орындарды толтыру", i: "fillgaps", k: "пропуски заполни пробелы" },
		{ s: "sentence", t: "Сөйлем құрастыру", i: "sentence", k: "предложение слова порядок" },
		{ s: "groupsort", t: "Топтарға сұрыптау", i: "groupsort", k: "сортировка группы" },
		{ s: "timer", t: "Таймер", i: "timer", k: "таймер время" },
		{ s: "stopwatch", t: "Секундомер", i: "stopwatch", k: "секундомер время" }
	];
	TOOLS.forEach(function (x) { x.u = "/instrument/" + x.s + ".html"; x.e = toolImg(x.i); });
	var PAGES = [
		{ t: "Басты бет", u: "/index.html", n: "home", k: "главная home" },
		{ t: "Бөлімдер", u: "/fragment/content.html", n: "sections", k: "разделы" },
		{ t: "Digital Instruments — құралдар", u: "/fragment/instrument.html", n: "tools", k: "инструменты apps" },
		{ t: "Ресурстар", u: "/fragment/resource.html", n: "resources", k: "ресурсы презентации" },
		{ t: "Қосымшалар (платформалар)", u: "/fragment/platform.html", n: "platforms", k: "платформы canva kahoot quizizz" },
		{ t: "Интерактив ойындар", u: "/fragment/interactive.html", n: "interactive", k: "игры interactive" },
		{ t: "Ustazium Lessons — сабақтар", u: "/fragment/lessons.html", n: "lessons", k: "сабақ lessons урок видеосабақ" },
		{ t: "Материалдар", u: "/fragment/material.html", n: "materials", k: "учебники материалы" },
		{ t: "Жоба туралы", u: "/fragment/about.html", n: "about", k: "о проекте about" },
		{ t: "Қолдау қызметі", u: "/component/support.html", n: "support", k: "поддержка support связь" }
	];
	PAGES.forEach(function (x) { x.e = '<img class="ui-tool" src="/visual/icon/page/icon_' + x.n + '.svg" alt="" width="28" height="28" loading="lazy">'; });
	var INDEX = TOOLS.map(function (x) { return { t: x.t, u: x.u, e: x.e, k: x.k }; }).concat(PAGES);

	function currentSlug() {
		var m = location.pathname.match(/\/instrument\/([\w-]+)\.html$/);
		return m && toolBySlug(m[1]) ? m[1] : null;
	}
	function toolBySlug(s) { return TOOLS.filter(function (x) { return x.s === s; })[0]; }

	function pushRecent(slug) {
		var r = getJSON("ustazium-recent", []).filter(function (x) { return x !== slug; });
		r.unshift(slug); set("ustazium-recent", JSON.stringify(r.slice(0, 6)));
	}
	function isFav(slug) { return getJSON("ustazium-fav", []).indexOf(slug) !== -1; }
	function toggleFav(slug) {
		var f = getJSON("ustazium-fav", []), i = f.indexOf(slug);
		if (i === -1) f.push(slug); else f.splice(i, 1);
		set("ustazium-fav", JSON.stringify(f)); window.dispatchEvent(new CustomEvent("ustazium:fav-changed")); return i === -1;
	}

	var soundOn = get("ustazium-sound", "1") === "1";
	function sfx(n) {
		if (window.UstaziumSFX) { window.UstaziumSFX.play(n); return; }
		var sc = document.createElement("script");
		sc.src = "/script/sfx.js";
		sc.onload = function () { window.UstaziumSFX.play(n); };
		document.head.appendChild(sc);
	}
	function confetti(n) {
		if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		var c = document.createElement("canvas");
		c.className = "ustazium-fx"; c.width = innerWidth; c.height = innerHeight;
		document.body.appendChild(c);
		var ctx = c.getContext("2d"), colors = ["#ffd93d", "#ff6b9d", "#4cc9f0", "#7ed957", "#9b5de5", "#ff9f1c"];
		var parts = [];
		for (var i = 0; i < (n || 120); i++) {
			parts.push({ x: innerWidth / 2, y: innerHeight * 0.7, vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 16 - 6,
				s: 6 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: colors[i % colors.length] });
		}
		var t0 = performance.now();
		(function frame(t) {
			ctx.clearRect(0, 0, c.width, c.height);
			parts.forEach(function (p) {
				p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.r += p.vr;
				ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
				ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
			});
			if (t - t0 < 2600) requestAnimationFrame(frame); else c.remove();
		})(t0);
	}
	window.UstaziumFX = {
		confetti: confetti,
		sound: function () { if (soundOn) sfx("chime"); },
		celebrate: function () { confetti(); window.UstaziumFX.sound(); }
	};

	document.addEventListener("DOMContentLoaded", function () {
		var slug = currentSlug();
		if (slug) pushRecent(slug);

		var excluded = /\/(sign|notsupported)\.html$/.test(location.pathname);
		if (excluded) return;

		function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
		function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

		var dock = el("div", "ustazium-dock");
		dock.setAttribute("role", "toolbar"); dock.setAttribute("aria-label", "Ustazium құралдары");
		function btn(icon, label, fn) {
			var b = el("button", "ustazium-dock-btn", icon); b.type = "button";
			b.title = label; b.setAttribute("aria-label", label); b.addEventListener("click", fn);
			dock.appendChild(b); return b;
		}
		var logged = !!get("ustazium-token", "");
		var viaCode = false; try { viaCode = sessionStorage.getItem("ustazium-gate") === "1"; } catch (e) {}
		var accBtn = btn(ico("user"), logged || viaCode ? "Жеке кабинет" : "Жүйеге кіру", function () {
			var ok = !!get("ustazium-token", ""), code = false;
			try { code = sessionStorage.getItem("ustazium-gate") === "1"; } catch (e) {}
			location.href = ok || code ? "/fragment/profile.html" : "/sign.html?next=" + encodeURIComponent(location.pathname + location.search);
		});
		accBtn.classList.toggle("active", logged);
		var themeBtn = btn(ico(theme === "dark" ? "sun" : "moon"), "Тақырыпты ауыстыру (қараңғы/жарық)", function () {
			theme = theme === "dark" ? "light" : "dark";
			root.setAttribute("data-theme", theme); set("ustazium-theme", theme);
			themeBtn.innerHTML = ico(theme === "dark" ? "sun" : "moon");
		});
		btn(ico("search"), "Сайттан іздеу ( / )", openSearch);
		if (slug) {
			var favBtn = btn(ico(isFav(slug) ? "star-fill" : "star"), "Таңдаулыға қосу / алып тастау", function () {
				var on = toggleFav(slug); favBtn.innerHTML = ico(on ? "star-fill" : "star"); favBtn.classList.toggle("active", on); if (on) confetti(40);
			});
		}
		var projBtn = btn(ico("fullscreen"), "Проектор режимі (үлкен әріп + толық экран)", function () {
			var on = root.classList.toggle("projector");
			try {
				if (on && root.requestFullscreen) root.requestFullscreen();
				else if (!on && document.fullscreenElement) document.exitFullscreen();
			} catch (e) {}
			projBtn.classList.toggle("active", on); projBtn.innerHTML = ico(on ? "fullscreen-exit" : "fullscreen");
		});
		document.addEventListener("fullscreenchange", function () {
			if (!document.fullscreenElement && root.classList.contains("projector")) { root.classList.remove("projector"); projBtn.classList.remove("active"); projBtn.innerHTML = ico("fullscreen"); }
		});
		var soundBtn = btn(ico(soundOn ? "sound-on" : "sound-off"), "Дыбыс және конфетти", function () {
			soundOn = !soundOn; set("ustazium-sound", soundOn ? "1" : "0");
			soundBtn.innerHTML = ico(soundOn ? "sound-on" : "sound-off"); if (soundOn) window.UstaziumFX.sound();
		});
		btn(ico("save"), "Деректерім: сақтық көшірме", openData);
		document.body.appendChild(dock);

		function modal(title, bodyNode) {
			var back = el("div", "ustazium-modal-back");
			var box = el("div", "ustazium-modal");
			box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", title);
			var head = el("div", "ustazium-modal-head", "<strong>" + esc(title) + "</strong>");
			var close = el("button", "ustazium-dock-btn small", ico("close")); close.type = "button"; close.setAttribute("aria-label", "Жабу");
			head.appendChild(close); box.appendChild(head); box.appendChild(bodyNode); back.appendChild(box);
			function done() { back.remove(); document.removeEventListener("keydown", onKey); }
			function onKey(e) { if (e.key === "Escape") done(); }
			close.addEventListener("click", done);
			back.addEventListener("mousedown", function (e) { if (e.target === back) done(); });
			document.addEventListener("keydown", onKey);
			document.body.appendChild(back); return { close: done };
		}

		function openSearch() {
			if (document.querySelector(".ustazium-modal-back")) return;
			var wrap = el("div");
			var input = el("input", "ustazium-search-input"); input.type = "search"; input.placeholder = "Құрал немесе бет атауы…"; input.setAttribute("aria-label", "Іздеу");
			var list = el("ul", "ustazium-search-list"); wrap.appendChild(input); wrap.appendChild(list);
			var m = modal("Іздеу", wrap), sel = 0, shown = [];
			function render() {
				var q = input.value.trim().toLowerCase();
				shown = INDEX.filter(function (x) { return !q || (x.t + " " + x.k).toLowerCase().indexOf(q) !== -1; }).slice(0, 8);
				sel = Math.min(sel, Math.max(shown.length - 1, 0));
				list.innerHTML = shown.length ? shown.map(function (x, i) {
					return '<li><a class="' + (i === sel ? "sel" : "") + '" href="' + x.u + '"><span class="ustazium-ico-cell">' + x.e + "</span> " + esc(x.t) + "</a></li>";
				}).join("") : "<li class='empty'>"+ico("empty")+" Ештеңе табылмады</li>";
			}
			input.addEventListener("input", function () { sel = 0; render(); });
			input.addEventListener("keydown", function (e) {
				if (e.key === "ArrowDown") { sel = Math.min(sel + 1, shown.length - 1); render(); e.preventDefault(); }
				else if (e.key === "ArrowUp") { sel = Math.max(sel - 1, 0); render(); e.preventDefault(); }
				else if (e.key === "Enter" && shown[sel]) { location.href = shown[sel].u; }
			});
			render(); input.focus(); void m;
		}
		document.addEventListener("keydown", function (e) {
			var t = e.target, typing = t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
			if ((e.key === "/" && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) { e.preventDefault(); openSearch(); }
		});

		function openData() {
			var wrap = el("div", "ustazium-data");
			wrap.innerHTML = "<p>Сіздің құралдардағы жазбаларыңыз, таңдаулылар және баптаулар <b>осы браузерде</b> сақталады. Басқа компьютерге көшіру үшін файл жүктеп алыңыз.</p>";
			var row = el("div", "ustazium-row");
			var exp = el("button", "button ustazium-btn-ico", ico("download") + " Жүктеп алу"), imp = el("button", "button ustazium-btn-ico", ico("upload") + " Қалпына келтіру"), clr = el("button", "button_red ustazium-btn-ico", ico("trash") + " Тазалау");
			[exp, imp, clr].forEach(function (b) { b.type = "button"; row.appendChild(b); }); wrap.appendChild(row);
			var auto = el("label", "ustazium-check", '<input type="checkbox" ' + (get("ustazium-autosave", "1") === "1" ? "checked" : "") + '> Мәтін өрістерін автоматты сақтау');
			auto.querySelector("input").addEventListener("change", function (e) { set("ustazium-autosave", e.target.checked ? "1" : "0"); });
			wrap.appendChild(auto);
			var note = el("p", "ustazium-note", ""); wrap.appendChild(note);
			exp.addEventListener("click", function () {
				var data = {}; try { for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (k === "ustazium-token" || k === "ustazium-user") continue; data[k] = LS.getItem(k); } } catch (e) {}
				var blob = new Blob([JSON.stringify({ app: "ustazium", v: 1, data: data }, null, 2)], { type: "application/json" });
				var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "ustazium-backup.json"; a.click();
				setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); note.textContent = "Файл жүктелді";
			});
			imp.addEventListener("click", function () {
				var f = document.createElement("input"); f.type = "file"; f.accept = "application/json";
				f.onchange = function () {
					var r = new FileReader();
					r.onload = function () {
						try {
							var j = JSON.parse(r.result); if (j.app !== "ustazium" || typeof j.data !== "object") throw new Error("format");
							Object.keys(j.data).forEach(function (k) { if (typeof j.data[k] === "string" && k !== "ustazium-token" && k !== "ustazium-user") set(k, j.data[k]); });
							note.textContent = "Қалпына келтірілді. Бет жаңартылады…"; setTimeout(function () { location.reload(); }, 900);
						} catch (e) { note.textContent = "Файл форматы дұрыс емес"; }
					}; r.readAsText(f.files[0]);
				}; f.click();
			});
			clr.addEventListener("click", function () {
				if (confirm("Осы браузердегі барлық сақталған деректер жойылады. Жалғастырасыз ба?")) { try { LS.clear(); } catch (e) {} location.reload(); }
			});
			modal("Деректерім", wrap);
		}

		window.UstaziumQuick = function () {
			var favs = getJSON("ustazium-fav", []), rec = getJSON("ustazium-recent", []);
			function tile(x) { return '<a class="ustazium-tile" href="' + x.u + '"><span>' + x.e + "</span>" + esc(x.t) + "</a>"; }
			var box = el("section", "ustazium-quick");
			var favHtml = favs.map(toolBySlug).filter(Boolean).map(tile).join("");
			var recHtml = rec.map(toolBySlug).filter(Boolean).map(tile).join("");
			box.innerHTML = "<h3>" + ico("star-fill") + " Таңдаулы құралдар</h3>" +
				(favHtml ? '<div class="ustazium-tiles">' + favHtml + "</div>" : '<p class="ustazium-note">Құралды ашып, төмендегі панельдегі жұлдызша батырмасын басыңыз — ол осында пайда болады.</p>') +
				(recHtml ? "<h3>" + ico("clock") + " Соңғы қолданылған</h3><div class=\"ustazium-tiles\">" + recHtml + "</div>" : "");
						return box;
		}

		if (slug && get("ustazium-autosave", "1") === "1" && !/oiqor|imagegenerator/.test(slug)) {
			var fields = [].slice.call(document.querySelectorAll("textarea[id], input[type=text][id]"));
			window.addEventListener("load", function () {
				fields.forEach(function (f) {
					var key = "ustazium-draft:" + location.pathname + ":" + f.id, saved = get(key, null), timer;
					if (saved !== null && saved !== f.value) { f.value = saved; f.dispatchEvent(new Event("input", { bubbles: true })); }
					f.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(function () { set(key, f.value); }, 400); });
				});
			});
		}
	});
})();

(function () {
	function ready() { requestAnimationFrame(function () { requestAnimationFrame(function () { document.documentElement.classList.add("ustazium-ready"); }); }); }
	if (document.readyState === "complete") ready(); else window.addEventListener("load", ready);
})();

(function () {
	function wrap(inp) {
		if (inp.dataset.ufile || inp.hidden || inp.closest("label") || inp.closest(".ufile")) return;
		if (getComputedStyle(inp).display === "none" && !inp.getAttribute("style")) return;
		inp.dataset.ufile = "1";
		var box = document.createElement("span"); box.className = "ufile";
		var btn = document.createElement("button"); btn.type = "button"; btn.className = "ufile-btn"; btn.textContent = "Файл таңдау";
		var name = document.createElement("span"); name.className = "ufile-name"; name.textContent = "Файл таңдалмаған";
		inp.parentNode.insertBefore(box, inp);
		box.append(btn, name, inp);
		btn.addEventListener("click", function () { inp.click(); });
		var sync = function () { var f = inp.files; name.textContent = f && f.length ? (f.length > 1 ? f.length + " файл" : f[0].name) : "Файл таңдалмаған"; };
		inp.addEventListener("change", sync);
		var set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
		Object.defineProperty(inp, "value", { get: function () { return set.get.call(inp); }, set: function (v) { set.set.call(inp, v); sync(); } });
	}
	function scan(root) { (root || document).querySelectorAll("input[type=file]").forEach(wrap); }
	function start() {
		scan();
		new MutationObserver(function (list) {
			list.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { if (n.matches && n.matches("input[type=file]")) wrap(n); else scan(n); } }); });
		}).observe(document.body, { childList: true, subtree: true });
	}
	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
(function () {
	var LINKS = [
		["Басты бет", "/index.html", "home", 0],
		["Бөлімдер", "/fragment/content.html", "sections", 0],
		["Digital Instruments", "/fragment/instrument.html", "tools", 1, "Бөлімдер"],
		["Ресурстар", "/fragment/resource.html", "resources", 1],
		["Қосымшалар", "/fragment/platform.html", "platforms", 1],
		["Интерактив ойындар", "/fragment/interactive.html", "interactive", 1],
		["Ustazium Lessons", "/fragment/lessons.html", "lessons", 1],
		["Материалдар", "/fragment/material.html", "materials", 1],
		["Жоба туралы", "/fragment/about.html", "about", 2, "Ustazium"],
		["Қолдау қызметі", "/component/support.html", "support", 2]
	];
	var COLORS = ["#ffd93d", "#ff9fc4", "#a9e6ff", "#a8ee86", "#d9ccff"];
	function start() {
		var nav = document.querySelector(".page_navigate");
		var logo = nav && nav.querySelector(".page_navigate_logotype");
		if (!logo || nav.querySelector(".u-burger")) return;
		var item = logo.parentElement === nav ? logo : logo.parentElement;
		var brand = document.createElement("div"); brand.className = "u-brand";
		var btn = document.createElement("button");
		btn.type = "button"; btn.className = "u-burger"; btn.setAttribute("aria-label", "Мәзір"); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "u-burger-menu");
		btn.innerHTML = "<span></span><span></span><span></span>";
		nav.insertBefore(brand, item); brand.append(btn, item);
		var word = document.createElement("a"); word.className = "u-wordmark"; word.href = "/index.html";  word.textContent = "stazium"; word.setAttribute("aria-hidden", "true"); brand.appendChild(word);
		var acc = document.createElement("a"); acc.className = "u-account"; acc.href = "/fragment/profile.html";
		acc.innerHTML = '<i class="u-account-ico"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg></i><span class="u-account-name"></span>';
		nav.appendChild(acc);
		function accState() {
			var tok = "", who = "", gate = false;
			try { tok = localStorage.getItem("ustazium-token"); var u = JSON.parse(localStorage.getItem("ustazium-user")); who = (u && (u.name || u.email)) || ""; } catch (e) {}
			try { gate = sessionStorage.getItem("ustazium-gate") === "1"; } catch (e) {}
			var on = !!(tok && who);
			acc.querySelector(".u-account-name").textContent = on ? who : "Кіру";
			acc.title = on ? "Жеке кабинет" : "Жүйеге кіру";
			acc.href = on || gate ? "/fragment/profile.html" : "/sign.html?next=" + encodeURIComponent(location.pathname + location.search);
			acc.classList.toggle("is-on", on);
		}
		accState();
		window.addEventListener("ustazium:gate", accState); window.addEventListener("ustazium:auth", accState);
		var path = location.pathname.replace(/\/+$/, "") || "/index.html";
		if (path === "/") path = "/index.html";
		var panel = document.createElement("aside"); panel.className = "u-burger-menu"; panel.id = "u-burger-menu"; panel.setAttribute("aria-label", "Мәзір"); panel.setAttribute("aria-hidden", "true");
		var veil = document.createElement("div"); veil.className = "u-burger-veil";
		var cur = LINKS.filter(function (l) { return l[1] === path; })[0] || LINKS.filter(function (l) { return l[1] !== "/index.html" && path.indexOf(l[1].replace(/\.html$/, "")) === 0; })[0];
		panel.innerHTML = '<div class="u-burger-head" role="img" aria-label="Ustazium"><img src="/visual/icon/icon_ustazium.svg" alt="" width="40" height="40"><span aria-hidden="true">stazium</span><button type="button" class="u-burger-close" aria-label="Жабу">&times;</button></div><nav class="u-burger-list">' + LINKS.map(function (l, i) {
			var sep = "";
			if (i && l[3] !== LINKS[i - 1][3]) sep = '<div class="u-burger-sep" role="separator"></div>' + (l[4] ? '<p class="u-burger-cap">' + l[4] + "</p>" : "");
			else if (l[4]) sep = '<p class="u-burger-cap">' + l[4] + "</p>";
			return sep + '<a class="u-burger-link' + (cur === l ? " is-current" : "") + '" href="' + l[1] + '"' + (cur === l ? ' aria-current="page"' : "") + ' tabindex="-1" style="--i:' + i + ";--c:" + COLORS[i % COLORS.length] + '"><i class="u-burger-ico"><img src="/visual/icon/page/icon_' + l[2] + '.svg" alt="" width="26" height="26"></i><span>' + l[0] + "</span></a>";
		}).join("") + "</nav>";
		document.body.append(veil, panel);
		var foot = document.createElement("div"); foot.className = "u-burger-foot";
		var dock = document.querySelector(".ustazium-dock");
		if (dock) foot.appendChild(dock);
		var verEl = document.querySelector(".dev-footer_version");
		var ver = verEl ? verEl.textContent.replace(/\s+/g, " ").trim() : "v9.4.4 (build#1226)";
		var code = "", expAt = 0, logged = false, who = "";
		var info = document.createElement("div"); info.className = "u-burger-info";
		var row = document.createElement("button"); row.type = "button"; row.className = "u-burger-who"; row.setAttribute("aria-expanded", "false");
		var userEl = document.createElement("span");
		function state() {
			var tok = ""; who = ""; code = ""; expAt = 0;
			try { tok = localStorage.getItem("ustazium-token"); var u = JSON.parse(localStorage.getItem("ustazium-user")); who = (u && (u.name || u.email)) || ""; } catch (e) {}
			logged = !!(tok && who);
			if (!logged) { try { code = sessionStorage.getItem("ustazium-code") || ""; expAt = Number(sessionStorage.getItem("ustazium-code-exp")) || 0; } catch (e) {} }
			userEl.className = "u-burger-user" + (logged ? "" : " is-off");
			userEl.textContent = logged ? who : "Жүйеге кірмедіңіз";
			row.textContent = ""; row.appendChild(userEl);
			if (code) { var chip = document.createElement("span"); chip.className = "u-burger-code"; chip.textContent = code; row.appendChild(chip); }
		}
		state();
		window.addEventListener("ustazium:gate", state);
		window.addEventListener("ustazium:auth", state);
		var pop = document.createElement("div"); pop.className = "u-burger-pop"; pop.hidden = true;
		function pad(n) { return (n < 10 ? "0" : "") + n; }
		function add(k, v) { var r = document.createElement("div"); var a1 = document.createElement("b"); a1.textContent = k; var b1 = document.createElement("span"); b1.textContent = v; r.append(a1, b1); pop.appendChild(r); }
		function fill() {
			pop.textContent = "";
			add("Пайдаланушы", logged ? who : "Жүйеге кірмедіңіз");
			add("Кіру түрі", logged ? "Логин" : (code ? "Ustazium Access" : "—"));
			if (code) add("Access", code);
			if (code && expAt) {
				var x = new Date(expAt), left = expAt - Date.now();
				add("Мерзімі", pad(x.getDate()) + "." + pad(x.getMonth() + 1) + "." + x.getFullYear() + " " + pad(x.getHours()) + ":" + pad(x.getMinutes()));
				var d = Math.floor(left / 864e5), h = Math.floor(left % 864e5 / 36e5), m = Math.floor(left % 36e5 / 6e4);
				add("Қалды", left <= 0 ? "мерзімі өткен" : (d ? d + " күн " : "") + h + " сағ " + (d ? "" : m + " мин"));
			}
			add("Нұсқа", ver);
			if (code && !logged) {
				var out = document.createElement("button"); out.type = "button"; out.className = "u-burger-out"; out.textContent = "Шығу";
				out.addEventListener("click", function () { try { sessionStorage.removeItem("ustazium-gate"); sessionStorage.removeItem("ustazium-code"); sessionStorage.removeItem("ustazium-code-exp"); } catch (e) {} location.href = "/index.html"; });
				pop.appendChild(out);
			}
		}
		function closePop() { pop.hidden = true; row.setAttribute("aria-expanded", "false"); }
		row.addEventListener("click", function (e) { e.stopPropagation(); if (pop.hidden) { fill(); pop.hidden = false; row.setAttribute("aria-expanded", "true"); } else closePop(); });
		document.addEventListener("click", function (e) { if (!pop.hidden && !pop.contains(e.target)) closePop(); });
		document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pop.hidden) { closePop(); e.stopPropagation(); } }, true);
		var verSpan = document.createElement("span"); verSpan.className = "u-burger-ver"; verSpan.textContent = ver;
		info.append(row, verSpan); foot.append(pop, info); panel.appendChild(foot);
		function set(open) {
			panel.classList.toggle("is-open", open); veil.classList.toggle("is-open", open);
			panel.setAttribute("aria-hidden", open ? "false" : "true");
			btn.setAttribute("aria-expanded", open ? "true" : "false"); btn.classList.toggle("is-open", open);
			document.documentElement.classList.toggle("u-burger-lock", open);
			panel.querySelectorAll("a,button").forEach(function (x) { x.tabIndex = open ? 0 : -1; });
		}
		btn.addEventListener("click", function () { set(!panel.classList.contains("is-open")); });
		veil.addEventListener("click", function () { set(false); });
		panel.querySelector(".u-burger-close").addEventListener("click", function () { set(false); btn.focus(); });
		function locked() {
			try {
				var t = localStorage.getItem("ustazium-token"), u = JSON.parse(localStorage.getItem("ustazium-user"));
				if (t && u && JSON.parse(t) && !(u.codeExp && u.codeExp <= Date.now() && !u.admin)) return false;
				if (sessionStorage.getItem("ustazium-gate") === "1") { var x = Number(sessionStorage.getItem("ustazium-code-exp")) || 0; if (!x || x > Date.now()) return false; }
			} catch (e) {}
			return true;
		}
		function gated(a) { var h = a.getAttribute("href"); return h.indexOf("/fragment/") === 0 && h !== "/fragment/about.html"; }
		function paint() { var l = locked(); panel.querySelectorAll(".u-burger-link").forEach(function (a) { a.classList.toggle("is-locked", l && gated(a)); }); }
		var toastEl = null, toastT = 0;
		function toast() {
			if (!toastEl) {
				toastEl = document.createElement("div"); toastEl.className = "u-lock-toast"; toastEl.setAttribute("role", "status");
				toastEl.innerHTML = '<i>!</i><span>Бұл бөлімді пайдалану үшін Ustazium Access кодын енгізіңіз немесе жүйеге кіріңіз.</span>';
				document.body.appendChild(toastEl);
			}
			void toastEl.offsetWidth; toastEl.classList.add("is-on");
			clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove("is-on"); }, 3200);
		}
		paint();
		btn.addEventListener("click", paint);
		panel.addEventListener("click", function (e) {
			var a = e.target.closest(".u-burger-link"); if (!a) return;
			if (a.classList.contains("is-locked")) { e.preventDefault(); toast(); return; }
			set(false);
		});
		document.addEventListener("keydown", function (e) { if (e.key === "Escape" && panel.classList.contains("is-open")) { set(false); btn.focus(); } });
	}
	var HS = 'button,a,summary,[role="button"],.card,[class*="card"],[class*="banner"],[class*="tile"],[class*="btn"],[class*="button"],[class*="chip"],[class*="hub-tab"],[class*="gk-go"],[class*="tr-seg"],.sec-hero,.gr-lesson,.dev-card';
	document.addEventListener("pointerover", function (e) {
		for (var n = e.target, i = 0; n && n.nodeType === 1 && n !== document.body && i < 4; n = n.parentElement, i++) {
			if (!n.matches(HS)) continue;
			var w = n.offsetWidth, h = n.offsetHeight;
			if (!w) continue;
			var big = w > 260 && h > 90;
			n.style.setProperty("--hs", (1 + Math.min(big ? 0.02 : 0.04, (big ? 10 : 8) / w)).toFixed(4));
		}
	}, { passive: true });
	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
(function () {
	function paint() {
		var form = document.querySelector(".home_welcome_tocontent_container");
		if (!form) return;
		var on = false;
		try { var u = JSON.parse(localStorage.getItem("ustazium-user")); on = !!(localStorage.getItem("ustazium-token") && u && (u.name || u.email)); } catch (e) {}
		form.classList.toggle("is-auth", on);
		form.innerHTML = on
			? '<button class="home_welcome_tocontent_button" formaction="/fragment/content.html"><i class="fa-solid fa-school"></i> Бөлімдерге өту</button><button class="home_welcome_tocontent_button" formaction="/fragment/profile.html"><i class="fa-solid fa-user"></i> Жеке кабинет</button>'
			: '<button class="home_welcome_tocontent_button home_welcome_start" formaction="/sign.html"><span>Бастау</span> <i class="fa-solid fa-arrow-right"></i></button>';
	}
	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", paint); else paint();
	window.addEventListener("ustazium:auth", paint);
})();

(function () {
	function put() {
		var nav = document.querySelector(".header .navigation");
		if (!nav || nav.querySelector(".tool-ico")) return;
		var l = document.querySelector('link[rel="icon"]');
		var t = nav.querySelector(".application-name");
		if (!l || !t) return;
		var a = document.createElement("span"); a.className = "tool-ico"; a.setAttribute("aria-hidden", "true");
		var i = document.createElement("img"); i.src = l.getAttribute("href"); i.alt = ""; i.width = 48; i.height = 48;
		a.appendChild(i); nav.appendChild(a);
	}
	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put();
})();
