let currentExercise = {
    title: "",
    description: "",
    groups: [],
    items: []
};

let draggedChipEl = null;
let isEditorOpen = false;

let touchChipEl = null;
let touchGhostEl = null;
let activeTouchZone = null;

document.addEventListener("DOMContentLoaded", () => {
    const saved = localStorage.getItem("ustazium_group_sort_data");
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            if (parsed && Array.isArray(parsed.groups) && Array.isArray(parsed.items)) {
                currentExercise = parsed;
            }
        } catch (e) {
            console.error("Сақталған деректерді оқу қатесі:", e);
        }
    }
    renderBoard();
    renderEditor();
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        closeImageModal();
    }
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

function svgSortImg(emoji, label, bgColor) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="140" viewBox="0 0 160 140">
                <rect width="160" height="140" rx="12" fill="${bgColor}"/>
                <text x="80" y="64" font-size="48" text-anchor="middle" dominant-baseline="middle">${emoji}</text>
                <text x="80" y="114" font-size="16" font-weight="bold" fill="#263238" text-anchor="middle" font-family="sans-serif">${label}</text>
            </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function loadSampleSortExercise() {
    document.getElementById("inputTitle").value = "Жануарлар мен жемістер";
    document.getElementById("inputDesc").value = "Әрбір тапсырманы өзіне сәйкес топқа сүйреп апарыңыз.";

    const sampleGroups = ["Жануарлар", "Жемістер"];
    const sampleItems = [{
            id: 1,
            type: "text",
            val: "Мысық",
            group: "Жануарлар"
        },
        {
            id: 2,
            type: "text",
            val: "Алма",
            group: "Жемістер"
        },
        {
            id: 3,
            type: "image",
            val: svgSortImg("🐶", "Ит", "#fff3e0"),
            group: "Жануарлар"
        },
        {
            id: 4,
            type: "image",
            val: svgSortImg("🍌", "Банан", "#fffde7"),
            group: "Жемістер"
        },
        {
            id: 5,
            type: "text",
            val: "Арыстан",
            group: "Жануарлар"
        },
        {
            id: 6,
            type: "text",
            val: "Жүзім",
            group: "Жемістер"
        }
    ];

    renderGroupsEditor(sampleGroups);

    const list = document.getElementById("itemsList");
    list.innerHTML = "";
    sampleItems.forEach((item, idx) => {
        list.appendChild(createSortItemRow(item, idx + 1, sampleGroups));
    });
}

function renderBoard() {
    const board = document.getElementById("sortBoard");
    const titleEl = document.getElementById("displayTitle");
    const descEl = document.getElementById("displayDesc");
    const badge = document.getElementById("scoreBadge");

    board.innerHTML = "";
    badge.style.display = "none";

    const hasGroups = Array.isArray(currentExercise.groups) && currentExercise.groups.length > 0;
    const hasItems = Array.isArray(currentExercise.items) && currentExercise.items.length > 0;

    if (!hasGroups || !hasItems) {
        titleEl.textContent = "Топқа сұрыптау";
        descEl.textContent = "Сақталған тапсырма жоқ. Жаңа тапсырма жасау үшін «Тапсырма құрастыру» батырмасын басыңыз.";
        board.innerHTML = `
                    <div class="sort-empty-hint">
                        <i class="fas fa-object-group" style="font-size: 2.2rem; opacity: 0.6;"></i>
                        <div>Алаң бос. Тапсырма құрастыру үшін жоғарыдағы батырманы басыңыз.</div>
                    </div>
                `;
        return;
    }

    titleEl.textContent = currentExercise.title || "Топқа сұрыптау";
    descEl.textContent = currentExercise.description || "Әрбір тапсырманы өзіне сәйкес топқа сүйреп салыңыз.";

    const pool = document.createElement("div");
    pool.className = "sort-pool";
    pool.dataset.group = "";
    attachDropEvents(pool);

    const shuffled = [...currentExercise.items].sort(() => Math.random() - 0.5);
    shuffled.forEach(item => {
        pool.appendChild(createChipElement(item));
    });

    board.appendChild(pool);

    const groupsGrid = document.createElement("div");
    groupsGrid.className = "sort-groups-grid";

    currentExercise.groups.forEach(groupName => {
        const box = document.createElement("div");
        box.className = "sort-group-box";

        const header = document.createElement("div");
        header.className = "sort-group-header";
        header.textContent = groupName;

        const dropzone = document.createElement("div");
        dropzone.className = "sort-group-dropzone";
        dropzone.dataset.group = groupName;
        attachDropEvents(dropzone);

        box.appendChild(header);
        box.appendChild(dropzone);
        groupsGrid.appendChild(box);
    });

    board.appendChild(groupsGrid);
}

