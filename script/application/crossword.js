let currentExercise = {
    title: "",
    description: "",
    clues: []
};

let placedWords = [];
let selectedWordId = null;
let isEditorOpen = false;
let lastFocusedCell = null;
let isKeyboardOpen = false;

document.addEventListener("DOMContentLoaded", () => {
    const saved = localStorage.getItem("ustazium_crossword_data");
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            if (parsed && Array.isArray(parsed.clues)) {
                currentExercise = parsed;
            }
        } catch (e) {
            console.error("Сақталған деректерді оқу қатесі:", e);
        }
    }
    regenerateGrid();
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
        regenerateGrid();
    }
}

function addSampleClues() {
    if (!document.getElementById("inputTitle").value.trim()) {
        document.getElementById("inputTitle").value = "Табиғат және сөздер";
    }
    if (!document.getElementById("inputDesc").value.trim()) {
        document.getElementById("inputDesc").value = "Сұрақтарға жауап беріп, сөзжұмбақты толтырыңыз.";
    }

    const samples = [{
            id: Date.now() + 1,
            question: "Биік табиғи төбе",
            answer: "ТАУ"
        },
        {
            id: Date.now() + 2,
            question: "Ағып жатқан су жолы",
            answer: "ӨЗЕН"
        },
        {
            id: Date.now() + 3,
            question: "Күндіз жарық беретін аспан денесі",
            answer: "КҮН"
        },
        {
            id: Date.now() + 4,
            question: "Ағаштар өсетін кең алқап",
            answer: "ОРМАН"
        },
        {
            id: Date.now() + 5,
            question: "Қазақстанның басты қаласы",
            answer: "АСТАНА"
        }
    ];

    const list = document.getElementById("cluesList");
    samples.forEach(item => {
        const nextNum = list.children.length + 1;
        list.appendChild(createClueRowElement(item, nextNum));
    });
}

function cleanWord(str) {
    return (str || "")
        .toUpperCase()
        .replace(/[^A-ZА-ЯЁӘІҢҒҮҰҚӨҺ]/gi, "")
        .trim();
}

function getCellInput(r, c) {
    return document.querySelector(`.cross-cell.active input[data-r="${r}"][data-c="${c}"]`);
}

function getCellDiv(r, c) {
    return document.querySelector(`.cross-cell.active[data-r="${r}"][data-c="${c}"]`);
}

