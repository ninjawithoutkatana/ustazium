(function () {
	"use strict";
	if (window.top !== window.self || window.__ustLoader) return;
	window.__ustLoader = 1;

	var d = document, root = d.documentElement, t0 = Date.now(), done = false;
	var theme = null;
	try { theme = localStorage.getItem("ustazium-theme"); } catch (e) {}
	if (!theme) theme = window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
	var dark = theme === "dark";

	var ink = dark ? "#6e63a8" : "#1f1b3d";
	var outline = dark ? "drop-shadow(2px 0 0 #f5f0ff) drop-shadow(-2px 0 0 #f5f0ff) drop-shadow(0 2px 0 #f5f0ff) drop-shadow(0 -2px 0 #f5f0ff)" : "none";
	var css = "#ustLoader{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:0;" +
		"background:" + (dark ? "#1b1638" : "#fff3d6") + ";background-image:radial-gradient(" + (dark ? "#2c2552" : "#ffd6d0") + " 3px,transparent 3px);background-size:32px 32px;opacity:1;transition:opacity .35s ease,visibility .35s}" +
		"#ustLoader.out{opacity:0;visibility:hidden}" +
		"#ustLoader .ul-owl{width:104px;height:114px;display:block;filter:" + outline + ";transform-origin:50% 100%;animation:ul-jump 1s cubic-bezier(.3,0,.5,1) infinite}" +
		"#ustLoader .ul-shadow{width:84px;height:14px;margin-top:4px;border-radius:50%;background:" + (dark ? "#000" : "#1f1b3d") + ";opacity:.28;animation:ul-shadow 1s cubic-bezier(.3,0,.5,1) infinite}" +
		"#ustLoader .ul-dots{display:flex;gap:12px;margin-top:22px}" +
		"#ustLoader .ul-dots i{width:18px;height:18px;border:3px solid " + ink + ";border-radius:50%;animation:ul-bounce .9s ease-in-out infinite}" +
		"#ustLoader .ul-dots i:nth-child(1){background:#ffd93d}" +
		"#ustLoader .ul-dots i:nth-child(2){background:#7ed957;animation-delay:.15s}" +
		"#ustLoader .ul-dots i:nth-child(3){background:#ff8fc8;animation-delay:.3s}" +
		"@keyframes ul-jump{0%,100%{transform:translateY(0) scale(1.08,.9)}12%{transform:translateY(0) scale(.94,1.08)}50%{transform:translateY(-34px) rotate(-5deg) scale(1)}88%{transform:translateY(0) scale(1)}}" +
		"@keyframes ul-shadow{0%,100%{transform:scale(1)}50%{transform:scale(.55);opacity:.14}}" +
		"@keyframes ul-bounce{50%{transform:translateY(-10px)}}" +
		"@media (prefers-reduced-motion:reduce){#ustLoader .ul-owl,#ustLoader .ul-shadow,#ustLoader .ul-dots i{animation:none}}";

	var style, box;

	function build(fast) {
		if (box && box.parentNode) return;
		style = d.createElement("style");
		style.id = "ustLoaderCss";
		style.textContent = css + (fast ? "#ustLoader{animation:ul-in .2s ease}@keyframes ul-in{from{opacity:0}}" : "");
		(d.head || root).appendChild(style);
		box = d.createElement("div");
		box.id = "ustLoader";
		box.setAttribute("role", "status");
		box.setAttribute("aria-label", "Loading");
		box.innerHTML = '<svg class="ul-owl" viewBox="0 0 100 110" aria-hidden="true"><ellipse cx="50" cy="66" rx="34" ry="36" fill="#9b5de5" stroke="#1f1b3d" stroke-width="4"/><ellipse cx="50" cy="76" rx="20" ry="22" fill="#fff4d6" stroke="#1f1b3d" stroke-width="3"/><circle cx="36" cy="52" r="13" fill="#fff" stroke="#1f1b3d" stroke-width="4"/><circle cx="64" cy="52" r="13" fill="#fff" stroke="#1f1b3d" stroke-width="4"/><circle cx="37" cy="53" r="5" fill="#1f1b3d"/><circle cx="63" cy="53" r="5" fill="#1f1b3d"/><path d="M44 62 L56 62 L50 72 Z" fill="#ff9f1c" stroke="#1f1b3d" stroke-width="3" stroke-linejoin="round"/><path d="M16 28 L50 12 L84 28 L50 42 Z" fill="#1f1b3d"/><rect x="34" y="34" width="32" height="8" rx="3" fill="#1f1b3d"/><path d="M84 28 L88 48" stroke="#ffd93d" stroke-width="4" stroke-linecap="round"/><circle cx="88" cy="50" r="4" fill="#ffd93d"/></svg><div class="ul-shadow"></div><div class="ul-dots"><i></i><i></i><i></i></div>';
		root.appendChild(box);
	}

	function remove() {
		var b = box, s = style;
		setTimeout(function () { if (b && b.parentNode) b.parentNode.removeChild(b); if (s && s.parentNode) s.parentNode.removeChild(s); }, 450);
	}

	function hide() {
		if (done || !box) return;
		done = true;
		box.classList.add("out");
		remove();
	}

	function finish() {
		var wait = Math.max(0, 450 - (Date.now() - t0));
		setTimeout(hide, wait);
	}

	build(false);

	if (d.readyState === "complete") finish();
	else window.addEventListener("load", finish);
	window.addEventListener("pageshow", function (e) { if (e.persisted && box) { box.classList.add("out"); remove(); } });
	setTimeout(hide, 5000);

	d.addEventListener("click", function (e) {
		if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		var a = e.target.closest && e.target.closest("a[href]");
		if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
		var u;
		try { u = new URL(a.href, location.href); } catch (err) { return; }
		if (u.origin !== location.origin || !/^https?:$/.test(u.protocol)) return;
		if (u.pathname === location.pathname && u.search === location.search) return;
		done = false;
		build(true);
		setTimeout(hide, 8000);
	}, true);
})();