function createChipElement(item) {
    const chip = document.createElement("div");
    chip.className = "sort-chip";
    chip.draggable = true;
    chip.dataset.id = item.id;
    chip.dataset.expectedGroup = item.group;

    if (item.type === "image" && item.val) {
        const img = document.createElement("img");
        img.src = item.val;
        img.alt = "Элемент";
        img.draggable = false;

        const zoomBtn = document.createElement("button");
        zoomBtn.type = "button";
        zoomBtn.className = "sort-zoom-btn";
        zoomBtn.title = "Суретті үлкейту";
        zoomBtn.innerHTML = '<i class="fas fa-search-plus"></i>';
        zoomBtn.addEventListener("mousedown", (e) => e.stopPropagation());
        zoomBtn.addEventListener("touchstart", (e) => e.stopPropagation(), {
            passive: true
        });
        zoomBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            openImageModal(item.val);
        });

        chip.appendChild(img);
        chip.appendChild(zoomBtn);
    } else {
        const span = document.createElement("span");
        span.textContent = item.val;
        chip.appendChild(span);
    }

    chip.addEventListener("dragstart", (e) => {
        draggedChipEl = chip;
        chip.classList.remove("correct", "wrong");
        if (e.dataTransfer) {
            e.dataTransfer.setData("text/plain", String(item.id));
        }
    });

    chip.addEventListener("dragend", () => {
        draggedChipEl = null;
        document.querySelectorAll(".drag-over").forEach(el => el.classList.remove("drag-over"));
    });

    chip.addEventListener("touchstart", (e) => {
        if (e.target.closest(".sort-zoom-btn")) return;
        const touch = e.touches[0];
        if (!touch) return;

        touchChipEl = chip;
        chip.classList.remove("correct", "wrong");
        chip.style.opacity = "0.4";

        const rect = chip.getBoundingClientRect();
        touchGhostEl = chip.cloneNode(true);
        touchGhostEl.style.position = "fixed";
        touchGhostEl.style.left = `${rect.left}px`;
        touchGhostEl.style.top = `${rect.top}px`;
        touchGhostEl.style.width = `${rect.width}px`;
        touchGhostEl.style.zIndex = "9998";
        touchGhostEl.style.pointerEvents = "none";
        touchGhostEl.style.opacity = "0.92";
        touchGhostEl.style.transform = "scale(1.05)";
        document.body.appendChild(touchGhostEl);
    }, {
        passive: true
    });

    chip.addEventListener("touchmove", (e) => {
        if (!touchChipEl || !touchGhostEl) return;
        e.preventDefault();

        const touch = e.touches[0];
        if (!touch) return;

        const w = touchGhostEl.offsetWidth;
        const h = touchGhostEl.offsetHeight;
        touchGhostEl.style.left = `${touch.clientX - w / 2}px`;
        touchGhostEl.style.top = `${touch.clientY - h / 2}px`;

        const targetEl = document.elementFromPoint(touch.clientX, touch.clientY);
        const zone = targetEl ? targetEl.closest(".sort-group-dropzone, .sort-pool") : null;

        document.querySelectorAll(".drag-over").forEach(el => el.classList.remove("drag-over"));
        activeTouchZone = zone || null;

        if (activeTouchZone) {
            const highlightBox = activeTouchZone.classList.contains("sort-group-dropzone") ?
                activeTouchZone.closest(".sort-group-box") :
                activeTouchZone;
            if (highlightBox) highlightBox.classList.add("drag-over");
        }
    }, {
        passive: false
    });

    const finishTouchDrag = () => {
        if (!touchChipEl) return;

        touchChipEl.style.opacity = "";
        if (activeTouchZone) {
            activeTouchZone.appendChild(touchChipEl);
        }

        if (touchGhostEl && touchGhostEl.parentNode) {
            touchGhostEl.parentNode.removeChild(touchGhostEl);
        }

        document.querySelectorAll(".drag-over").forEach(el => el.classList.remove("drag-over"));
        touchChipEl = null;
        touchGhostEl = null;
        activeTouchZone = null;
    };

    chip.addEventListener("touchend", finishTouchDrag);
    chip.addEventListener("touchcancel", finishTouchDrag);

    chip.addEventListener("dblclick", () => {
        const pool = document.querySelector(".sort-pool");
        if (pool && chip.parentElement !== pool) {
            chip.classList.remove("correct", "wrong");
            pool.appendChild(chip);
        }
    });

    return chip;
}

