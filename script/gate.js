(function () {
	"use strict";
	if (window.top !== window.self || window.__ustGate) return;
	window.__ustGate = 1;
	if (/\/sign\.html$/.test(location.pathname)) return;

	var SS = null, LS = null;
	try { SS = window.sessionStorage; LS = window.localStorage; } catch (e) {}
	function passed() {
		try {
			var t = LS && LS.getItem("ustazium-token"), u = LS && LS.getItem("ustazium-user");
			var uo = u && JSON.parse(u);
			if (t && uo && JSON.parse(t) && !(uo.codeExp && uo.codeExp <= Date.now() && !uo.admin)) return true;
			if (SS && SS.getItem("ustazium-gate") === "1") {
				var exp = Number(SS.getItem("ustazium-code-exp")) || 0;
				if (!exp || exp > Date.now()) return true;
				SS.removeItem("ustazium-gate"); SS.removeItem("ustazium-code"); SS.removeItem("ustazium-code-exp");
			}
			return false;
		} catch (e) { return false; }
	}
	if (passed()) {
		try {
			var sc = SS && SS.getItem("ustazium-code"), noTok = !(LS && LS.getItem("ustazium-token")), last = Number(SS && SS.getItem("ustazium-code-chk")) || 0;
			if (sc && noTok && Date.now() - last > 30000) {
				SS.setItem("ustazium-code-chk", String(Date.now()));
				fetch((window.USTAZIUM_ACCOUNTS_API || "https://ustazium-accounts.ninjawithoutkatana.workers.dev") + "/access", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: sc }) })
					.then(function (r) { if (r.status === 401) { SS.removeItem("ustazium-gate"); SS.removeItem("ustazium-code"); SS.removeItem("ustazium-code-exp"); location.reload(); } })
					.catch(function () {});
			}
		} catch (e) {}
		return;
	}

	var d = document, root = d.documentElement;
	var theme = null;
	try { theme = LS.getItem("ustazium-theme"); } catch (e) {}
	if (!theme) theme = window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
	var dark = theme === "dark";
	var API = window.USTAZIUM_ACCOUNTS_API || "https://ustazium-accounts.ninjawithoutkatana.workers.dev";

	var c = dark
		? { bg: "#15112b", dot: "#2c2552", card: "#241f4d", ink: "#fff4d6", line: "#0d0a24", field: "#1b1638", shade: "#07051a", mute: "#b9b0e0" }
		: { bg: "#fff3d6", dot: "#ffd6d0", card: "#fffdf6", ink: "#1f1b3d", line: "#1f1b3d", field: "#fff1b8", shade: "#1f1b3d", mute: "#5b5780" };

	var css =
		"html.ust-gate-on body{visibility:hidden !important}html.ust-gate-on{overflow:hidden}" +
		"#ustGate{position:fixed;inset:0;z-index:2147483001;display:flex;align-items:center;justify-content:center;padding:18px;font-family:Nunito,system-ui,sans-serif;color:" + c.ink + ";" +
		"background:" + c.bg + ";background-image:radial-gradient(" + c.dot + " 3px,transparent 3px);background-size:32px 32px;overflow:auto}" +
		"#ustGate *{box-sizing:border-box}" +
		"#ustGate .ug-wrap{position:relative;display:flex;align-items:stretch;width:min(820px,100%);background:" + c.card + ";border:4px solid " + c.line + ";border-radius:32px;box-shadow:10px 10px 0 " + c.shade + ";overflow:hidden}" +
		"#ustGate .ug-art{flex:1 1 50%;position:relative;display:flex;align-items:flex-end;justify-content:center;overflow:hidden;padding:0;background:" + (dark ? "#2c2578" : "#a9e6ff") + ";background-image:radial-gradient(rgba(255,255,255," + (dark ? ".12" : ".6") + ") 3px,transparent 3.5px);background-size:26px 26px;border-right:4px solid " + c.line + "}" +
		"#ustGate .ug-art img{width:106%;max-width:none;height:auto;display:block;margin:0 -3% -5%}" +
		"#ustGate form{flex:1 1 50%;display:flex;flex-direction:column;justify-content:center;gap:16px;padding:36px 32px}" +
		"#ustGate .ug-brand{display:flex;align-items:center;justify-content:center}" +
		"#ustGate .ug-brand img{width:64px;height:64px;display:block}" +
		"#ustGate .ug-key{display:flex;align-items:center;gap:10px;font-weight:900;font-size:1.05rem}" +
		"#ustGate .ug-key i{flex:none;width:38px;height:38px;display:grid;place-items:center;background:#ffd93d;border:3px solid " + c.line + ";border-radius:12px;box-shadow:2px 2px 0 " + c.shade + "}" +
		"#ustGate .ug-key svg{width:20px;height:20px}" +
		"#ustGate .ug-key .ug-info{margin-left:auto;flex:none;width:30px;height:30px;padding:0;display:grid;place-items:center;font-size:1rem;font-style:italic;font-family:Georgia,serif;font-weight:900;color:" + c.ink + ";background:" + c.field + ";border:3px solid " + c.line + ";border-radius:50%;box-shadow:2px 2px 0 " + c.shade + "}" +
		"#ustGate .ug-key .ug-info:hover,#ustGate .ug-key .ug-info[aria-expanded=true]{background:#4cc9f0;color:#1f1b3d}" +
		"#ustGate .ug-help{margin:-14px 0 0;padding:0 14px;max-height:0;opacity:0;visibility:hidden;overflow:hidden;border-width:0;transition:max-height .35s ease,opacity .3s ease,margin .35s ease,padding .35s ease,border-width .35s ease,visibility 0s .35s;display:flex;flex-direction:column;gap:7px;font-size:.84rem;font-weight:700;line-height:1.35;background:" + (dark ? "#3a3270" : "#fff6c7") + ";border:3px dashed " + c.line + ";border-radius:14px}" +
		"#ustGate .ug-help.open{margin:0;padding:12px 14px;max-height:420px;opacity:1;visibility:visible;border-width:3px;transition:max-height .35s ease,opacity .3s ease,margin .35s ease,padding .35s ease,border-width .35s ease,visibility 0s}" +
		"@media (prefers-reduced-motion:reduce){#ustGate .ug-help{transition:none}}" +
		"#ustGate .ug-help b{font-weight:900}" +
		"#ustGate .ug-help p{margin:0;display:flex;gap:8px}" +
		"#ustGate .ug-help p::before{content:'';flex:none;width:9px;height:9px;margin-top:5px;border-radius:50%;background:#ff6b9d;border:2px solid " + c.line + "}" +
		"#ustGate input{width:100%;font:inherit;font-weight:900;font-size:1.25rem;letter-spacing:.18em;text-align:center;text-transform:uppercase;color:" + c.ink + ";background:" + c.field + ";border:3px solid " + c.line + ";border-radius:16px;padding:13px 14px;outline:none;transition:background .2s,border-color .2s}" +
		"#ustGate input:focus{background:" + (dark ? "#1b1740" : "#fff") + ";border-color:#ffd93d;box-shadow:none}" +
		"#ustGate input::placeholder{letter-spacing:0;font-size:1rem;font-weight:800;color:" + c.mute + ";text-transform:none}" +
		"#ustGate button{font:inherit;font-weight:900;font-size:1.05rem;color:#1f1b3d;background:#ffd93d;border:3px solid " + c.line + ";border-radius:16px;padding:12px;cursor:pointer;box-shadow:4px 4px 0 " + c.shade + ";transition:transform .15s,box-shadow .15s,background .15s}" +
		"#ustGate button:hover{background:#7ed957}#ustGate button:active{transform:translate(3px,3px);box-shadow:1px 1px 0 " + c.shade + "}#ustGate button:disabled{opacity:.6;cursor:default}" +
		"#ustGate .ug-err{margin:-4px 0;min-height:0;text-align:center;font-weight:800;font-size:.92rem;color:#ff4d6d}#ustGate .ug-err:empty{display:none}" +
		"#ustGate .ug-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%}" +
		"#ustGate .ug-alt{display:flex;align-items:center;justify-content:center;gap:7px;min-height:40px;padding:6px 8px;text-align:center;font-weight:900;font-size:.86rem;white-space:nowrap;line-height:1.15;text-decoration:none;color:" + c.ink + ";background:" + c.field + ";border:3px solid " + c.line + ";border-radius:16px;box-shadow:3px 3px 0 " + c.shade + ";transition:transform .12s,box-shadow .12s}" +
		"#ustGate .ug-alt:hover{transform:translate(-1px,-1px);box-shadow:4px 4px 0 " + c.shade + "}" +
		"#ustGate .ug-alt:active{transform:translate(2px,2px);box-shadow:1px 1px 0 " + c.shade + "}" +
		"#ustGate .ug-wa{background:#ff8fb8;color:#1f1b3d}" +
				"@media (max-width:760px){#ustGate .ug-art{display:none}#ustGate .ug-wrap{width:min(400px,100%)}#ustGate form{padding:26px 22px}}" +
		"";

	var style = d.createElement("style");
	style.id = "ustGateCss";
	style.textContent = css;
	(d.head || root).appendChild(style);
	root.classList.add("ust-gate-on");

	var box = d.createElement("div");
	box.id = "ustGate";
	box.setAttribute("role", "dialog");
	box.setAttribute("aria-modal", "true");
	box.setAttribute("aria-label", "Ustazium");
	var next = encodeURIComponent(location.pathname + location.search);
	box.innerHTML = '' +
		'<div class="ug-wrap"><div class="ug-art"><img src="/visual/decor/decor_sign(1).svg" alt=""></div>' +
		'<form novalidate autocomplete="off"><div class="ug-brand"><img src="/visual/icon/icon_ustazium.svg" alt="Ustazium"></div>' +
		'<div class="ug-key"><i><svg viewBox="0 0 24 24" fill="none" stroke="#1f1b3d" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="15" r="4.5"/><path d="M11.5 11.5 20 3m-3 3 3 3m-6-0 2 2"/></svg></i><span>Ustazium Pass</span><button type="button" class="ug-info" aria-label="Ustazium Pass туралы" aria-expanded="false">i</button></div>' +
		'<div class="ug-help" aria-hidden="true"><p><span><b>Ustazium Pass</b> — сайтқа кіруге арналған бірегей код. Оны сайт әкімшісі береді.</span></p><p><span>Әр Pass-тың жарамдылық мерзімі бар: мерзімі біткен соң кіру жабылады.</span></p><p><span>Pass арқылы тіркелсеңіз, аккаунт соған жалғанады және мерзімі біткенде деректерімен бірге автоматты түрде жойылады.</span></p><p><span>Pass жоқ болса, тек бұрын тіркелген логинмен кіре аласыз. Pass-сыз тіркелу мүмкін емес.</span></p></div>' +
		'<input type="text" name="code" placeholder="XXXX XXXX" maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Ustazium Pass коды">' +
		'<p class="ug-err" role="alert"></p><button type="submit">Кіру</button>' +
		'<div class="ug-row"><a class="ug-alt" href="/sign.html?next=' + next + '">Логинмен кіру</a><a class="ug-alt ug-wa" href="https://wa.me/77789517778?text=%D0%A1%D3%99%D0%BB%D0%B5%D0%BC%D0%B5%D1%82%D1%81%D1%96%D0%B7%20%D0%B1%D0%B5%21%20Ustazium%20%D1%81%D0%B0%D0%B9%D1%82%D1%8B%D0%BD%D0%B0%20%D0%BA%D1%96%D1%80%D1%83%20%D2%AF%D1%88%D1%96%D0%BD%20Ustazium%20Pass%20%D0%BA%D0%BE%D0%B4%D1%8B%D0%BD%20%D0%B0%D0%BB%D2%93%D1%8B%D0%BC%20%D0%BA%D0%B5%D0%BB%D0%B5%D0%B4%D1%96." target="_blank" rel="noopener noreferrer">Pass кодын алу</a></div></form></div>';
	root.appendChild(box);

	var form = box.querySelector("form"), input = box.querySelector("input"), err = box.querySelector(".ug-err"), btn = box.querySelector("button");
	var infoBtn = box.querySelector(".ug-info"), help = box.querySelector(".ug-help");
	infoBtn.addEventListener("click", function () {
		var open = !help.classList.contains("open");
		help.classList.toggle("open", open);
		help.setAttribute("aria-hidden", open ? "false" : "true");
		infoBtn.setAttribute("aria-expanded", open ? "true" : "false");
	});
	setTimeout(function () { try { input.focus(); } catch (e) {} }, 60);

	form.addEventListener("submit", function (e) {
		e.preventDefault();
		var code = input.value.trim();
		if (code.length < 6) { err.textContent = "Pass кодын енгізіңіз."; return; }
		err.textContent = ""; btn.disabled = true;
		fetch(API + "/access", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: code }) })
			.then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok && j.ok, status: r.status, j: j }; }); })
			.then(function (res) {
				if (res.ok) {
					try { SS.setItem("ustazium-gate", "1"); SS.setItem("ustazium-code", code.toUpperCase().replace(/[^A-Z0-9]/g, "")); SS.setItem("ustazium-code-exp", String(res.j.exp || 0)); } catch (x) {}
					root.classList.remove("ust-gate-on");
					box.remove(); style.remove();
					window.dispatchEvent(new Event("ustazium:gate"));
					return;
				}
				err.textContent = res.status === 409 ? "Бұл Pass-қа аккаунт тіркелген. «Логинмен кіру» арқылы пошта мен құпиясөзді енгізіңіз." : res.status === 429 ? "Әрекет көп болды. Сәл күтіңіз." : "Pass коды қате немесе мерзімі өткен.";
				btn.disabled = false; input.select(); 
			})
			.catch(function () { err.textContent = "Серверге қосылу мүмкін емес."; btn.disabled = false; });
	});
})();