function buildCrosswordLayout(clues) {
    const cleanItems = clues
        .map((c, i) => ({
            id: c.id || i + 1,
            question: c.question.trim(),
            answer: cleanWord(c.answer)
        }))
        .filter(c => c.question && c.answer.length >= 2);

    if (cleanItems.length === 0) return [];

    const sorted = [...cleanItems].sort((a, b) => b.answer.length - a.answer.length);
    const grid = new Map();
    const placed = [];

    const key = (r, c) => `${r},${c}`;

    function canPlace(word, startR, startC, dir) {
        const dr = dir === "down" ? 1 : 0;
        const dc = dir === "across" ? 1 : 0;

        const beforeR = startR - dr;
        const beforeC = startC - dc;
        const afterR = startR + dr * word.length;
        const afterC = startC + dc * word.length;

        if (grid.has(key(beforeR, beforeC)) || grid.has(key(afterR, afterC))) {
            return false;
        }

        let intersections = 0;

        for (let i = 0; i < word.length; i++) {
            const r = startR + dr * i;
            const c = startC + dc * i;
            const k = key(r, c);
            const existing = grid.get(k);

            if (existing) {
                if (existing.letter !== word[i]) {
                    return false;
                }
                if (existing.dirs.has(dir)) {
                    return false;
                }
                intersections++;
            } else {
                const side1 = dir === "across" ? key(r - 1, c) : key(r, c - 1);
                const side2 = dir === "across" ? key(r + 1, c) : key(r, c + 1);
                if (grid.has(side1) || grid.has(side2)) {
                    return false;
                }
            }
        }

        return placed.length === 0 ? true : intersections > 0;
    }

    function placeWord(item, startR, startC, dir) {
        const dr = dir === "down" ? 1 : 0;
        const dc = dir === "across" ? 1 : 0;
        const cells = [];

        for (let i = 0; i < item.answer.length; i++) {
            const r = startR + dr * i;
            const c = startC + dc * i;
            const k = key(r, c);

            if (!grid.has(k)) {
                grid.set(k, {
                    letter: item.answer[i],
                    dirs: new Set()
                });
            }
            grid.get(k).dirs.add(dir);
            cells.push({
                r,
                c,
                letter: item.answer[i],
                index: i
            });
        }

        placed.push({
            id: item.id,
            question: item.question,
            answer: item.answer,
            row: startR,
            col: startC,
            dir,
            cells,
            number: 0
        });
    }

    placeWord(sorted[0], 0, 0, "across");

    const remaining = sorted.slice(1);
    let progress = true;

    while (remaining.length > 0 && progress) {
        progress = false;

        for (let idx = remaining.length - 1; idx >= 0; idx--) {
            const candidate = remaining[idx];
            let bestPos = null;

            for (const pWord of placed) {
                const nextDir = pWord.dir === "across" ? "down" : "across";

                for (let i = 0; i < candidate.answer.length; i++) {
                    for (let j = 0; j < pWord.answer.length; j++) {
                        if (candidate.answer[i] === pWord.answer[j]) {
                            const dr = nextDir === "down" ? 1 : 0;
                            const dc = nextDir === "across" ? 1 : 0;
                            const startR = pWord.cells[j].r - dr * i;
                            const startC = pWord.cells[j].c - dc * i;

                            if (canPlace(candidate.answer, startR, startC, nextDir)) {
                                bestPos = {
                                    startR,
                                    startC,
                                    dir: nextDir
                                };
                                break;
                            }
                        }
                    }
                    if (bestPos) break;
                }
                if (bestPos) break;
            }

            if (bestPos) {
                placeWord(candidate, bestPos.startR, bestPos.startC, bestPos.dir);
                remaining.splice(idx, 1);
                progress = true;
            }
        }
    }

    let maxRow = 0;
    grid.forEach((_, k) => {
        const r = parseInt(k.split(",")[0], 10);
        if (r > maxRow) maxRow = r;
    });

    remaining.forEach((leftover, i) => {
        placeWord(leftover, maxRow + 2 + i * 2, 0, "across");
    });

    placed.sort((a, b) => (a.row - b.row) || (a.col - b.col));
    placed.forEach((w, idx) => {
        w.number = idx + 1;
    });

    return placed;
}

function regenerateGrid() {
    const board = document.getElementById("crossBoard");
    const titleEl = document.getElementById("displayTitle");
    const descEl = document.getElementById("displayDesc");
    const badge = document.getElementById("resultBadge");

    board.innerHTML = "";
    badge.style.display = "none";
    selectedWordId = null;
    lastFocusedCell = null;

    if (!currentExercise.clues || currentExercise.clues.length === 0) {
        placedWords = [];
        titleEl.textContent = "Сөзжұмбақ";
        descEl.textContent = "Сақталған тапсырма жоқ. Жаңа тапсырма жасау үшін «Тапсырма құрастыру» батырмасын басыңыз.";
        board.innerHTML = `
                    <div class="cross-empty-hint">
                        <i class="fas fa-border-all" style="font-size: 2.2rem; opacity: 0.6;"></i>
                        <div>Алаң бос. Тапсырма құрастыру үшін жоғарыдағы батырманы басыңыз.</div>
                    </div>
                `;
        return;
    }

    placedWords = buildCrosswordLayout(currentExercise.clues);
    if (placedWords.length === 0) {
        board.innerHTML = `
                    <div class="cross-empty-hint">
                        <div>Кем дегенде 2 әріптен тұратын сұрақ пен жауап енгізіңіз.</div>
                    </div>
                `;
        return;
    }

    titleEl.textContent = currentExercise.title || "Сөзжұмбақ";
    descEl.textContent = currentExercise.description || "Сұрақты таңдап, ұяшықтарға жауап сөздің әріптерін жазыңыз.";

    renderGridAndClues(board);
    if (isKeyboardOpen) {
        renderKeyboard();
    }
}

