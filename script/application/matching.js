let currentExercise = {
    title: "",
    description: "",
    pairs: []
};

let zIndexCounter = 10;
let pairedMap = new Map();
let isEditorOpen = false;

document.addEventListener("DOMContentLoaded", () => {
    const saved = localStorage.getItem("ustazium_matching_data");
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            if (parsed && Array.isArray(parsed.pairs)) {
                currentExercise = parsed;
            }
        } catch (e) {
            console.error("Сақталған деректерді оқу қатесі:", e);
        }
    }
    renderBoard();
    renderEditor();
});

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

function svgImg(emoji, label, bgColor) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="220" viewBox="0 0 320 220">
        <rect width="320" height="220" rx="16" fill="${bgColor}"/>
        <text x="160" y="105" font-size="76" text-anchor="middle" dominant-baseline="middle">${emoji}</text>
        <text x="160" y="178" font-size="22" font-weight="bold" fill="#263238" text-anchor="middle" font-family="sans-serif">${label}</text>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function addSamplePairs() {
    if (!document.getElementById("inputTitle").value.trim()) {
        document.getElementById("inputTitle").value = "English Vocabulary: Animals & Nature";
    }
    if (!document.getElementById("inputDesc").value.trim()) {
        document.getElementById("inputDesc").value = "Әрбір суретті атауымен сәйкестендіріңіз. Біріккен жұпты ажырату үшін екі рет басыңыз.";
    }

    const samplePairs = [
        {
            id: Date.now() + 1,
            leftType: "image",
            leftVal: svgImg("🦅", "Eagle", "#fff3e0"),
            rightType: "text",
            rightVal: "Бүркіт"
        },
        {
            id: Date.now() + 2,
            leftType: "image",
            leftVal: svgImg("🦁", "Lion", "#fce4ec"),
            rightType: "text",
            rightVal: "Арыстан"
        },
        {
            id: Date.now() + 3,
            leftType: "image",
            leftVal: svgImg("🐎", "Horse", "#e8f5e9"),
            rightType: "text",
            rightVal: "Жылқы"
        },
        {
            id: Date.now() + 4,
            leftType: "image",
            leftVal: svgImg("🏔️", "Mountain", "#e3f2fd"),
            rightType: "text",
            rightVal: "Тау"
        },
        {
            id: Date.now() + 5,
            leftType: "image",
            leftVal: svgImg("🌊", "River", "#e0f7fa"),
            rightType: "text",
            rightVal: "Өзен"
        },
        {
            id: Date.now() + 6,
            leftType: "image",
            leftVal: svgImg("🐺", "Wolf", "#ede7f6"),
            rightType: "text",
            rightVal: "Қасқыр"
        }
    ];

    const list = document.getElementById("pairsList");
    samplePairs.forEach(pair => {
        const nextNum = list.children.length + 1;
        list.appendChild(createPairRowElement(pair, nextNum));
    });
}

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        closeImageModal();
    }
});

