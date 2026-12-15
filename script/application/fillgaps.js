let currentExercise = {
    title: "",
    description: "",
    image: "",
    text: ""
};

let parsedGaps = [];
let isEditorOpen = false;

document.addEventListener("DOMContentLoaded", () => {
    const saved = localStorage.getItem("ustazium_fill_gaps_data");
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            if (parsed && typeof parsed.text === "string") {
                currentExercise = parsed;
            }
        } catch (e) {
            console.error("Сақталған деректерді оқу қатесі:", e);
        }
    }
    renderBoard();
    renderEditor();
});

document.addEventListener("click", (e) => {
    if (!e.target.closest(".gap-slot-wrap")) {
        closeAllDropdowns();
    }
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        closeImageModal();
        closeAllDropdowns();
    }
});

function closeAllDropdowns() {
    document.querySelectorAll(".gap-dropdown.open").forEach(dd => {
        dd.classList.remove("open");
    });
}

function toggleEditorMode() {
    isEditorOpen = !isEditorOpen;
    const playSec = document.getElementById("playSection");
    const editSec = document.getElementById("editSection");
    const btn = document.getElementById("btnToggleMode");

    if (isEditorOpen) {
        playSec.style.display = "none";
        editSec.style.display = "block";
        btn.innerHTML = '<i class="fas fa-play"></i> Алаңға оралу';
        renderEditor();
    } else {
        playSec.style.display = "block";
        editSec.style.display = "none";
        btn.innerHTML = '<i class="fas fa-pen"></i> Тапсырма құрастыру';
        renderBoard();
    }
}

function svgGapBanner() {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="200" viewBox="0 0 640 200">
                <rect width="640" height="200" rx="14" fill="#fff8e1"/>
                <circle cx="115" cy="100" r="46" fill="#ffcc80"/>
                <text x="115" y="106" font-size="44" text-anchor="middle" dominant-baseline="middle">👦</text>
                <circle cx="255" cy="100" r="46" fill="#90caf9"/>
                <text x="255" y="106" font-size="44" text-anchor="middle" dominant-baseline="middle">👧</text>
                <circle cx="395" cy="100" r="46" fill="#a5d6a7"/>
                <text x="395" y="106" font-size="44" text-anchor="middle" dominant-baseline="middle">🧒</text>
                <circle cx="535" cy="100" r="46" fill="#f48fb1"/>
                <text x="535" y="106" font-size="44" text-anchor="middle" dominant-baseline="middle">👩</text>
                <text x="115" y="168" font-size="16" font-weight="bold" fill="#37474f" text-anchor="middle" font-family="sans-serif">Tim</text>
                <text x="255" y="168" font-size="16" font-weight="bold" fill="#37474f" text-anchor="middle" font-family="sans-serif">David</text>
                <text x="395" y="168" font-size="16" font-weight="bold" fill="#37474f" text-anchor="middle" font-family="sans-serif">Mike</text>
                <text x="535" y="168" font-size="16" font-weight="bold" fill="#37474f" text-anchor="middle" font-family="sans-serif">Karen</text>
            </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function loadSampleGapExercise() {
    const sharedOptions = "oldest, tallest, shortest, cleverest, older, taller, shorter, cleverer";
    const sampleImg = svgGapBanner();

    document.getElementById("inputTitle").value = "Comparatives & Superlatives (Сын есім шырайлары)";
    document.getElementById("inputDesc").value = "Бос орындарды басып, дұрыс сөзді таңдаңыз немесе жазыңыз.";
    document.getElementById("inputImageData").value = sampleImg;
    syncCoverImageUI(sampleImg);

    document.getElementById("inputText").value =
        `These are my friends. Tim is ten years old. He's the [oldest | ${sharedOptions}] boy of all my friends, but he's not the [tallest | ${sharedOptions}] of all. The [tallest | ${sharedOptions}] boy of all is David. David is nine. Tim is [older | ${sharedOptions}] than David, but he's [shorter | ${sharedOptions}] than Mike. Mike is the [shortest | ${sharedOptions}] of all my friends. Mike is small, but he's the [cleverest | ${sharedOptions}] of all the boys.`;
}

function parseTextWithGaps(rawText) {
    const tokens = [];
    const gaps = [];
    const regex = /\[([^\]]+)\]/g;
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(rawText)) !== null) {
        if (match.index > lastIndex) {
            tokens.push({
                type: "text",
                value: rawText.slice(lastIndex, match.index)
            });
        }

        const inner = match[1];
        const parts = inner.split("|");
        const answer = (parts[0] || "").trim();
        let options = [];

        if (parts[1]) {
            options = parts[1]
                .split(",")
                .map(s => s.trim())
                .filter(Boolean);
        }

        const gapIndex = gaps.length;
        gaps.push({
            index: gapIndex,
            answer,
            options
        });

        tokens.push({
            type: "gap",
            gapIndex
        });

        lastIndex = regex.lastIndex;
    }

    if (lastIndex < rawText.length) {
        tokens.push({
            type: "text",
            value: rawText.slice(lastIndex)
        });
    }

    return {
        tokens,
        gaps
    };
}