function renderGridAndClues(board) {
    let minR = Infinity,
        maxR = -Infinity,
        minC = Infinity,
        maxC = -Infinity;
    const cellMap = new Map();

    placedWords.forEach(w => {
        w.cells.forEach((cell, idx) => {
            minR = Math.min(minR, cell.r);
            maxR = Math.max(maxR, cell.r);
            minC = Math.min(minC, cell.c);
            maxC = Math.max(maxC, cell.c);

            const k = `${cell.r},${cell.c}`;
            if (!cellMap.has(k)) {
                cellMap.set(k, {
                    expected: cell.letter,
                    wordIds: [],
                    numbers: []
                });
            }
            const entry = cellMap.get(k);
            entry.wordIds.push(w.id);
            if (idx === 0 && !entry.numbers.includes(w.number)) {
                entry.numbers.push(w.number);
            }
        });
    });

    const colsCount = maxC - minC + 1;

    const gridPanel = document.createElement("div");
    gridPanel.className = "cross-grid-panel";

    const gridEl = document.createElement("div");
    gridEl.className = "cross-grid";
    gridEl.style.gridTemplateColumns = `repeat(${colsCount}, 42px)`;

    for (let r = minR; r <= maxR; r++) {
        for (let c = minC; c <= maxC; c++) {
            const cellDiv = document.createElement("div");
            const k = `${r},${c}`;
            const data = cellMap.get(k);

            if (!data) {
                cellDiv.className = "cross-cell empty";
            } else {
                cellDiv.className = "cross-cell active";
                cellDiv.dataset.r = r;
                cellDiv.dataset.c = c;
                cellDiv.dataset.expected = data.expected;
                cellDiv.dataset.wordIds = data.wordIds.join(",");

                if (data.numbers.length > 0) {
                    const numSpan = document.createElement("span");
                    numSpan.className = "cross-cell-num";
                    numSpan.textContent = data.numbers.join("/");
                    cellDiv.appendChild(numSpan);
                }

                const input = document.createElement("input");
                input.type = "text";
                input.maxLength = 1;
                input.dataset.r = r;
                input.dataset.c = c;

                input.addEventListener("focus", () => {
                    lastFocusedCell = {
                        r,
                        c
                    };
                    cellDiv.classList.remove("correct", "wrong");
                    const ids = data.wordIds;
                    if (ids.length > 0) {
                        if (!selectedWordId || !ids.includes(selectedWordId)) {
                            selectWord(ids[0], false);
                        } else {
                            highlightWord(selectedWordId);
                        }
                    }
                });

                input.addEventListener("input", (e) => {
                    cellDiv.classList.remove("correct", "wrong");
                    const val = cleanWord(e.target.value);
                    e.target.value = val ? val[val.length - 1] : "";
                    if (e.target.value && selectedWordId) {
                        moveFocusInWord(r, c, selectedWordId, 1);
                    }
                });

                input.addEventListener("keydown", (e) => {
                    if (e.key === "Backspace" && !input.value && selectedWordId) {
                        moveFocusInWord(r, c, selectedWordId, -1);
                    }
                });

                cellDiv.appendChild(input);
            }

            gridEl.appendChild(cellDiv);
        }
    }

    gridPanel.appendChild(gridEl);

    const cluesPanel = document.createElement("div");
    cluesPanel.className = "cross-clues-panel";

    const acrossWords = placedWords.filter(w => w.dir === "across");
    const downWords = placedWords.filter(w => w.dir === "down");

    if (acrossWords.length > 0) {
        const hTitle = document.createElement("h3");
        hTitle.className = "cross-dir-title";
        hTitle.innerHTML = '<i class="fas fa-arrows-alt-h"></i> Көлденеңінен';
        cluesPanel.appendChild(hTitle);

        acrossWords.forEach(w => {
            cluesPanel.appendChild(createClueButton(w));
        });
    }

    if (downWords.length > 0) {
        const vTitle = document.createElement("h3");
        vTitle.className = "cross-dir-title";
        vTitle.innerHTML = '<i class="fas fa-arrows-alt-v"></i> Тігінен';
        cluesPanel.appendChild(vTitle);

        downWords.forEach(w => {
            cluesPanel.appendChild(createClueButton(w));
        });
    }

    board.appendChild(gridPanel);
    board.appendChild(cluesPanel);

    if (placedWords.length > 0) {
        selectWord(placedWords[0].id, false);
        const firstCell = placedWords[0].cells[0];
        if (firstCell) {
            lastFocusedCell = {
                r: firstCell.r,
                c: firstCell.c
            };
        }
    }
}