function renderBoard() {
    const board = document.getElementById("gameBoard");
    const titleEl = document.getElementById("displayTitle");
    const descEl = document.getElementById("displayDesc");
    document.getElementById("scoreBadge").style.display = "none";

    board.innerHTML = "";
    pairedMap.clear();

    if (!currentExercise.pairs || currentExercise.pairs.length === 0) {
        titleEl.textContent = "Жұптастыру";
        descEl.textContent = "Сақталған тапсырма жоқ. Жаңа тапсырма жасау үшін «Тапсырма құрастыру» батырмасын басыңыз.";
        board.innerHTML = `
            <div class="match-empty-hint">
                <i class="fas fa-layer-group" style="font-size: 2.2rem; opacity: 0.6;"></i>
                <div>Алаң бос. Тапсырма құрастыру үшін жоғарыдағы батырманы басыңыз.</div>
            </div>
        `;
        return;
    }

    titleEl.textContent = currentExercise.title || "Жұптастыру";
    descEl.textContent = currentExercise.description || "Бір карточканы сәйкес жұбының үстіне сүйреп апарып біріктіріңіз.";

    let cardsData = [];
    currentExercise.pairs.forEach(pair => {
        cardsData.push({
            uid: `L_${pair.id}`,
            pairId: pair.id,
            side: "left",
            type: pair.leftType,
            val: pair.leftVal
        });
        cardsData.push({
            uid: `R_${pair.id}`,
            pairId: pair.id,
            side: "right",
            type: pair.rightType,
            val: pair.rightVal
        });
    });

    cardsData.sort(() => Math.random() - 0.5);

    const boardWidth = board.clientWidth || 800;
    const boardHeight = board.clientHeight || 580;

    cardsData.forEach((item, index) => {
        const card = document.createElement("div");
        card.className = "match-card";
        card.id = item.uid;
        card.dataset.pairId = item.pairId;
        card.dataset.side = item.side;
        card.draggable = false;

        if (item.type === "image" && item.val) {
            const imgWrap = document.createElement("div");
            imgWrap.className = "match-card-img-wrap";
            imgWrap.draggable = false;

            const img = document.createElement("img");
            img.src = item.val;
            img.alt = "Сурет";
            img.draggable = false;

            const zoomBtn = document.createElement("button");
            zoomBtn.type = "button";
            zoomBtn.className = "match-zoom-btn";
            zoomBtn.title = "Суретті үлкейту";
            zoomBtn.innerHTML = '<i class="fas fa-search-plus"></i>';

            zoomBtn.addEventListener("mousedown", (e) => e.stopPropagation());
            zoomBtn.addEventListener("touchstart", (e) => e.stopPropagation(), { passive: true });
            zoomBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                openImageModal(item.val);
            });

            imgWrap.appendChild(img);
            imgWrap.appendChild(zoomBtn);
            card.appendChild(imgWrap);
        } else {
            const span = document.createElement("span");
            span.textContent = item.val;
            card.appendChild(span);
        }

        const cols = Math.ceil(Math.sqrt(cardsData.length));
        const cellW = (boardWidth - 180) / cols;
        const cellH = (boardHeight - 100) / Math.ceil(cardsData.length / cols);

        const col = index % cols;
        const row = Math.floor(index / cols);

        const randomOffsetX = Math.floor(Math.random() * 25);
        const randomOffsetY = Math.floor(Math.random() * 20);

        const leftPos = Math.min(Math.max(15, col * cellW + randomOffsetX), boardWidth - 190);
        const topPos = Math.min(Math.max(20, row * cellH + randomOffsetY), boardHeight - 90);

        card.style.left = `${leftPos}px`;
        card.style.top = `${topPos}px`;
        card.style.zIndex = zIndexCounter++;

        card.addEventListener("dblclick", () => unpairCard(card.id));

        makeDraggable(card, board);
        board.appendChild(card);
    });
}

function shuffleBoard() {
    renderBoard();
}

function alignPairedCards(movedEl, partnerEl, container) {
    if (!movedEl || !partnerEl) return;

    const movedLeft = parseFloat(movedEl.style.left) || 0;
    const movedTop = parseFloat(movedEl.style.top) || 0;
    const movedCenterX = movedLeft + movedEl.offsetWidth / 2;

    let partnerLeft = movedCenterX - partnerEl.offsetWidth / 2;
    const maxPartnerLeft = container.clientWidth - partnerEl.offsetWidth - 5;
    partnerLeft = Math.max(5, Math.min(partnerLeft, maxPartnerLeft));

    const actualCenterX = partnerLeft + partnerEl.offsetWidth / 2;
    let adjustedMovedLeft = actualCenterX - movedEl.offsetWidth / 2;
    const maxMovedLeft = container.clientWidth - movedEl.offsetWidth - 5;
    adjustedMovedLeft = Math.max(5, Math.min(adjustedMovedLeft, maxMovedLeft));

    movedEl.style.left = `${adjustedMovedLeft}px`;
    partnerEl.style.left = `${partnerLeft}px`;

    if (movedEl.classList.contains("paired-top")) {
        partnerEl.style.top = `${movedTop + movedEl.offsetHeight - 4}px`;
    } else {
        partnerEl.style.top = `${movedTop - partnerEl.offsetHeight + 4}px`;
    }
}

