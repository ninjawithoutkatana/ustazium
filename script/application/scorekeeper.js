//APPLICATION?Ustaziumscorekeeper/v1.1(#ustazium9.3.12.26)
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let taskSeq = 0, playerSeq = 0;
let time = 0,
    interval;

function startTimer() {
    if (!interval) {
        interval = setInterval(() => {
            time++;
            document.getElementById('time').innerText = new Date(time * 1000).toISOString()
                .substr(14, 5);
        }, 1000);
        document.getElementById('startBtn').disabled = true;
        document.getElementById('pauseBtn').disabled = false;
    }
}

function pauseTimer() {
    clearInterval(interval);
    interval = null;
    document.getElementById('startBtn').disabled = false;
    document.getElementById('pauseBtn').disabled = true;
}

function resetTimer() {
    pauseTimer();
    time = 0;
    document.getElementById('time').innerText = "00:00";
    document.getElementById('startBtn').disabled = false;
    document.getElementById('pauseBtn').disabled = true;
}

function updateClock() {
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, "0");
    const minutes = now.getMinutes().toString().padStart(2, "0");
    document.getElementById("clock").innerText = `${hours}:${minutes}`;
}

setInterval(updateClock, 1000);
updateClock();

function addTask() {
    const taskName = document.getElementById('taskName').value.trim();
    const taskCriteria = document.getElementById('taskCriteria').value.trim();
    const taskMark = document.getElementById('taskMark').value.trim();
    const taskTime = document.getElementById('taskTime').value.trim();
    if (taskName === "" || taskCriteria === "" || taskMark === "" || taskTime === "") {
        alert("Тапсырма атауын, дескрипторын, ұпай санын және орындау уақытын енгізіңіз.");
        return;
    }
    document.getElementById('taskName').value = "";
    document.getElementById('taskCriteria').value = "";
    document.getElementById('taskMark').value = "";
    document.getElementById('taskTime').value = "";
    document.getElementById("taskFields").style.display = "none";
    document.getElementById("taskToggleBtn").style.display = "inline-block";

    document.getElementById("tasksTable").style.display = "table";

    const taskContainer = document.getElementById('tasks');
    const row = document.createElement('tr');
    const taskId = ++taskSeq;
    row.id = `task${taskId}`;
    row.innerHTML = `<td style="font-size: 18px;">${esc(taskName)}</td><td style="font-size: 18px;">${esc(taskCriteria)}</td><td style="font-weight: bold; font-size: 26px;">${esc(taskMark)}</td><td style="font-size: 18px;">${esc(taskTime)}</td>
                <td><button class="sk-ico" onclick="editTask(${taskId}, this)"><i class="fas fa-edit"></i></button><button class="sk-ico del" onclick="removeTask(${taskId})"><i class="fas fa-trash-alt"></i></button></td>`;
    taskContainer.appendChild(row);

    saveTasksToLocalStorage();
}