function createClueButton(word) {
    const div = document.createElement("div");
    div.className = "cross-clue-item";
    div.dataset.wordId = word.id;
    div.textContent = `${word.number}. ${word.question}`;
    div.addEventListener("click", () => selectWord(word.id, true));
    return div;
}

function selectWord(wordId, focusFirstEmptyOrStart) {
    selectedWordId = wordId;
    highlightWord(wordId);

    if (focusFirstEmptyOrStart) {
        const w = placedWords.find(item => String(item.id) === String(wordId));
        if (w && w.cells.length > 0) {
            const emptyCell = w.cells.find(cell => {
                const inp = getCellInput(cell.r, cell.c);
                return inp && !cleanWord(inp.value);
            });
            const target = emptyCell || w.cells[0];
            lastFocusedCell = {
                r: target.r,
                c: target.c
            };
            const inp = getCellInput(target.r, target.c);
            if (inp) inp.focus();
        }
    }
}

function highlightWord(wordId) {
    document.querySelectorAll(".cross-clue-item").forEach(el => {
        el.classList.toggle("selected", String(el.dataset.wordId) === String(wordId));
    });

    document.querySelectorAll(".cross-cell.active").forEach(cell => {
        const ids = (cell.dataset.wordIds || "").split(",");
        cell.classList.toggle("highlighted", ids.includes(String(wordId)));
    });
}

function jumpToNextEmptyInWord(wordId, fromIndex) {
    const w = placedWords.find(item => String(item.id) === String(wordId));
    if (!w) return;

    for (let i = fromIndex + 1; i < w.cells.length; i++) {
        const inp = getCellInput(w.cells[i].r, w.cells[i].c);
        if (inp && !cleanWord(inp.value)) {
            lastFocusedCell = {
                r: w.cells[i].r,
                c: w.cells[i].c
            };
            inp.focus();
            return;
        }
    }

    for (let i = 0; i < w.cells.length; i++) {
        if (i === fromIndex) continue;
        const inp = getCellInput(w.cells[i].r, w.cells[i].c);
        if (inp && !cleanWord(inp.value)) {
            lastFocusedCell = {
                r: w.cells[i].r,
                c: w.cells[i].c
            };
            inp.focus();
            return;
        }
    }

    if (fromIndex + 1 < w.cells.length) {
        const nextInp = getCellInput(w.cells[fromIndex + 1].r, w.cells[fromIndex + 1].c);
        if (nextInp) {
            lastFocusedCell = {
                r: w.cells[fromIndex + 1].r,
                c: w.cells[fromIndex + 1].c
            };
            nextInp.focus();
        }
    }
}

function moveFocusInWord(r, c, wordId, step) {
    const w = placedWords.find(item => String(item.id) === String(wordId));
    if (!w) return;

    const idx = w.cells.findIndex(cell => cell.r === r && cell.c === c);
    if (idx === -1) return;

    if (step > 0) {
        jumpToNextEmptyInWord(wordId, idx);
    } else {
        const prevIdx = idx - 1;
        if (prevIdx >= 0) {
            const prevInp = getCellInput(w.cells[prevIdx].r, w.cells[prevIdx].c);
            if (prevInp) {
                lastFocusedCell = {
                    r: w.cells[prevIdx].r,
                    c: w.cells[prevIdx].c
                };
                prevInp.focus();
            }
        }
    }
}

function toggleKeyboard() {
    isKeyboardOpen = !isKeyboardOpen;
    const kb = document.getElementById("crossKeyboard");
    if (!kb) return;

    if (isKeyboardOpen) {
        renderKeyboard();
        kb.style.display = "flex";
    } else {
        kb.style.display = "none";
    }
}