function makeDraggable(el, container) {
    el.draggable = false;
    el.addEventListener("dragstart", (e) => e.preventDefault());

    let isDragging = false;
    let startX, startY, initialLeft, initialTop;

    const onStart = (e) => {
        if (e.target.closest(".match-zoom-btn")) return;

        isDragging = true;
        el.style.zIndex = ++zIndexCounter;
        el.classList.remove("correct", "wrong");

        const clientX = e.type.includes("touch") ? e.touches[0].clientX : e.clientX;
        const clientY = e.type.includes("touch") ? e.touches[0].clientY : e.clientY;

        startX = clientX;
        startY = clientY;
        initialLeft = parseFloat(el.style.left) || 0;
        initialTop = parseFloat(el.style.top) || 0;

        const partnerId = pairedMap.get(el.id);
        if (partnerId) {
            const partnerEl = document.getElementById(partnerId);
            if (partnerEl) {
                partnerEl.style.zIndex = zIndexCounter - 1;
                partnerEl.classList.remove("correct", "wrong");
            }
        }
    };

    const onMove = (e) => {
        if (!isDragging) return;
        e.preventDefault();

        const clientX = e.type.includes("touch") ? e.touches[0].clientX : e.clientX;
        const clientY = e.type.includes("touch") ? e.touches[0].clientY : e.clientY;

        const dx = clientX - startX;
        const dy = clientY - startY;

        let newLeft = initialLeft + dx;
        let newTop = initialTop + dy;

        const maxLeft = container.clientWidth - el.offsetWidth - 5;
        const maxTop = container.clientHeight - el.offsetHeight - 5;
        newLeft = Math.max(5, Math.min(newLeft, maxLeft));
        newTop = Math.max(10, Math.min(newTop, maxTop));

        el.style.left = `${newLeft}px`;
        el.style.top = `${newTop}px`;

        const partnerId = pairedMap.get(el.id);
        if (partnerId) {
            const partnerEl = document.getElementById(partnerId);
            alignPairedCards(el, partnerEl, container);
        }
    };

    const onEnd = () => {
        if (!isDragging) return;
        isDragging = false;

        if (!pairedMap.has(el.id)) {
            checkSnapToPartner(el, container);
        }
    };

    el.addEventListener("mousedown", onStart);
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onEnd);

    el.addEventListener("touchstart", onStart, { passive: false });
    document.addEventListener("touchmove", onMove, { passive: false });
    document.addEventListener("touchend", onEnd);
}

function checkSnapToPartner(draggedCard, container) {
    const allCards = document.querySelectorAll(".match-card");
    const rect1 = draggedCard.getBoundingClientRect();

    for (let targetCard of allCards) {
        if (targetCard.id === draggedCard.id) continue;
        if (pairedMap.has(targetCard.id)) continue;

        const rect2 = targetCard.getBoundingClientRect();

        const dist = Math.hypot(
            (rect1.left + rect1.width / 2) - (rect2.left + rect2.width / 2),
            (rect1.top + rect1.height / 2) - (rect2.top + rect2.height / 2)
        );

        if (dist < 85) {
            pairCards(targetCard, draggedCard, container);
            break;
        }
    }
}

function pairCards(topCard, bottomCard, container) {
    pairedMap.set(topCard.id, bottomCard.id);
    pairedMap.set(bottomCard.id, topCard.id);

    topCard.classList.add("paired", "paired-top");
    bottomCard.classList.add("paired", "paired-bottom");

    const topLeft = parseFloat(topCard.style.left) || 0;
    const topTop = parseFloat(topCard.style.top) || 0;
    const bottomLeft = parseFloat(bottomCard.style.left) || 0;

    const avgCenterX = ((topLeft + topCard.offsetWidth / 2) + (bottomLeft + bottomCard.offsetWidth / 2)) / 2;

    let alignedTopLeft = avgCenterX - topCard.offsetWidth / 2;
    let alignedBottomLeft = avgCenterX - bottomCard.offsetWidth / 2;

    const maxTopLeft = container.clientWidth - topCard.offsetWidth - 5;
    const maxBottomLeft = container.clientWidth - bottomCard.offsetWidth - 5;

    alignedTopLeft = Math.max(5, Math.min(alignedTopLeft, maxTopLeft));
    alignedBottomLeft = Math.max(5, Math.min(alignedBottomLeft, maxBottomLeft));

    topCard.style.left = `${alignedTopLeft}px`;
    topCard.style.top = `${topTop}px`;

    bottomCard.style.left = `${alignedBottomLeft}px`;
    bottomCard.style.top = `${topTop + topCard.offsetHeight - 4}px`;

    topCard.style.zIndex = ++zIndexCounter;
    bottomCard.style.zIndex = zIndexCounter - 1;
}