function attachDropEvents(zone) {
    const highlightTarget = zone.classList.contains("sort-group-dropzone") ?
        zone.closest(".sort-group-box") :
        zone;

    zone.addEventListener("dragover", (e) => {
        e.preventDefault();
        if (highlightTarget) highlightTarget.classList.add("drag-over");
    });

    zone.addEventListener("dragleave", () => {
        if (highlightTarget) highlightTarget.classList.remove("drag-over");
    });

    zone.addEventListener("drop", (e) => {
        e.preventDefault();
        if (highlightTarget) highlightTarget.classList.remove("drag-over");
        if (!draggedChipEl) return;

        draggedChipEl.classList.remove("correct", "wrong");
        zone.appendChild(draggedChipEl);
    });
}

function resetSorting() {
    renderBoard();
}

function checkSorting() {
    const chips = document.querySelectorAll(".sort-chip");
    if (chips.length === 0) return;

    let correctCount = 0;

    chips.forEach(chip => {
        chip.classList.remove("correct", "wrong");
        const parentZone = chip.closest("[data-group]");
        const placedGroup = parentZone ? parentZone.dataset.group : "";
        const expectedGroup = chip.dataset.expectedGroup;

        if (placedGroup && placedGroup === expectedGroup) {
            chip.classList.add("correct");
            correctCount++;
        } else {
            chip.classList.add("wrong");
        }
    });

    const total = chips.length;
    const badge = document.getElementById("scoreBadge");
    badge.style.display = "inline-block";

    if (correctCount === total) {
        badge.innerHTML = `<span style="color: #28a745;"><i class="fas fa-trophy"></i> Тамаша! Барлық ${total} тапсырма дұрыс сұрыпталды!</span>`;
    } else {
        badge.innerHTML = `Нәтиже: <strong>${correctCount} / ${total}</strong> дұрыс тапсырма.`;
    }
}

function renderEditor() {
    document.getElementById("inputTitle").value = currentExercise.title || "";
    document.getElementById("inputDesc").value = currentExercise.description || "";

    const groups = Array.isArray(currentExercise.groups) && currentExercise.groups.length > 0 ?
        currentExercise.groups :
        ["1-топ", "2-топ"];

    renderGroupsEditor(groups);

    const list = document.getElementById("itemsList");
    list.innerHTML = "";
    (currentExercise.items || []).forEach((item, idx) => {
        list.appendChild(createSortItemRow(item, idx + 1, groups));
    });
}

function renderGroupsEditor(groups) {
    const container = document.getElementById("groupsContainer");
    container.innerHTML = "";
    groups.forEach(gName => {
        container.appendChild(createGroupEditorChip(gName));
    });
}

function createGroupEditorChip(name) {
    const chip = document.createElement("div");
    chip.className = "sort-group-edit-chip";

    const inp = document.createElement("input");
    inp.type = "text";
    inp.className = "group-name-input";
    inp.value = name || "";
    inp.placeholder = "Топ атауы";
    inp.addEventListener("input", syncGroupSelects);

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "button_red sort-delete-btn";
    delBtn.title = "Топты өшіру";
    delBtn.innerHTML = '<i class="fas fa-times"></i>';
    delBtn.addEventListener("click", () => {
        chip.remove();
        syncGroupSelects();
    });

    chip.appendChild(inp);
    chip.appendChild(delBtn);
    return chip;
}

function addGroupEditorBox() {
    const container = document.getElementById("groupsContainer");
    const count = container.children.length + 1;
    container.appendChild(createGroupEditorChip(`${count}-топ`));
    syncGroupSelects();
}

function getEditorGroupNames() {
    const names = [];
    document.querySelectorAll(".group-name-input").forEach(inp => {
        const val = inp.value.trim();
        if (val && !names.includes(val)) {
            names.push(val);
        }
    });
    return names;
}

