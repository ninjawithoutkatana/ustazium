let currentExercise = {
    title: "",
    description: "",
    items: []
};

let openedSet = new Set();
let isEditorOpen = false;

document.addEventListener("DOMContentLoaded", () => {
    const saved = localStorage.getItem("ustazium_open_field_data");
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            if (parsed && Array.isArray(parsed.items)) {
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

function svgFieldImg(emoji, label, bgColor) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="220" viewBox="0 0 320 220">
                <rect width="320" height="220" rx="16" fill="${bgColor}"/>
                <text x="160" y="105" font-size="76" text-anchor="middle" dominant-baseline="middle">${emoji}</text>
                <text x="160" y="178" font-size="22" font-weight="bold" fill="#263238" text-anchor="middle" font-family="sans-serif">${label}</text>
            </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function addSampleItems() {
    if (!document.getElementById("inputTitle").value.trim()) {
        document.getElementById("inputTitle").value = "Өрісті ашу: Табиғат және сөздер";
    }
    if (!document.getElementById("inputDesc").value.trim()) {
        document.getElementById("inputDesc").value = "Ішіндегі тапсырманы көру үшін нөмірленген өрістерді басыңыз.";
    }

    const samples = [{
            id: Date.now() + 1,
            type: "text",
            val: "Қазақстанның елордасы қай қала?"
        },
        {
            id: Date.now() + 2,
            type: "image",
            val: svgFieldImg("🦅", "Eagle", "#fff3e0")
        },
        {
            id: Date.now() + 3,
            type: "text",
            val: "Жылдың ең қысқа айы қайсы?"
        },
        {
            id: Date.now() + 4,
            type: "image",
            val: svgFieldImg("🏔️", "Mountain", "#e3f2fd")
        },
        {
            id: Date.now() + 5,
            type: "text",
            val: "«Knowledge» сөзінің қазақша аудармасы?"
        },
        {
            id: Date.now() + 6,
            type: "image",
            val: svgFieldImg("🌊", "River", "#e0f7fa")
        }
    ];

    const list = document.getElementById("itemsList");
    samples.forEach(item => {
        const nextNum = list.children.length + 1;
        list.appendChild(createFieldRowElement(item, nextNum));
    });
}

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        closeImageModal();
    }
});

function renderBoard() {
    const board = document.getElementById("fieldBoard");
    const titleEl = document.getElementById("displayTitle");
    const descEl = document.getElementById("displayDesc");
    const badge = document.getElementById("progressBadge");

    board.innerHTML = "";
    openedSet.clear();
    badge.style.display = "none";

    if (!currentExercise.items || currentExercise.items.length === 0) {
        titleEl.textContent = "Өрісті ашу";
        descEl.textContent = "Сақталған тапсырма жоқ. Жаңа тапсырма жасау үшін «Тапсырма құрастыру» батырмасын басыңыз.";
        board.innerHTML = `
                    <div class="field-empty-hint">
                        <i class="fas fa-th-large" style="font-size: 2.2rem; opacity: 0.6;"></i>
                        <div>Алаң бос. Тапсырма құрастыру үшін жоғарыдағы батырманы басыңыз.</div>
                    </div>
                `;
        return;
    }

    titleEl.textContent = currentExercise.title || "Өрісті ашу";
    descEl.textContent = currentExercise.description || "Ішіндегі тапсырманы білу үшін өрістерді басыңыз.";

    currentExercise.items.forEach((item, idx) => {
        const tile = document.createElement("div");
        tile.className = "field-tile closed";
        tile.dataset.index = idx;

        tile.innerHTML = `
                    <div class="field-tile-number">№${idx + 1}</div>
                    <div class="field-tile-sub">Ашу үшін басыңыз</div>
                `;

        tile.addEventListener("click", () => openTile(tile, item, idx));
        board.appendChild(tile);
    });

    updateProgressBadge();
}

function openTile(tile, item, idx) {
    if (openedSet.has(idx)) return;
    openedSet.add(idx);

    tile.classList.remove("closed");
    tile.classList.add("opened");
    tile.innerHTML = `<span class="field-tile-badge">№${idx + 1}</span>`;

    if (item.type === "image" && item.val) {
        const wrap = document.createElement("div");
        wrap.className = "field-tile-img-wrap";

        const img = document.createElement("img");
        img.src = item.val;
        img.alt = `Өріс ${idx + 1}`;

        const zoomBtn = document.createElement("button");
        zoomBtn.type = "button";
        zoomBtn.className = "field-zoom-btn";
        zoomBtn.title = "Суретті үлкейту";
        zoomBtn.innerHTML = '<i class="fas fa-search-plus"></i>';
        zoomBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            openImageModal(item.val);
        });

        wrap.appendChild(img);
        wrap.appendChild(zoomBtn);
        tile.appendChild(wrap);
    } else {
        const span = document.createElement("div");
        span.className = "field-tile-text";
        span.textContent = item.val;
        tile.appendChild(span);
    }

    updateProgressBadge();
}