function unpairCard(cardId) {
    const partnerId = pairedMap.get(cardId);
    if (!partnerId) return;

    const card1 = document.getElementById(cardId);
    const card2 = document.getElementById(partnerId);

    pairedMap.delete(cardId);
    pairedMap.delete(partnerId);

    if (card1) {
        card1.classList.remove("paired", "paired-top", "paired-bottom", "correct", "wrong");
    }
    if (card2) {
        card2.classList.remove("paired", "paired-top", "paired-bottom", "correct", "wrong");
        card2.style.left = `${parseFloat(card2.style.left) + 25}px`;
        card2.style.top = `${parseFloat(card2.style.top) + 25}px`;
    }
}

function checkAnswers() {
    const totalPairs = currentExercise.pairs.length;
    if (totalPairs === 0) return;

    let correctCount = 0;
    const checkedIds = new Set();

    document.querySelectorAll(".match-card").forEach(card => {
        card.classList.remove("correct", "wrong");
    });

    pairedMap.forEach((partnerId, cardId) => {
        if (checkedIds.has(cardId)) return;
        checkedIds.add(cardId);
        checkedIds.add(partnerId);

        const card1 = document.getElementById(cardId);
        const card2 = document.getElementById(partnerId);

        if (card1 && card2) {
            if (card1.dataset.pairId === card2.dataset.pairId) {
                card1.classList.add("correct");
                card2.classList.add("correct");
                correctCount++;
            } else {
                card1.classList.add("wrong");
                card2.classList.add("wrong");
            }
        }
    });

    const badge = document.getElementById("scoreBadge");
    badge.style.display = "inline-block";
    if (correctCount === totalPairs) {
        badge.innerHTML = `<span style="color: #28a745;"><i class="fas fa-trophy"></i> Тамаша! Барлық ${totalPairs} жұп дұрыс табылды!</span>`;
    } else {
        badge.innerHTML = `Нәтиже: <strong>${correctCount} / ${totalPairs}</strong> дұрыс жұп. (Қате жұпты ажырату үшін екі рет басыңыз)`;
    }
}

function renderEditor() {
    document.getElementById("inputTitle").value = currentExercise.title || "";
    document.getElementById("inputDesc").value = currentExercise.description || "";

    const list = document.getElementById("pairsList");
    list.innerHTML = "";

    currentExercise.pairs.forEach((pair, idx) => {
        list.appendChild(createPairRowElement(pair, idx + 1));
    });
}

function createPairRowElement(pair, indexNum) {
    const row = document.createElement("div");
    row.className = "match-pair-row";
    row.dataset.id = pair.id;

    const leftIsImage = pair.leftType === "image";
    const rightIsImage = pair.rightType === "image";

    row.innerHTML = `
        <div class="match-pair-num">#${indexNum}</div>

        <div class="match-item-box">
            <div class="match-item-controls">
                <select class="match-type-select left-type" onchange="toggleItemType(this)">
                    <option value="text" ${!leftIsImage ? "selected" : ""}>Мәтін</option>
                    <option value="image" ${leftIsImage ? "selected" : ""}>Сурет</option>
                </select>
                <input type="file" accept="image/*" class="match-file-input left-file" style="display: ${leftIsImage ? "inline-block" : "none"};" onchange="handleImageUpload(event, this)">
            </div>
            <input type="text" class="match-input left-val" value="${leftIsImage ? "" : escapeHtml(pair.leftVal)}" placeholder="Бірінші мәтін" style="display: ${leftIsImage ? "none" : "block"};">
            <input type="hidden" class="left-img-data" value="${leftIsImage ? escapeHtml(pair.leftVal) : ""}">
            <div class="match-img-preview left-preview" style="display: ${leftIsImage && pair.leftVal ? "flex" : "none"};">
                <img src="${leftIsImage ? escapeHtml(pair.leftVal) : ""}" alt="Алдын ала көру">
                <span>Сурет таңдалды</span>
            </div>
        </div>

        <div class="match-item-box">
            <div class="match-item-controls">
                <select class="match-type-select right-type" onchange="toggleItemType(this)">
                    <option value="text" ${!rightIsImage ? "selected" : ""}>Мәтін</option>
                    <option value="image" ${rightIsImage ? "selected" : ""}>Сурет</option>
                </select>
                <input type="file" accept="image/*" class="match-file-input right-file" style="display: ${rightIsImage ? "inline-block" : "none"};" onchange="handleImageUpload(event, this)">
            </div>
            <input type="text" class="match-input right-val" value="${rightIsImage ? "" : escapeHtml(pair.rightVal)}" placeholder="Сәйкес жұбы (мәтін)" style="display: ${rightIsImage ? "none" : "block"};">
            <input type="hidden" class="right-img-data" value="${rightIsImage ? escapeHtml(pair.rightVal) : ""}">
            <div class="match-img-preview right-preview" style="display: ${rightIsImage && pair.rightVal ? "flex" : "none"};">
                <img src="${rightIsImage ? escapeHtml(pair.rightVal) : ""}" alt="Алдын ала көру">
                <span>Сурет таңдалды</span>
            </div>
        </div>

        <button type="button" class="button_red match-delete-btn" onclick="removePairRow(this)" title="Жою">
            <i class="fas fa-trash"></i>
        </button>
    `;

    return row;
}

