(function () {
    "use strict";
    if (!/(^|\.)ustazium\.kz$/.test(location.hostname) || !window.history || !history.replaceState) return;
    var run = function () {
        setTimeout(function () {
            var p = location.pathname;
            if (!/\.html$/.test(p)) return;
            p = p.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
            try { history.replaceState(history.state, "", p + location.search + location.hash); } catch (e) { }
        }, 0);
    };
    if (document.readyState === "complete") run(); else window.addEventListener("load", run);
})();
