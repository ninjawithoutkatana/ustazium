(() => {
    'use strict';
    const DRAFT_KEY = 'ustazium.quizmaker.draft.v1';
    const RATING_ID = 'app2_';
    const $ = id => document.getElementById(id);
    const form = $('questionForm');
    let questions = [];
    let editIndex = -1;
    let currentImageData = '';
    let playQuestions = [];
    let answers = {};
    let checkedBoxes = {};
    let modalBoxIndex = null;
    let currentIndex = 0;
    let timerId = null;
    let totalSeconds = 0;
    let remainingSeconds = 0;
    let ratingsData = {};
    let startedAt = 0;
    let readonly = false;
    const hooks = { started: [], finished: [] };

    function isCardMode() {
        return Boolean($('cardPickMode') && $('cardPickMode').checked);
    }

    function setDialogOpen(isOpen) {
        const toggle = $('open-dialog');
        if (toggle) {
            toggle.checked = Boolean(isOpen);
        }
    }

    function updateBoldStyles() {
        [0, 1, 2, 3].forEach(i => {
            const radio = form.querySelector(`input[name="correct"][value="${i}"]`);
            const input = $(`option${i}`);
            if (radio && input) {
                if (radio.checked) {
                    input.classList.add('bold-text');
                } else {
                    input.classList.remove('bold-text');
                }
            }
        });
    }
    form.addEventListener('change', updateBoldStyles);

    function setImagePreview(dataUrl) {
        currentImageData = dataUrl || '';
        const wrap = $('imagePreviewWrap');
        const img = $('questionImagePreview');
        const removeBtn = $('removeImageBtn');
        if (currentImageData) {
            img.src = currentImageData;
            wrap.classList.remove('hidden');
            removeBtn.classList.remove('hidden');
        } else {
            img.removeAttribute('src');
            wrap.classList.add('hidden');
            removeBtn.classList.add('hidden');
            $('questionImageInput').value = '';
        }
    }

    function readAndCompressImage(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                const image = new Image();
                image.onload = () => {
                    const maxSize = 900;
                    let { width, height } = image;
                    if (width > maxSize || height > maxSize) {
                        if (width >= height) {
                            height = Math.round((height * maxSize) / width);
                            width = maxSize;
                        } else {
                            width = Math.round((width * maxSize) / height);
                            height = maxSize;
                        }
                    }
                    const canvas = document.createElement('canvas');
                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(image, 0, 0, width, height);
                    resolve(canvas.toDataURL('image/jpeg', 0.82));
                };
                image.onerror = () => reject(new Error('Суретті оқу мүмкін болмады.'));
                image.src = String(reader.result || '');
            };
            reader.onerror = () => reject(new Error('Файлды оқу кезінде қате шықты.'));
            reader.readAsDataURL(file);
        });
    }

    $('questionImageInput').addEventListener('change', async event => {
        const file = event.target.files && event.target.files[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            $('formStatus').textContent = 'Тек сурет файлын таңдаңыз.';
            event.target.value = '';
            return;
        }
        try {
            $('formStatus').textContent = 'Сурет өңделуде...';
            const dataUrl = await readAndCompressImage(file);
            setImagePreview(dataUrl);
            $('formStatus').textContent = 'Сурет қосылды.';
        } catch (err) {
            $('formStatus').textContent = err.message || 'Суретті жүктеу сәтсіз аяқталды.';
            event.target.value = '';
        }
    });

    $('removeImageBtn').addEventListener('click', () => {
        setImagePreview('');
        $('formStatus').textContent = 'Сурет өшірілді.';
    });

    function saveDraft() {
        if (readonly) return;
        const payload = {
            questions,
            settings: {
                cardPickMode: isCardMode(),
                shuffleQuestions: $('shuffleQuestions').checked,
                shuffleAnswers: $('shuffleAnswers').checked,
                timerMinutes: Number($('timerMinutes').value) || 0,
                timerSeconds: Number($('timerSeconds').value) || 0
            }
        };
        try {
            localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
            $('saveStatus').textContent = 'сақталды.';
        } catch (err) {
            $('saveStatus').textContent = 'жад толды (сурет көлемін азайтыңыз).';
            console.warn('Draft сақталмады:', err);
        }
    }

    function loadDraft() {
        try {
            const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
            if (!saved) return;
            questions = Array.isArray(saved.questions) ? saved.questions.map(q => ({
                ...q,
                image: q.image || ''
            })) : [];
            if (saved.settings) {
                if (typeof saved.settings.cardPickMode === 'boolean') {
                    $('cardPickMode').checked = saved.settings.cardPickMode;
                }
                $('shuffleQuestions').checked = !!saved.settings.shuffleQuestions;
                $('shuffleAnswers').checked = !!saved.settings.shuffleAnswers;
                $('timerMinutes').value = saved.settings.timerMinutes || 0;
                $('timerSeconds').value = saved.settings.timerSeconds || 0;
            }
        } catch (error) {
            console.warn('Сақталған сұрақтар оқылмады:', error);
        }
    }

    function cleanForm() {
        form.reset();
        form.querySelector('input[name="correct"][value="0"]').checked = true;
        updateBoldStyles();
        setImagePreview('');
        editIndex = -1;
        $('saveQuestion').innerHTML = '<i class="fas fa-plus"></i> Сұрақты қосу';
        $('cancelEdit').classList.add('hidden');
        $('formStatus').textContent = '';
    }

    function renderQuestions() {
        const list = $('questionList');
        list.replaceChildren();
        $('questionCount').textContent = `(${questions.length})`;
        $('emptyQuestions').classList.toggle('hidden', questions.length > 0);
        $('startQuiz').disabled = questions.length === 0;
        questions.forEach((q, index) => {
            const card = document.createElement('article');
            card.className = 'question-card';
            const head = document.createElement('div');
            head.className = 'question-head';
            const title = document.createElement('div');
            title.className = 'question-title';
            title.textContent = `${index + 1}. ${q.text}`;

            if (q.image) {
                const imgBadge = document.createElement('span');
                imgBadge.className = 'question-badge';
                imgBadge.textContent = 'Суретті';
                title.append(imgBadge);
            }

            const tools = document.createElement('div');
            tools.className = 'question-tools';
            [
                ['<i class="fas fa-arrow-up"></i>', 'up', index === 0],
                ['<i class="fas fa-arrow-down"></i>', 'down', index === questions.length - 1],
                ['<i class="fas fa-pen"></i> Өңдеу', 'edit', false],
                ['<i class="fas fa-trash"></i> Өшіру', 'delete', false]
            ].forEach(([label, action, disabled]) => {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'secondary small';
                button.innerHTML = label;
                button.dataset.action = action;
                button.dataset.index = index;
                button.disabled = disabled;
                tools.append(button);
            });
            head.append(title, tools);
            const options = document.createElement('ol');
            options.className = 'option-preview';
            q.options.forEach((option, optionIndex) => {
                const li = document.createElement('li');
                li.textContent = option;
                if (optionIndex === q.correctIndex) {
                    li.className = 'correct-label';
                    li.textContent += ' · дұрыс жауап';
                }
                options.append(li);
            });
            card.append(head, options);

            if (q.image) {
                const thumb = document.createElement('img');
                thumb.className = 'question-image-preview';
                thumb.style.marginTop = '10px';
                thumb.style.maxHeight = '140px';
                thumb.src = q.image;
                thumb.alt = `${index + 1}-сұрақ суреті`;
                card.append(thumb);
            }

            if (q.explanation) {
                const note = document.createElement('p');
                note.className = 'hint';
                note.textContent = 'Түсіндірме: ' + q.explanation;
                card.append(note);
            }
            list.append(card);
        });
    }

    function editQuestion(index) {
        const q = questions[index];
        $('question').value = q.text;
        q.options.forEach((value, i) => {
            $('option' + i).value = value;
        });
        form.querySelector(`input[name="correct"][value="${q.correctIndex}"]`).checked = true;
        updateBoldStyles();
        setImagePreview(q.image || '');
        $('explanation').value = q.explanation || '';
        editIndex = index;
        $('saveQuestion').innerHTML = '<i class="fas fa-save"></i> Өзгерісті сақтау';
        $('cancelEdit').classList.remove('hidden');
        $('question').focus();
    }

    form.addEventListener('submit', event => {
        event.preventDefault();
        const text = $('question').value.trim();
        const options = [0, 1, 2, 3].map(i => $('option' + i).value.trim());
        if (!text || options.some(option => !option)) {
            $('formStatus').textContent = 'Сұрақ пен төрт жауап нұсқасын толық толтырыңыз.';
            return;
        }
        if (new Set(options.map(option => option.toLocaleLowerCase())).size !== options.length) {
            $('formStatus').textContent = 'Жауап нұсқалары қайталанбауы керек.';
            return;
        }
        const correctInput = form.querySelector('input[name="correct"]:checked');
        const correctIndex = correctInput ? Number(correctInput.value) : 0;
        const item = {
            text,
            options,
            correctIndex,
            image: currentImageData || '',
            explanation: $('explanation').value.trim()
        };
        if (editIndex >= 0) questions[editIndex] = item;
        else questions.push(item);
        cleanForm();
        saveDraft();
        renderQuestions();
        $('question').focus();
    });

    $('cancelEdit').addEventListener('click', cleanForm);

    $('questionList').addEventListener('click', event => {
        const button = event.target.closest('button[data-action]');
        if (!button) return;
        const index = Number(button.dataset.index),
            action = button.dataset.action;
        if (action === 'edit') editQuestion(index);
        if (action === 'delete') {
            questions.splice(index, 1);
            cleanForm();
            saveDraft();
            renderQuestions();
        }
        if (action === 'up' && index > 0) {
            [questions[index - 1], questions[index]] = [questions[index], questions[index - 1]];
            cleanForm();
            saveDraft();
            renderQuestions();
        }
        if (action === 'down' && index < questions.length - 1) {
            [questions[index + 1], questions[index]] = [questions[index], questions[index + 1]];
            cleanForm();
            saveDraft();
            renderQuestions();
        }
    });

    ['cardPickMode', 'shuffleQuestions', 'shuffleAnswers', 'timerMinutes', 'timerSeconds'].forEach(id => {
        $(id).addEventListener('change', saveDraft);
    });

    $('clearAll').addEventListener('click', () => {
        if (!questions.length || !confirm('Барлық сұрақты өшіріп, сақталған сұрақтарды тазалайсыз ба?')) return;
        questions = [];
        cleanForm();
        localStorage.removeItem(DRAFT_KEY);
        renderQuestions();
        $('saveStatus').textContent = 'сұрақтар тазартылды.';
    });

    function shuffle(items) {
        const copy = items.slice();
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }

    function updateTimeBar() {
        const bar = $('progressBar');
        const progressEl = document.querySelector('[role="progressbar"]');
        if (!bar) return;

        bar.classList.remove('warning', 'danger');

        if (totalSeconds > 0) {
            const percent = Math.max(0, Math.min(100, Math.round((remainingSeconds / totalSeconds) * 100)));
            bar.style.width = percent + '%';
            if (percent <= 15) bar.classList.add('danger');
            else if (percent <= 35) bar.classList.add('warning');
            if (progressEl) {
                progressEl.setAttribute('aria-label', 'Қалған уақыт көрсеткіші');
                progressEl.setAttribute('aria-valuenow', String(percent));
            }
        } else {
            bar.style.width = '100%';
            if (progressEl) {
                progressEl.setAttribute('aria-label', 'Уақыт шектеусіз');
                progressEl.setAttribute('aria-valuenow', '100');
            }
        }
    }

    function renderQuizTracker() {
        const tracker = $('quizIndexTracker');
        if (!tracker) return;
        tracker.style.setProperty('--B', String(currentIndex + 1));
        tracker.replaceChildren();

        playQuestions.forEach((_, idx) => {
            const stepNumber = idx + 1;
            const box = document.createElement('div');
            if (stepNumber <= currentIndex + 1) {
                box.classList.add('is-reached');
            }
            box.textContent = String(stepNumber);
            box.setAttribute('aria-label', `${stepNumber}-сұрақ`);
            tracker.append(box);
        });
    }

    function renderCardsBoard() {
        const board = $('cardsBoard');
        if (!board) return;
        board.replaceChildren();

        playQuestions.forEach((_, idx) => {
            const boxNumber = idx + 1;
            const isCompleted = Boolean(checkedBoxes[idx]);

            const cardBtn = document.createElement('button');
            cardBtn.type = 'button';
            cardBtn.className = 'box-card';
            cardBtn.setAttribute('role', 'listitem');

            const iconEl = document.createElement('i');
            iconEl.className = isCompleted ? 'fas fa-box box-icon' : 'fas fa-box-open box-icon';

            const titleEl = document.createElement('span');
            titleEl.className = 'box-title';
            titleEl.textContent = `Қобдиша №${boxNumber}`;

            const subEl = document.createElement('span');
            subEl.className = 'box-sub';
            subEl.textContent = isCompleted ? 'Тапсырылды' : 'Ашу үшін таңдаңыз';

            cardBtn.append(iconEl, titleEl, subEl);

            if (isCompleted) {
                cardBtn.disabled = true;
                cardBtn.classList.add('completed-box');
                cardBtn.setAttribute('aria-disabled', 'true');
            } else {
                cardBtn.addEventListener('click', () => openBoxModal(idx));
            }

            board.append(cardBtn);
        });
    }

    function openBoxModal(idx) {
        if (checkedBoxes[idx]) return;
        modalBoxIndex = idx;
        const q = playQuestions[idx];

        $('modalBoxTitle').textContent = `Қобдиша №${idx + 1}`;
        $('modalQuestion').textContent = q.text;

        const modalImg = $('modalImage');
        if (q.image) {
            modalImg.src = q.image;
            modalImg.classList.remove('hidden');
        } else {
            modalImg.removeAttribute('src');
            modalImg.classList.add('hidden');
        }

        const list = $('modalAnswerList');
        list.replaceChildren();
        q.options.forEach((option, optionIdx) => {
            const label = document.createElement('label');
            label.className = 'answer';
            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = 'modalAnswer';
            radio.value = optionIdx;
            radio.checked = answers[idx] === optionIdx;
            radio.addEventListener('change', () => {
                answers[idx] = optionIdx;
                $('modalStatus').textContent = '';
            });
            const text = document.createElement('span');
            text.textContent = option.text;
            label.append(radio, text);
            list.append(label);
        });

        $('modalFeedback').className = 'modal-feedback hidden';
        $('modalFeedback').textContent = '';
        $('modalStatus').textContent = '';
        $('checkAnswerBtn').classList.remove('hidden');
        $('returnToCardsBtn').classList.add('hidden');
        setDialogOpen(true);
    }

    function checkModalAnswer() {
        if (modalBoxIndex === null) return;
        const idx = modalBoxIndex;
        const chosenIdx = answers[idx];
        if (chosenIdx === undefined) {
            $('modalStatus').textContent = 'Алдымен жауап нұсқасын таңдаңыз.';
            return;
        }

        const q = playQuestions[idx];
        const chosenOption = q.options[chosenIdx];
        const correctOption = q.options.find(opt => opt.correct);
        const isCorrect = Boolean(chosenOption && chosenOption.correct);

        checkedBoxes[idx] = true;

        $('modalAnswerList').querySelectorAll('input[type="radio"]').forEach(input => {
            input.disabled = true;
        });

        const feedback = $('modalFeedback');
        feedback.className = 'modal-feedback ' + (isCorrect ? 'is-correct' : 'is-wrong');
        feedback.replaceChildren();

        const verdict = document.createElement('p');
        verdict.style.fontWeight = 'bold';
        verdict.style.margin = '0 0 6px';
        verdict.textContent = isCorrect
            ? 'Дұрыс жауап!'
            : `Қате жауап. Дұрыс нұсқа: ${correctOption ? correctOption.text : ''}`;
        feedback.append(verdict);

        if (q.explanation) {
            const exp = document.createElement('p');
            exp.style.margin = '0';
            exp.textContent = 'Түсіндірме: ' + q.explanation;
            feedback.append(exp);
        }

        $('modalStatus').textContent = '';
        $('checkAnswerBtn').classList.add('hidden');
        $('returnToCardsBtn').classList.remove('hidden');
        renderCardsBoard();
    }

    function closeBoxModal() {
        setDialogOpen(false);
        modalBoxIndex = null;
        renderCardsBoard();
    }

    $('checkAnswerBtn').addEventListener('click', checkModalAnswer);
    $('returnToCardsBtn').addEventListener('click', closeBoxModal);
    $('finishFromBoardBtn').addEventListener('click', () => finishQuiz(false));

    function startQuiz() {
        if (!questions.length) return;
        answers = {};
        checkedBoxes = {};
        modalBoxIndex = null;
        currentIndex = 0;
        startedAt = Date.now();

        let source = questions.map((q, index) => ({
            originalIndex: index,
            text: q.text,
            image: q.image || '',
            explanation: q.explanation,
            options: q.options.map((text, i) => ({
                text,
                correct: i === q.correctIndex
            }))
        }));
        if ($('shuffleQuestions').checked) source = shuffle(source);
        if ($('shuffleAnswers').checked) source = source.map(q => ({
            ...q,
            options: shuffle(q.options)
        }));
        playQuestions = source;
        hooks.started.forEach(fn => fn());

        $('builder').classList.add('hidden');
        $('questionsPanelSection').classList.add('hidden');
        $('settingsPanel').classList.add('hidden');
        $('resultPanel').classList.add('hidden');
        setDialogOpen(false);
        $('playPanel').classList.remove('hidden');

        const mins = Number($('timerMinutes').value) || 0;
        const secs = Number($('timerSeconds').value) || 0;
        totalSeconds = (mins * 60) + secs;
        remainingSeconds = totalSeconds;
        $('timerDisplay').textContent = remainingSeconds > 0 ? formatTime(remainingSeconds) : 'Уақыт шектеусіз';
        updateTimeBar();

        if (remainingSeconds > 0) {
            timerId = setInterval(() => {
                remainingSeconds--;
                $('timerDisplay').textContent = formatTime(remainingSeconds);
                updateTimeBar();
                if (remainingSeconds <= 0) finishQuiz(true);
            }, 1000);
        }

        if (isCardMode()) {
            $('quizIndexTracker').classList.add('hidden');
            $('cardsBoardWrap').classList.remove('hidden');
            $('classicQuestionBox').classList.add('hidden');
            renderCardsBoard();
        } else {
            $('quizIndexTracker').classList.remove('hidden');
            $('cardsBoardWrap').classList.add('hidden');
            $('classicQuestionBox').classList.remove('hidden');
            renderQuizTracker();
            renderClassicQuestion();
        }

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }

    function formatTime(value) {
        const m = String(Math.floor(value / 60)).padStart(2, '0');
        const s = String(value % 60).padStart(2, '0');
        return `${m}:${s}`;
    }

    function renderClassicQuestion() {
        const q = playQuestions[currentIndex];
        $('playQuestion').textContent = `${currentIndex + 1}. ${q.text}`;

        const playImg = $('playImage');
        if (q.image) {
            playImg.src = q.image;
            playImg.classList.remove('hidden');
        } else {
            playImg.removeAttribute('src');
            playImg.classList.add('hidden');
        }

        const list = $('answerList');
        list.replaceChildren();
        q.options.forEach((option, index) => {
            const label = document.createElement('label');
            label.className = 'answer';
            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = 'playAnswer';
            radio.value = index;
            radio.checked = answers[currentIndex] === index;
            radio.addEventListener('change', () => {
                answers[currentIndex] = index;
                $('playStatus').textContent = 'Жауабыңыз сақталды.';
            });
            const text = document.createElement('span');
            text.textContent = option.text;
            label.append(radio, text);
            list.append(label);
        });
        $('previousQuestion').disabled = currentIndex === 0;
        $('nextQuestion').innerHTML = currentIndex === playQuestions.length - 1 ? 'Нәтижені көру <i class="fas fa-flag-checkered"></i>' : 'Келесі <i class="fas fa-arrow-right"></i>';
        $('playStatus').textContent = '';
    }

    $('previousQuestion').addEventListener('click', () => {
        if (currentIndex > 0) {
            currentIndex--;
            renderQuizTracker();
            renderClassicQuestion();
        }
    });
    $('nextQuestion').addEventListener('click', () => {
        if (currentIndex < playQuestions.length - 1) {
            currentIndex++;
            renderQuizTracker();
            renderClassicQuestion();
        } else finishQuiz(false);
    });

    function finishQuiz(expired) {
        if (timerId) {
            clearInterval(timerId);
            timerId = null;
        }
        setDialogOpen(false);
        modalBoxIndex = null;

        const correct = playQuestions.reduce((sum, q, i) => sum + (answers[i] !== undefined && q.options[answers[i]].correct ? 1 : 0), 0);
        $('resultScore').textContent = `${correct} / ${playQuestions.length} · ${Math.round(correct / playQuestions.length * 100)}%`;
        $('resultMessage').textContent = expired ? 'Уақыт аяқталды. Жауаптарыңыз бойынша нәтиже дайын.' : correct === playQuestions.length ? 'Тамаша! Барлық сұраққа дұрыс жауап бердіңіз.' : 'Қателерді қарап, дұрыс жауаптарды қайталап көріңіз.';
        const review = $('reviewList');
        review.replaceChildren();
        playQuestions.forEach((q, index) => {
            const chosen = answers[index] === undefined ? null : q.options[answers[index]];
            const correctOption = q.options.find(option => option.correct);
            const card = document.createElement('article');
            card.className = 'review-card' + (chosen?.correct ? ' correct' : '');
            const title = document.createElement('h3');
            title.textContent = `${index + 1}. ${q.text}`;
            const your = document.createElement('p');
            your.textContent = 'Сіздің жауабыңыз: ' + (chosen ? chosen.text : 'жауап берілмеді');
            const answer = document.createElement('p');
            answer.textContent = 'Дұрыс жауап: ' + correctOption.text;
            card.append(title, your, answer);
            if (q.image) {
                const revImg = document.createElement('img');
                revImg.className = 'question-image-preview';
                revImg.style.marginTop = '8px';
                revImg.style.maxHeight = '160px';
                revImg.src = q.image;
                revImg.alt = `${index + 1}-сұрақ суреті`;
                card.append(revImg);
            }
            if (q.explanation) {
                const explain = document.createElement('p');
                explain.textContent = 'Түсіндірме: ' + q.explanation;
                card.append(explain);
            }
            review.append(card);
        });
        $('playPanel').classList.add('hidden');
        $('resultPanel').classList.remove('hidden');
        const perQuestion = [];
        playQuestions.forEach((q, i) => {
            perQuestion[q.originalIndex] = answers[i] === undefined ? '-' : (q.options[answers[i]].correct ? '1' : '0');
        });
        const spent = Math.round((Date.now() - startedAt) / 1000);
        hooks.finished.forEach(fn => fn({ correct, total: playQuestions.length, seconds: spent, perQuestion: perQuestion.join(''), expired: !!expired }));
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }

    $('startQuiz').addEventListener('click', startQuiz);
    $('retryQuiz').addEventListener('click', startQuiz);
    $('backToBuilder').addEventListener('click', () => {
        $('resultPanel').classList.add('hidden');
        $('builder').classList.remove('hidden');
        $('questionsPanelSection').classList.remove('hidden');
        $('settingsPanel').classList.remove('hidden');
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    window.QuizCore = {
        getQuestions: () => questions.map(q => ({ ...q, options: q.options.slice() })),
        setQuestions: (list, persist) => {
            questions = list.map(q => ({ text: q.text, options: q.options.slice(0, 4), correctIndex: q.correctIndex, image: q.image || '', explanation: q.explanation || '' }));
            if (persist) saveDraft();
            renderQuestions();
        },
        addQuestions: list => {
            list.forEach(q => questions.push({ text: q.text, options: q.options.slice(0, 4), correctIndex: q.correctIndex, image: '', explanation: q.explanation || '' }));
            saveDraft();
            renderQuestions();
        },
        getSettings: () => ({
            card: isCardMode(),
            sq: $('shuffleQuestions').checked,
            sa: $('shuffleAnswers').checked,
            m: Number($('timerMinutes').value) || 0,
            s: Number($('timerSeconds').value) || 0
        }),
        applySettings: s => {
            $('cardPickMode').checked = !!s.card;
            $('shuffleQuestions').checked = !!s.sq;
            $('shuffleAnswers').checked = !!s.sa;
            $('timerMinutes').value = s.m || 0;
            $('timerSeconds').value = s.s || 0;
        },
        setReadonly: v => { readonly = !!v; },
        start: startQuiz,
        onStart: fn => hooks.started.push(fn),
        onFinish: fn => hooks.finished.push(fn)
    };

    loadDraft();
    renderQuestions();
    updateBoldStyles();
})();