function addPairRow() {
    const list = document.getElementById("pairsList");
    const newPair = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        leftType: "text",
        leftVal: "",
        rightType: "text",
        rightVal: ""
    };
    list.appendChild(createPairRowElement(newPair, list.children.length + 1));
}

function removePairRow(btn) {
    const row = btn.closest(".match-pair-row");
    row.remove();
    document.querySelectorAll(".match-pair-row").forEach((r, i) => {
        r.querySelector(".match-pair-num").textContent = `#${i + 1}`;
    });
}

function toggleItemType(selectEl) {
    const box = selectEl.closest(".match-item-box");
    const isImage = selectEl.value === "image";

    const fileInput = box.querySelector(".match-file-input");
    const textInput = box.querySelector(".match-input");
    const preview = box.querySelector(".match-img-preview");

    if (fileInput) fileInput.style.display = isImage ? "inline-block" : "none";
    if (textInput) textInput.style.display = isImage ? "none" : "block";
    if (preview) {
        const imgData = box.querySelector("input[type='hidden']")?.value;
        preview.style.display = isImage && imgData ? "flex" : "none";
    }
}

function handleImageUpload(event, fileInput) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
        const box = fileInput.closest(".match-item-box");
        const hiddenInput = box.querySelector("input[type='hidden']");
        const preview = box.querySelector(".match-img-preview");
        const previewImg = preview ? preview.querySelector("img") : null;

        if (hiddenInput) hiddenInput.value = e.target.result;
        if (preview && previewImg) {
            previewImg.src = e.target.result;
            preview.style.display = "flex";
        }
    };
    reader.readAsDataURL(file);
}

function saveAndPlay() {
    const title = document.getElementById("inputTitle").value.trim();
    const desc = document.getElementById("inputDesc").value.trim();
    const rows = document.querySelectorAll(".match-pair-row");

    const newPairs = [];
    rows.forEach((row, idx) => {
        const leftType = row.querySelector(".left-type").value;
        const leftVal = leftType === "image"
            ? row.querySelector(".left-img-data").value.trim()
            : row.querySelector(".left-val").value.trim();

        const rightType = row.querySelector(".right-type").value;
        const rightVal = rightType === "image"
            ? row.querySelector(".right-img-data").value.trim()
            : row.querySelector(".right-val").value.trim();

        if (leftVal && rightVal) {
            newPairs.push({
                id: idx + 1,
                leftType,
                leftVal,
                rightType,
                rightVal
            });
        }
    });

    currentExercise = {
        title: newPairs.length > 0 ? (title || "Жаңа тапсырма") : "",
        description: newPairs.length > 0 ? (desc || "Сәйкес жұптарды бір-бірінің үстіне сүйреп біріктіріңіз.") : "",
        pairs: newPairs
    };

    localStorage.setItem("ustazium_matching_data", JSON.stringify(currentExercise));
    if (isEditorOpen) {
        toggleEditorMode();
    } else {
        renderBoard();
    }
}