function revealAllFields() {
    if (!currentExercise.items || currentExercise.items.length === 0) return;
    const tiles = document.querySelectorAll(".field-tile");
    tiles.forEach((tile, idx) => {
        if (!openedSet.has(idx) && currentExercise.items[idx]) {
            openTile(tile, currentExercise.items[idx], idx);
        }
    });
}

function resetFields() {
    renderBoard();
}

function updateProgressBadge() {
    const total = currentExercise.items ? currentExercise.items.length : 0;
    const badge = document.getElementById("progressBadge");
    if (total === 0) {
        badge.style.display = "none";
        return;
    }

    badge.style.display = "inline-block";
    if (openedSet.size === total) {
        badge.innerHTML = `<span style="color: #28a745;"><i class="fas fa-check-double"></i> Барлық ${total} өріс ашылды!</span>`;
    } else {
        badge.innerHTML = `Ашылды: <strong>${openedSet.size} / ${total}</strong>`;
    }
}

function renderEditor() {
    document.getElementById("inputTitle").value = currentExercise.title || "";
    document.getElementById("inputDesc").value = currentExercise.description || "";

    const list = document.getElementById("itemsList");
    list.innerHTML = "";

    currentExercise.items.forEach((item, idx) => {
        list.appendChild(createFieldRowElement(item, idx + 1));
    });
}

function createFieldRowElement(item, indexNum) {
    const row = document.createElement("div");
    row.className = "field-row";
    row.dataset.id = item.id;

    const isImage = item.type === "image";

    row.innerHTML = `
                <div class="field-row-num">#${indexNum}</div>

                <div class="field-item-box">
                    <div class="field-item-controls">
                        <select class="field-type-select item-type" onchange="toggleItemType(this)">
                            <option value="text" ${!isImage ? "selected" : ""}>Мәтін</option>
                            <option value="image" ${isImage ? "selected" : ""}>Сурет</option>
                        </select>
                        <input type="file" accept="image/*" class="field-file-input item-file" style="display: ${isImage ? "inline-block" : "none"};" onchange="handleImageUpload(event, this)">
                    </div>
                    <input type="text" class="field-input item-val" value="${isImage ? "" : escapeHtml(item.val)}" placeholder="Өріс ішіндегі мәтін" style="display: ${isImage ? "none" : "block"};">
                    <input type="hidden" class="item-img-data" value="${isImage ? escapeHtml(item.val) : ""}">
                    <div class="field-img-preview" style="display: ${isImage && item.val ? "flex" : "none"};">
                        <img src="${isImage ? escapeHtml(item.val) : ""}" alt="Алдын ала көру">
                        <span>Сурет таңдалды</span>
                    </div>
                </div>

                <button type="button" class="button_red field-delete-btn" onclick="removeFieldRow(this)" title="Жою">
                    <i class="fas fa-trash"></i>
                </button>
            `;

    return row;
}

function addFieldRow() {
    const list = document.getElementById("itemsList");
    const newItem = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        type: "text",
        val: ""
    };
    list.appendChild(createFieldRowElement(newItem, list.children.length + 1));
}

function removeFieldRow(btn) {
    const row = btn.closest(".field-row");
    row.remove();
    document.querySelectorAll(".field-row").forEach((r, i) => {
        r.querySelector(".field-row-num").textContent = `#${i + 1}`;
    });
}

function toggleItemType(selectEl) {
    const box = selectEl.closest(".field-item-box");
    const isImage = selectEl.value === "image";

    const fileInput = box.querySelector(".item-file");
    const textInput = box.querySelector(".item-val");
    const preview = box.querySelector(".field-img-preview");

    if (fileInput) fileInput.style.display = isImage ? "inline-block" : "none";
    if (textInput) textInput.style.display = isImage ? "none" : "block";
    if (preview) {
        const imgData = box.querySelector(".item-img-data")?.value;
        preview.style.display = isImage && imgData ? "flex" : "none";
    }
}

function handleImageUpload(event, fileInput) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        const box = fileInput.closest(".field-item-box");
        const hiddenInput = box.querySelector(".item-img-data");
        const preview = box.querySelector(".field-img-preview");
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
    const rows = document.querySelectorAll(".field-row");

    const newItems = [];
    rows.forEach((row, idx) => {
        const type = row.querySelector(".item-type").value;
        const val = type === "image" ?
            row.querySelector(".item-img-data").value.trim() :
            row.querySelector(".item-val").value.trim();

        if (val) {
            newItems.push({
                id: idx + 1,
                type,
                val
            });
        }
    });

    currentExercise = {
        title: newItems.length > 0 ? (title || "Өрісті ашу") : "",
        description: newItems.length > 0 ? (desc || "Ішіндегі тапсырманы білу үшін өрістерді басыңыз.") : "",
        items: newItems
    };

    localStorage.setItem("ustazium_open_field_data", JSON.stringify(currentExercise));
    if (isEditorOpen) {
        toggleEditorMode();
    } else {
        renderBoard();
    }
}
