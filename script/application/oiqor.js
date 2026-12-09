const typingForm = document.querySelector(".application_inputform");
const typingInput = document.querySelector(".application_typinginput");
const sendButton = document.querySelector("#application_sendinput");
const chatContainer = document.querySelector(".application_chat");
const suggestions = document.querySelectorAll(".suggestion_card");
const deleteChatButton = document.querySelector("#application_clearinput");

let userMessage = null;
let isResponseGenerating = false;

const COOLDOWN_SECONDS = 120;
let cooldownRemaining = 0;
let cooldownIntervalId = null;
const defaultInputPlaceholder = typingInput?.getAttribute("placeholder") || "Сұрағыңызды енгізіңіз";

const GROQ_API_URL = "https://ustazium-oiqor.ninjawithoutkatana.workers.dev";

const GROQ_MODELS = [
    "openai/gpt-oss-20b",
    "openai/gpt-oss-120b",
    "qwen/qwen3-32b"
];

const sanitizeMessages = (rawList) => {
    if (!Array.isArray(rawList)) return [];
    return rawList.filter(
        (m) =>
            m &&
            (m.role === "user" || m.role === "assistant" || m.role === "system") &&
            typeof m.content === "string" &&
            m.content.trim().length > 0
    ).map((m) => ({
        role: m.role,
        content: m.content.trim()
    }));
};

let chatMessages = sanitizeMessages(
    JSON.parse(localStorage.getItem("oiqor-groq-messages") || "[]")
);

const SYSTEM_PROMPT = "Сен Ustazium OiQor білім беру платформасының ақылды көмекшісісің. Жауаптарыңды нақты, құрылымды әрі қазақ тілінде бер. Кесте мен тізім қолданғанда стандартты Markdown форматын сақта.";

if (window.marked && typeof window.marked.setOptions === "function") {
    window.marked.setOptions({
        gfm: true,
        breaks: true
    });
}

const updateControlsLockState = () => {
    const isLocked = isResponseGenerating || cooldownRemaining > 0;

    if (typingInput) {
        typingInput.disabled = isLocked;
        if (cooldownRemaining > 0) {
            typingInput.placeholder = `Келесі сұрақ қою үшін ${cooldownRemaining} сек күтіңіз...`;
        } else if (isResponseGenerating) {
            typingInput.placeholder = "OiQor жауап дайындап жатыр...";
        } else {
            typingInput.placeholder = defaultInputPlaceholder;
        }
    }

    if (sendButton) {
        sendButton.disabled = isLocked;
        sendButton.classList.toggle("is-locked", isLocked);
    }

    suggestions.forEach((card) => {
        card.classList.toggle("is-locked", isLocked);
        card.setAttribute("aria-disabled", isLocked ? "true" : "false");
        if (cooldownRemaining > 0) {
            card.setAttribute("data-cooldown", `${cooldownRemaining}с`);
        } else {
            card.removeAttribute("data-cooldown");
        }
    });
};

const COOLDOWN_KEY = "oiqor-cooldown-until";

const startCooldownTimer = (seconds = COOLDOWN_SECONDS, untilMs) => {
    const until = untilMs || Date.now() + Math.max(0, Math.floor(seconds)) * 1000;
    try { localStorage.setItem(COOLDOWN_KEY, String(until)); } catch (e) { }
    const left = () => Math.max(0, Math.ceil((until - Date.now()) / 1000));
    cooldownRemaining = left();
    if (cooldownIntervalId) {
        clearInterval(cooldownIntervalId);
        cooldownIntervalId = null;
    }

    updateControlsLockState();

    if (cooldownRemaining <= 0) return;

    cooldownIntervalId = setInterval(() => {
        cooldownRemaining = left();
        updateControlsLockState();

        if (cooldownRemaining <= 0) {
            clearInterval(cooldownIntervalId);
            cooldownIntervalId = null;
            try { localStorage.removeItem(COOLDOWN_KEY); } catch (e) { }
            updateControlsLockState();
        }
    }, 1000);
};

const restoreCooldown = () => {
    let until = 0;
    try { until = Number(localStorage.getItem(COOLDOWN_KEY)) || 0; } catch (e) { }
    if (until > Date.now() && until - Date.now() <= COOLDOWN_SECONDS * 1000) startCooldownTimer(0, until);
};

