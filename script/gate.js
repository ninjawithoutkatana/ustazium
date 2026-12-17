(function () {
	"use strict";
	if (window.top !== window.self || window.__ustGate) return;
	window.__ustGate = 1;
	if (/\/sign\.html$/.test(location.pathname)) return;
	if (/\/quizmaker(\.html)?\/?$/.test(location.pathname) && (/[?&]q=/.test(location.search) || /^#d=/.test(location.hash))) return;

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
	if (!theme) theme = "light";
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
		"#ustGate::before{display:none}" +
		"#ustGate .ug-wrap{position:relative;display:flex;align-items:stretch;width:min(920px,100%);min-height:min(440px,calc(100vh - 36px));margin:auto;background:" + (dark ? "#1b1740" : "#fff") + ";border:4px solid " + c.line + ";border-radius:36px;box-shadow:12px 12px 0 " + c.shade + ";overflow:hidden}" +
		"#ustGate form{order:1;flex:1 1 50%;display:flex;flex-direction:column;justify-content:center;gap:0;padding:30px clamp(28px,5vw,56px) 30px clamp(44px,6vw,72px)}" +
		"#ustGate .ug-art{order:2;flex:1 1 50%;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;margin:14px 14px 14px 0;background:" + (dark ? "#2c2578" : "#d9d9d9") + ";border:3px solid " + c.line + ";border-radius:26px}" +
		"#ustGate .ug-art img{width:100%;height:100%;object-fit:contain;object-position:center center;display:block;padding:18px}" +
		"#ustGate .ug-head{position:relative;display:flex;align-items:flex-end;gap:0;padding:0;margin-bottom:16px}" +
		"#ustGate .ug-hole{display:none}" +
		"#ustGate .ug-brand{flex:none;display:block;margin-right:-1px;line-height:0}" +
		"#ustGate .ug-brand img{width:50px;height:50px;display:block" + (dark ? ";filter:brightness(3.2) saturate(.55)" : "") + "}" +
		"#ustGate .ug-title{flex:1;min-width:0;display:flex;align-items:center;gap:10px;font-weight:900;font-size:1.75rem;line-height:1;padding-bottom:6px;color:" + c.ink + "}" +
		"#ustGate .ug-title em{font-style:normal;font-size:.7rem;font-weight:900;letter-spacing:.05em;color:#1f1b3d;background:#ffd93d;border:2px solid " + c.line + ";border-radius:999px;padding:3px 10px 2px}" +
		"#ustGate .ug-what{align-self:flex-start;display:inline-flex;align-items:center;gap:7px;margin:2px 0 0;padding:6px 12px 6px 8px;font:inherit;font-weight:900;font-size:.84rem;color:" + c.ink + ";background:" + (dark ? "#241f4d" : "#fff") + ";border:3px solid " + c.line + ";border-radius:999px;box-shadow:3px 3px 0 " + c.shade + ";cursor:pointer;transition:transform .15s,box-shadow .15s,background .15s}" +
		"#ustGate .ug-what i{flex:none;width:20px;height:20px;display:grid;place-items:center;font:900 .8rem Georgia,serif;color:#1f1b3d;background:#ffd93d;border:2px solid " + c.line + ";border-radius:50%}" +
		"#ustGate .ug-what:hover{background:#ffd93d;color:#1f1b3d;transform:translate(-1px,-1px);box-shadow:4px 4px 0 " + c.shade + "}#ustGate .ug-what:hover i{background:#fff}" +
		"#ustGate .ug-what:active{transform:scale(.96);box-shadow:1px 1px 0 " + c.shade + "}" +
		"#ustGate .ug-modal{position:fixed;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(31,27,61,.55);opacity:0;visibility:hidden;transition:opacity .25s,visibility 0s .25s;overflow:auto}" +
		"#ustGate .ug-modal.open{opacity:1;visibility:visible;transition:opacity .25s,visibility 0s}" +
		"#ustGate .ug-card{position:relative;width:min(480px,100%);margin:auto;padding:26px 26px 22px;background:" + (dark ? "#1b1740" : "#fff") + ";border:4px solid " + c.line + ";border-radius:30px;box-shadow:10px 10px 0 " + c.shade + ";overflow:hidden;transform:translateY(14px) scale(.96);transition:transform .3s cubic-bezier(.2,1.3,.4,1)}" +
		"#ustGate .ug-modal.open .ug-card{transform:none}" +
		"#ustGate .ug-x{position:absolute;right:14px;top:14px;width:36px;height:36px;padding:0;display:grid;place-items:center;font:900 1.1rem system-ui,sans-serif;color:" + c.ink + ";background:" + (dark ? "#241f4d" : "#fff") + ";border:3px solid " + c.line + ";border-radius:12px;box-shadow:3px 3px 0 " + c.shade + ";cursor:pointer}" +
		"#ustGate .ug-x:hover{background:#ff8fb8;color:#1f1b3d}" +
		"#ustGate .ug-mh{padding-right:46px;margin-bottom:16px}" +
		"#ustGate .ug-mh b{display:block;margin-top:7px;font-weight:900;font-size:1.5rem;line-height:1.1}" +
		"#ustGate .ug-mh em{display:inline-block;font-style:normal;font-weight:900;font-size:.68rem;letter-spacing:.05em;color:#1f1b3d;background:#ffd93d;border:2px solid " + c.line + ";border-radius:999px;padding:2px 9px 1px}" +
		"#ustGate .ug-list{list-style:none;margin:0 0 18px;padding:14px 0 0;border-top:3px dashed " + c.line + ";display:flex;flex-direction:column;gap:11px;}" +
		"#ustGate .ug-list li{display:flex;gap:12px;align-items:flex-start;font-size:.9rem;font-weight:700;line-height:1.38}" +
		"#ustGate .ug-list li::before{content:'';flex:none;width:9px;height:9px;margin-top:6px;margin-right:-2px;border-radius:50%;background:#ff6b9d;border:2px solid " + c.line + "}" +
		"#ustGate .ug-list li span{padding-top:0}#ustGate .ug-list b{font-weight:900}" +
		"#ustGate .ug-ok{width:100%;font:inherit;font-weight:900;font-size:1rem;color:#1f1b3d;background:#ffd93d;border:3px solid " + c.line + ";border-radius:16px;padding:11px;cursor:pointer;box-shadow:4px 4px 0 " + c.shade + ";transition:transform .15s,box-shadow .15s,background .15s}" +
		"#ustGate .ug-ok:hover{background:#7ed957}#ustGate .ug-ok:active{transform:scale(.96);box-shadow:1px 1px 0 " + c.shade + "}" +
		"@media (prefers-reduced-motion:reduce){#ustGate .ug-modal,#ustGate .ug-card{transition:none}}" +
		"#ustGate .ug-wrap::before{content:'';position:absolute;left:0;top:0;bottom:0;width:20px;z-index:2;pointer-events:none;background:repeating-linear-gradient(180deg,#ff6b9d 0 28px,#ffd93d 28px 56px,#7ed957 56px 84px,#4cc9f0 84px 112px);-webkit-mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 56' preserveAspectRatio='none'%3E%3Cpath d='M0 0H13C19 7 19 21 13 28C7 35 7 49 13 56H0Z'/%3E%3C/svg%3E\") 0 0/20px 56px repeat-y;mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 56' preserveAspectRatio='none'%3E%3Cpath d='M0 0H13C19 7 19 21 13 28C7 35 7 49 13 56H0Z'/%3E%3C/svg%3E\") 0 0/20px 56px repeat-y}" +
		"#ustGate .ug-key{position:absolute;z-index:1;right:9px;top:6px;width:34px;height:34px;padding:6px;box-sizing:border-box;color:#1f1b3d;background:#ffd93d;border:2.5px solid " + c.line + ";border-radius:11px;box-shadow:2px 2px 0 " + c.shade + ";transform:rotate(-8deg);pointer-events:none}" +
		"#ustGate .ug-field input{padding-right:56px}" +
		"#ustGate .ug-hello{margin:0 0 2px;font-weight:900;font-size:clamp(1.7rem,3.4vw,2.2rem);line-height:1.15;color:" + c.ink + "}" +
		"#ustGate .ug-body{display:flex;flex-direction:column;gap:14px;padding:0}" +
		"#ustGate .ug-field{position:relative;height:50px}" +
		"#ustGate input{position:absolute;inset:0;width:100%;height:100%;font:inherit;font-weight:800;font-size:1.05rem;letter-spacing:.14em;text-align:left;text-transform:uppercase;color:" + c.ink + ";background:" + c.field + ";border:0 !important;border-bottom:4px solid " + c.line + " !important;border-radius:14px 14px 0 0 !important;padding:20px 14px 2px;outline:none !important;box-shadow:none !important;transition:background .2s}" +
		"#ustGate input:hover{background:" + (dark ? "#241f4d" : "#ffe98a") + "}" +
		"#ustGate input:focus{background:" + (dark ? "#241f4d" : "#fff") + ";border-bottom-color:#ffd93d !important;box-shadow:none !important}" +
		"#ustGate .ug-field label{position:absolute;left:14px;top:50%;transform:translateY(-50%);font-weight:800;font-size:.95rem;color:" + c.mute + ";pointer-events:none;transition:.25s}" +
		"#ustGate input:focus+label,#ustGate input:not(:placeholder-shown)+label{left:14px;top:12px;font-size:.68rem;color:" + (dark ? "#ffd93d" : "#b88600") + "}" +
		"#ustGate button[type=submit]{font:inherit;font-weight:900;font-size:1.05rem;color:#1f1b3d;background:#ffd93d;border:3px solid " + c.line + ";border-radius:16px;padding:13px;cursor:pointer;box-shadow:4px 4px 0 " + c.shade + ";transition:transform .15s,box-shadow .15s,background .15s}" +
		"#ustGate button[type=submit]:hover{background:#7ed957}#ustGate button[type=submit]:active{transform:scale(.96);box-shadow:1px 1px 0 " + c.shade + "}#ustGate button:disabled{opacity:.6;cursor:default}" +
		"#ustGate .ug-err{margin:-6px 0;min-height:0;text-align:center;font-weight:800;font-size:.92rem;color:#ff4d6d}#ustGate .ug-err:empty{display:none}" +
		"#ustGate .ug-perf{display:none}" +
		"#ustGate .ug-row{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:100%;padding:16px 0 0}" +
		"#ustGate .ug-alt{display:flex;align-items:center;justify-content:center;min-height:42px;padding:6px 8px;text-align:center;font-weight:900;font-size:.86rem;white-space:nowrap;line-height:1.15;text-decoration:none;color:" + c.ink + ";background:transparent;border:3px solid " + c.line + ";border-radius:16px;box-shadow:none;transition:background .15s}" +
		"#ustGate .ug-alt:hover{background:#fff1b8;color:#1f1b3d}" +
		"#ustGate .ug-wa{background:#ff8fb8;color:#1f1b3d}#ustGate .ug-wa:hover{background:#ffb0cd}" +
		"@media (max-width:860px){#ustGate .ug-art{display:none}#ustGate .ug-wrap{width:min(440px,100%);min-height:0}#ustGate form{padding:34px 26px}}" +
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
		'<div class="ug-wrap"><div class="ug-art"><img src="/visual/decor/decor_pass.svg" alt=""></div>' +
		'<form novalidate autocomplete="off"><div class="ug-head"><span class="ug-hole"></span><div class="ug-brand"><img src="/visual/icon/icon_ustazium.svg" alt="Ustazium"></div><span class="ug-title">stazium<em>Access</em></span></div><div class="ug-body"><p class="ug-hello">Қош келдіңіз!</p><button type="button" class="ug-what"><i>?</i>Access деген не?</button>' +
				'<div class="ug-field"><svg class="ug-key" viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M12 12h9M18 12v4M21 12v3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg><input type="text" name="code" placeholder=" " maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" id="ugCode"><label for="ugCode">Ustazium Access коды</label></div>' +
		'<p class="ug-err" role="alert"></p><button type="submit">Кіру</button></div><div class="ug-perf"></div>' +
		'<div class="ug-row"><a class="ug-alt" href="/sign.html?next=' + next + '">Логинмен кіру</a><a class="ug-alt ug-wa" href="https://wa.me/77789517778?text=%D0%A1%D3%99%D0%BB%D0%B5%D0%BC%D0%B5%D1%82%D1%81%D1%96%D0%B7%20%D0%B1%D0%B5!%20Ustazium%20%D1%81%D0%B0%D0%B9%D1%82%D1%8B%D0%BD%D0%B0%20%D0%BA%D1%96%D1%80%D1%83%20%D2%AF%D1%88%D1%96%D0%BD%20Ustazium%20Access%20%D0%BA%D0%BE%D0%B4%D1%8B%D0%BD%20%D0%B0%D0%BB%D2%93%D1%8B%D0%BC%20%D0%BA%D0%B5%D0%BB%D0%B5%D0%B4%D1%96." target="_blank" rel="noopener noreferrer">Access кодын алу</a></div></form></div><div class="ug-modal" aria-hidden="true"><div class="ug-card" role="dialog" aria-label="Ustazium Access"><button type="button" class="ug-x" aria-label="Жабу">✕</button><div class="ug-mh"><em>Ustazium Access</em><b>Access деген не?</b></div><ol class="ug-list"><li><span><b>Access</b> — сайтқа кіруге арналған бірегей код. Оны сайт әкімшісі береді.</span></li><li><span>Әр Access-тың жарамдылық мерзімі бар: мерзімі біткен соң кіру жабылады.</span></li><li><span>Access арқылы тіркелсеңіз, аккаунт соған жалғанады және мерзімі біткенде деректерімен бірге автоматты түрде жойылады.</span></li><li><span>Access жоқ болса, тек бұрын тіркелген логинмен кіре аласыз. Access-сыз тіркелу мүмкін емес.</span></li></ol><button type="button" class="ug-ok">Түсінікті</button></div></div>';
	root.appendChild(box);

	var form = box.querySelector("form"), input = box.querySelector("input"), err = box.querySelector(".ug-err"), btn = box.querySelector("button[type=submit]");
	var what = box.querySelector(".ug-what"), modal = box.querySelector(".ug-modal");
	function setModal(open) {
		modal.classList.toggle("open", open);
		modal.setAttribute("aria-hidden", open ? "false" : "true");
		if (open) { box.querySelector(".ug-ok").focus(); } else { what.focus(); }
	}
	what.addEventListener("click", function () { setModal(true); });
	box.querySelector(".ug-x").addEventListener("click", function () { setModal(false); });
	box.querySelector(".ug-ok").addEventListener("click", function () { setModal(false); });
	modal.addEventListener("click", function (e) { if (e.target === modal) setModal(false); });
	box.addEventListener("keydown", function (e) { if (e.key === "Escape" && modal.classList.contains("open")) setModal(false); });
	setTimeout(function () { try { input.focus(); } catch (e) {} }, 60);

	form.addEventListener("submit", function (e) {
		e.preventDefault();
		var code = input.value.trim();
		if (code.length < 6) { err.textContent = "Access кодын енгізіңіз."; return; }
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
				err.textContent = res.status === 409 ? "Бұл Access-қа аккаунт тіркелген. «Логинмен кіру» арқылы пошта мен құпиясөзді енгізіңіз." : res.status === 429 ? "Әрекет көп болды. Сәл күтіңіз." : "Access коды қате немесе мерзімі өткен.";
				btn.disabled = false; input.select(); 
			})
			.catch(function () { err.textContent = "Серверге қосылу мүмкін емес."; btn.disabled = false; });
	});
})();