function syncGroupSelects() {
    const groups = getEditorGroupNames();
    document.querySelectorAll(".item-group-select").forEach(sel => {
        const prevVal = sel.value;
        sel.innerHTML = "";
        groups.forEach(g => {
            const opt = document.createElement("option");
            opt.value = g;
            opt.textContent = g;
            if (g === prevVal) opt.selected = true;
            sel.appendChild(opt);
        });
    });
}

function createSortItemRow(item, indexNum, groups) {
    const row = document.createElement("div");
    row.className = "sort-row";
    row.dataset.id = item.id;

    const isImage = item.type === "image";
    const groupOptionsHtml = (groups || [])
        .map(g => `<option value="${escapeHtml(g)}" ${item.group === g ? "selected" : ""}>${escapeHtml(g)}</option>`)
        .join("");

    row.innerHTML = `
                <div class="sort-row-num">#${indexNum}</div>

                <div class="sort-item-box">
                    <div class="sort-item-controls">
                        <select class="sort-select sort-type-select item-type" onchange="toggleItemType(this)">
                            <option value="text" ${!isImage ? "selected" : ""}>Мәтін</option>
                            <option value="image" ${isImage ? "selected" : ""}>Сурет</option>
                        </select>
                        <input type="file" accept="image/*" class="sort-file-input item-file" style="display: ${isImage ? "inline-block" : "none"};" onchange="handleImageUpload(event, this)">
                    </div>
                    <input type="text" class="sort-input item-val" value="${isImage ? "" : escapeHtml(item.val)}" placeholder="Тапсырманың мәтіні" style="display: ${isImage ? "none" : "block"};">
                    <input type="hidden" class="item-img-data" value="${isImage ? escapeHtml(item.val) : ""}">
                    <div class="sort-img-preview" style="display: ${isImage && item.val ? "flex" : "none"};">
                        <img src="${isImage ? escapeHtml(item.val) : ""}" alt="Алдын ала көру">
                        <span>Сурет таңдалды</span>
                    </div>
                </div>

                <div>
                    <select class="sort-select item-group-select">
                        ${groupOptionsHtml}
                    </select>
                </div>

                <button type="button" class="button_red sort-delete-btn" onclick="removeSortItemRow(this)" title="Жою">
                    <i class="fas fa-trash"></i>
                </button>
            `;

    return row;
}

function addSortItemRow() {
    const groups = getEditorGroupNames();
    const list = document.getElementById("itemsList");
    const newItem = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        type: "text",
        val: "",
        group: groups[0] || ""
    };
    list.appendChild(createSortItemRow(newItem, list.children.length + 1, groups));
}

function removeSortItemRow(btn) {
    const row = btn.closest(".sort-row");
    row.remove();
    document.querySelectorAll(".sort-row").forEach((r, i) => {
        r.querySelector(".sort-row-num").textContent = `#${i + 1}`;
    });
}

function toggleItemType(selectEl) {
    const box = selectEl.closest(".sort-item-box");
    const isImage = selectEl.value === "image";

    const fileInput = box.querySelector(".item-file");
    const textInput = box.querySelector(".item-val");
    const preview = box.querySelector(".sort-img-preview");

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
        const box = fileInput.closest(".sort-item-box");
        const hiddenInput = box.querySelector(".item-img-data");
        const preview = box.querySelector(".sort-img-preview");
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
    const groups = getEditorGroupNames();
    const rows = document.querySelectorAll(".sort-row");

    const newItems = [];
    rows.forEach((row, idx) => {
        const type = row.querySelector(".item-type").value;
        const val = type === "image" ?
            row.querySelector(".item-img-data").value.trim() :
            row.querySelector(".item-val").value.trim();
        const group = row.querySelector(".item-group-select").value;

        if (val && group && groups.includes(group)) {
            newItems.push({
                id: idx + 1,
                type,
                val,
                group
            });
        }
    });

    const isValid = groups.length >= 2 && newItems.length > 0;

    currentExercise = {
        title: isValid ? (title || "Топқа сұрыптау") : "",
        description: isValid ? (desc || "Әрбір тапсырманы өзіне сәйкес топқа сүйреп апарыңыз.") : "",
        groups: isValid ? groups : [],
        items: isValid ? newItems : []
    };

    localStorage.setItem("ustazium_group_sort_data", JSON.stringify(currentExercise));
    if (isEditorOpen) {
        toggleEditorMode();
    } else {
        renderBoard();
    }
}