const loadDataFromLocalstorage = () => {
    const savedChats = localStorage.getItem("oiqor-saved-chats");
    if (chatContainer) {
        chatContainer.innerHTML = savedChats || "";
        chatContainer.scrollTo(0, chatContainer.scrollHeight);
    }
    document.body.classList.toggle("hide-header", Boolean(savedChats && savedChats.trim()));
    updateControlsLockState();
};

const createMessageElement = (content, ...classes) => {
    const div = document.createElement("div");
    div.classList.add("message", ...classes);
    div.innerHTML = content;
    return div;
};

const renderMarkdownSafely = (markdownText) => {
    const cleanInput = String(markdownText || "").replace(/\r\n/g, "\n");

    if (window.marked && typeof window.marked.parse === "function") {
        const rawHtml = window.marked.parse(cleanInput);
        const tempDiv = document.createElement("div");
        tempDiv.innerHTML = rawHtml;

        tempDiv.querySelectorAll("script, iframe, object, embed, link, meta").forEach((el) => el.remove());
        tempDiv.querySelectorAll("*").forEach((el) => {
            [...el.attributes].forEach((attr) => {
                if (/^on/i.test(attr.name) || (/^(href|src)$/i.test(attr.name) && /^\s*javascript:/i.test(attr.value))) {
                    el.removeAttribute(attr.name);
                }
            });
        });

        tempDiv.querySelectorAll("table").forEach((table) => {
            if (!table.parentElement?.classList?.contains("md-table-wrap")) {
                const wrap = document.createElement("div");
                wrap.className = "md-table-wrap";
                table.parentNode.insertBefore(wrap, table);
                wrap.appendChild(table);
            }
        });

        if (window.DOMPurify) {
            return window.DOMPurify.sanitize(tempDiv.innerHTML, { USE_PROFILES: { html: true } });
        }
        return tempDiv.innerHTML;
    }

    return cleanInput
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/^### (.*$)/gm, "<h3>$1</h3>")
        .replace(/^## (.*$)/gm, "<h2>$1</h2>")
        .replace(/^# (.*$)/gm, "<h1>$1</h1>")
        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
        .replace(/\*(.*?)\*/g, "<em>$1</em>")
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        .replace(/\n/g, "<br>");
};

const revealMarkdownSmoothly = (rawMarkdown, textElement, incomingMessageDiv) => {
    const copyIcon = incomingMessageDiv.querySelector(".application_texticon");
    if (copyIcon) copyIcon.classList.add("hide");

    const fullHtml = renderMarkdownSafely(rawMarkdown);
    textElement.innerHTML = fullHtml;
    textElement.style.opacity = "0";
    textElement.style.transition = "opacity 0.25s ease";

    requestAnimationFrame(() => {
        textElement.style.opacity = "1";
    });

    isResponseGenerating = false;
    updateControlsLockState();

    if (copyIcon) copyIcon.classList.remove("hide");
    localStorage.setItem("oiqor-saved-chats", chatContainer.innerHTML);
    document.body.classList.add("hide-header");
    chatContainer.scrollTo(0, chatContainer.scrollHeight);
};

const requestGroqCompletion = async (messagesPayload, textElement) => {
    let lastError = null;

    for (const model of GROQ_MODELS) {
        try {
            textElement.innerText = `Жауап дайындалуда (${model})...`;

            const response = await window.UstaziumAccount.aiFetch(GROQ_API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model,
                    messages: messagesPayload,
                    temperature: 0.7,
                    max_tokens: 1800
                })
            });

            let data = null;
            try {
                data = await response.json();
            } catch {
                data = null;
            }

            if (response.ok) {
                const content = data?.choices?.[0]?.message?.content;
                if (typeof content === "string" && content.trim()) {
                    return content.trim();
                }
                lastError = new Error("Модельден бос жауап қайтты.");
                continue;
            }

            const errMsg = data?.error?.message || `HTTP ${response.status}`;
            lastError = new Error(errMsg);

            if (response.status === 429 || response.status === 503 || response.status === 404) {
                continue;
            }
            break;
        } catch (err) {
            lastError = err;
        }
    }

    throw lastError || new Error("Сұраныс орындалмады.");
};