function renderKeyboard() {
    const kb = document.getElementById("crossKeyboard");
    if (!kb) return;

    const baseRows = [
        ["Ә", "І", "Ң", "Ғ", "Ү", "Ұ", "Қ", "Ө", "Һ"],
        ["Й", "Ц", "У", "К", "Е", "Н", "Г", "Ш", "Щ", "З", "Х", "Ъ"],
        ["Ф", "Ы", "В", "А", "П", "Р", "О", "Л", "Д", "Ж", "Э"],
        ["Я", "Ч", "С", "М", "И", "Т", "Ь", "Б", "Ю"]
    ];

    kb.innerHTML = "";

    baseRows.forEach(rowLetters => {
        const rowEl = document.createElement("div");
        rowEl.className = "cross-kb-row";

        rowLetters.forEach(letter => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "cross-kb-key";
            btn.textContent = letter;
            btn.addEventListener("click", () => insertLetterFromKeyboard(letter));
            rowEl.appendChild(btn);
        });

        kb.appendChild(rowEl);
    });

    const actionRow = document.createElement("div");
    actionRow.className = "cross-kb-row";

    const backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "cross-kb-key wide";
    backBtn.innerHTML = '<i class="fas fa-backspace"></i>';
    backBtn.addEventListener("click", backspaceFromKeyboard);

    actionRow.appendChild(backBtn);
    kb.appendChild(actionRow);
}

function getActiveTargetCell() {
    if (lastFocusedCell) {
        const inp = getCellInput(lastFocusedCell.r, lastFocusedCell.c);
        if (inp) return {
            r: lastFocusedCell.r,
            c: lastFocusedCell.c,
            inp
        };
    }

    if (selectedWordId) {
        const w = placedWords.find(item => String(item.id) === String(selectedWordId));
        if (w && w.cells.length > 0) {
            const emptyCell = w.cells.find(cell => {
                const inp = getCellInput(cell.r, cell.c);
                return inp && !cleanWord(inp.value);
            }) || w.cells[0];
            const inp = getCellInput(emptyCell.r, emptyCell.c);
            if (inp) return {
                r: emptyCell.r,
                c: emptyCell.c,
                inp
            };
        }
    }

    const firstInp = document.querySelector(".cross-cell.active input");
    if (firstInp) {
        return {
            r: parseInt(firstInp.dataset.r, 10),
            c: parseInt(firstInp.dataset.c, 10),
            inp: firstInp
        };
    }

    return null;
}

function insertLetterFromKeyboard(letter) {
    const target = getActiveTargetCell();
    if (!target) return;

    const cellDiv = getCellDiv(target.r, target.c);
    if (cellDiv) cellDiv.classList.remove("correct", "wrong");

    target.inp.value = letter;
    lastFocusedCell = {
        r: target.r,
        c: target.c
    };

    if (selectedWordId) {
        moveFocusInWord(target.r, target.c, selectedWordId, 1);
    }
}

function backspaceFromKeyboard() {
    const target = getActiveTargetCell();
    if (!target) return;

    const cellDiv = getCellDiv(target.r, target.c);
    if (cellDiv) cellDiv.classList.remove("correct", "wrong");

    if (target.inp.value) {
        target.inp.value = "";
    } else if (selectedWordId) {
        moveFocusInWord(target.r, target.c, selectedWordId, -1);
    }
}

function revealLetterHint() {
    if (placedWords.length === 0) return;

    const targetWord = placedWords.find(w => String(w.id) === String(selectedWordId)) || placedWords[0];
    selectWord(targetWord.id, false);

    for (let i = 0; i < targetWord.cells.length; i++) {
        const cell = targetWord.cells[i];
        const cellDiv = getCellDiv(cell.r, cell.c);
        const inp = getCellInput(cell.r, cell.c);
        if (!inp) continue;

        if (cleanWord(inp.value) !== cell.letter) {
            inp.value = cell.letter;
            if (cellDiv) {
                cellDiv.classList.remove("wrong");
                cellDiv.classList.add("correct");
            }
            jumpToNextEmptyInWord(targetWord.id, i);
            return;
        }
    }
}

function revealWordHint() {
    if (placedWords.length === 0) return;

    const targetWord = placedWords.find(w => String(w.id) === String(selectedWordId)) || placedWords[0];
    selectWord(targetWord.id, false);

    targetWord.cells.forEach(cell => {
        const cellDiv = getCellDiv(cell.r, cell.c);
        const inp = getCellInput(cell.r, cell.c);
        if (inp) {
            inp.value = cell.letter;
        }
        if (cellDiv) {
            cellDiv.classList.remove("wrong");
            cellDiv.classList.add("correct");
        }
    });
}