function saveTasksToLocalStorage() {
    const tasks = [];
    document.querySelectorAll("#tasks tr").forEach(row => {
        const cells = row.children;
        tasks.push({
            name: cells[0].innerText,
            criteria: cells[1].innerText,
            mark: cells[2].innerText,
            time: cells[3].innerText
        });
    });
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function editTask(id, button) {
    const row = document.getElementById(`task${id}`);
    const cells = row.querySelectorAll("td");

    if (button.innerHTML.includes("fa-edit")) {
        cells[0].contentEditable = "true";
        cells[1].contentEditable = "true";
        cells[2].contentEditable = "true";
        cells[3].contentEditable = "true";
        button.innerHTML = '<i class="fas fa-save"></i>';
    } else {
        cells[0].contentEditable = "false";
        cells[1].contentEditable = "false";
        cells[2].contentEditable = "false";
        cells[3].contentEditable = "false";
        button.innerHTML = '<i class="fas fa-edit"></i>';
        saveTasksToLocalStorage();
    }
}

function removeTask(id) {
    const taskRow = document.getElementById('task' + id);
    if (taskRow) {
        taskRow.remove();
        saveTasksToLocalStorage();
        checkTableVisibility("tasks", "tasksTable");
    }
}

function addPlayer() {
    const playerName = document.getElementById('playerName').value.trim();
    if (playerName === "") {
        alert("Оқушының аты-жөнін енгізіңіз.");
        return;
    }
    document.getElementById('playerName').value = "";
    document.getElementById("playerFields").style.display = "none";
    document.getElementById("playerToggleBtn").style.display = "inline-block";

    document.getElementById("playersTable").style.display = "table";

    const playerContainer = document.getElementById('players');
    const playerId = ++playerSeq;

    const row = document.createElement('tr');
    row.id = `player${playerId}`;
    row.innerHTML = `<td style="font-size: 26px;">${esc(playerName)}</td>
                <td id="score${playerId}" class="red" style="font-weight: bold; font-size: 26px;">0</td>
                <td>
                    <button class="sk-ico plus" onclick="updateScore(${playerId}, 1)"><i class="fas fa-plus"></i></button>
                    <button class="sk-ico minus" onclick="updateScore(${playerId}, -1)"><i class="fas fa-minus"></i></button>
                    <button class="sk-ico" onclick="editPlayer(${playerId}, this)"><i class="fas fa-edit"></i></button>
                    <button class="sk-ico del" onclick="removePlayer(${playerId})"><i class="fas fa-trash-alt"></i></button>
                </td>`;
    playerContainer.appendChild(row);

    savePlayersToLocalStorage();
}

function savePlayersToLocalStorage() {
    const players = [];
    document.querySelectorAll("#players tr").forEach(row => {
        const name = row.children[0].innerText;
        const score = row.children[1].innerText;
        players.push({
            name,
            score
        });
    });

    localStorage.setItem("players", JSON.stringify(players));
}

function updateScore(id, change) {
    const scoreElement = document.getElementById('score' + id);
    let newScore = Math.min(10, Math.max(0, parseInt(scoreElement.innerText) + change));
    scoreElement.innerText = newScore;
    scoreElement.className = newScore <= 4 ? 'red' : newScore <= 6 ? 'orange' : newScore <= 8 ? 'green' : 'cyan';

    savePlayersToLocalStorage();
}

function editPlayer(id, button) {
    const row = document.getElementById(`player${id}`);
    const nameCell = row.querySelector("td:first-child");

    if (button.innerHTML.includes("fa-edit")) {
        nameCell.contentEditable = "true";
        button.innerHTML = '<i class="fas fa-save"></i>';
    } else {
        nameCell.contentEditable = "false";
        button.innerHTML = '<i class="fas fa-edit"></i>';
        savePlayersToLocalStorage();
    }
}

function removePlayer(id) {
    const playerRow = document.getElementById('player' + id);
    if (playerRow) {
        playerRow.remove();
        savePlayersToLocalStorage();
        checkTableVisibility("players", "playersTable");
    }
}

function toggleTaskFields() {
    let fields = document.getElementById("taskFields");
    let btn = document.getElementById("taskToggleBtn");
    fields.style.display = "block";
    btn.style.display = "none";
}

function checkTaskFields() {
    let taskName = document.getElementById('taskName').value.trim();
    let taskCriteria = document.getElementById('taskCriteria').value.trim();
    let taskMark = document.getElementById('taskMark').value.trim();
}


function togglePlayerFields() {
    let fields = document.getElementById("playerFields");
    let btn = document.getElementById("playerToggleBtn");
    fields.style.display = "block";
    btn.style.display = "none";
}

function checkPlayerFields() {
    let playerName = document.getElementById('playerName').value.trim();
}

function checkTableVisibility(tableBodyId, tableId) {
    const tableBody = document.getElementById(tableBodyId);
    const table = document.getElementById(tableId);
    if (tableBody.children.length === 0) {
        table.style.display = "none";
    }
}

function loadTasksFromLocalStorage() {
    const savedTasks = JSON.parse(localStorage.getItem("tasks") || "[]");
    if (savedTasks.length > 0) {
        document.getElementById("tasksTable").style.display = "table";
    }
    savedTasks.forEach(task => {
        const taskContainer = document.getElementById('tasks');
        const row = document.createElement('tr');
        const taskId = ++taskSeq;
        row.id = `task${taskId}`;
        row.innerHTML = `<td style="font-size: 18px;">${esc(task.name)}</td>
                           <td style="font-size: 18px;">${esc(task.criteria)}</td>
                           <td style="font-weight: bold; font-size: 26px;">${esc(task.mark)}</td>
                           <td style="font-size: 18px;">${esc(task.time)}</td>
                           <td>
                               <button class="sk-ico" onclick="editTask(${taskId}, this)"><i class="fas fa-edit"></i></button>
                               <button class="sk-ico del" onclick="removeTask(${taskId})"><i class="fas fa-trash-alt"></i></button>
                           </td>`;
        taskContainer.appendChild(row);
    });
}

function loadPlayersFromLocalStorage() {
    const savedPlayers = JSON.parse(localStorage.getItem("players") || "[]");
    if (savedPlayers.length > 0) {
        document.getElementById("playersTable").style.display = "table";
    }
    savedPlayers.forEach(player => {
        const playerContainer = document.getElementById('players');
        const playerId = ++playerSeq;

        const row = document.createElement('tr');
        row.id = `player${playerId}`;

        let scoreClass = player.score <= 4 ? 'red' : player.score <= 6 ? 'orange' : player.score <= 8 ? 'green' : 'cyan';

        row.innerHTML = `<td style="font-size: 26px;">${esc(player.name)}</td>
                           <td id="score${playerId}" class="${scoreClass}" style="font-weight: bold; font-size: 26px;">${esc(player.score)}</td>
                           <td>
                               <button class="sk-ico plus" onclick="updateScore(${playerId}, 1)"><i class="fas fa-plus"></i></button>
                               <button class="sk-ico minus" onclick="updateScore(${playerId}, -1)"><i class="fas fa-minus"></i></button>
                               <button class="sk-ico" onclick="editPlayer(${playerId}, this)"><i class="fas fa-edit"></i></button>
                               <button class="sk-ico del" onclick="removePlayer(${playerId})"><i class="fas fa-trash-alt"></i></button>
                           </td>`;
        playerContainer.appendChild(row);
    });
}

let savedLessonTopic = "";
let savedLessonGoal = "";

function saveLessonInfo() {
    const topic = document.getElementById("lessonTopic").value.trim();
    const goal = document.getElementById("lessonGoal").value.trim();

    if (!topic || !goal) {
        alert("Сабақтың тақырыбы мен мақсатын енгізіңіз.");
        return;
    }

    savedLessonTopic = topic;
    savedLessonGoal = goal;

    localStorage.setItem("lessonTopic", topic);
    localStorage.setItem("lessonGoal", goal);

    showLessonInfo();
}

function showLessonInfo() {
    document.getElementById("displayTopic").innerHTML =
        savedLessonTopic;

    document.getElementById("displayGoal").innerHTML =
        savedLessonGoal;

    document.getElementById("lessonDisplay").style.display = "block";
    document.getElementById("lessonForm").style.display = "none";
}

function editLessonInfo() {
    document.getElementById("lessonTopic").value = savedLessonTopic;
    document.getElementById("lessonGoal").value = savedLessonGoal;

    document.getElementById("lessonDisplay").style.display = "none";
    document.getElementById("lessonForm").style.display = "block";
    document.getElementById("cancelLessonBtn").style.display =
        "inline-block";
}

function cancelLessonEdit() {
    document.getElementById("lessonTopic").value = savedLessonTopic;
    document.getElementById("lessonGoal").value = savedLessonGoal;

    if (savedLessonTopic && savedLessonGoal) {
        showLessonInfo();
    } else {
        document.getElementById("lessonDisplay").style.display = "none";
        document.getElementById("lessonForm").style.display = "block";
        document.getElementById("cancelLessonBtn").style.display = "none";
    }
}

function loadLessonInfo() {
    savedLessonTopic = localStorage.getItem("lessonTopic") || "";
    savedLessonGoal = localStorage.getItem("lessonGoal") || "";

    document.getElementById("lessonTopic").value = savedLessonTopic;
    document.getElementById("lessonGoal").value = savedLessonGoal;

    if (savedLessonTopic && savedLessonGoal) {
        showLessonInfo();
    }
}

function clearLessonInfo() {
    document.getElementById("lessonTopic").value = "";
    document.getElementById("lessonGoal").value = "";

    document.getElementById("displayTopic").innerText = "";
    document.getElementById("displayGoal").innerText = "";

    document.getElementById("lessonDisplay").style.display = "none";
    document.getElementById("lessonForm").style.display = "block";

    const cancelBtn = document.getElementById("cancelLessonBtn");
    if (cancelBtn) cancelBtn.style.display = "none";

    localStorage.removeItem("lessonTopic");
    localStorage.removeItem("lessonGoal");
}


const HIST_KEY = "ustazium-sk-history";
const readHistory = () => { try { return JSON.parse(localStorage.getItem(HIST_KEY)) || []; } catch { return []; } };
const writeHistory = list => localStorage.setItem(HIST_KEY, JSON.stringify(list.slice(-60)));
const scoreClass = n => n <= 4 ? 'red' : n <= 6 ? 'orange' : n <= 8 ? 'green' : 'cyan';
const shortDate = t => { const d = new Date(t); return String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0'); };

function resetScores() {
    document.querySelectorAll('#players tr').forEach(row => {
        const c = row.children[1];
        c.innerText = '0';
        c.className = 'red';
    });
    savePlayersToLocalStorage();
}

function saveLessonToHistory() {
    const rows = [...document.querySelectorAll('#players tr')];
    if (!rows.length) { alert('Алдымен оқушыларды қосыңыз.'); return; }
    const scores = {};
    rows.forEach(r => { scores[r.children[0].innerText.trim()] = parseInt(r.children[1].innerText) || 0; });
    const list = readHistory();
    list.push({ id: Date.now().toString(36), at: Date.now(), topic: savedLessonTopic || 'Тақырыпсыз', scores });
    writeHistory(list);
    renderHistory();
    if (confirm('Сабақ тарихқа сақталды. Ұпайларды нөлге түсіреміз бе?')) resetScores();
}

function removeLesson(id) {
    if (!confirm('Бұл сабақ тарихтан жойылады.')) return;
    writeHistory(readHistory().filter(l => l.id !== id));
    renderHistory();
}

function clearHistory() {
    if (!confirm('Барлық сабақтар тарихы жойылады.')) return;
    writeHistory([]);
    renderHistory();
}

function historyMatrix() {
    const list = readHistory();
    const names = [];
    list.forEach(l => Object.keys(l.scores).forEach(n => { if (!names.includes(n)) names.push(n); }));
    return { list, names };
}

const openLessons = new Set();

function renderHistory() {
    const box = document.getElementById('historyBox');
    const actions = document.getElementById('historyActions');
    const { list } = historyMatrix();
    box.replaceChildren();
    actions.style.display = list.length ? 'flex' : 'none';
    if (!list.length) {
        const p = document.createElement('p');
        p.className = 'sk-empty';
        p.textContent = 'Сабақты сақтағанда осында оқушылардың ұпайлары жиналады.';
        box.append(p);
        return;
    }
    const wrap = document.createElement('div');
    wrap.className = 'sk-lessons';
    list.slice().reverse().forEach(l => {
        const entries = Object.entries(l.scores);
        const avg = entries.length ? Math.round(entries.reduce((a, [, v]) => a + v, 0) / entries.length * 10) / 10 : 0;
        const item = document.createElement('div');
        item.className = 'sk-lesson' + (openLessons.has(l.id) ? ' open' : '');
        const head = document.createElement('div');
        head.className = 'sk-lesson-head';
        head.tabIndex = 0;
        head.setAttribute('role', 'button');
        const date = document.createElement('span');
        date.className = 'sk-lesson-date';
        date.textContent = shortDate(l.at);
        const topic = document.createElement('span');
        topic.className = 'sk-lesson-topic';
        topic.textContent = l.topic;
        const meta = document.createElement('span');
        meta.className = 'sk-lesson-meta';
        meta.textContent = entries.length + ' оқушы';
        const chip = document.createElement('span');
        chip.className = 'sk-lesson-avg ' + scoreClass(Math.round(avg));
        chip.textContent = 'орта ' + avg;
        const arrow = document.createElement('span');
        arrow.className = 'sk-lesson-arrow';
        arrow.textContent = '▾';
        const x = document.createElement('button');
        x.type = 'button';
        x.className = 'sk-x';
        x.title = 'Сабақты жою';
        x.textContent = '×';
        x.addEventListener('click', e => { e.stopPropagation(); removeLesson(l.id); });
        head.append(date, topic, meta, chip, arrow, x);
        const body = document.createElement('div');
        body.className = 'sk-lesson-body';
        entries.forEach(([n, v]) => {
            const row = document.createElement('div');
            row.className = 'sk-score-row';
            const nm = document.createElement('span');
            nm.textContent = n;
            const val = document.createElement('b');
            val.className = scoreClass(v);
            val.textContent = v;
            row.append(nm, val);
            body.append(row);
        });
        const toggle = () => {
            const on = item.classList.toggle('open');
            if (on) openLessons.add(l.id); else openLessons.delete(l.id);
        };
        head.addEventListener('click', toggle);
        head.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
        item.append(head, body);
        wrap.append(item);
    });
    box.append(wrap);
}

function downloadHistoryCsv() {
    const { list, names } = historyMatrix();
    if (!list.length) return;
    const q = v => '"' + String(v).replace(/"/g, '""') + '"';
    const lines = [['Оқушы'].concat(list.map(l => shortDate(l.at) + ' ' + l.topic), ['Орташа']).map(q).join(';')];
    names.forEach(n => {
        const vals = list.filter(l => n in l.scores).map(l => l.scores[n]);
        const avg = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length * 10) / 10 : '';
        lines.push([n].concat(list.map(l => n in l.scores ? l.scores[n] : ''), [avg]).map(q).join(';'));
    });
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'bagalau-tarihy-' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

function addClassStudents(cls) {
    if (!cls) return;
    const have = new Set([...document.querySelectorAll('#players tr')].map(r => r.children[0].innerText.trim().toLowerCase()));
    const fresh = cls.students.filter(n => !have.has(n.trim().toLowerCase()));
    if (!fresh.length) return;
    const list = JSON.parse(localStorage.getItem('players') || '[]');
    fresh.forEach(n => list.push({ name: n, score: '0' }));
    localStorage.setItem('players', JSON.stringify(list));
    document.getElementById('players').replaceChildren();
    playerSeq = 0;
    loadPlayersFromLocalStorage();
}

document.addEventListener("DOMContentLoaded", () => {
    loadLessonInfo();
    loadTasksFromLocalStorage();
    loadPlayersFromLocalStorage();
    renderHistory();
    if (window.UstaziumAccount) document.getElementById('classPick').append(window.UstaziumAccount.picker({ onPick: addClassStudents }));
});
