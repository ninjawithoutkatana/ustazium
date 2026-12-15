const WORKER_URL = "https://ustazium-img.ninjawithoutkatana.workers.dev";

const TIMEOUT_MINUTES = 10;
const TIMEOUT_MS = TIMEOUT_MINUTES * 60 * 1000;
const TIMEOUT_STORAGE_KEY = "ustazium-img-timeout-until";

let isGeneratingImages = false;
let timeoutTickerId = null;

function getTimeoutRemainingSeconds() {
    const savedUntil = Number(localStorage.getItem(TIMEOUT_STORAGE_KEY) || 0);
    if (!savedUntil || Number.isNaN(savedUntil)) return 0;

    const diffMs = savedUntil - Date.now();
    if (diffMs <= 0) {
        localStorage.removeItem(TIMEOUT_STORAGE_KEY);
        return 0;
    }
    return Math.ceil(diffMs / 1000);
}

function formatSecondsToMMSS(totalSeconds) {
    const safeSec = Math.max(0, Math.floor(totalSeconds));
    const mins = Math.floor(safeSec / 60);
    const secs = safeSec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function updateImageGeneratorControls() {
    const remainingSec = getTimeoutRemainingSeconds();
    const isLocked = isGeneratingImages || remainingSec > 0;
    const limitLabel = `Сұраныс шектелген • ${formatSecondsToMMSS(remainingSec)}`;

    const promptInput = document.getElementById("promptInput");
    const aspectRatioSelect = document.getElementById("aspectRatio");
    const imageCountSelect = document.getElementById("imageCount");
    const generateBtn =
        document.getElementById("generateBtn") ||
        document.querySelector(".generate-btn") ||
        document.querySelector("button[onclick*='generateImages']");

    if (promptInput) {
        promptInput.disabled = isLocked;
        if (!promptInput.dataset.defaultPlaceholder) {
            promptInput.dataset.defaultPlaceholder = promptInput.placeholder || "Enter your image prompt in English...";
        }
        if (remainingSec > 0) {
            promptInput.placeholder = `${limitLabel} — келесі сұранысқа дейін күтіңіз`;
        } else if (isGeneratingImages) {
            promptInput.placeholder = "Сурет генерацияланып жатыр...";
        } else {
            promptInput.placeholder = promptInput.dataset.defaultPlaceholder;
        }
    }

    if (aspectRatioSelect) aspectRatioSelect.disabled = isLocked;

    if (imageCountSelect) {
        imageCountSelect.value = "1";
        imageCountSelect.disabled = true;
        imageCountSelect.setAttribute("aria-disabled", "true");
    }

    if (generateBtn) {
        generateBtn.disabled = isLocked;
        generateBtn.classList.toggle("is-locked", isLocked);
        if (!generateBtn.dataset.defaultText) {
            generateBtn.dataset.defaultText = generateBtn.innerHTML;
        }
        if (remainingSec > 0) {
            generateBtn.textContent = limitLabel;
        } else if (isGeneratingImages) {
            generateBtn.textContent = "Генерациялануда...";
        } else {
            generateBtn.innerHTML = generateBtn.dataset.defaultText;
        }
    }

    if (remainingSec > 0 && !timeoutTickerId) {
        timeoutTickerId = setInterval(() => {
            const left = getTimeoutRemainingSeconds();
            updateImageGeneratorControls();
            if (left <= 0 && timeoutTickerId) {
                clearInterval(timeoutTickerId);
                timeoutTickerId = null;
            }
        }, 1000);
    } else if (remainingSec <= 0 && timeoutTickerId) {
        clearInterval(timeoutTickerId);
        timeoutTickerId = null;
    }
}

function activateRequestTimeout(durationMs = TIMEOUT_MS) {
    const until = Date.now() + durationMs;
    localStorage.setItem(TIMEOUT_STORAGE_KEY, String(until));
    updateImageGeneratorControls();
}

function useExamplePrompt(promptText) {
    if (getTimeoutRemainingSeconds() > 0 || isGeneratingImages) return;

    const promptInput = document.getElementById("promptInput");
    if (!promptInput) return;

    promptInput.value = promptText;
    promptInput.focus();

    promptInput.classList.add("prompt-highlight");
    setTimeout(() => {
        promptInput.classList.remove("prompt-highlight");
    }, 600);
}

function showError(message) {
    const errorElement = document.getElementById("errorContainer");
    const errorMessage = document.getElementById("errorMessage");

    if (errorMessage && errorElement) {
        errorMessage.textContent = message;
        errorElement.classList.remove("hidden");

        if (showError._hideTimeout) {
            clearTimeout(showError._hideTimeout);
        }
        showError._hideTimeout = setTimeout(() => {
            errorElement.classList.add("hidden");
        }, 30000);
    } else {
        alert(message);
    }
}

function clearError() {
    const errorContainer = document.getElementById("errorContainer");
    if (errorContainer) {
        errorContainer.classList.add("hidden");
    }
    if (showError._hideTimeout) {
        clearTimeout(showError._hideTimeout);
    }
}

function openImageLightbox(src, fileName = "ustazium-cf-1.jpg") {
    const modal = document.getElementById("imageLightbox");
    const modalImg = document.getElementById("lightboxImg");
    const downloadBtn = document.getElementById("lightboxDownloadBtn");

    if (!modal || !modalImg) return;
    modalImg.src = src;
    if (downloadBtn) {
        downloadBtn.href = src;
        downloadBtn.download = fileName;
    }
    modal.classList.remove("hidden");
}

function closeImageLightbox() {
    const modal = document.getElementById("imageLightbox");
    const modalImg = document.getElementById("lightboxImg");
    if (!modal) return;
    modal.classList.add("hidden");
    if (modalImg) modalImg.removeAttribute('src');
}

function initLightboxEvents() {
    const modal = document.getElementById("imageLightbox");
    const closeBtn = document.getElementById("lightboxCloseBtn");

    if (closeBtn) {
        closeBtn.addEventListener("click", closeImageLightbox);
    }
    if (modal) {
        modal.addEventListener("click", (e) => {
            if (e.target === modal) {
                closeImageLightbox();
            }
        });
    }
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            closeImageLightbox();
        }
    });
}