function clearUserLetters() {
    document.querySelectorAll(".cross-cell.active").forEach(cell => {
        cell.classList.remove("correct", "wrong");
        const inp = cell.querySelector("input");
        if (inp) inp.value = "";
    });
    document.getElementById("resultBadge").style.display = "none";
}

function checkCrossword() {
    if (placedWords.length === 0) return;

    let correctWords = 0;

    placedWords.forEach(w => {
        let allMatch = true;
        w.cells.forEach(cell => {
            const cellDiv = getCellDiv(cell.r, cell.c);
            const inp = cellDiv ? cellDiv.querySelector("input") : null;
            const userChar = inp ? cleanWord(inp.value) : "";

            if (userChar === cell.letter) {
                if (cellDiv) {
                    cellDiv.classList.remove("wrong");
                    cellDiv.classList.add("correct");
                }
            } else {
                allMatch = false;
                if (cellDiv) {
                    cellDiv.classList.remove("correct");
                    cellDiv.classList.add("wrong");
                }
            }
        });
        if (allMatch) correctWords++;
    });

    const badge = document.getElementById("resultBadge");
    badge.style.display = "inline-block";
    if (correctWords === placedWords.length) {
        badge.innerHTML = `<span style="color: #28a745;"><i class="fas fa-trophy"></i> Тамаша! Барлық ${placedWords.length} сөз дұрыс табылды!</span>`;
    } else {
        badge.innerHTML = `Дұрыс сөздер: <strong>${correctWords} / ${placedWords.length}</strong>`;
    }
}

function renderEditor() {
    document.getElementById("inputTitle").value = currentExercise.title || "";
    document.getElementById("inputDesc").value = currentExercise.description || "";

    const list = document.getElementById("cluesList");
    list.innerHTML = "";

    currentExercise.clues.forEach((item, idx) => {
        list.appendChild(createClueRowElement(item, idx + 1));
    });
}

function createClueRowElement(item, indexNum) {
    const row = document.createElement("div");
    row.className = "cross-row";
    row.dataset.id = item.id;

    row.innerHTML = `
                <div class="cross-row-num">#${indexNum}</div>
                <input type="text" class="cross-input clue-question" value="${escapeHtml(item.question)}" placeholder="Сұрақты енгізіңіз">
                <input type="text" class="cross-input clue-answer" value="${escapeHtml(item.answer)}" placeholder="Жауап сөз (әріптер)">
                <button type="button" class="button_red cross-delete-btn" onclick="removeClueRow(this)" title="Жою">
                    <i class="fas fa-trash"></i>
                </button>
            `;

    return row;
}

function addClueRow() {
    const list = document.getElementById("cluesList");
    const newItem = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        question: "",
        answer: ""
    };
    list.appendChild(createClueRowElement(newItem, list.children.length + 1));
}

function removeClueRow(btn) {
    const row = btn.closest(".cross-row");
    row.remove();
    document.querySelectorAll(".cross-row").forEach((r, i) => {
        r.querySelector(".cross-row-num").textContent = `#${i + 1}`;
    });
}

function saveAndPlay() {
    const title = document.getElementById("inputTitle").value.trim();
    const desc = document.getElementById("inputDesc").value.trim();
    const rows = document.querySelectorAll(".cross-row");

    const newClues = [];
    rows.forEach((row, idx) => {
        const question = row.querySelector(".clue-question").value.trim();
        const answer = cleanWord(row.querySelector(".clue-answer").value);

        if (question && answer.length >= 2) {
            newClues.push({
                id: idx + 1,
                question,
                answer
            });
        }
    });

    currentExercise = {
        title: newClues.length > 0 ? (title || "Сөзжұмбақ") : "",
        description: newClues.length > 0 ? (desc || "Сұрақтарға жауап беріп, сөзжұмбақты толтырыңыз.") : "",
        clues: newClues
    };

    localStorage.setItem("ustazium_crossword_data", JSON.stringify(currentExercise));
    if (isEditorOpen) {
        toggleEditorMode();
    } else {
        regenerateGrid();
    }
}
