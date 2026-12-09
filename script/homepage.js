const texts = [
    "Сәлеметсіз бе!",
    "Қайырлы күн!",
    "Сізді көргеніме қуаныштымын!",
    "Келгеніңізге рахмет!",
    "Сіздің келгеніңіз біз үшін маңызды!",
    "Жақсы күн болсын!",
    "Сізді қарсы алғанымызға қуаныштымыз!",
    "Сәттілік!"
];

const GREETING_INTERVAL_MS = 30000;
let greetingIndex = 0;
const welcomeTitle = document.getElementById("welcomeTitle");

if (welcomeTitle) {
    setInterval(() => {
        welcomeTitle.classList.remove("fade");
        void welcomeTitle.offsetWidth;
        welcomeTitle.textContent = texts[greetingIndex];
        welcomeTitle.classList.add("fade");
        greetingIndex = (greetingIndex + 1) % texts.length;
    }, GREETING_INTERVAL_MS);
}

function bindBannerHover(bannerSelector, buttonSelector) {
    const banner = document.querySelector(bannerSelector);
    const button = document.querySelector(buttonSelector);
    if (!banner || !button) return;

    button.addEventListener("mouseenter", () => banner.classList.add("hovered"));
    button.addEventListener("mouseleave", () => banner.classList.remove("hovered"));
}

document.addEventListener("DOMContentLoaded", () => {
    bindBannerHover(".banner-promo", ".banner-button");
    bindBannerHover(".banner_1", ".banner_1_button");
});

(function () {
    const modal = document.getElementById("clModal");
    const open = document.getElementById("clOpen");
    const body = document.getElementById("clBody");
    if (!modal || !open || !body) return;
    let loaded = false;
    const show = () => {
        modal.hidden = false;
        document.body.classList.add("cl-lock");
        if (loaded) return;
        fetch("/CHANGELOG.md", { cache: "no-cache" }).then(r => { if (!r.ok) throw 0; return r.text(); }).then(txt => {
            body.textContent = "";
            let ul = null;
            txt.split(/\r?\n/).forEach(line => {
                if (/^##\s+/.test(line)) { const h = document.createElement("h3"); h.textContent = line.replace(/^##\s+/, ""); body.appendChild(h); ul = null; }
                else if (/^-\s+/.test(line)) { if (!ul) { ul = document.createElement("ul"); body.appendChild(ul); } const li = document.createElement("li"); li.textContent = line.replace(/^-\s+/, ""); ul.appendChild(li); }
            });
            loaded = true;
        }).catch(() => { body.textContent = "Could not load the changelog."; });
    };
    const hide = () => { modal.hidden = true; document.body.classList.remove("cl-lock"); };
    open.addEventListener("click", show);
    document.getElementById("clClose").addEventListener("click", hide);
    document.getElementById("clBack").addEventListener("click", hide);
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) hide(); });
})();

(function () {
    if (location.hash !== '#changelog') return;
    var open = function () { var b = document.getElementById('clOpen'); if (b) b.click(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', open); else open();
})();
window.addEventListener('hashchange', function () {
    if (location.hash !== '#changelog') return;
    var b = document.getElementById('clOpen');
    if (b) b.click();
});