function renderBoard() {
    const board = document.getElementById("gapBoard");
    const titleEl = document.getElementById("displayTitle");
    const descEl = document.getElementById("displayDesc");
    const badge = document.getElementById("scoreBadge");

    board.innerHTML = "";
    badge.style.display = "none";
    parsedGaps = [];

    const hasText = currentExercise.text && currentExercise.text.trim().length > 0;

    if (!hasText) {
        titleEl.textContent = "Бос орындарды толтыру";
        descEl.textContent = "Сақталған тапсырма жоқ. Жаңа тапсырма жасау үшін «Тапсырма құрастыру» батырмасын басыңыз.";
        board.innerHTML = `
                    <div class="gap-empty-hint">
                        <i class="fas fa-edit" style="font-size: 2.2rem; opacity: 0.6;"></i>
                        <div>Алаң бос. Тапсырма құрастыру үшін жоғарыдағы батырманы басыңыз.</div>
                    </div>
                `;
        return;
    }

    titleEl.textContent = currentExercise.title || "Бос орындарды толтыру";
    descEl.textContent = currentExercise.description || "Бос ұяшықтарға сәйкес сөздерді жазыңыз немесе таңдаңыз.";

    if (currentExercise.image) {
        const mediaBox = document.createElement("div");
        mediaBox.className = "gap-media-box";

        const img = document.createElement("img");
        img.src = currentExercise.image;
        img.alt = "Тапсырма суреті";

        const zoomBtn = document.createElement("button");
        zoomBtn.type = "button";
        zoomBtn.className = "gap-zoom-btn";
        zoomBtn.title = "Суретті үлкейту";
        zoomBtn.innerHTML = '<i class="fas fa-search-plus"></i>';
        zoomBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            openImageModal(currentExercise.image);
        });

        mediaBox.appendChild(img);
        mediaBox.appendChild(zoomBtn);
        board.appendChild(mediaBox);
    }

    const {
        tokens,
        gaps
    } = parseTextWithGaps(currentExercise.text);
    parsedGaps = gaps;

    const passageEl = document.createElement("div");
    passageEl.className = "gap-passage";

    tokens.forEach(token => {
        if (token.type === "text") {
            const lines = token.value.split("\n");
            lines.forEach((line, idx) => {
                if (line) {
                    passageEl.appendChild(document.createTextNode(line));
                }
                if (idx < lines.length - 1) {
                    passageEl.appendChild(document.createElement("br"));
                }
            });
        } else if (token.type === "gap") {
            const gapObj = gaps[token.gapIndex];
            const wrap = document.createElement("span");
            wrap.className = "gap-slot-wrap";

            const input = document.createElement("input");
            input.type = "text";
            input.className = "gap-slot-input";
            input.dataset.gapIndex = gapObj.index;
            input.placeholder = "...";
            const dynWidth = Math.max(115, gapObj.answer.length * 12 + 28);
            input.style.width = `${dynWidth}px`;

            input.addEventListener("input", () => {
                input.classList.remove("correct", "wrong");
            });

            wrap.appendChild(input);

            if (gapObj.options && gapObj.options.length > 0) {
                const dropdown = document.createElement("div");
                dropdown.className = "gap-dropdown";

                gapObj.options.forEach(opt => {
                    const optBtn = document.createElement("button");
                    optBtn.type = "button";
                    optBtn.className = "gap-dropdown-option";
                    optBtn.textContent = opt;
                    optBtn.addEventListener("mousedown", (e) => {
                        e.preventDefault();
                        input.value = opt;
                        input.classList.remove("correct", "wrong");
                        dropdown.classList.remove("open");
                    });
                    dropdown.appendChild(optBtn);
                });

                input.addEventListener("focus", () => {
                    closeAllDropdowns();
                    dropdown.classList.add("open");
                });

                input.addEventListener("click", (e) => {
                    e.stopPropagation();
                    closeAllDropdowns();
                    dropdown.classList.add("open");
                });

                wrap.appendChild(dropdown);
            }

            passageEl.appendChild(wrap);
        }
    });

    board.appendChild(passageEl);
}