async function requestWorkerImage(prompt, aspectRatio) {
    const res = await window.UstaziumAccount.aiFetch(WORKER_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            prompt: `${prompt}, aspect ratio ${aspectRatio}, high detail, clean composition`,
            steps: 4
        })
    }, { token: false });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data?.error || `HTTP ${res.status}`);
    }
    if (!data?.image) {
        throw new Error("Worker жауабынан сурет табылмады.");
    }

    const clean = String(data.image).replace(/^data:image\/\w+;base64,/, "");
    const mime = clean.startsWith("/9j/") ? "image/jpeg" : "image/png";
    const ext = mime === "image/jpeg" ? "jpg" : "png";

    return {
        src: `data:${mime};base64,${clean}`,
        ext
    };
}

async function generateImages() {
    if (isGeneratingImages) return;

    const remainingSec = getTimeoutRemainingSeconds();
    if (remainingSec > 0) {
        showError(`Сұраныс шектелген • ${formatSecondsToMMSS(remainingSec)} қалды.`);
        updateImageGeneratorControls();
        return;
    }

    const promptInput = document.getElementById("promptInput");
    const aspectRatioSelect = document.getElementById("aspectRatio");
    const loader = document.getElementById("loader");
    const output = document.getElementById("output");

    const prompt = (promptInput?.value || "").trim();
    const aspectRatio = aspectRatioSelect?.value || "1:1";

    clearError();

    if (!prompt) {
        showError("Enter your image prompt in English.");
        return;
    }

    isGeneratingImages = true;
    activateRequestTimeout(TIMEOUT_MS);

    if (loader) loader.classList.remove("hidden");
    if (output) {
        output.innerHTML = "";
        output.classList.add("hidden");
    }

    try {
        const { src, ext } = await requestWorkerImage(prompt, aspectRatio);
        const fileName = `ustazium-img-1.${ext}`;

        const container = document.createElement("div");
        container.className = "image-container clean-fit";

        const img = document.createElement("img");
        img.src = src;
        img.alt = "Генерацияланған сурет 1";
        img.loading = "lazy";
        img.className = "generated-image";
        img.title = "Үлкейтіп көру үшін басыңыз";
        img.addEventListener("click", () => openImageLightbox(src, fileName));

        const downloadLink = document.createElement("a");
        downloadLink.href = src;
        downloadLink.download = fileName;
        downloadLink.className = "download-link";
        downloadLink.title = "Суретті жүктеу";
        downloadLink.innerHTML = `<i class="fa-solid fa-download"></i>`;

        container.appendChild(img);
        container.appendChild(downloadLink);
        if (output) {
            output.appendChild(container);
            output.classList.remove("hidden");
        }
    } catch (error) {
        console.error("Сурет генерациялау қатесі:", error);
        showError(`Мүмкін емес. Қате: ${error.message}`);
    } finally {
        isGeneratingImages = false;
        if (loader) loader.classList.add("hidden");
        updateImageGeneratorControls();
    }
}

document.addEventListener("DOMContentLoaded", () => {
    initLightboxEvents();
    updateImageGeneratorControls();
});
updateImageGeneratorControls();

window.addEventListener("load", () => { if (window.UstaziumAccount) window.UstaziumAccount.gate(undefined, { onClose: () => { location.href = "/fragment/instrument.html"; } }); });
