const inputs = document.querySelectorAll(".input-field");
const toggle_button = document.querySelectorAll(".toggle-login");
const main = document.querySelector("main");
const indicators = document.querySelectorAll(".images-indicators span");
const images = document.querySelectorAll(".image");

inputs.forEach((input) => {
    input.addEventListener("focus", () => {
        input.classList.add("active");
    });
    input.addEventListener("blur", () => {
        if (input.value != "") return;
        input.classList.remove("active");
    });
});

toggle_button.forEach((button) => {
    button.addEventListener("click", () => {
        main.classList.toggle("sign-up-mode");
    });
});

function moveSlider() {
    let index = this.dataset.value;

    let currentImage = document.querySelector(`.sign-${index}`);
    images.forEach((image) => image.classList.remove("active"));
    currentImage.classList.add("active");

    const textSlider = document.querySelector(".images-text-list");
    textSlider.style.transform = `translateY(${-(index - 1) * 2.2}rem)`;

    indicators.forEach((indicator) => indicator.classList.remove("active"));
    this.classList.add("active");
}

indicators.forEach((indicator) => {
    indicator.addEventListener("click", moveSlider);
});

const A = window.UstaziumAccount;
const nextUrl = () => {
    const n = new URLSearchParams(location.search).get("next");
    return n && /^\/[^\/\\\u0000-\u001f]/.test(n) ? n : "/fragment/profile.html";
};
const MESSAGES = {
    invalid: "Пошта немесе құпиясөз қате.",
    exists: "Бұл пошта тіркелген. Кіріп көріңіз.",
    "bad data": "Деректерді тексеріңіз: құпиясөз кемінде 6 таңба.",
    "too many": "Әрекет көп болды. Сәл күтіп, қайта көріңіз.",
    expired: "Ustazium Access мерзімі өткендіктен аккаунт жойылған.",
    revoked: "Ustazium Access өшірілгендіктен аккаунт жойылған.",
    "code used": "Бұл Ustazium Access-қа аккаунт бұрын тіркелген. Бір Access — бір аккаунт.",
    code: "Тіркелу үшін жарамды Ustazium Access коды қажет.",
    network: "Серверге қосылу мүмкін емес. Интернетті тексеріңіз."
};

function bindForm(form, action) {
    const err = form.querySelector(".sign-error");
    const submit = form.querySelector(".sign-confirm");
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        err.hidden = true;
        const f = new FormData(form);
        const email = String(f.get("email") || "").trim();
        const password = String(f.get("password") || "");
        const name = String(f.get("name") || "").trim();
        const code = String(f.get("code") || "").trim();
        if (!email || !password || (action === "register" && (name.length < 2 || !code))) {
            err.textContent = "Барлық өрісті толтырыңыз.";
            err.hidden = false;
            return;
        }
        const label = submit.value;
        submit.disabled = true;
        submit.value = "...";
        try {
            if (action === "login") await A.login(email, password);
            else await A.register(name, email, password, code);
            location.href = nextUrl();
        } catch (ex) {
            err.textContent = MESSAGES[ex.code] || "Қате болды. Кейінірек қайталаңыз.";
            err.hidden = false;
            submit.disabled = false;
            submit.value = label;
        }
    });
}

if (A) {
    if (A.loggedIn()) location.replace(nextUrl());
    bindForm(document.getElementById("signInForm"), "login");
    bindForm(document.getElementById("signUpForm"), "register");
    try {
        const saved = sessionStorage.getItem("ustazium-code");
        const ci = document.querySelector('#signUpForm input[name="code"]');
        if (saved && ci) { ci.value = saved; ci.classList.add("active"); }
    } catch (e) {}
    if (location.hash === "#signup") main.classList.add("sign-up-mode");
}