function clearGaps() {
    document.querySelectorAll(".gap-slot-input").forEach(inp => {
        inp.value = "";
        inp.classList.remove("correct", "wrong");
    });
    document.getElementById("scoreBadge").style.display = "none";
}

function normalizeAnswer(str) {
    return (str || "").trim().toLowerCase().replace(/\s+/g, " ");
}

function checkGaps() {
    if (!parsedGaps || parsedGaps.length === 0) return;

    let correctCount = 0;

    parsedGaps.forEach(gap => {
        const inp = document.querySelector(`.gap-slot-input[data-gap-index="${gap.index}"]`);
        if (!inp) return;

        const userAns = normalizeAnswer(inp.value);
        const expectedAns = normalizeAnswer(gap.answer);

        if (userAns && userAns === expectedAns) {
            inp.classList.remove("wrong");
            inp.classList.add("correct");
            correctCount++;
        } else {
            inp.classList.remove("correct");
            inp.classList.add("wrong");
        }
    });

    const total = parsedGaps.length;
    const badge = document.getElementById("scoreBadge");
    badge.style.display = "inline-block";

    if (correctCount === total) {
        badge.innerHTML = `<span style="color: #28a745;"><i class="fas fa-trophy"></i> Тамаша! Барлық ${total} бос орын дұрыс толтырылды!</span>`;
    } else {
        badge.innerHTML = `Нәтиже: <strong>${correctCount} / ${total}</strong> дұрыс жауап.`;
    }
}

function syncCoverImageUI(imageSrc) {
    const hasImg = Boolean(imageSrc && imageSrc.trim());
    const preview = document.getElementById("coverImagePreview");
    const previewImg = document.getElementById("coverImagePreviewImg");
    const removeBtn = document.getElementById("btnClearCoverImage");

    if (hasImg) {
        if (previewImg) previewImg.src = imageSrc;
        if (preview) preview.style.display = "flex";
        if (removeBtn) removeBtn.style.display = "inline-flex";
    } else {
        if (previewImg) previewImg.removeAttribute('src');
        if (preview) preview.style.display = "none";
        if (removeBtn) removeBtn.style.display = "none";
    }
}

function renderEditor() {
    document.getElementById("inputTitle").value = currentExercise.title || "";
    document.getElementById("inputDesc").value = currentExercise.description || "";
    document.getElementById("inputText").value = currentExercise.text || "";
    document.getElementById("inputImageData").value = currentExercise.image || "";

    syncCoverImageUI(currentExercise.image);
}

function handleCoverImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        document.getElementById("inputImageData").value = e.target.result;
        syncCoverImageUI(e.target.result);
    };
    reader.readAsDataURL(file);
}

function clearCoverImage() {
    document.getElementById("inputImageData").value = "";
    const fileInput = document.querySelector(".gap-file-input");
    if (fileInput) fileInput.value = "";
    syncCoverImageUI("");
}

function saveAndPlay() {
    const title = document.getElementById("inputTitle").value.trim();
    const desc = document.getElementById("inputDesc").value.trim();
    const image = document.getElementById("inputImageData").value.trim();
    const text = document.getElementById("inputText").value;

    const cleanText = text.trim();

    currentExercise = {
        title: cleanText ? (title || "Бос орындарды толтыру") : "",
        description: cleanText ? (desc || "Бос ұяшықтарға сәйкес сөздерді жазыңыз немесе таңдаңыз.") : "",
        image: cleanText ? image : "",
        text: cleanText
    };

    localStorage.setItem("ustazium_fill_gaps_data", JSON.stringify(currentExercise));
    if (isEditorOpen) {
        toggleEditorMode();
    } else {
        renderBoard();
    }
}