const generateAPIResponse = async (promptToSend, incomingMessageDiv) => {
    const textElement = incomingMessageDiv.querySelector(".text");

    if (!promptToSend || !String(promptToSend).trim()) {
        isResponseGenerating = false;
        updateControlsLockState();
        textElement.innerText = "Қате: Сұрақ мәтіні бос.";
        incomingMessageDiv.classList.add("error");
        incomingMessageDiv.classList.remove("loading");
        return;
    }

    const cleanPrompt = String(promptToSend).trim();
    chatMessages = sanitizeMessages([
        ...chatMessages,
        { role: "user", content: cleanPrompt }
    ]);

    const recentMessages = chatMessages.slice(-6);
    const messagesPayload = sanitizeMessages([
        { role: "system", content: SYSTEM_PROMPT },
        ...recentMessages
    ]);

    try {
        const apiResponse = await requestGroqCompletion(messagesPayload, textElement);

        chatMessages = sanitizeMessages([
            ...chatMessages,
            { role: "assistant", content: apiResponse }
        ]);
        localStorage.setItem("oiqor-groq-messages", JSON.stringify(chatMessages));

        revealMarkdownSmoothly(apiResponse, textElement, incomingMessageDiv);
    } catch (error) {
        isResponseGenerating = false;
        updateControlsLockState();
        if (chatMessages.length && chatMessages[chatMessages.length - 1].role === "user") {
            chatMessages.pop();
        }
        textElement.innerText = "Қате: " + error.message;
        incomingMessageDiv.classList.add("error");
    } finally {
        incomingMessageDiv.classList.remove("loading");
        chatContainer.scrollTo(0, chatContainer.scrollHeight);
    }
};

const showLoadingAnimation = (promptToSend) => {
    const html = `<div class="message-content">
      <img class="avatar" src="/visual/icon/icon_oiqor.svg" alt="avatar_oiqor">
      <div class="text"></div>
      <div class="loading-indicator">
        <div class="loading-bar"></div>
        <div class="loading-bar"></div>
        <div class="loading-bar"></div>
      </div>
    </div>
    <span onClick="copyMessage(this)" class="application_texticon"><i class="fas fa-copy"></i></span>`;

    const incomingMessageDiv = createMessageElement(html, "incoming", "loading");
    chatContainer.appendChild(incomingMessageDiv);
    chatContainer.scrollTo(0, chatContainer.scrollHeight);
    generateAPIResponse(promptToSend, incomingMessageDiv);
};

const copyMessage = (copyButton) => {
    const messageText = copyButton.parentElement.querySelector(".text").innerText;
    navigator.clipboard.writeText(messageText);
    copyButton.innerHTML = `<i class="fas fa-check"></i>`;
    setTimeout(() => (copyButton.innerHTML = `<i class="fas fa-copy"></i>`), 1000);
};

const handleOutgoingChat = () => {
    if (isResponseGenerating || cooldownRemaining > 0) return;

    const inputValue = (typingInput?.value || "").trim();
    const messageToSend = (inputValue || userMessage || "").trim();
    userMessage = null;

    if (!messageToSend) return;

    isResponseGenerating = true;
    startCooldownTimer(COOLDOWN_SECONDS);

    const html = `<div class="message-content">
      <img class="avatar" src="/visual/icon/icon_user.svg" alt="avatar_user">
      <p class="text"></p>
    </div>`;

    const outgoingMessageDiv = createMessageElement(html, "outgoing");
    outgoingMessageDiv.querySelector(".text").innerText = messageToSend;
    chatContainer.appendChild(outgoingMessageDiv);

    typingForm?.reset();
    document.body.classList.add("hide-header");
    chatContainer.scrollTo(0, chatContainer.scrollHeight);
    setTimeout(() => showLoadingAnimation(messageToSend), 200);
};

deleteChatButton?.addEventListener("click", () => {
    if (confirm("Сіз барлық чаттарды жойғыңыз келетініне сенімдісіз бе?")) {
        localStorage.removeItem("oiqor-saved-chats");
        localStorage.removeItem("oiqor-groq-messages");
        chatMessages = [];
        userMessage = null;
        loadDataFromLocalstorage();
    }
});

suggestions.forEach((suggestion) => {
    suggestion.addEventListener("click", () => {
        if (isResponseGenerating || cooldownRemaining > 0) return;
        const textEl = suggestion.querySelector(".suggestion_text");
        userMessage = (textEl?.innerText || "").trim();
        handleOutgoingChat();
    });
});

typingForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    handleOutgoingChat();
});

loadDataFromLocalstorage();
restoreCooldown();

window.addEventListener("load", () => { if (window.UstaziumAccount) window.UstaziumAccount.gate(undefined, { onClose: () => { location.href = "/fragment/instrument.html"; } }); });
