document.addEventListener('DOMContentLoaded', () => {
    const board = document.getElementById('classroomBoard');
    const widgetsLayer = document.getElementById('widgetsLayer');
    const dockWrapper = document.getElementById('dockWrapper');
    const btnToggleChalk = document.getElementById('btnToggleChalk');
    const btnToggleDock = document.getElementById('btnToggleDock');
    const btnClearBoard = document.getElementById('btnClearBoard');
    const btnLockBoard = document.getElementById('btnLockBoard');
    const btnNativeFullscreen = document.getElementById('btnNativeFullscreen');

    const chalkCanvas = document.getElementById('screenChalkCanvas');
    const chalkCtx = chalkCanvas.getContext('2d');
    const chalkColorBtns = document.querySelectorAll('.chalk-color-btn');
    const chalkSizeInput = document.getElementById('chalkSizeInput');
    const chalkEraserBtn = document.getElementById('chalkEraserBtn');
    const chalkClearBtn = document.getElementById('chalkClearBtn');
    const chalkExitBtn = document.getElementById('chalkExitBtn');

    let chalkEnabled = false;
    let chalkColor = '#ffffff';
    let chalkWidth = 5;
    let chalkEraser = false;
    let isChalkDrawing = false;
    let chalkInitialized = false;

    const syncScreenChalkCanvas = () => {
        const cssW = window.innerWidth;
        const cssH = window.innerHeight;
        if (cssW <= 0 || cssH <= 0) return;

        const dpr = window.devicePixelRatio || 1;
        const targetW = Math.round(cssW * dpr);
        const targetH = Math.round(cssH * dpr);

        if (chalkCanvas.width === targetW && chalkCanvas.height === targetH && chalkInitialized) {
            return;
        }

        let backup = null;
        let oldCssW = 0;
        let oldCssH = 0;
        if (chalkInitialized && chalkCanvas.width > 0 && chalkCanvas.height > 0) {
            backup = document.createElement('canvas');
            backup.width = chalkCanvas.width;
            backup.height = chalkCanvas.height;
            oldCssW = chalkCanvas.width / dpr;
            oldCssH = chalkCanvas.height / dpr;
            backup.getContext('2d').drawImage(chalkCanvas, 0, 0);
        }

        chalkCanvas.width = targetW;
        chalkCanvas.height = targetH;
        chalkCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

        if (backup) {
            chalkCtx.drawImage(backup, 0, 0, oldCssW, oldCssH);
        }
        chalkInitialized = true;
    };

    const setChalkMode = (active) => {
        chalkEnabled = active;
        board.classList.toggle('chalk-active', active);
        if (active) {
            syncScreenChalkCanvas();
            btnToggleChalk.classList.remove('bg-slate-900/55');
            btnToggleChalk.classList.add('bg-amber-500', 'text-slate-950');
        } else {
            isChalkDrawing = false;
            btnToggleChalk.classList.remove('bg-amber-500', 'text-slate-950');
            btnToggleChalk.classList.add('bg-slate-900/55', 'text-white');
        }
    };

    const applyChalkStyle = () => {
        const dpr = window.devicePixelRatio || 1;
        chalkCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        chalkCtx.lineCap = 'round';
        chalkCtx.lineJoin = 'round';
        if (chalkEraser) {
            chalkCtx.globalCompositeOperation = 'destination-out';
            chalkCtx.lineWidth = chalkWidth * 3.5;
        } else {
            chalkCtx.globalCompositeOperation = 'source-over';
            chalkCtx.strokeStyle = chalkColor;
            chalkCtx.lineWidth = chalkWidth;
        }
    };

    const getChalkPos = (e) => {
        const rect = chalkCanvas.getBoundingClientRect();
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    };

    chalkCanvas.addEventListener('pointerdown', (e) => {
        if (!chalkEnabled) return;
        if (e.button !== undefined && e.button !== 0) return;
        syncScreenChalkCanvas();
        isChalkDrawing = true;
        chalkCanvas.setPointerCapture(e.pointerId);
        applyChalkStyle();
        const { x, y } = getChalkPos(e);
        chalkCtx.beginPath();
        chalkCtx.moveTo(x, y);
        chalkCtx.lineTo(x + 0.1, y + 0.1);
        chalkCtx.stroke();
    });

    chalkCanvas.addEventListener('pointermove', (e) => {
        if (!isChalkDrawing || !chalkEnabled) return;
        applyChalkStyle();
        const { x, y } = getChalkPos(e);
        chalkCtx.lineTo(x, y);
        chalkCtx.stroke();
    });

    const stopChalkDraw = (e) => {
        if (!isChalkDrawing) return;
        isChalkDrawing = false;
        chalkCtx.globalCompositeOperation = 'source-over';
        if (e && chalkCanvas.hasPointerCapture(e.pointerId)) {
            chalkCanvas.releasePointerCapture(e.pointerId);
        }
    };

    chalkCanvas.addEventListener('pointerup', stopChalkDraw);
    chalkCanvas.addEventListener('pointercancel', stopChalkDraw);

    btnToggleChalk.addEventListener('click', () => {
        const nextState = !chalkEnabled;
        setChalkMode(nextState);
        showToast(nextState ? 'Бор режимі қосылды — экранға сызуға болады' : 'Бор режимі өшірілді');
    });

    chalkColorBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            chalkColor = btn.dataset.chalkColor;
            chalkEraser = false;
            chalkEraserBtn.classList.remove('bg-amber-500/40', 'text-amber-200');
            chalkColorBtns.forEach(b => {
                b.classList.remove('border-amber-300', 'ring-2', 'ring-white/60');
                b.classList.add('border-white/50');
            });
            btn.classList.remove('border-white/50');
            btn.classList.add('border-amber-300', 'ring-2', 'ring-white/60');
        });
    });

    chalkSizeInput.addEventListener('input', (e) => {
        chalkWidth = parseInt(e.target.value, 10) || 5;
    });

    chalkEraserBtn.addEventListener('click', () => {
        chalkEraser = !chalkEraser;
        chalkEraserBtn.classList.toggle('bg-amber-500/40', chalkEraser);
        chalkEraserBtn.classList.toggle('text-amber-200', chalkEraser);
    });

    chalkClearBtn.addEventListener('click', () => {
        const dpr = window.devicePixelRatio || 1;
        chalkCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        chalkCtx.clearRect(0, 0, chalkCanvas.width / dpr, chalkCanvas.height / dpr);
        showToast('Экрандағы бор сызықтары өшірілді');
    });

    chalkExitBtn.addEventListener('click', () => {
        setChalkMode(false);
        showToast('Бор режимінен шықтыңыз');
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && chalkEnabled) {
            setChalkMode(false);
        }
    });

    window.addEventListener('resize', syncScreenChalkCanvas);
    requestAnimationFrame(syncScreenChalkCanvas);

    if (window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc =
            'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }

    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const shuffle = (arr) => {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    };
    const widgetCleanups = new Set();
    let highestZ = 100;
    let widgetCounter = 0;

    let sharedAudioCtx = null;
    async function getAudioContext() {
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return null;
            if (!sharedAudioCtx) {
                sharedAudioCtx = new AudioCtx();
            }
            if (sharedAudioCtx.state === 'suspended') {
                await sharedAudioCtx.resume();
            }
            return sharedAudioCtx;
        } catch (e) {
            return null;
        }
    }

    const STORAGE_KEY = 'ustazium_board_students_v1';
    const defaultStudents = [];

    let sharedStudentList = (() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed) && parsed.length > 0) return parsed;
            }
        } catch (e) {}
        return [...defaultStudents];
    })();

    let saveStudentList = function (list) {
        sharedStudentList = list;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        } catch (e) {}
    };

    const CLASSES_KEY = 'ustazium_board_classes_v1';
    const classStore = (() => {
        try {
            const raw = JSON.parse(localStorage.getItem(CLASSES_KEY) || 'null');
            if (raw && raw.classes && Object.keys(raw.classes).length) {
                if (!raw.classes[raw.active]) raw.active = Object.keys(raw.classes)[0];
                return raw;
            }
        } catch (e) {}
        return { active: 'Үлгі сынып', classes: { 'Үлгі сынып': [...sharedStudentList] } };
    })();
    sharedStudentList = [...(classStore.classes[classStore.active] || sharedStudentList)];
    const UA = window.UstaziumAccount;
    let bridging = false;
    const hadLocalClasses = (() => { try { return !!localStorage.getItem(CLASSES_KEY); } catch (e) { return false; } })();
    function pullAccountClasses() {
        const list = UA.classes.list();
        if (!list.length) return false;
        classStore.classes = {};
        list.forEach(c => { classStore.classes[c.name] = [...c.students]; });
        if (!classStore.classes[classStore.active]) classStore.active = Object.keys(classStore.classes)[0];
        return true;
    }
    function pushAccountClasses() {
        const names = Object.keys(classStore.classes);
        const existing = UA.classes.list();
        bridging = true;
        existing.filter(c => !names.includes(c.name)).forEach(c => UA.classes.remove(c.id));
        names.forEach(n => {
            const list = classStore.classes[n];
            const ex = existing.find(c => c.name === n);
            if (!ex) UA.classes.add(n, list);
            else if (JSON.stringify(ex.students) !== JSON.stringify(list)) UA.classes.update(ex.id, { students: list });
        });
        bridging = false;
    }
    if (UA) {
        if (pullAccountClasses()) sharedStudentList = [...classStore.classes[classStore.active]];
        else if (hadLocalClasses) pushAccountClasses();
        window.addEventListener('ustazium:classes', () => {
            if (bridging || !pullAccountClasses()) return;
            sharedStudentList = [...classStore.classes[classStore.active]];
            syncStudentTextareas();
        });
    }
    function persistClasses() {
        try { localStorage.setItem(CLASSES_KEY, JSON.stringify(classStore)); } catch (e) {}
        if (UA) pushAccountClasses();
    }
    const baseSaveStudentList = saveStudentList;
    saveStudentList = function (list) {
        baseSaveStudentList(list);
        classStore.classes[classStore.active] = [...list];
        persistClasses();
    };
    function syncStudentTextareas() {
        document.querySelectorAll('.rn-textarea, .gm-names').forEach(ta => {
            ta.value = sharedStudentList.join('\n');
            ta.dispatchEvent(new Event('input', { bubbles: true }));
        });
    }

    function celebrate() {
        if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const c = document.createElement('canvas');
        c.width = innerWidth; c.height = innerHeight;
        c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:10050';
        document.body.appendChild(c);
        const ctx = c.getContext('2d');
        const colors = ['#ffd93d', '#ff6b9d', '#4cc9f0', '#7ed957', '#9b5de5', '#ff9f1c'];
        const parts = Array.from({ length: 140 }, (_, i) => ({
            x: innerWidth / 2, y: innerHeight * 0.65,
            vx: (Math.random() - 0.5) * 18, vy: -Math.random() * 17 - 6,
            s: 6 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: colors[i % colors.length]
        }));
        const t0 = performance.now();
        (function frame(t) {
            ctx.clearRect(0, 0, c.width, c.height);
            parts.forEach(p => {
                p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.r += p.vr;
                ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
                ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
            });
            if (t - t0 < 2600) requestAnimationFrame(frame); else c.remove();
        })(t0);
    }

    let toastTimeout;
    function showToast(message) {
        const toast = document.getElementById('boardToast');
        const msgEl = document.getElementById('boardToastMsg');
        msgEl.textContent = message;
        toast.style.opacity = '1';
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.style.opacity = '0';
        }, 2600);
    }

    async function playBeep(freq = 880, duration = 0.22, type = 'sine') {
        const ctx = await getAudioContext();
        if (!ctx) return;
        try {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, ctx.currentTime);
            gain.gain.setValueAtTime(0.16, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.onended = () => {
                try {
                    osc.disconnect();
                    gain.disconnect();
                } catch (err) {}
            };
            osc.start();
            osc.stop(ctx.currentTime + duration);
        } catch (e) {}
    }

    async function playChime() {
        await playBeep(523.25, 0.2, 'sine');
        setTimeout(() => playBeep(659.25, 0.2, 'sine'), 150);
        setTimeout(() => playBeep(783.99, 0.45, 'sine'), 300);
    }

    btnNativeFullscreen.addEventListener('click', () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(() => {
                showToast('Толық экран режиміне өту мүмкін болмады');
            });
        } else {
            document.exitFullscreen().catch(() => {});
        }
    });

    document.addEventListener('fullscreenchange', () => {
        const fsIcon = document.getElementById('fsIcon');
        fsIcon.className = document.fullscreenElement ? 'fas fa-compress text-xs' : 'fas fa-expand text-xs';
    });

    btnLockBoard.addEventListener('click', () => {
        board.classList.toggle('is-locked');
        const locked = board.classList.contains('is-locked');
        const lockIcon = document.getElementById('lockIcon');
        lockIcon.className = locked ? 'fas fa-lock text-xs text-amber-400' : 'fas fa-lock-open text-xs';
        showToast(locked ? 'Тақта бұғатталды' : 'Тақта құлпы ашылды');
    });

    btnToggleDock.addEventListener('click', () => {
        dockWrapper.classList.toggle('dock-hidden');
        const icon = document.getElementById('dockEyeIcon');
        icon.className = dockWrapper.classList.contains('dock-hidden') ? 'fas fa-eye text-xs' : 'fas fa-eye-slash text-xs';
    });

    btnClearBoard.addEventListener('click', () => {
        widgetCleanups.forEach((fn) => { try { fn(); } catch (e) {} });
        widgetCleanups.clear();
        widgetsLayer.innerHTML = '';
        updateDockIndicators();
        showToast('Тақтадағы барлық виджеттер тазартылды');
    });

    function updateDockIndicators() {
        document.querySelectorAll('.dock-btn').forEach(btn => {
            const type = btn.dataset.widget;
            const exists = widgetsLayer.querySelector(`.cs-widget[data-type="${type}"]`);
            btn.classList.toggle('has-active', Boolean(exists));
        });
    }

    function createWidget({ type, title, icon, width = 320, height = 'auto', initialPos = null, contentHTML, onInit }) {
        widgetCounter++;
        const id = `widget-${type}-${widgetCounter}`;
        highestZ++;

        const widgetEl = document.createElement('div');
        widgetEl.className = 'cs-widget';
        widgetEl.id = id;
        widgetEl.dataset.type = type;
        widgetEl.style.zIndex = highestZ;
        widgetEl.style.width = typeof width === 'number' ? `${width}px` : width;
        if (height !== 'auto') {
            widgetEl.style.height = typeof height === 'number' ? `${height}px` : height;
        }

        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const wNum = typeof width === 'number' ? width : 320;
        const offset = (widgetCounter % 6) * 26;

        let startX = initialPos?.x ?? Math.max(16, Math.min(vw - wNum - 16, (vw / 2) - (wNum / 2) + offset));
        if (vw < 700) startX = Math.max(8, Math.min(startX, vw - Math.min(wNum, vw - 16) - 8));
        let startY = initialPos?.y ?? Math.max(58, Math.min(vh - 280, 75 + offset));

        widgetEl.style.left = `${startX}px`;
        widgetEl.style.top = `${startY}px`;

        widgetEl.innerHTML = `
            <div class="cs-widget-header">
                <div class="flex items-center gap-2 text-slate-700 font-bold text-xs tracking-wide truncate pr-2">
                    <i class="${icon} text-blue-600"></i>
                    <span class="truncate">${title}</span>
                </div>
                <div class="flex items-center gap-1 flex-shrink-0">
                    <button class="widget-min-btn w-6 h-6 rounded-lg hover:bg-slate-200/80 text-slate-500 hover:text-slate-800 flex items-center justify-center transition" title="Жинау / Ашу">
                        <i class="fas fa-minus text-[10px]"></i>
                    </button>
                    <button class="widget-center-btn w-6 h-6 rounded-lg hover:bg-blue-100 text-slate-500 hover:text-blue-600 flex items-center justify-center transition" title="Ортаға әкелу">
                        <i class="fas fa-crosshairs text-[10px]"></i>
                    </button>
                    <button class="widget-close-btn w-6 h-6 rounded-lg hover:bg-red-100 text-slate-400 hover:text-red-600 flex items-center justify-center transition" title="Жабу">
                        <i class="fas fa-times text-xs"></i>
                    </button>
                </div>
            </div>
            <div class="cs-widget-body">
                ${contentHTML}
            </div>
            <div class="resize-handle" title="Өлшемін өзгерту"></div>
        `;

        widgetsLayer.appendChild(widgetEl);
        updateDockIndicators();

        const bringToFront = () => {
            highestZ++;
            widgetEl.style.zIndex = highestZ;
        };
        widgetEl.addEventListener('mousedown', bringToFront);
        widgetEl.addEventListener('touchstart', bringToFront, { passive: true });

        widgetEl.querySelector('.widget-min-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            widgetEl.classList.toggle('is-minimized');
        });

        widgetEl.querySelector('.widget-center-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            bringToFront();
            widgetEl.style.left = `${Math.max(12, (window.innerWidth - widgetEl.offsetWidth) / 2)}px`;
            widgetEl.style.top = `${Math.max(56, (window.innerHeight - widgetEl.offsetHeight) / 2 - 20)}px`;
        });

        let cleanupFn = null;
        const runCleanup = () => {
            if (typeof cleanupFn === 'function') {
                try { cleanupFn(); } catch (err) {}
            }
            cleanupFn = null;
            widgetCleanups.delete(runCleanup);
        };
        widgetCleanups.add(runCleanup);
        widgetEl.querySelector('.widget-close-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            runCleanup();
            widgetEl.remove();
            updateDockIndicators();
        });

        const header = widgetEl.querySelector('.cs-widget-header');
        const resizeHandle = widgetEl.querySelector('.resize-handle');

        const trackPointer = (target, e, onMove) => {
            target.setPointerCapture?.(e.pointerId);
            const move = (ev) => onMove(ev.clientX, ev.clientY);
            const stop = () => {
                target.removeEventListener('pointermove', move);
                target.removeEventListener('pointerup', stop);
                target.removeEventListener('pointercancel', stop);
            };
            target.addEventListener('pointermove', move);
            target.addEventListener('pointerup', stop);
            target.addEventListener('pointercancel', stop);
        };

        header.addEventListener('pointerdown', (e) => {
            if (e.target.closest('button') || (e.pointerType === 'mouse' && e.button !== 0)) return;
            bringToFront();
            const sx = e.clientX, sy = e.clientY, left0 = widgetEl.offsetLeft, top0 = widgetEl.offsetTop;
            trackPointer(header, e, (x, y) => {
                const maxLeft = Math.max(0, window.innerWidth - widgetEl.offsetWidth);
                const maxTop = Math.max(0, window.innerHeight - widgetEl.offsetHeight);
                widgetEl.style.left = `${Math.max(0, Math.min(maxLeft, left0 + x - sx))}px`;
                widgetEl.style.top = `${Math.max(0, Math.min(maxTop, top0 + y - sy))}px`;
            });
        });

        resizeHandle.addEventListener('pointerdown', (e) => {
            e.stopPropagation();
            e.preventDefault();
            const sx = e.clientX, sy = e.clientY, w0 = widgetEl.offsetWidth, h0 = widgetEl.offsetHeight;
            trackPointer(resizeHandle, e, (x, y) => {
                widgetEl.style.width = `${Math.max(230, w0 + x - sx)}px`;
                widgetEl.style.height = `${Math.max(140, h0 + y - sy)}px`;
            });
        });

        if (typeof onInit === 'function') {
            cleanupFn = onInit(widgetEl);
        }

        return widgetEl;
    }

    const widgetBuilders = {

        background() {
            const presets = [
                { name: 'Көк мұхит', style: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 48%, #06b6d4 100%)', cls: '' },
                { name: 'Табиғат (Жасыл)', style: 'linear-gradient(135deg, #064e3b 0%, #10b981 55%, #a7f3d0 100%)', cls: '' },
                { name: 'Күн батуы', style: 'linear-gradient(135deg, #7c2d12 0%, #ea580c 50%, #facc15 100%)', cls: '' },
                { name: 'Күлгін ғарыш', style: 'linear-gradient(135deg, #311042 0%, #7e22ce 50%, #ec4899 100%)', cls: '' },
                { name: 'Жасыл бор тақта', style: '#1b4332', cls: 'board-grid-pattern' },
                { name: 'Ақ торкөз дәптер', style: '#f8fafc', cls: 'board-lined-pattern' },
                { name: 'Түнгі режим', style: '#0f172a', cls: 'board-grid-pattern' },
                { name: 'Жылы құм', style: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)', cls: '' }
            ];

            createWidget({
                type: 'background',
                title: 'Тақта фонын таңдау',
                icon: 'fas fa-image',
                width: 340,
                contentHTML: `
                    <div class="grid grid-cols-2 gap-2 mb-3">
                        ${presets.map((p, idx) => `
                            <button data-preset="${idx}" class="bg-preset-btn group relative h-14 rounded-xl overflow-hidden border border-slate-200 shadow-sm hover:ring-2 hover:ring-blue-500 transition text-left p-2 flex items-end"
                                    style="background: ${p.style};">
                                <span class="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-black/55 text-white backdrop-blur-sm">${p.name}</span>
                            </button>
                        `).join('')}
                    </div>
                    <div class="pt-2 border-t border-slate-200 space-y-2">
                        <div class="flex items-center justify-between gap-2">
                            <label class="text-xs font-medium text-slate-600">Өз түсіңіз:</label>
                            <input type="color" class="bg-color-picker w-10 h-7 rounded cursor-pointer border-0" value="#2563eb">
                        </div>
                        <label class="bg-file-btn flex items-center justify-center gap-2 w-full px-2.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer">
                            <i class="fas fa-folder-open"></i> Файлдан сурет таңдау
                            <input type="file" accept="image/*" class="bg-file-input" hidden>
                        </label>
                    </div>
                `,
                onInit(el) {
                    el.querySelectorAll('.bg-preset-btn').forEach(btn => {
                        btn.addEventListener('click', () => {
                            const p = presets[btn.dataset.preset];
                            board.classList.remove('board-grid-pattern', 'board-lined-pattern');
                            board.style.background = '';
                            if (p.cls) { board.style.backgroundColor = p.style; board.classList.add(p.cls); }
                            else board.style.background = p.style;
                            showToast(`Фон өзгертілді: ${p.name}`);
                        });
                    });
                    el.querySelector('.bg-color-picker').addEventListener('input', (e) => {
                        board.classList.remove('board-grid-pattern', 'board-lined-pattern');
                        board.style.background = e.target.value;
                    });
                    el.querySelector('.bg-file-input').addEventListener('change', (e) => {
                        const file = e.target.files && e.target.files[0];
                        e.target.value = '';
                        if (!file) return;
                        if (!/^image\//.test(file.type)) { showToast('Тек сурет файлын таңдаңыз'); return; }
                        const reader = new FileReader();
                        reader.onerror = () => showToast('Файлды оқу мүмкін болмады');
                        reader.onload = () => {
                            const img = new Image();
                            img.onerror = () => showToast('Суретті ашу мүмкін болмады');
                            img.onload = () => {
                                const k = Math.min(1, 1920 / Math.max(img.width, img.height));
                                const c = document.createElement('canvas');
                                c.width = Math.max(1, Math.round(img.width * k));
                                c.height = Math.max(1, Math.round(img.height * k));
                                c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
                                const url = c.toDataURL('image/jpeg', 0.82);
                                board.classList.remove('board-grid-pattern', 'board-lined-pattern');
                                board.style.background = `url("${url}") center / cover no-repeat`;
                                showToast('Сурет фоны орнатылды');
                            };
                            img.src = reader.result;
                        };
                        reader.readAsDataURL(file);
                    });
                }
            });
        },

        randomName() {
            createWidget({
                type: 'randomName',
                title: 'Кездейсоқ оқушы',
                icon: 'fas fa-random',
                width: 330,
                contentHTML: `
                    <div class="text-center p-4 mb-3 rounded-xl bg-gradient-to-br from-amber-50 to-orange-100 border border-amber-200">
                        <div class="text-[11px] uppercase tracking-wider text-amber-700 font-bold mb-1">Таңдалған оқушы</div>
                        <div class="rn-result text-xl font-extrabold text-slate-800 min-h-[32px] flex items-center justify-center">
                            Бастау үшін басыңыз
                        </div>
                    </div>
                    <div class="flex gap-2 mb-3">
                        <button class="rn-pick-btn flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm shadow transition">
                            <i class="fas fa-magic mr-1"></i> Таңдау
                        </button>
                        <button class="rn-toggle-list px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition">
                            <i class="fas fa-edit"></i> Тізім
                        </button>
                    </div>
                    <label class="rn-check">
                        <input type="checkbox" class="rn-no-repeat" checked>
                        <span>Таңдалған оқушыны қайталамау</span>
                    </label>
                    <div class="rn-list-box hidden mt-2 pt-2 border-t border-slate-200">
                        <textarea class="rn-textarea w-full h-28 p-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500" placeholder="Әр жолға бір оқушының атын жазыңыз...">${sharedStudentList.join('\n')}</textarea>
                        <div class="flex justify-between items-center mt-1">
                            <span class="rn-count text-[11px] text-slate-500">Барлығы: ${sharedStudentList.length}</span>
                            <button class="rn-reset-picked text-[11px] text-blue-600 hover:underline font-medium">Тізімді қалпына келтіру</button>
                        </div>
                    </div>
                `,
                onInit(el) {
                    const resultEl = el.querySelector('.rn-result');
                    const pickBtn = el.querySelector('.rn-pick-btn');
                    const toggleBtn = el.querySelector('.rn-toggle-list');
                    const listBox = el.querySelector('.rn-list-box');
                    const textarea = el.querySelector('.rn-textarea');
                    const noRepeatCb = el.querySelector('.rn-no-repeat');
                    const countEl = el.querySelector('.rn-count');
                    let pickedSet = new Set();

                    const getNames = () => textarea.value.split('\n').map(s => s.trim()).filter(Boolean);

                    textarea.addEventListener('input', () => {
                        const updated = getNames();
                        saveStudentList(updated);
                        countEl.textContent = `Барлығы: ${updated.length}`;
                    });

                    toggleBtn.addEventListener('click', () => listBox.classList.toggle('hidden'));

                    el.querySelector('.rn-reset-picked').addEventListener('click', () => {
                        pickedSet.clear();
                        showToast('Барлық оқушылар қайтадан тізімге қосылды');
                    });

                    pickBtn.addEventListener('click', () => {
                        const allNames = getNames();
                        if (allNames.length === 0) {
                            showToast('Алдымен оқушылар тізімін енгізіңіз!');
                            listBox.classList.remove('hidden');
                            return;
                        }
                        let pool = noRepeatCb.checked ? allNames.filter(n => !pickedSet.has(n)) : allNames;
                        if (pool.length === 0) {
                            pickedSet.clear();
                            pool = allNames;
                            showToast('Барлық оқушылар таңдалып бітті! Тізім жаңартылды.');
                        }

                        pickBtn.disabled = true;
                        let ticks = 0;
                        const interval = setInterval(() => {
                            resultEl.textContent = allNames[Math.floor(Math.random() * allNames.length)];
                            playBeep(440 + ticks * 25, 0.04);
                            ticks++;
                            if (ticks > 14) {
                                clearInterval(interval);
                                const winner = pool[Math.floor(Math.random() * pool.length)];
                                resultEl.innerHTML = `<span class="text-amber-600"><i class="fas fa-trophy mr-1"></i>${esc(winner)}</span>`;
                                pickedSet.add(winner);
                                playChime();
                                celebrate();
                                pickBtn.disabled = false;
                            }
                        }, 65);
                    });
                }
            });
        },

        dice() {
            const pipCells = [[5], [1, 9], [1, 5, 9], [1, 3, 7, 9], [1, 3, 5, 7, 9], [1, 3, 4, 6, 7, 9]];
            const faceTurn = [[0, 0], [0, -90], [-90, 0], [90, 0], [0, 90], [0, 180]];
            const dieSlot = (inner) => `<div class="die3d-slot"><div class="die3d-shadow"></div><div class="die3d-wrap">${inner}</div></div>`;
            const dieBody = () => `<div class="die3d">${[0, 1, 2, 3, 4, 5].map(dieFace).join('')}<i class="die3d-core c1"></i><i class="die3d-core c2"></i><i class="die3d-core c3"></i></div>`;
            const dieFace = (v) => `<div class="die3d-face" data-v="${v + 1}">${Array.from({ length: 9 }, (_, c) => pipCells[v].includes(c + 1) ? '<b class="pip"></b>' : '<b></b>').join('')}</div>`;

            createWidget({
                type: 'dice',
                title: 'Ойын сүйектері',
                icon: 'fas fa-dice',
                width: 290,
                contentHTML: `
                    <div class="flex justify-center gap-1.5 mb-3">
                        <button data-count="1" class="dice-count-btn px-3 py-1 rounded-lg text-xs font-bold bg-rose-600 text-white">1 сүйек</button>
                        <button data-count="2" class="dice-count-btn px-3 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-700">2 сүйек</button>
                        <button data-count="3" class="dice-count-btn px-3 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-700">3 сүйек</button>
                    </div>
                    <div class="dice-stage flex items-center justify-center gap-4 py-5 bg-slate-50 rounded-xl border border-slate-200 mb-3">
                        ${dieSlot(dieBody()).replace('class="die3d"', 'class="die3d" style="transform: rotateX(-24deg) rotateY(32deg);"')}
                    </div>
                    <div class="flex items-center justify-between">
                        <span class="text-xs font-bold text-slate-600">Қосындысы: <span class="dice-sum text-base text-rose-600">5</span></span>
                        <button class="dice-roll-btn px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow transition">
                            <i class="fas fa-sync-alt mr-1"></i> Лақтыру
                        </button>
                    </div>
                `,
                onInit(el) {
                    let count = 1;
                    const stage = el.querySelector('.dice-stage');
                    const sumEl = el.querySelector('.dice-sum');
                    const countBtns = el.querySelectorAll('.dice-count-btn');

                    const renderDice = (animate = false) => {
                        let sum = 0;
                        stage.innerHTML = '';
                        for (let i = 0; i < count; i++) {
                            const val = Math.floor(Math.random() * 6);
                            sum += (val + 1);
                            const slot = document.createElement('div');
                            slot.className = 'die3d-slot';
                            slot.innerHTML = `<div class="die3d-shadow"></div><div class="die3d-wrap">${dieBody()}</div>`;
                            stage.appendChild(slot);
                            const wrap = slot.querySelector('.die3d-wrap');
                            const die = wrap.firstElementChild;
                            const [rx, ry] = faceTurn[val];
                            if (animate) {
                                const spins = () => 360 * (1 + Math.floor(Math.random() * 2));
                                die.style.transform = `rotateX(${Math.floor(Math.random() * 360)}deg) rotateY(${Math.floor(Math.random() * 360)}deg)`;
                                void die.offsetWidth;
                                die.style.transition = `transform ${0.9 + i * 0.14}s cubic-bezier(.18,.75,.25,1)`;
                                die.style.transform = `rotateX(${rx - 22 + spins()}deg) rotateY(${ry + 28 + spins()}deg)`;
                                slot.style.animationDelay = wrap.style.animationDelay = `${i * 70}ms`;
                                slot.classList.add('die3d-toss');
                            } else {
                                die.style.transform = `rotateX(${rx - 22}deg) rotateY(${ry + 28}deg)`;
                            }
                        }
                        sumEl.textContent = sum;
                    };

                    countBtns.forEach(btn => {
                        btn.addEventListener('click', () => {
                            count = parseInt(btn.dataset.count, 10);
                            countBtns.forEach(b => {
                                b.className = b === btn
                                    ? 'dice-count-btn px-3 py-1 rounded-lg text-xs font-bold bg-rose-600 text-white'
                                    : 'dice-count-btn px-3 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-700';
                            });
                            renderDice(true);
                            playBeep(520, 0.08);
                        });
                    });

                    el.querySelector('.dice-roll-btn').addEventListener('click', () => {
                        renderDice(true);
                        playBeep(600, 0.1, 'triangle');
                    });
                }
            });
        },

        soundLevel() {
            createWidget({
                type: 'soundLevel',
                title: 'Дыбыс деңгейі (Шу өлшегіш)',
                icon: 'fas fa-volume-up',
                width: 320,
                contentHTML: `
                    <div class="flex items-end justify-center gap-1.5 h-24 p-3 rounded-xl bg-slate-900 mb-3 overflow-hidden">
                        ${Array.from({ length: 14 }).map(() => `<div class="sound-bar w-3 bg-emerald-400 rounded-t transition-all duration-100" style="height: 20%;"></div>`).join('')}
                    </div>
                    <div class="flex items-center justify-between text-xs mb-2">
                        <span class="font-semibold text-slate-700">Күйі: <span class="sound-status text-emerald-600 font-bold">Тыныштық</span></span>
                        <button class="sound-mic-btn px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 font-semibold hover:bg-blue-100 transition">
                            <i class="fas fa-microphone mr-1"></i> Микрофонды қосу
                        </button>
                    </div>
                    <div>
                        <div class="flex justify-between text-[11px] text-slate-500 mb-1">
                            <span>Сезімталдық шегі</span>
                            <span class="sound-sens-val">65%</span>
                        </div>
                        <input type="range" class="sound-sens w-full accent-emerald-600" min="20" max="100" value="65">
                    </div>
                `,
                onInit(el) {
                    const bars = el.querySelectorAll('.sound-bar');
                    const statusEl = el.querySelector('.sound-status');
                    const sensInput = el.querySelector('.sound-sens');
                    const sensVal = el.querySelector('.sound-sens-val');
                    const micBtn = el.querySelector('.sound-mic-btn');
                    let useRealMic = false;
                    let analyser, dataArray, audioStream;
                    let lastAlertTime = 0;

                    sensInput.addEventListener('input', () => {
                        sensVal.textContent = `${sensInput.value}%`;
                    });

                    micBtn.addEventListener('click', async () => {
                        if (useRealMic) return;
                        try {
                            audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
                            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                            const source = audioCtx.createMediaStreamSource(audioStream);
                            analyser = audioCtx.createAnalyser();
                            analyser.fftSize = 64;
                            source.connect(analyser);
                            dataArray = new Uint8Array(analyser.frequencyBinCount);
                            useRealMic = true;
                            micBtn.innerHTML = '<i class="fas fa-check-circle text-emerald-600 mr-1"></i> Микрофон белсенді';
                            showToast('Нақты микрофон қосылды');
                        } catch (err) {
                            showToast('Микрофонға рұқсат берілмеді, демо режим қосулы');
                        }
                    });

                    const timer = setInterval(() => {
                        let avgLevel = 25;
                        if (useRealMic && analyser) {
                            analyser.getByteFrequencyData(dataArray);
                            const sum = dataArray.reduce((a, b) => a + b, 0);
                            avgLevel = Math.min(100, (sum / dataArray.length) * 0.9);
                        } else {
                            avgLevel = 15 + Math.random() * 35;
                        }

                        const threshold = parseInt(sensInput.value, 10);
                        bars.forEach((bar, i) => {
                            const variance = Math.sin(Date.now() / 180 + i) * 14;
                            const h = Math.max(8, Math.min(100, avgLevel + variance));
                            bar.style.height = `${h}%`;
                            if (h > threshold) {
                                bar.className = 'sound-bar w-3 bg-rose-500 rounded-t transition-all duration-100';
                            } else if (h > threshold * 0.7) {
                                bar.className = 'sound-bar w-3 bg-amber-400 rounded-t transition-all duration-100';
                            } else {
                                bar.className = 'sound-bar w-3 bg-emerald-400 rounded-t transition-all duration-100';
                            }
                        });

                        if (avgLevel > threshold) {
                            statusEl.textContent = 'Тым қатты шу!';
                            statusEl.className = 'sound-status text-rose-600 font-bold';
                            if (useRealMic && Date.now() - lastAlertTime > 3000) {
                                lastAlertTime = Date.now();
                                playBeep(380, 0.25, 'triangle');
                            }
                        } else {
                            statusEl.textContent = 'Қалыпты деңгей';
                            statusEl.className = 'sound-status text-emerald-600 font-bold';
                        }
                    }, 130);

                    return () => {
                        clearInterval(timer);
                        if (audioStream) audioStream.getTracks().forEach(t => t.stop());
                    };
                }
            });
        },

        drawing() {
            createWidget({
                type: 'drawing',
                title: 'Сурет салу тақтасы',
                icon: 'fas fa-paint-brush',
                width: 460,
                height: 370,
                contentHTML: `
                    <div class="flex flex-col h-full">
                        <div class="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-200">
                            <div class="flex items-center gap-1.5">
                                ${['#0f172a', '#ef4444', '#2563eb', '#16a34a', '#eab308', '#9333ea'].map(c => `
                                    <button data-color="${c}" class="draw-color w-6 h-6 rounded-full border-2 border-white shadow-sm transition hover:scale-110" style="background:${c};"></button>
                                `).join('')}
                                <button data-color="#ffffff" class="draw-color px-2 py-0.5 rounded bg-slate-100 border border-slate-300 text-[11px] font-semibold text-slate-700" title="Өшіргіш">
                                    <i class="fas fa-eraser"></i>
                                </button>
                            </div>
                            <div class="flex items-center gap-2">
                                <input type="range" class="draw-size w-16 accent-purple-600" min="2" max="24" value="4">
                                <button class="draw-clear px-2.5 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-xs font-semibold">
                                    Тазарту
                                </button>
                            </div>
                        </div>
                        <div class="flex-1 bg-white rounded-xl border border-slate-300 overflow-hidden relative">
                            <canvas class="draw-canvas w-full h-full block cursor-crosshair touch-none"></canvas>
                        </div>
                    </div>
                `,
                onInit(el) {
                    const canvas = el.querySelector('.draw-canvas');
                    const container = canvas.parentElement;
                    const ctx = canvas.getContext('2d', { willReadFrequently: true });
                    let strokeColor = '#0f172a';
                    let lineWidth = 4;
                    let painting = false;
                    let isInitialized = false;

                    const syncCanvasSize = () => {
                        const rect = container.getBoundingClientRect();
                        const cssW = Math.round(rect.width);
                        const cssH = Math.round(rect.height);
                        if (cssW <= 0 || cssH <= 0) return;

                        const dpr = window.devicePixelRatio || 1;
                        const targetW = Math.round(cssW * dpr);
                        const targetH = Math.round(cssH * dpr);

                        if (canvas.width === targetW && canvas.height === targetH && isInitialized) {
                            return;
                        }

                        let backupCanvas = null;
                        let oldCssW = 0;
                        let oldCssH = 0;

                        if (isInitialized && canvas.width > 0 && canvas.height > 0) {
                            backupCanvas = document.createElement('canvas');
                            backupCanvas.width = canvas.width;
                            backupCanvas.height = canvas.height;
                            oldCssW = canvas.width / dpr;
                            oldCssH = canvas.height / dpr;
                            backupCanvas.getContext('2d').drawImage(canvas, 0, 0);
                        }

                        canvas.width = targetW;
                        canvas.height = targetH;

                        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                        ctx.fillStyle = '#ffffff';
                        ctx.fillRect(0, 0, cssW, cssH);

                        if (backupCanvas) {
                            ctx.drawImage(backupCanvas, 0, 0, oldCssW, oldCssH);
                        }

                        isInitialized = true;
                    };

                    const resizeObserver = new ResizeObserver(() => {
                        syncCanvasSize();
                    });
                    resizeObserver.observe(container);
                    requestAnimationFrame(syncCanvasSize);

                    const getPos = (e) => {
                        const rect = canvas.getBoundingClientRect();
                        return {
                            x: e.clientX - rect.left,
                            y: e.clientY - rect.top
                        };
                    };

                    const startDraw = (e) => {
                        if (e.button !== undefined && e.button !== 0) return;
                        syncCanvasSize();
                        painting = true;
                        canvas.setPointerCapture(e.pointerId);
                        const { x, y } = getPos(e);
                        ctx.beginPath();
                        ctx.moveTo(x, y);
                        ctx.lineWidth = strokeColor === '#ffffff' ? lineWidth * 3 : lineWidth;
                        ctx.lineCap = 'round';
                        ctx.lineJoin = 'round';
                        ctx.strokeStyle = strokeColor;
                        ctx.lineTo(x + 0.1, y + 0.1);
                        ctx.stroke();
                    };

                    const draw = (e) => {
                        if (!painting) return;
                        const { x, y } = getPos(e);
                        ctx.lineWidth = strokeColor === '#ffffff' ? lineWidth * 3 : lineWidth;
                        ctx.lineCap = 'round';
                        ctx.lineJoin = 'round';
                        ctx.strokeStyle = strokeColor;
                        ctx.lineTo(x, y);
                        ctx.stroke();
                    };

                    const endDraw = (e) => {
                        if (!painting) return;
                        painting = false;
                        if (e && canvas.hasPointerCapture(e.pointerId)) {
                            canvas.releasePointerCapture(e.pointerId);
                        }
                    };

                    canvas.addEventListener('pointerdown', startDraw);
                    canvas.addEventListener('pointermove', draw);
                    canvas.addEventListener('pointerup', endDraw);
                    canvas.addEventListener('pointercancel', endDraw);

                    el.querySelectorAll('.draw-color').forEach(btn => {
                        btn.addEventListener('click', () => { strokeColor = btn.dataset.color; });
                    });

                    el.querySelector('.draw-size').addEventListener('input', (e) => {
                        lineWidth = parseInt(e.target.value, 10);
                    });

                    el.querySelector('.draw-clear').addEventListener('click', () => {
                        const rect = container.getBoundingClientRect();
                        ctx.fillStyle = '#ffffff';
                        ctx.fillRect(0, 0, rect.width, rect.height);
                    });

                    return () => {
                        resizeObserver.disconnect();
                    };
                }
            });
        },

        text(initialPos = null) {
            createWidget({
                type: 'text',
                title: 'Сабақ тапсырмасы / Мәтін',
                icon: 'fas fa-align-left',
                width: 390,
                height: 270,
                initialPos,
                contentHTML: `
                    <div class="flex flex-col h-full">
                        <div class="flex flex-wrap items-center gap-1 pb-2 mb-2 border-b border-slate-200">
                            <button data-cmd="bold" class="txt-cmd w-7 h-7 rounded hover:bg-slate-200 font-bold text-xs">B</button>
                            <button data-cmd="italic" class="txt-cmd w-7 h-7 rounded hover:bg-slate-200 italic text-xs">I</button>
                            <button data-cmd="underline" class="txt-cmd w-7 h-7 rounded hover:bg-slate-200 underline text-xs">U</button>
                            <button data-cmd="justifyLeft" class="txt-cmd w-7 h-7 rounded hover:bg-slate-200 text-xs"><i class="fas fa-align-left"></i></button>
                            <button data-cmd="justifyCenter" class="txt-cmd w-7 h-7 rounded hover:bg-slate-200 text-xs"><i class="fas fa-align-center"></i></button>
                            <button data-cmd="insertUnorderedList" class="txt-cmd w-7 h-7 rounded hover:bg-slate-200 text-xs"><i class="fas fa-list-ul"></i></button>
                            <div class="ml-auto flex items-center gap-1">
                                <button class="txt-font-dec px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-xs font-bold">A-</button>
                                <button class="txt-font-inc px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-xs font-bold">A+</button>
                            </div>
                        </div>
                        <div contenteditable="true" class="txt-editor flex-1 p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 focus:outline-none text-slate-800 leading-relaxed overflow-y-auto" style="font-size: 16px;">
                            <b>Қош келдіңіздер! Бүгінгі сабақтың жоспары:</b><br>
                            1. Жаңа тақырыпты меңгеру;<br>
                            2. Топтық тапсырманы орындау;<br>
                            3. Сабақ соңында кері байланыс беру.
                        </div>
                    </div>
                `,
                onInit(el) {
                    const editor = el.querySelector('.txt-editor');
                    let fontSize = 16;

                    el.querySelectorAll('.txt-cmd').forEach(btn => {
                        btn.addEventListener('click', () => {
                            document.execCommand(btn.dataset.cmd, false, null);
                            editor.focus();
                        });
                    });

                    el.querySelector('.txt-font-inc').addEventListener('click', () => {
                        fontSize = Math.min(40, fontSize + 2);
                        editor.style.fontSize = `${fontSize}px`;
                    });

                    el.querySelector('.txt-font-dec').addEventListener('click', () => {
                        fontSize = Math.max(12, fontSize - 2);
                        editor.style.fontSize = `${fontSize}px`;
                    });
                }
            });
        },

        workSymbols() {
            const modes = [
                { title: 'Тыныштық', desc: 'Әркім өз бетінше үнсіз жұмыс істейді', icon: 'fa-volume-mute', main: '#f43f5e', soft: '#fff1f2', line: '#fecdd3' },
                { title: 'Сыбырласу', desc: 'Өте ақырын дауыспен сөйлесуге болады', icon: 'fa-comment-dots', main: '#f59e0b', soft: '#fffbeb', line: '#fde68a' },
                { title: 'Жұптық жұмыс', desc: 'Көршіңмен ақылдасып орында', icon: 'fa-user-friends', main: '#0ea5e9', soft: '#f0f9ff', line: '#bae6fd' },
                { title: 'Топтық жұмыс', desc: 'Топ мүшелерімен бірге талқылаңыз', icon: 'fa-users', main: '#10b981', soft: '#ecfdf5', line: '#a7f3d0' }
            ];
            const view = m => `
                <div class="ws-badge w-16 h-16 mx-auto rounded-full text-white flex items-center justify-center text-2xl shadow-md mb-2" style="background:${m.main}">
                    <i class="fas ${m.icon}" style="color:#fff"></i>
                </div>
                <div class="text-lg font-extrabold text-slate-800">${m.title}</div>
                <div class="text-xs text-slate-600 mt-1">${m.desc}</div>
            `;

            createWidget({
                type: 'workSymbols',
                title: 'Жұмыс тәртібі',
                icon: 'fas fa-users',
                width: 310,
                contentHTML: `
                    <div class="ws-display text-center p-4 rounded-xl mb-3 transition-all" style="background:${modes[3].soft};border:1px solid ${modes[3].line}">${view(modes[3])}</div>
                    <div class="grid grid-cols-2 gap-1.5">
                        ${modes.map((m, i) => `
                            <button data-idx="${i}" class="ws-btn py-2 px-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition">
                                <i class="fas ${m.icon}" style="color:${m.main}"></i>
                                <span>${m.title}</span>
                            </button>
                        `).join('')}
                    </div>
                `,
                onInit(el) {
                    const display = el.querySelector('.ws-display');
                    el.querySelectorAll('.ws-btn').forEach(btn => {
                        btn.addEventListener('click', () => {
                            const m = modes[btn.dataset.idx];
                            display.style.background = m.soft;
                            display.style.border = `1px solid ${m.line}`;
                            display.innerHTML = view(m);
                            playBeep(660, 0.12);
                        });
                    });
                }
            });
        },

        trafficLight(initialPos = null) {
            createWidget({
                type: 'trafficLight',
                title: 'Бағдаршам',
                icon: 'fas fa-traffic-light',
                width: 240,
                initialPos,
                contentHTML: `
                    <div class="flex flex-col items-center">
                        <div class="bg-slate-900 p-4 rounded-3xl flex flex-col gap-3 shadow-inner border-4 border-slate-800">
                            <button data-light="red" class="tl-bulb w-16 h-16 rounded-full bg-red-950 border-2 border-red-900 transition-all duration-200"></button>
                            <button data-light="yellow" class="tl-bulb w-16 h-16 rounded-full bg-amber-950 border-2 border-amber-900 transition-all duration-200"></button>
                            <button data-light="green" class="tl-bulb w-16 h-16 rounded-full bg-emerald-500 shadow-[0_0_25px_#10b981] border-2 border-emerald-300 transition-all duration-200"></button>
                        </div>
                        <div class="tl-label mt-3 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 text-center">
                            Жұмыс істеуге болады
                        </div>
                    </div>
                `,
                onInit(el) {
                    const bulbs = el.querySelectorAll('.tl-bulb');
                    const label = el.querySelector('.tl-label');
                    const states = {
                        red: {
                            text: 'Тоқта! Назар аударыңыз',
                            cls: 'tl-label mt-3 text-xs font-bold text-red-700 bg-red-50 px-3 py-1 rounded-full border border-red-200 text-center',
                            active: 'bg-red-500 shadow-[0_0_25px_#ef4444] border-red-300'
                        },
                        yellow: {
                            text: 'Дайындалыңыз / Аяқтауға аз қалды',
                            cls: 'tl-label mt-3 text-xs font-bold text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200 text-center',
                            active: 'bg-amber-400 shadow-[0_0_25px_#f59e0b] border-amber-200'
                        },
                        green: {
                            text: 'Жұмыс істеуге болады',
                            cls: 'tl-label mt-3 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 text-center',
                            active: 'bg-emerald-500 shadow-[0_0_25px_#10b981] border-emerald-300'
                        }
                    };

                    bulbs.forEach(b => {
                        b.addEventListener('click', () => {
                            const color = b.dataset.light;
                            bulbs.forEach(item => {
                                const c = item.dataset.light;
                                if (c === 'red') item.className = 'tl-bulb w-16 h-16 rounded-full bg-red-950 border-2 border-red-900 transition-all duration-200';
                                if (c === 'yellow') item.className = 'tl-bulb w-16 h-16 rounded-full bg-amber-950 border-2 border-amber-900 transition-all duration-200';
                                if (c === 'green') item.className = 'tl-bulb w-16 h-16 rounded-full bg-emerald-950 border-2 border-emerald-900 transition-all duration-200';
                            });
                            b.className = `tl-bulb w-16 h-16 rounded-full ${states[color].active} transition-all duration-200`;
                            label.textContent = states[color].text;
                            label.className = states[color].cls;
                            playBeep(color === 'red' ? 330 : color === 'yellow' ? 440 : 587, 0.14);
                        });
                    });
                }
            });
        },

        timer() {
            createWidget({
                type: 'timer',
                title: 'Таймер',
                icon: 'fas fa-hourglass-half',
                width: 310,
                contentHTML: `
                    <div class="text-center">
                        <div class="tm-display mono-digits text-4xl font-extrabold text-slate-800 py-3 px-4 rounded-2xl bg-slate-100 border border-slate-200 mb-3">
                            05:00
                        </div>
                        <div class="w-full h-2 bg-slate-200 rounded-full overflow-hidden mb-3">
                            <div class="tm-progress h-full bg-orange-500 transition-all duration-300" style="width: 100%;"></div>
                        </div>
                        <div class="flex justify-center gap-1.5 mb-2.5">
                            <button data-sec="60" class="tm-preset px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-orange-100 text-xs font-semibold text-slate-700">1 мин</button>
                            <button data-sec="180" class="tm-preset px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-orange-100 text-xs font-semibold text-slate-700">3 мин</button>
                            <button data-sec="300" class="tm-preset px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-orange-100 text-xs font-semibold text-slate-700">5 мин</button>
                            <button data-sec="600" class="tm-preset px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-orange-100 text-xs font-semibold text-slate-700">10 мин</button>
                        </div>
                        <div class="flex items-center justify-center gap-1.5 mb-3 text-xs">
                            <input type="number" class="tm-custom-min w-14 px-2 py-1 text-center rounded-lg border border-slate-300 font-bold" min="0" max="99" value="5" title="Минут">
                            <span class="font-bold">:</span>
                            <input type="number" class="tm-custom-sec w-14 px-2 py-1 text-center rounded-lg border border-slate-300 font-bold" min="0" max="59" value="0" title="Секунд">
                            <button class="tm-set-custom px-2.5 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold">Қою</button>
                        </div>
                        <div class="flex items-center justify-center gap-2">
                            <button class="tm-start flex-1 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold shadow transition">
                                <i class="fas fa-play mr-1"></i> Бастау
                            </button>
                            <button class="tm-reset px-3 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold transition" title="Қайта қою">
                                <i class="fas fa-redo"></i>
                            </button>
                        </div>
                    </div>
                `,
                onInit(el) {
                    let totalSeconds = 300;
                    let remaining = 300;
                    let intervalId = null;

                    const display = el.querySelector('.tm-display');
                    const progress = el.querySelector('.tm-progress');
                    const startBtn = el.querySelector('.tm-start');

                    const formatTime = (sec) => {
                        const m = String(Math.floor(sec / 60)).padStart(2, '0');
                        const s = String(sec % 60).padStart(2, '0');
                        return `${m}:${s}`;
                    };

                    const updateUI = () => {
                        display.textContent = formatTime(remaining);
                        const pct = totalSeconds > 0 ? (remaining / totalSeconds) * 100 : 0;
                        progress.style.width = `${pct}%`;
                    };

                    const stopTimer = () => {
                        clearInterval(intervalId);
                        intervalId = null;
                        startBtn.innerHTML = '<i class="fas fa-play mr-1"></i> Бастау';
                        startBtn.className = 'tm-start flex-1 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold shadow transition';
                    };

                    startBtn.addEventListener('click', () => {
                        if (intervalId) {
                            stopTimer();
                        } else {
                            if (remaining <= 0) remaining = totalSeconds;
                            startBtn.innerHTML = '<i class="fas fa-pause mr-1"></i> Кідірту';
                            startBtn.className = 'tm-start flex-1 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow transition';
                            intervalId = setInterval(() => {
                                remaining--;
                                updateUI();
                                if (remaining <= 0) {
                                    stopTimer();
                                    playChime();
                                    showToast('Таймер уақыты аяқталды!');
                            celebrate();
                                }
                            }, 1000);
                        }
                    });

                    el.querySelector('.tm-reset').addEventListener('click', () => {
                        stopTimer();
                        remaining = totalSeconds;
                        updateUI();
                    });

                    el.querySelectorAll('.tm-preset').forEach(btn => {
                        btn.addEventListener('click', () => {
                            stopTimer();
                            totalSeconds = parseInt(btn.dataset.sec, 10);
                            remaining = totalSeconds;
                            updateUI();
                        });
                    });

                    el.querySelector('.tm-set-custom').addEventListener('click', () => {
                        stopTimer();
                        const m = Math.max(0, parseInt(el.querySelector('.tm-custom-min').value, 10) || 0);
                        const s = Math.max(0, Math.min(59, parseInt(el.querySelector('.tm-custom-sec').value, 10) || 0));
                        totalSeconds = Math.max(1, m * 60 + s);
                        remaining = totalSeconds;
                        updateUI();
                    });

                    return () => clearInterval(intervalId);
                }
            });
        },

        stopwatch() {
            createWidget({
                type: 'stopwatch',
                title: 'Секундомер',
                icon: 'fas fa-stopwatch',
                width: 290,
                contentHTML: `
                    <div class="text-center">
                        <div class="sw-display mono-digits text-3xl font-extrabold text-slate-800 py-3 px-3 rounded-2xl bg-cyan-50 border border-cyan-200 mb-3">
                            00:00.0
                        </div>
                        <div class="flex items-center justify-center gap-2 mb-2">
                            <button class="sw-start flex-1 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold shadow">
                                <i class="fas fa-play mr-1"></i> Бастау
                            </button>
                            <button class="sw-lap px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">
                                Айналым
                            </button>
                            <button class="sw-reset px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">
                                <i class="fas fa-redo"></i>
                            </button>
                        </div>
                        <div class="sw-laps max-h-24 overflow-y-auto text-left text-xs space-y-1"></div>
                    </div>
                `,
                onInit(el) {
                    let elapsedMs = 0;
                    let interval = null;
                    let lapNum = 0;
                    const display = el.querySelector('.sw-display');
                    const startBtn = el.querySelector('.sw-start');
                    const lapsBox = el.querySelector('.sw-laps');

                    const formatSw = (ms) => {
                        const totalSec = Math.floor(ms / 1000);
                        const m = String(Math.floor(totalSec / 60)).padStart(2, '0');
                        const s = String(totalSec % 60).padStart(2, '0');
                        const tenths = Math.floor((ms % 1000) / 100);
                        return `${m}:${s}.${tenths}`;
                    };

                    startBtn.addEventListener('click', () => {
                        if (interval) {
                            clearInterval(interval);
                            interval = null;
                            startBtn.innerHTML = '<i class="fas fa-play mr-1"></i> Жалғастыру';
                        } else {
                            const startTime = Date.now() - elapsedMs;
                            startBtn.innerHTML = '<i class="fas fa-pause mr-1"></i> Тоқтату';
                            interval = setInterval(() => {
                                elapsedMs = Date.now() - startTime;
                                display.textContent = formatSw(elapsedMs);
                            }, 100);
                        }
                    });

                    el.querySelector('.sw-lap').addEventListener('click', () => {
                        if (elapsedMs === 0) return;
                        lapNum++;
                        const row = document.createElement('div');
                        row.className = 'flex justify-between px-2 py-1 rounded bg-slate-50 border border-slate-100 mono-digits text-[11px]';
                        row.innerHTML = `<span class="text-slate-500">#${lapNum}</span><span class="font-bold text-slate-700">${formatSw(elapsedMs)}</span>`;
                        lapsBox.prepend(row);
                    });

                    el.querySelector('.sw-reset').addEventListener('click', () => {
                        clearInterval(interval);
                        interval = null;
                        elapsedMs = 0;
                        lapNum = 0;
                        display.textContent = '00:00.0';
                        lapsBox.innerHTML = '';
                        startBtn.innerHTML = '<i class="fas fa-play mr-1"></i> Бастау';
                    });

                    return () => clearInterval(interval);
                }
            });
        },

        clock(initialPos = null) {
            const monthsKk = ['Қаңтар', 'Ақпан', 'Наурыз', 'Сәуір', 'Мамыр', 'Маусым', 'Шілде', 'Тамыз', 'Қыркүйек', 'Қазан', 'Қараша', 'Желтоқсан'];
            const daysKk = ['Жексенбі', 'Дүйсенбі', 'Сейсенбі', 'Сәрсенбі', 'Бейсенбі', 'Жұма', 'Сенбі'];

            createWidget({
                type: 'clock',
                title: 'Сағат',
                icon: 'fas fa-clock',
                width: 280,
                initialPos,
                contentHTML: `
                    <div class="text-center py-2">
                        <div class="clk-time mono-digits text-4xl font-extrabold text-indigo-950 tracking-tight">00:00:00</div>
                        <div class="clk-date text-xs font-semibold text-indigo-600 mt-1.5 bg-indigo-50 inline-block px-3 py-1 rounded-full">
                            Жүктелуде...
                        </div>
                    </div>
                `,
                onInit(el) {
                    const timeEl = el.querySelector('.clk-time');
                    const dateEl = el.querySelector('.clk-date');

                    const updateClock = () => {
                        const now = new Date();
                        const hh = String(now.getHours()).padStart(2, '0');
                        const mm = String(now.getMinutes()).padStart(2, '0');
                        const ss = String(now.getSeconds()).padStart(2, '0');
                        timeEl.textContent = `${hh}:${mm}:${ss}`;
                        dateEl.textContent = `${daysKk[now.getDay()]}, ${now.getDate()} ${monthsKk[now.getMonth()]} ${now.getFullYear()}`;
                    };

                    updateClock();
                    const timer = setInterval(updateClock, 1000);
                    return () => clearInterval(timer);
                }
            });
        },

        calendar() {
            const monthsKk = ['Қаңтар', 'Ақпан', 'Наурыз', 'Сәуір', 'Мамыр', 'Маусым', 'Шілде', 'Тамыз', 'Қыркүйек', 'Қазан', 'Қараша', 'Желтоқсан'];
            const weekDaysKk = ['Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб', 'Жк'];

            createWidget({
                type: 'calendar',
                title: 'Күнтізбе',
                icon: 'fas fa-calendar-alt',
                width: 310,
                contentHTML: `
                    <div>
                        <div class="flex items-center justify-between mb-2.5">
                            <button class="cal-prev w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"><i class="fas fa-chevron-left"></i></button>
                            <div class="cal-title text-sm font-extrabold text-slate-800"></div>
                            <button class="cal-next w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"><i class="fas fa-chevron-right"></i></button>
                        </div>
                        <div class="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-slate-400 mb-1">
                            ${weekDaysKk.map(d => `<div>${d}</div>`).join('')}
                        </div>
                        <div class="cal-grid grid grid-cols-7 gap-1 text-center text-xs"></div>
                    </div>
                `,
                onInit(el) {
                    const today = new Date();
                    let viewYear = today.getFullYear();
                    let viewMonth = today.getMonth();
                    const titleEl = el.querySelector('.cal-title');
                    const gridEl = el.querySelector('.cal-grid');

                    const renderCal = () => {
                        titleEl.textContent = `${monthsKk[viewMonth]} ${viewYear}`;
                        const firstDay = new Date(viewYear, viewMonth, 1).getDay();
                        const startOffset = (firstDay + 6) % 7;
                        const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

                        let html = '';
                        for (let i = 0; i < startOffset; i++) {
                            html += `<div></div>`;
                        }
                        for (let d = 1; d <= daysInMonth; d++) {
                            const isToday = d === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear();
                            html += `<div class="py-1.5 rounded-lg font-semibold ${isToday ? 'bg-violet-600 text-white font-extrabold shadow' : 'text-slate-700 hover:bg-slate-100'}">${d}</div>`;
                        }
                        gridEl.innerHTML = html;
                    };

                    el.querySelector('.cal-prev').addEventListener('click', () => {
                        viewMonth--;
                        if (viewMonth < 0) { viewMonth = 11; viewYear--; }
                        renderCal();
                    });

                    el.querySelector('.cal-next').addEventListener('click', () => {
                        viewMonth++;
                        if (viewMonth > 11) { viewMonth = 0; viewYear++; }
                        renderCal();
                    });

                    renderCal();
                }
            });
        },

        qrCode() {
            createWidget({
                type: 'qrCode',
                title: 'QR код генераторы',
                icon: 'fas fa-qrcode',
                width: 290,
                contentHTML: `
                    <div class="flex flex-col items-center">
                        <div class="flex w-full gap-1.5 mb-3">
                            <input type="text" class="qr-input flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500" value="https://ustazium.kz" placeholder="Сілтеме немесе мәтін...">
                            <button class="qr-gen px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold">Жасау</button>
                        </div>
                        <div class="qr-box p-3 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center justify-center min-h-[154px] min-w-[154px]"></div>
                    </div>
                `,
                onInit(el) {
                    const input = el.querySelector('.qr-input');
                    const box = el.querySelector('.qr-box');

                    const makeQR = () => {
                        const text = input.value.trim() || 'https://ustazium.kz';
                        box.innerHTML = '';
                        if (window.QRCode) {
                            new window.QRCode(box, {
                                text,
                                width: 128,
                                height: 128,
                                colorDark: '#0f172a',
                                colorLight: '#ffffff',
                                correctLevel: window.QRCode.CorrectLevel.M
                            });
                        } else {
                            box.innerHTML = `<span class="text-xs text-red-500">QR кітапханасы жүктелмеген</span>`;
                        }
                    };

                    el.querySelector('.qr-gen').addEventListener('click', makeQR);
                    input.addEventListener('keydown', (e) => {
                        if (e.key === 'Enter') makeQR();
                    });
                    makeQR();
                }
            });
        },

        poll() {
            const colors = ['#10b981', '#f59e0b', '#f43f5e'];
            const icons = ['far fa-smile', 'far fa-question-circle', 'far fa-frown'];
            createWidget({
                type: 'poll',
                title: 'Жылдам сауалнама',
                icon: 'fas fa-poll',
                width: 330,
                contentHTML: `<div class="poll-root"></div>`,
                onInit(el) {
                    const root = el.querySelector('.poll-root');
                    const state = { q: 'Сабақты қалай түсіндіңіз?', labels: ['Толық түсіндім', 'Сұрақтарым бар', 'Қиындау болды'], votes: [0, 0, 0], edit: false };
                    const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

                    const render = () => {
                        const total = state.votes.reduce((a, b) => a + b, 0);
                        if (state.edit) {
                            root.innerHTML = `
                                <input type="text" class="poll-q w-full px-2.5 py-1.5 mb-3 text-xs font-bold rounded-lg border border-slate-300" maxlength="120" value="${esc(state.q)}" aria-label="Сұрақ">
                                <div class="space-y-2 mb-3">
                                    ${state.labels.map((l, i) => `
                                        <div class="poll-edit-row" style="display:flex;gap:6px;align-items:center">
                                            <i class="${icons[i]}" style="color:${colors[i]};width:18px;text-align:center"></i>
                                            <input type="text" data-l="${i}" class="poll-l px-2 py-1.5 text-xs font-bold rounded-lg border border-slate-300" style="flex:1;min-width:0" maxlength="40" value="${esc(l)}" aria-label="Нұсқа ${i + 1}">
                                            <input type="number" data-v="${i}" class="poll-v px-2 py-1.5 text-xs font-bold rounded-lg border border-slate-300 text-center" style="width:62px" min="0" max="9999" value="${state.votes[i]}" aria-label="Дауыс саны">
                                        </div>`).join('')}
                                </div>
                                <button class="poll-done w-full py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold">Сақтау</button>
                            `;
                            root.querySelector('.poll-done').addEventListener('click', () => {
                                state.q = root.querySelector('.poll-q').value.trim() || state.q;
                                root.querySelectorAll('.poll-l').forEach(inp => { state.labels[inp.dataset.l] = inp.value.trim() || state.labels[inp.dataset.l]; });
                                root.querySelectorAll('.poll-v').forEach(inp => { state.votes[inp.dataset.v] = Math.max(0, Math.min(9999, parseInt(inp.value, 10) || 0)); });
                                state.edit = false;
                                render();
                            });
                            return;
                        }
                        root.innerHTML = `
                            <input type="text" class="poll-q w-full px-2.5 py-1.5 mb-3 text-xs font-bold rounded-lg border border-slate-300" maxlength="120" value="${esc(state.q)}" aria-label="Сұрақ">
                            <div class="space-y-2 mb-3">
                                ${state.labels.map((l, i) => {
                                    const pct = total ? Math.round((state.votes[i] / total) * 100) : 0;
                                    return `
                                    <button data-opt="${i}" class="poll-vote w-full text-left p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition">
                                        <div class="flex justify-between text-xs font-bold text-slate-800 mb-1">
                                            <span><i class="${icons[i]} mr-1" style="color:${colors[i]}"></i>${esc(l)}</span>
                                            <span>${pct}% (${state.votes[i]})</span>
                                        </div>
                                        <div class="poll-track"><div class="poll-fill" style="width:${pct}%;background:${colors[i]}"></div></div>
                                    </button>`;
                                }).join('')}
                            </div>
                            <div style="display:flex;gap:6px">
                                <button class="poll-edit py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold" style="flex:1"><i class="fas fa-pen mr-1"></i> Деректерді өзгерту</button>
                                <button class="poll-reset py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold" style="flex:1">Дауыстарды нөлдеу</button>
                            </div>
                        `;
                        root.querySelector('.poll-q').addEventListener('input', e => { state.q = e.target.value; });
                        root.querySelectorAll('.poll-vote').forEach(btn => {
                            btn.addEventListener('click', () => {
                                state.votes[parseInt(btn.dataset.opt, 10)]++;
                                render();
                                playBeep(700, 0.08);
                            });
                        });
                        root.querySelector('.poll-edit').addEventListener('click', () => { state.edit = true; render(); });
                        root.querySelector('.poll-reset').addEventListener('click', () => { state.votes = [0, 0, 0]; render(); });
                    };
                    render();
                }
            });
        },

        groupMaker() {
            createWidget({
                type: 'groupMaker',
                title: 'Топтарға бөлу',
                icon: 'fas fa-layer-group',
                width: 340,
                contentHTML: `
                    <div>
                        <div class="flex items-center justify-between gap-2 mb-2">
                            <label class="text-xs font-bold text-slate-700">Топтар саны:</label>
                            <input type="number" class="gm-count w-16 px-2 py-1 text-center text-xs font-bold rounded-lg border border-slate-300" min="2" max="10" value="3">
                            <button class="gm-generate px-3 py-1.5 rounded-xl bg-lime-600 hover:bg-lime-700 text-white text-xs font-bold shadow">
                                Бөлу
                            </button>
                        </div>
                        <textarea class="gm-names w-full h-20 p-2 text-xs rounded-lg border border-slate-300 mb-2 focus:outline-none focus:border-lime-600" placeholder="Әр жолға бір оқушы...">${sharedStudentList.join('\n')}</textarea>
                        <div class="gm-output grid grid-cols-1 gap-2 max-h-48 overflow-y-auto"></div>
                    </div>
                `,
                onInit(el) {
                    const namesArea = el.querySelector('.gm-names');
                    const countInput = el.querySelector('.gm-count');
                    const output = el.querySelector('.gm-output');

                    const generateGroups = () => {
                        const list = namesArea.value.split('\n').map(s => s.trim()).filter(Boolean);
                        if (list.length === 0) {
                            showToast('Оқушылар тізімін енгізіңіз');
                            return;
                        }
                        saveStudentList(list);
                        const groupCount = Math.max(2, Math.min(list.length, parseInt(countInput.value, 10) || 2));
                        const shuffled = shuffle(list);
                        const groups = Array.from({ length: groupCount }, () => []);

                        shuffled.forEach((student, idx) => {
                            groups[idx % groupCount].push(student);
                        });

                        output.innerHTML = groups.map((members, gIdx) => `
                            <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                                <div class="text-xs font-extrabold text-lime-700 mb-1">${gIdx + 1}-топ (${members.length})</div>
                                <div class="flex flex-wrap gap-1">
                                    ${members.map(m => `<span class="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-medium text-slate-700">${esc(m)}</span>`).join('')}
                                </div>
                            </div>
                        `).join('');
                        playChime();
                    };

                    el.querySelector('.gm-generate').addEventListener('click', generateGroups);
                    generateGroups();
                }
            });
        },

        pdfViewer() {
            createWidget({
                type: 'pdfViewer',
                title: 'Құжаттар (PDF / DOCX / PPTX)',
                icon: 'fas fa-file-alt',
                width: 600,
                height: 490,
                contentHTML: `
                    <div class="flex flex-col h-full gap-2">

                        <div class="flex flex-wrap items-center gap-1.5 pb-2 border-b border-slate-200">
                            <label class="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer transition flex items-center gap-1.5 shadow-sm" title="PDF, DOCX немесе PPTX файл таңдау">
                                <i class="fas fa-folder-open"></i>
                                <span>Файл ашу</span>
                                <input type="file" accept=".pdf,.docx,.pptx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation" class="doc-file-input hidden">
                            </label>
                            <span class="doc-format-badge px-2 py-1 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold uppercase">PDF / DOCX / PPTX</span>
                            <input type="text" class="doc-url-input flex-1 min-w-[130px] px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500"
                                   placeholder="Құжат сілтемесі (URL)...">
                            <button class="doc-url-load px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold transition">
                                Ашу
                            </button>
                        </div>

                        <div class="doc-nav-bar flex flex-wrap items-center justify-between gap-2 bg-slate-100 px-2.5 py-1.5 rounded-xl text-xs">
                            <div class="flex items-center gap-1">
                                <button class="doc-prev w-7 h-7 rounded-lg bg-white hover:bg-slate-200 border border-slate-200 text-slate-700 flex items-center justify-center disabled:opacity-40" title="Алдыңғы" disabled>
                                    <i class="fas fa-chevron-left text-[10px]"></i>
                                </button>
                                <span class="px-1.5 font-semibold text-slate-700 flex items-center gap-1">
                                    <span class="doc-nav-label text-[11px] text-slate-500">Бет:</span>
                                    <input type="number" min="1" value="1" class="doc-page-num w-11 px-1 py-0.5 text-center rounded border border-slate-300 bg-white mono-digits font-bold" disabled>
                                    <span>/</span>
                                    <span class="doc-page-count mono-digits">0</span>
                                </span>
                                <button class="doc-next w-7 h-7 rounded-lg bg-white hover:bg-slate-200 border border-slate-200 text-slate-700 flex items-center justify-center disabled:opacity-40" title="Келесі" disabled>
                                    <i class="fas fa-chevron-right text-[10px]"></i>
                                </button>
                            </div>

                            <div class="flex items-center gap-1">
                                <button class="doc-zoom-out w-7 h-7 rounded-lg bg-white hover:bg-slate-200 border border-slate-200 text-slate-700 font-bold" title="Кішірейту">-</button>
                                <span class="doc-zoom-label mono-digits font-bold text-slate-700 min-w-[44px] text-center">100%</span>
                                <button class="doc-zoom-in w-7 h-7 rounded-lg bg-white hover:bg-slate-200 border border-slate-200 text-slate-700 font-bold" title="Үлкейту">+</button>
                                <button class="doc-fit-width px-2 py-1 rounded-lg bg-white hover:bg-blue-50 border border-slate-200 text-blue-700 font-semibold" title="Еніне сай келтіру">
                                    Еніне
                                </button>
                            </div>
                        </div>

                        <div class="flex flex-wrap items-center justify-between gap-2 bg-amber-50/80 border border-amber-200/80 px-2.5 py-1.5 rounded-xl text-xs">
                            <div class="flex items-center gap-1">
                                <button data-tool="pen" class="doc-tool px-2 py-1 rounded-lg bg-blue-600 text-white font-semibold flex items-center gap-1" title="Қалам">
                                    <i class="fas fa-pen text-[10px]"></i> Қалам
                                </button>
                                <button data-tool="highlighter" class="doc-tool px-2 py-1 rounded-lg bg-white hover:bg-amber-100 text-slate-700 border border-slate-200 font-semibold flex items-center gap-1" title="Маркер">
                                    <i class="fas fa-highlighter text-[10px] text-amber-500"></i> Маркер
                                </button>
                                <button data-tool="eraser" class="doc-tool px-2 py-1 rounded-lg bg-white hover:bg-slate-200 text-slate-700 border border-slate-200 font-semibold flex items-center gap-1" title="Өшіргіш">
                                    <i class="fas fa-eraser text-[10px]"></i>
                                </button>
                            </div>
                            <div class="flex items-center gap-1.5">
                                ${['#ef4444', '#2563eb', '#16a34a', '#facc15'].map(c => `
                                    <button data-color="${c}" class="doc-color w-5 h-5 rounded-full border border-slate-300 shadow-sm transition hover:scale-110" style="background:${c};"></button>
                                `).join('')}
                                <button class="doc-clear-annot ml-1 px-2 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 font-semibold" title="Белгілерді өшіру">
                                    Тазарту
                                </button>
                            </div>
                        </div>

                        <div class="doc-viewport flex-1 bg-slate-200/80 rounded-xl border border-slate-300 overflow-auto relative flex items-start justify-center p-3">
                            <div class="doc-placeholder text-center text-slate-500 py-10 px-4 max-w-sm my-auto">
                                <div class="flex items-center justify-center gap-3 text-3xl mb-2">
                                    <i class="fas fa-file-pdf text-red-500"></i>
                                    <i class="fas fa-file-word text-blue-600"></i>
                                    <i class="fas fa-file-powerpoint text-orange-500"></i>
                                </div>
                                <p class="text-xs font-bold text-slate-700 mb-1">PDF, DOCX немесе PPTX құжат таңдалмаған</p>
                                <p class="text-[11px] text-slate-500">Компьютерден файлды жүктеңіз немесе жоғарыға сілтеме енгізіп «Ашу» батырмасын басыңыз.</p>
                            </div>

                            <div class="doc-page-stack relative hidden shadow-lg bg-white rounded-md overflow-hidden">
                                <canvas class="doc-render-canvas block"></canvas>
                                <div class="doc-html-layer hidden p-5 text-slate-800 text-sm leading-relaxed overflow-hidden"></div>
                                <canvas class="doc-annot-canvas block absolute inset-0 cursor-crosshair touch-none"></canvas>
                            </div>
                        </div>
                    </div>
                `,
                onInit(el) {
                    const fileInput = el.querySelector('.doc-file-input');
                    const formatBadge = el.querySelector('.doc-format-badge');
                    const urlInput = el.querySelector('.doc-url-input');
                    const urlLoadBtn = el.querySelector('.doc-url-load');
                    const navLabel = el.querySelector('.doc-nav-label');
                    const prevBtn = el.querySelector('.doc-prev');
                    const nextBtn = el.querySelector('.doc-next');
                    const pageNumInput = el.querySelector('.doc-page-num');
                    const pageCountEl = el.querySelector('.doc-page-count');
                    const zoomOutBtn = el.querySelector('.doc-zoom-out');
                    const zoomInBtn = el.querySelector('.doc-zoom-in');
                    const fitWidthBtn = el.querySelector('.doc-fit-width');
                    const zoomLabel = el.querySelector('.doc-zoom-label');
                    const viewport = el.querySelector('.doc-viewport');
                    const placeholder = el.querySelector('.doc-placeholder');
                    const pageStack = el.querySelector('.doc-page-stack');
                    const pdfCanvas = el.querySelector('.doc-render-canvas');
                    const htmlLayer = el.querySelector('.doc-html-layer');
                    const annotCanvas = el.querySelector('.doc-annot-canvas');
                    const pdfCtx = pdfCanvas.getContext('2d');
                    const annotCtx = annotCanvas.getContext('2d');

                    let docMode = 'none';
                    let pdfDoc = null;
                    let pptxSlides = [];
                    let currentIndex = 1;
                    let totalItems = 0;
                    let scale = 1.0;
                    let fitToWidth = true;
                    let activeTool = 'pen';
                    let activeColor = '#ef4444';
                    let isDrawingAnnot = false;
                    let renderTask = null;

                    const pageAnnotations = new Map();

                    const escapeHtml = (str) => String(str || '')
                        .replace(/&/g, '&amp;')
                        .replace(/</g, '&lt;')
                        .replace(/>/g, '&gt;')
                        .replace(/"/g, '&quot;');

                    const saveCurrentAnnotations = () => {
                        if (docMode === 'none' || annotCanvas.width === 0 || annotCanvas.height === 0) return;
                        try {
                            pageAnnotations.set(currentIndex, annotCanvas.toDataURL('image/png'));
                        } catch (e) {}
                    };

                    const restorePageAnnotations = () => {
                        const dpr = window.devicePixelRatio || 1;
                        const cssW = annotCanvas.width / dpr;
                        const cssH = annotCanvas.height / dpr;
                        annotCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
                        annotCtx.clearRect(0, 0, cssW, cssH);

                        const savedData = pageAnnotations.get(currentIndex);
                        if (savedData) {
                            const img = new Image();
                            img.onload = () => {
                                annotCtx.drawImage(img, 0, 0, cssW, cssH);
                            };
                            img.src = savedData;
                        }
                    };

                    const syncAnnotOverlaySize = (cssW, cssH) => {
                        const dpr = window.devicePixelRatio || 1;
                        const w = Math.max(120, Math.round(cssW));
                        const h = Math.max(120, Math.round(cssH));
                        pageStack.style.width = `${w}px`;
                        pageStack.style.height = `${h}px`;
                        annotCanvas.width = Math.round(w * dpr);
                        annotCanvas.height = Math.round(h * dpr);
                        annotCanvas.style.width = `${w}px`;
                        annotCanvas.style.height = `${h}px`;
                        restorePageAnnotations();
                    };

                    const updateNavControls = () => {
                        const hasDoc = docMode !== 'none' && totalItems > 0;
                        navLabel.textContent = docMode === 'pptx' ? 'Слайд:' : 'Бет:';
                        pageCountEl.textContent = hasDoc ? totalItems : 0;
                        pageNumInput.disabled = !hasDoc || totalItems <= 1;
                        pageNumInput.max = hasDoc ? totalItems : 1;
                        pageNumInput.value = hasDoc ? currentIndex : 1;
                        prevBtn.disabled = !hasDoc || currentIndex <= 1;
                        nextBtn.disabled = !hasDoc || currentIndex >= totalItems;
                        zoomLabel.textContent = `${Math.round(scale * 100)}%`;
                    };

                    const renderCurrentView = async () => {
                        if (docMode === 'none') return;

                        placeholder.classList.add('hidden');
                        pageStack.classList.remove('hidden');

                        if (docMode === 'pdf' && pdfDoc) {
                            pdfCanvas.classList.remove('hidden');
                            htmlLayer.classList.add('hidden');

                            try {
                                if (renderTask && typeof renderTask.cancel === 'function') {
                                    renderTask.cancel();
                                }
                                const page = await pdfDoc.getPage(currentIndex);
                                const baseViewport = page.getViewport({ scale: 1 });

                                if (fitToWidth) {
                                    const availWidth = Math.max(220, viewport.clientWidth - 28);
                                    scale = Number((availWidth / baseViewport.width).toFixed(2));
                                }

                                const scaledViewport = page.getViewport({ scale });
                                const dpr = window.devicePixelRatio || 1;
                                const cssW = Math.round(scaledViewport.width);
                                const cssH = Math.round(scaledViewport.height);

                                pdfCanvas.width = Math.round(cssW * dpr);
                                pdfCanvas.height = Math.round(cssH * dpr);
                                pdfCanvas.style.width = `${cssW}px`;
                                pdfCanvas.style.height = `${cssH}px`;

                                syncAnnotOverlaySize(cssW, cssH);

                                pdfCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
                                renderTask = page.render({
                                    canvasContext: pdfCtx,
                                    viewport: scaledViewport
                                });
                                await renderTask.promise;
                                updateNavControls();
                            } catch (err) {
                                if (err && err.name !== 'RenderingCancelledException') {
                                    showToast('PDF бетін көрсету кезінде қате шықты');
                                }
                            }
                            return;
                        }

                        pdfCanvas.classList.add('hidden');
                        htmlLayer.classList.remove('hidden');

                        const baseWidth = docMode === 'pptx' ? 760 : 680;
                        if (fitToWidth) {
                            const availWidth = Math.max(240, viewport.clientWidth - 28);
                            scale = Number(Math.min(1.4, Math.max(0.45, availWidth / baseWidth)).toFixed(2));
                        }

                        const cssW = Math.round(baseWidth * scale);
                        htmlLayer.style.width = `${cssW}px`;
                        htmlLayer.style.minHeight = docMode === 'pptx' ? `${Math.round(cssW * 0.5625)}px` : '360px';
                        htmlLayer.style.fontSize = `${Math.max(11, Math.round(14 * scale))}px`;

                        if (docMode === 'pptx') {
                            const slide = pptxSlides[currentIndex - 1] || { title: '', paragraphs: [], images: [] };
                            const imgsHtml = slide.images.length
                                ? `<div class="grid grid-cols-2 gap-2.5 mt-3">${slide.images.map(src => `<img src="${src}" class="max-h-44 w-full object-contain rounded-lg border border-slate-200 bg-slate-50 p-1">`).join('')}</div>`
                                : '';
                            const bodyHtml = slide.paragraphs.length
                                ? `<ul class="space-y-2 mt-2">${slide.paragraphs.map(p => `<li class="flex items-start gap-2"><span class="text-orange-500 font-bold">•</span><span>${escapeHtml(p)}</span></li>`).join('')}</ul>`
                                : `<p class="text-slate-400 italic mt-3">Бұл слайдта мәтін табылмады</p>`;

                            htmlLayer.innerHTML = `
                                <div class="h-full flex flex-col justify-between border-l-4 border-orange-500 pl-4">
                                    <div>
                                        <div class="text-[11px] font-bold uppercase tracking-wider text-orange-600 mb-1">Слайд ${currentIndex} / ${totalItems}</div>
                                        <h3 class="text-lg font-extrabold text-slate-900 border-b border-slate-200 pb-2">${escapeHtml(slide.title || `${currentIndex}-слайд`)}</h3>
                                        ${bodyHtml}
                                        ${imgsHtml}
                                    </div>
                                </div>
                            `;
                        }

                        await new Promise(resolve => requestAnimationFrame(resolve));
                        const actualH = Math.max(
                            docMode === 'pptx' ? Math.round(cssW * 0.5625) : 340,
                            htmlLayer.scrollHeight
                        );
                        htmlLayer.style.minHeight = `${actualH}px`;
                        syncAnnotOverlaySize(cssW, actualH);
                        updateNavControls();
                    };

                    const parsePptxArrayBuffer = async (arrayBuffer) => {
                        if (!window.JSZip) {
                            throw new Error('JSZip жүктелмеген');
                        }
                        const zip = await window.JSZip.loadAsync(arrayBuffer);
                        const slideEntries = Object.keys(zip.files)
                            .filter(name => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
                            .sort((a, b) => {
                                const numA = parseInt(a.match(/slide(\d+)\.xml/i)[1], 10);
                                const numB = parseInt(b.match(/slide(\d+)\.xml/i)[1], 10);
                                return numA - numB;
                            });

                        if (slideEntries.length === 0) {
                            throw new Error('Слайдтар табылмады');
                        }

                        const mediaMap = new Map();
                        const mediaFiles = Object.keys(zip.files).filter(n => /^ppt\/media\//i.test(n) && !zip.files[n].dir);
                        for (const mPath of mediaFiles) {
                            const ext = mPath.split('.').pop().toLowerCase();
                            const mime = ext === 'png' ? 'image/png'
                                : (ext === 'jpg' || ext === 'jpeg') ? 'image/jpeg'
                                : ext === 'gif' ? 'image/gif'
                                : ext === 'webp' ? 'image/webp'
                                : 'application/octet-stream';
                            if (mime !== 'application/octet-stream') {
                                const b64 = await zip.files[mPath].async('base64');
                                mediaMap.set(mPath.replace(/^ppt\//i, ''), `data:${mime};base64,${b64}`);
                            }
                        }

                        const parser = new DOMParser();
                        const slides = [];

                        for (const sPath of slideEntries) {
                            const xmlText = await zip.files[sPath].async('text');
                            const xmlDoc = parser.parseFromString(xmlText, 'application/xml');

                            const pNodes = Array.from(xmlDoc.getElementsByTagNameNS('*', 'p'));
                            const lines = [];
                            for (const p of pNodes) {
                                const tNodes = Array.from(p.getElementsByTagNameNS('*', 't'));
                                const line = tNodes.map(t => t.textContent || '').join('').trim();
                                if (line) lines.push(line);
                            }

                            const slideNum = sPath.match(/slide(\d+)\.xml/i)[1];
                            const relsPath = `ppt/slides/_rels/slide${slideNum}.xml.rels`;
                            const slideImages = [];
                            if (zip.files[relsPath]) {
                                const relsText = await zip.files[relsPath].async('text');
                                const relsDoc = parser.parseFromString(relsText, 'application/xml');
                                const relNodes = Array.from(relsDoc.getElementsByTagName('Relationship'));
                                for (const rel of relNodes) {
                                    const target = rel.getAttribute('Target') || '';
                                    const cleaned = target.replace(/^(\.\.\/)+/, '');
                                    if (mediaMap.has(cleaned)) {
                                        slideImages.push(mediaMap.get(cleaned));
                                    }
                                }
                            }

                            slides.push({
                                title: lines[0] || `${slideNum}-слайд`,
                                paragraphs: lines.slice(1),
                                images: slideImages
                            });
                        }

                        return slides;
                    };

                    const parseDocxArrayBuffer = async (arrayBuffer) => {
                        if (!window.mammoth) {
                            throw new Error('Mammoth.js жүктелмеген');
                        }
                        const result = await window.mammoth.convertToHtml({ arrayBuffer });
                        const html = (result.value || '').trim();
                        return html || '<p class="text-slate-400 italic">Құжат бос немесе мәтіні табылмады.</p>';
                    };

                    const detectFormat = (fileNameOrUrl) => {
                        const clean = String(fileNameOrUrl || '').split('?')[0].toLowerCase();
                        if (clean.endsWith('.docx')) return 'docx';
                        if (clean.endsWith('.pptx')) return 'pptx';
                        if (clean.endsWith('.pdf')) return 'pdf';
                        return null;
                    };

                    const openDocumentFromBuffer = async (arrayBuffer, ext) => {
                        pageAnnotations.clear();
                        fitToWidth = true;
                        scale = 1.0;

                        if (ext === 'pdf') {
                            if (!window.pdfjsLib) {
                                showToast('PDF.js кітапханасы жүктелмеген');
                                return;
                            }
                            const loadingTask = window.pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
                            pdfDoc = await loadingTask.promise;
                            pptxSlides = [];
                            docMode = 'pdf';
                            currentIndex = 1;
                            totalItems = pdfDoc.numPages;
                            formatBadge.textContent = 'PDF';
                            await renderCurrentView();
                            showToast(`PDF ашылды (${totalItems} бет)`);
                        } else if (ext === 'docx') {
                            const docHtml = await parseDocxArrayBuffer(arrayBuffer);
                            pdfDoc = null;
                            pptxSlides = [];
                            docMode = 'docx';
                            currentIndex = 1;
                            totalItems = 1;
                            formatBadge.textContent = 'DOCX';
                            htmlLayer.innerHTML = `<div class="prose max-w-none space-y-2">${docHtml}</div>`;
                            await renderCurrentView();
                            showToast('DOCX құжаты ашылды');
                        } else if (ext === 'pptx') {
                            const slides = await parsePptxArrayBuffer(arrayBuffer);
                            pdfDoc = null;
                            pptxSlides = slides;
                            docMode = 'pptx';
                            currentIndex = 1;
                            totalItems = slides.length;
                            formatBadge.textContent = 'PPTX';
                            await renderCurrentView();
                            showToast(`PPTX презентациясы ашылды (${totalItems} слайд)`);
                        } else {
                            showToast('Қолдау көрсетілетін форматтар: PDF, DOCX, PPTX');
                        }
                    };

                    const loadFromUrl = async (url) => {
                        const ext = detectFormat(url);
                        if (ext === 'pdf' && window.pdfjsLib) {
                            try {
                                showToast('PDF құжат жүктелуде...');
                                pageAnnotations.clear();
                                fitToWidth = true;
                                const loadingTask = window.pdfjsLib.getDocument(url);
                                pdfDoc = await loadingTask.promise;
                                pptxSlides = [];
                                docMode = 'pdf';
                                currentIndex = 1;
                                totalItems = pdfDoc.numPages;
                                formatBadge.textContent = 'PDF';
                                await renderCurrentView();
                                showToast(`PDF ашылды (${totalItems} бет)`);
                                return;
                            } catch (err) {
                                showToast('PDF сілтемесін ашу мүмкін болмады');
                                return;
                            }
                        }

                        try {
                            showToast('Құжат жүктелуде...');
                            const resp = await fetch(url);
                            if (!resp.ok) throw new Error('Network error');
                            const buf = await resp.arrayBuffer();
                            const resolvedExt = ext || 'docx';
                            await openDocumentFromBuffer(buf, resolvedExt);
                        } catch (err) {
                            showToast('Сілтеме арқылы файлды жүктеу мүмкін болмады (CORS немесе сілтемені тексеріңіз)');
                        }
                    };

                    fileInput.addEventListener('change', (e) => {
                        const file = e.target.files && e.target.files[0];
                        if (!file) return;
                        const ext = detectFormat(file.name);
                        if (!ext) {
                            showToast('Тек .pdf, .docx және .pptx файлдары қолдау табады');
                            fileInput.value = '';
                            return;
                        }
                        showToast(`${ext.toUpperCase()} файлы оқылуда...`);
                        const reader = new FileReader();
                        reader.onload = async (ev) => {
                            try {
                                await openDocumentFromBuffer(ev.target.result, ext);
                            } catch (err) {
                                showToast(`${ext.toUpperCase()} файлын ашу кезінде қате шықты`);
                            }
                        };
                        reader.readAsArrayBuffer(file);
                        fileInput.value = '';
                    });

                    const handleUrlLoad = () => {
                        const url = urlInput.value.trim();
                        if (!url) {
                            showToast('Құжат сілтемесін енгізіңіз');
                            return;
                        }
                        loadFromUrl(url);
                    };
                    urlLoadBtn.addEventListener('click', handleUrlLoad);
                    urlInput.addEventListener('keydown', (e) => {
                        if (e.key === 'Enter') handleUrlLoad();
                    });

                    prevBtn.addEventListener('click', () => {
                        if (docMode === 'none' || currentIndex <= 1) return;
                        saveCurrentAnnotations();
                        currentIndex--;
                        renderCurrentView();
                    });

                    nextBtn.addEventListener('click', () => {
                        if (docMode === 'none' || currentIndex >= totalItems) return;
                        saveCurrentAnnotations();
                        currentIndex++;
                        renderCurrentView();
                    });

                    pageNumInput.addEventListener('change', () => {
                        if (docMode === 'none') return;
                        const target = parseInt(pageNumInput.value, 10);
                        if (!isNaN(target) && target >= 1 && target <= totalItems) {
                            saveCurrentAnnotations();
                            currentIndex = target;
                            renderCurrentView();
                        } else {
                            pageNumInput.value = currentIndex;
                        }
                    });

                    zoomOutBtn.addEventListener('click', () => {
                        if (docMode === 'none') return;
                        saveCurrentAnnotations();
                        fitToWidth = false;
                        scale = Math.max(0.5, Number((scale - 0.15).toFixed(2)));
                        renderCurrentView();
                    });

                    zoomInBtn.addEventListener('click', () => {
                        if (docMode === 'none') return;
                        saveCurrentAnnotations();
                        fitToWidth = false;
                        scale = Math.min(2.2, Number((scale + 0.15).toFixed(2)));
                        renderCurrentView();
                    });

                    fitWidthBtn.addEventListener('click', () => {
                        if (docMode === 'none') return;
                        saveCurrentAnnotations();
                        fitToWidth = true;
                        renderCurrentView();
                    });

                    const toolBtns = el.querySelectorAll('.doc-tool');
                    toolBtns.forEach(btn => {
                        btn.addEventListener('click', () => {
                            activeTool = btn.dataset.tool;
                            toolBtns.forEach(b => {
                                if (b === btn) {
                                    b.className = 'doc-tool px-2 py-1 rounded-lg bg-blue-600 text-white font-semibold flex items-center gap-1';
                                } else {
                                    b.className = 'doc-tool px-2 py-1 rounded-lg bg-white hover:bg-amber-100 text-slate-700 border border-slate-200 font-semibold flex items-center gap-1';
                                }
                            });
                        });
                    });

                    el.querySelectorAll('.doc-color').forEach(btn => {
                        btn.addEventListener('click', () => {
                            activeColor = btn.dataset.color;
                            if (activeTool === 'eraser') {
                                activeTool = 'pen';
                                toolBtns[0].click();
                            }
                        });
                    });

                    el.querySelector('.doc-clear-annot').addEventListener('click', () => {
                        const dpr = window.devicePixelRatio || 1;
                        annotCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
                        annotCtx.clearRect(0, 0, annotCanvas.width / dpr, annotCanvas.height / dpr);
                        pageAnnotations.delete(currentIndex);
                    });

                    const getAnnotPos = (e) => {
                        const rect = annotCanvas.getBoundingClientRect();
                        return {
                            x: e.clientX - rect.left,
                            y: e.clientY - rect.top
                        };
                    };

                    const applyAnnotStyle = () => {
                        const dpr = window.devicePixelRatio || 1;
                        annotCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
                        annotCtx.lineCap = 'round';
                        annotCtx.lineJoin = 'round';
                        if (activeTool === 'eraser') {
                            annotCtx.globalCompositeOperation = 'destination-out';
                            annotCtx.globalAlpha = 1;
                            annotCtx.lineWidth = 18;
                        } else if (activeTool === 'highlighter') {
                            annotCtx.globalCompositeOperation = 'source-over';
                            annotCtx.globalAlpha = 0.35;
                            annotCtx.strokeStyle = activeColor;
                            annotCtx.lineWidth = 16;
                        } else {
                            annotCtx.globalCompositeOperation = 'source-over';
                            annotCtx.globalAlpha = 1;
                            annotCtx.strokeStyle = activeColor;
                            annotCtx.lineWidth = 3;
                        }
                    };

                    annotCanvas.addEventListener('pointerdown', (e) => {
                        if (docMode === 'none') return;
                        if (e.button !== undefined && e.button !== 0) return;
                        isDrawingAnnot = true;
                        annotCanvas.setPointerCapture(e.pointerId);
                        applyAnnotStyle();
                        const { x, y } = getAnnotPos(e);
                        annotCtx.beginPath();
                        annotCtx.moveTo(x, y);
                        annotCtx.lineTo(x + 0.1, y + 0.1);
                        annotCtx.stroke();
                    });

                    annotCanvas.addEventListener('pointermove', (e) => {
                        if (!isDrawingAnnot) return;
                        applyAnnotStyle();
                        const { x, y } = getAnnotPos(e);
                        annotCtx.lineTo(x, y);
                        annotCtx.stroke();
                    });

                    const stopAnnotDraw = (e) => {
                        if (!isDrawingAnnot) return;
                        isDrawingAnnot = false;
                        annotCtx.globalCompositeOperation = 'source-over';
                        annotCtx.globalAlpha = 1;
                        if (e && annotCanvas.hasPointerCapture(e.pointerId)) {
                            annotCanvas.releasePointerCapture(e.pointerId);
                        }
                        saveCurrentAnnotations();
                    };

                    annotCanvas.addEventListener('pointerup', stopAnnotDraw);
                    annotCanvas.addEventListener('pointercancel', stopAnnotDraw);

                    const vpObserver = new ResizeObserver(() => {
                        if (docMode !== 'none' && fitToWidth) {
                            saveCurrentAnnotations();
                            renderCurrentView();
                        }
                    });
                    vpObserver.observe(viewport);

                    return () => {
                        vpObserver.disconnect();
                        if (renderTask && typeof renderTask.cancel === 'function') {
                            renderTask.cancel();
                        }
                    };
                }
            });
        }
        ,

        classes() {
            createWidget({
                type: 'classes',
                title: 'Сыныптар тізімі',
                icon: 'fas fa-chalkboard-user',
                width: 340,
                contentHTML: `
                    <div class="flex gap-1.5 mb-2">
                        <select class="cl-select flex-1 px-2 py-1.5 text-xs font-bold rounded-lg"></select>
                        <button class="cl-new px-2.5 py-1.5 rounded-lg bg-lime-300 text-xs font-bold" title="Жаңа сынып"><i class="fas fa-plus"></i></button>
                        <button class="cl-del px-2.5 py-1.5 rounded-lg bg-rose-300 text-xs font-bold" title="Сыныпты жою"><i class="fas fa-trash-alt"></i></button>
                    </div>
                    <textarea class="cl-names w-full h-32 p-2 text-xs rounded-lg" placeholder="Әр жолға бір оқушы..."></textarea>
                    <div class="flex items-center justify-between gap-2 mt-2">
                        <span class="cl-count text-[11px] font-bold"></span>
                        <div class="flex gap-1.5">
                            <label class="cl-file-label px-2.5 py-1.5 rounded-lg bg-sky-300 text-xs font-bold cursor-pointer"><i class="fas fa-file-import mr-1"></i>.txt/.csv<input type="file" class="cl-file hidden" accept=".txt,.csv,text/plain"></label>
                            <button class="cl-save px-2.5 py-1.5 rounded-lg bg-amber-300 text-xs font-bold"><i class="fas fa-check mr-1"></i>Қолдану</button>
                        </div>
                    </div>
                `,
                onInit(el) {
                    const select = el.querySelector('.cl-select');
                    const ta = el.querySelector('.cl-names');
                    const count = el.querySelector('.cl-count');
                    const parse = () => ta.value.split('\n').map(s => s.trim()).filter(Boolean);
                    const renderSelect = () => {
                        select.innerHTML = Object.keys(classStore.classes).map(n => `<option value="${esc(n)}" ${n === classStore.active ? 'selected' : ''}>${esc(n)} (${classStore.classes[n].length})</option>`).join('');
                    };
                    const load = () => { ta.value = (classStore.classes[classStore.active] || []).join('\n'); count.textContent = `Барлығы: ${parse().length}`; };
                    const apply = (silent) => {
                        const list = parse();
                        if (!list.length) { showToast('Тізім бос болмауы керек'); return; }
                        saveStudentList(list);
                        syncStudentTextareas();
                        renderSelect(); count.textContent = `Барлығы: ${list.length}`;
                        if (!silent) showToast(`«${classStore.active}» тізімі қолданылды`);
                    };
                    renderSelect(); load();
                    ta.addEventListener('input', () => { count.textContent = `Барлығы: ${parse().length}`; });
                    select.addEventListener('change', () => {
                        classStore.active = select.value;
                        saveStudentList([...classStore.classes[classStore.active]]);
                        load(); syncStudentTextareas();
                        showToast(`Белсенді сынып: ${classStore.active}`);
                    });
                    el.querySelector('.cl-new').addEventListener('click', () => {
                        let name = 'Үлгі сынып', n = 1; while (classStore.classes[name]) name = `Үлгі сынып ${++n}`;
                        classStore.classes[name] = [];
                        classStore.active = name; saveStudentList([...classStore.classes[name]]);
                        renderSelect(); load(); syncStudentTextareas();
                        showToast('Жаңа сынып құрылды. Оқушыларды енгізіп, «Қолдану» басыңыз');
                        ta.focus();
                    });
                    el.querySelector('.cl-del').addEventListener('click', () => {
                        const names = Object.keys(classStore.classes);
                        if (names.length < 2) { showToast('Кемінде бір сынып қалуы керек'); return; }
                        delete classStore.classes[classStore.active];
                        classStore.active = Object.keys(classStore.classes)[0];
                        saveStudentList([...classStore.classes[classStore.active]]);
                        renderSelect(); load(); syncStudentTextareas();
                        showToast('Сынып жойылды');
                    });
                    el.querySelector('.cl-save').addEventListener('click', () => apply(false));
                    el.querySelector('.cl-file').addEventListener('change', (e) => {
                        const f = e.target.files[0]; if (!f) return;
                        const r = new FileReader();
                        r.onload = () => {
                            ta.value = String(r.result).split(/\r?\n/).map(s => s.split(/[;\t]/)[0].replace(/^"|"$/g, '').trim()).filter(Boolean).join('\n');
                            apply(false);
                        };
                        r.readAsText(f);
                        e.target.value = '';
                    });
                }
            });
        },

        lessonPlan() {
            const PRESETS = {
                'Классикалық сабақ (45 мин)': 'Ұйымдастыру, 3\nЖаңа тақырып, 15\nБекіту, 15\nЖеке жұмыс, 8\nРефлексия, 4',
                'Қысқа сабақ (30 мин)': 'Ұйымдастыру, 2\nТүсіндіру, 10\nПрактика, 12\nҚорытынды, 6',
                'Сергіту кезеңдері': 'Жылыту, 3\nЖұптық жұмыс, 7\nТоптық жұмыс, 10\nСергіту, 2\nҚорытынды, 3'
            };
            createWidget({
                type: 'lessonPlan',
                title: 'Сабақ жоспары',
                icon: 'fas fa-list-check',
                width: 360,
                contentHTML: `
                    <div class="lp-view hidden">
                        <div class="text-center mb-2">
                            <div class="lp-stage text-sm font-extrabold"></div>
                            <div class="lp-time mono-digits text-4xl font-extrabold py-2 px-3 rounded-2xl bg-slate-100 border border-slate-300 my-2">00:00</div>
                        </div>
                        <div class="w-full h-3 rounded-full overflow-hidden border-2 border-slate-800 mb-2"><div class="lp-bar h-full bg-lime-400" style="width:0%"></div></div>
                        <ol class="lp-list text-xs space-y-1 mb-3"></ol>
                        <div class="flex justify-center gap-1.5">
                            <button class="lp-pause px-3 py-1.5 rounded-lg bg-amber-300 text-xs font-bold"><i class="fas fa-pause mr-1"></i>Кідірту</button>
                            <button class="lp-skip px-3 py-1.5 rounded-lg bg-sky-300 text-xs font-bold"><i class="fas fa-forward mr-1"></i>Келесі кезең</button>
                            <button class="lp-stop px-3 py-1.5 rounded-lg bg-rose-300 text-xs font-bold"><i class="fas fa-stop mr-1"></i>Тоқтату</button>
                        </div>
                    </div>
                    <div class="lp-edit">
                        <select class="lp-preset w-full px-2 py-1.5 text-xs font-bold rounded-lg mb-2">
                            ${Object.keys(PRESETS).map(n => `<option>${n}</option>`).join('')}
                        </select>
                        <textarea class="lp-text w-full h-28 p-2 text-xs rounded-lg mono-digits" spellcheck="false"></textarea>
                        <div class="flex items-center justify-between mt-2">
                            <span class="lp-total text-[11px] font-bold"></span>
                            <button class="lp-start px-4 py-2 rounded-xl bg-lime-300 text-xs font-extrabold"><i class="fas fa-play mr-1"></i>Бастау</button>
                        </div>
                        <p class="text-[10px] mt-2 opacity-70">Формат: «Кезең атауы, минут». Әр жолға бір кезең.</p>
                    </div>
                `,
                onInit(el) {
                    const edit = el.querySelector('.lp-edit'), view = el.querySelector('.lp-view');
                    const ta = el.querySelector('.lp-text'), total = el.querySelector('.lp-total');
                    const presetSel = el.querySelector('.lp-preset');
                    const KEY = 'ustazium_board_lessonplan_v1';
                    try { ta.value = localStorage.getItem(KEY) || PRESETS[presetSel.value]; } catch (e) { ta.value = PRESETS[presetSel.value]; }
                    const parse = () => ta.value.split('\n').map(l => {
                        const m = l.match(/^(.*?)[,;:\t]\s*(\d+(?:[.,]\d+)?)\s*(?:мин|min|м)?\s*$/i);
                        return m ? { name: m[1].trim() || 'Кезең', sec: Math.round(parseFloat(m[2].replace(',', '.')) * 60) } : null;
                    }).filter(s => s && s.sec > 0);
                    const upd = () => { const s = parse(); total.textContent = `${s.length} кезең · ${Math.round(s.reduce((a, b) => a + b.sec, 0) / 60)} мин`; };
                    ta.addEventListener('input', () => { upd(); try { localStorage.setItem(KEY, ta.value); } catch (e) {} });
                    presetSel.addEventListener('change', () => { ta.value = PRESETS[presetSel.value]; ta.dispatchEvent(new Event('input')); });
                    upd();

                    let stages = [], idx = 0, left = 0, timer = null, paused = false;
                    const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
                    const stageEl = el.querySelector('.lp-stage'), timeEl = el.querySelector('.lp-time'), bar = el.querySelector('.lp-bar'), list = el.querySelector('.lp-list');
                    const draw = () => {
                        const st = stages[idx];
                        stageEl.textContent = `${idx + 1}/${stages.length} · ${st.name}`;
                        timeEl.textContent = fmt(left);
                        bar.style.width = `${Math.round(100 - (left / st.sec) * 100)}%`;
                        list.innerHTML = stages.map((s, i) => `<li class="flex justify-between px-2 py-1 rounded-lg ${i === idx ? 'bg-amber-200 font-extrabold' : i < idx ? 'opacity-50 line-through' : ''}"><span>${esc(s.name)}</span><span class="mono-digits">${Math.round(s.sec / 60 * 10) / 10} мин</span></li>`).join('');
                    };
                    const stop = () => { clearInterval(timer); timer = null; };
                    const finish = () => { stop(); view.classList.add('hidden'); edit.classList.remove('hidden'); };
                    const next = (auto) => {
                        if (auto) playChime();
                        idx++;
                        if (idx >= stages.length) { showToast('Сабақ жоспары аяқталды!'); celebrate(); playChime(); finish(); return; }
                        left = stages[idx].sec; showToast(`Келесі кезең: ${stages[idx].name}`); draw();
                    };
                    el.querySelector('.lp-start').addEventListener('click', () => {
                        stages = parse();
                        if (!stages.length) { showToast('Кемінде бір кезең енгізіңіз: «Атауы, 5»'); return; }
                        idx = 0; left = stages[0].sec; paused = false;
                        edit.classList.add('hidden'); view.classList.remove('hidden');
                        el.querySelector('.lp-pause').innerHTML = '<i class="fas fa-pause mr-1"></i>Кідірту';
                        draw(); stop();
                        timer = setInterval(() => {
                            if (paused) return;
                            left--; if (left <= 0) next(true); else draw();
                        }, 1000);
                    });
                    el.querySelector('.lp-pause').addEventListener('click', (e) => {
                        paused = !paused;
                        e.currentTarget.innerHTML = paused ? '<i class="fas fa-play mr-1"></i>Жалғастыру' : '<i class="fas fa-pause mr-1"></i>Кідірту';
                    });
                    el.querySelector('.lp-skip').addEventListener('click', () => next(false));
                    el.querySelector('.lp-stop').addEventListener('click', finish);
                    return stop;
                }
            });
        },

        boardSave() {
            createWidget({
                type: 'boardSave',
                title: 'Тақта сессиясы',
                icon: 'fas fa-floppy-disk',
                width: 320,
                contentHTML: `
                    <p class="text-xs mb-3">Ашық виджеттердің орны, өлшемі және тақта фоны сақталады. Мәтіндер мен тізімдер өз виджеттерінде автоматты түрде сақталады.</p>
                    <div class="grid grid-cols-2 gap-2">
                        <button class="bs-save px-3 py-2 rounded-xl bg-lime-300 text-xs font-extrabold"><i class="fas fa-floppy-disk mr-1"></i>Сақтау</button>
                        <button class="bs-load px-3 py-2 rounded-xl bg-sky-300 text-xs font-extrabold"><i class="fas fa-rotate-left mr-1"></i>Қалпына келтіру</button>
                        <button class="bs-export px-3 py-2 rounded-xl bg-amber-300 text-xs font-extrabold"><i class="fas fa-download mr-1"></i>Файлға</button>
                        <label class="px-3 py-2 rounded-xl bg-pink-300 text-xs font-extrabold text-center cursor-pointer"><i class="fas fa-upload mr-1"></i>Файлдан<input type="file" accept="application/json" class="bs-import hidden"></label>
                    </div>
                    <p class="bs-note text-[11px] mt-3 opacity-80"></p>
                `,
                onInit(el) {
                    const note = el.querySelector('.bs-note');
                    const say = (m) => { note.textContent = m; showToast(m); };
                    el.querySelector('.bs-save').addEventListener('click', () => { saveLayout(); say('Тақта сақталды'); });
                    el.querySelector('.bs-load').addEventListener('click', () => { say(loadLayout() ? 'Тақта қалпына келтірілді' : 'Сақталған тақта табылмады'); });
                    el.querySelector('.bs-export').addEventListener('click', () => {
                        const blob = new Blob([JSON.stringify(collectLayout(), null, 2)], { type: 'application/json' });
                        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'ustazium-classroom-board.json'; a.click();
                        setTimeout(() => URL.revokeObjectURL(a.href), 1000); say('Файл жүктелді');
                    });
                    el.querySelector('.bs-import').addEventListener('change', (e) => {
                        const f = e.target.files[0]; if (!f) return;
                        const r = new FileReader();
                        r.onload = () => { try { applyLayout(JSON.parse(r.result)); say('Тақта файлдан жүктелді'); } catch (err) { say('Файл форматы дұрыс емес'); } };
                        r.readAsText(f); e.target.value = '';
                    });
                }
            });
        }
    };

    const LAYOUT_KEY = 'ustazium_board_layout_v1';
    const SAVEABLE = ['background', 'randomName', 'dice', 'soundLevel', 'text', 'workSymbols', 'trafficLight', 'timer', 'stopwatch', 'clock', 'calendar', 'qrCode', 'poll', 'groupMaker', 'classes', 'lessonPlan', 'boardSave'];
    function collectLayout() {
        const widgets = [...widgetsLayer.querySelectorAll('.cs-widget')].filter(w => SAVEABLE.includes(w.dataset.type)).map(w => ({
            type: w.dataset.type, left: w.offsetLeft, top: w.offsetTop, width: w.offsetWidth,
            height: w.style.height ? w.offsetHeight : null, min: w.classList.contains('is-minimized')
        }));
        return {
            v: 1, widgets,
            bg: board.style.background || board.style.backgroundColor || '',
            patterns: ['board-grid-pattern', 'board-lined-pattern'].filter(c => board.classList.contains(c))
        };
    }
    function saveLayout() {
        try { localStorage.setItem(LAYOUT_KEY, JSON.stringify(collectLayout())); return true; } catch (e) { return false; }
    }
    function applyLayout(data) {
        if (!data || !Array.isArray(data.widgets)) throw new Error('layout');
        widgetCleanups.forEach((fn) => { try { fn(); } catch (e) {} });
        widgetCleanups.clear();
        widgetsLayer.innerHTML = '';
        board.classList.remove('board-grid-pattern', 'board-lined-pattern');
        board.style.background = '';
        if ((data.patterns || []).length) board.style.backgroundColor = board.style.backgroundColor || data.bg || '';
        else board.style.background = data.bg || '';
        (data.patterns || []).forEach(c => board.classList.add(c));
        data.widgets.forEach(item => {
            if (!SAVEABLE.includes(item.type) || !widgetBuilders[item.type]) return;
            widgetBuilders[item.type]();
            const els = widgetsLayer.querySelectorAll(`.cs-widget[data-type="${item.type}"]`);
            const w = els[els.length - 1];
            if (!w) return;
            const maxL = Math.max(0, window.innerWidth - 120), maxT = Math.max(0, window.innerHeight - 80);
            w.style.left = `${Math.max(0, Math.min(maxL, item.left))}px`;
            if (window.innerWidth < 700) w.style.left = `${Math.max(8, Math.min(item.left, window.innerWidth - Math.min(item.width || 320, window.innerWidth - 16) - 8))}px`;
            w.style.top = `${Math.max(0, Math.min(maxT, item.top))}px`;
            if (item.width) w.style.width = `${item.width}px`;
            if (item.height) w.style.height = `${item.height}px`;
            if (item.min) w.classList.add('is-minimized');
        });
        updateDockIndicators();
    }
    function loadLayout() {
        try {
            const raw = localStorage.getItem(LAYOUT_KEY);
            if (!raw) return false;
            applyLayout(JSON.parse(raw)); return true;
        } catch (e) { return false; }
    }
    window.addEventListener('beforeunload', saveLayout);

    document.querySelectorAll('.dock-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const type = btn.dataset.widget;
            if (widgetBuilders[type]) {
                widgetBuilders[type]();
            }
        });
    });

    const vw = window.innerWidth;
    widgetBuilders.text({ x: 32, y: 74 });
    if (vw >= 768) {
        widgetBuilders.clock({ x: vw - 312, y: 74 });
        widgetBuilders.trafficLight({ x: vw - 272, y: 245 });
    } else {
        widgetBuilders.clock({ x: 32, y: 365 });
    }

    const bgSnap = () => {
        const c = getComputedStyle(board);
        return { i: c.backgroundImage, c: c.backgroundColor, s: c.backgroundSize, p: c.backgroundPosition, r: c.backgroundRepeat };
    };
    let bgPrev = bgSnap();
    let bgBusy = false;
    new MutationObserver(() => {
        if (bgBusy) return;
        const now = bgSnap();
        if (now.i === bgPrev.i && now.c === bgPrev.c && now.s === bgPrev.s) return;
        const ov = document.createElement('div');
        ov.className = 'cs-bg-fade';
        ov.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:1;background-image:' + bgPrev.i + ';background-color:' + bgPrev.c + ';background-size:' + bgPrev.s + ';background-position:' + bgPrev.p + ';background-repeat:' + bgPrev.r + ';';
        board.insertBefore(ov, board.firstChild);
        bgPrev = now;
        requestAnimationFrame(() => requestAnimationFrame(() => { ov.style.opacity = '0'; }));
        setTimeout(() => ov.remove(), 750);
    }).observe(board, { attributes: true, attributeFilter: ['style', 'class'] });
});
