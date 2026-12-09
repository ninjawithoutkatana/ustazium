(() => {
    'use strict';
    const OIQOR_API = 'https://ustazium-oiqor.ninjawithoutkatana.workers.dev';
    const MODELS = ['openai/gpt-oss-20b', 'openai/gpt-oss-120b', 'qwen/qwen3-32b'];
    const COOLDOWN_MS = 120000;

    const el = (tag, cls, text) => {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined) n.textContent = text;
        return n;
    };
    const lsGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
    const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
    const lsDel = k => { try { localStorage.removeItem(k); } catch { } };
    const clock = s => String(Math.floor(Math.max(0, s) / 60)).padStart(2, '0') + ':' + String(Math.max(0, s) % 60).padStart(2, '0');
    const shuffle = arr => {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
        return a;
    };
    const stamp = () => new Date().toISOString().slice(0, 10);

    let toastEl = null, toastTimer = 0;
    const toast = msg => {
        if (!toastEl) {
            toastEl = el('div', 'gk-toast');
            toastEl.setAttribute('role', 'status');
            toastEl.hidden = true;
            document.body.appendChild(toastEl);
        }
        toastEl.textContent = msg;
        toastEl.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { toastEl.hidden = true; }, 3400);
    };

    const download = (name, text, type) => {
        const url = URL.createObjectURL(new Blob([text], { type }));
        const a = document.createElement('a');
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
    };

    let ctx = null;
    const sound = { on: true };
    const tone = (freq, start, dur, type, vol) => {
        if (!sound.on) return;
        try {
            ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
            if (ctx.state === 'suspended') ctx.resume();
            const o = ctx.createOscillator(), g = ctx.createGain();
            o.type = type || 'sine';
            o.frequency.value = freq;
            const t = ctx.currentTime + start;
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
            o.connect(g).connect(ctx.destination);
            o.start(t);
            o.stop(t + dur + 0.05);
        } catch { }
    };
    const sfx = {
        pick: () => tone(520, 0, 0.09, 'triangle'),
        right: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.22, 'triangle', 0.14)),
        wrong: () => { tone(196, 0, 0.35, 'sawtooth', 0.1); tone(147, 0.22, 0.5, 'sawtooth', 0.1); },
        tick: () => tone(880, 0, 0.05, 'square', 0.05),
        end: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.13, 0.3, 'triangle', 0.14))
    };

    const modal = (title, build, opts) => {
        const back = el('div', 'gk-modal-back');
        const box = el('div', 'gk-modal');
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-modal', 'true');
        if (opts && opts.wide) box.classList.add('wide');
        const head = el('div', 'gk-modal-head');
        head.append(el('h3', '', title));
        const close = () => { back.remove(); document.removeEventListener('keydown', onKey, true); if (opts && opts.onClose) opts.onClose(); };
        if (!opts || !opts.hideClose) {
            const x = el('button', 'gk-x', '×');
            x.type = 'button';
            x.setAttribute('aria-label', 'Жабу');
            x.addEventListener('click', close);
            head.append(x);
        }
        const body = el('div', 'gk-modal-body');
        const foot = el('div', 'gk-modal-foot');
        box.append(head, body, foot);
        back.append(box);
        const onKey = e => { if (e.key === 'Escape' && (!opts || !opts.hideClose)) { e.stopPropagation(); close(); } };
        document.addEventListener('keydown', onKey, true);
        document.body.appendChild(back);
        build({ body, foot, close, box });
        return { close, body, foot, box };
    };

    const btn = (label, cls, onClick) => {
        const b = el('button', cls || '', label);
        b.type = 'button';
        if (onClick) b.addEventListener('click', onClick);
        return b;
    };

    const askOiQor = async (messages, maxTokens) => {
        let limited = false;
        for (const model of MODELS) {
            try {
                const res = await window.UstaziumAccount.aiFetch(OIQOR_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model, messages, temperature: 0.5, max_tokens: maxTokens || 1800 }) });
                const data = await res.json().catch(() => null);
                if (res.ok) {
                    const text = String(data?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
                    if (text) return text;
                } else if (res.status === 429) { limited = true; break; }
            } catch { }
        }
        const err = new Error('oiqor');
        err.limited = limited;
        throw err;
    };

    const parseJson = (text, open, close) => {
        let s = text.replace(/```(?:json)?/gi, '').trim();
        const a = s.indexOf(open);
        if (a < 0) return null;
        s = s.slice(a);
        const b = s.lastIndexOf(close);
        const tryParse = x => { try { return JSON.parse(x); } catch { return null; } };
        let v = b > 0 ? tryParse(s.slice(0, b + 1)) : null;
        if (!v && open === '[') { const k = s.lastIndexOf('}'); if (k > 0) v = tryParse(s.slice(0, k + 1) + ']'); }
        return v;
    };

    const cooldown = (key, button, idle, hint) => {
        const label = button.querySelector('.gk-lbl') || button;
        const api = {
            busy: false,
            left: () => Math.max(0, Math.ceil(((+lsGet(key, 0) || 0) - Date.now()) / 1000)),
            start: () => lsSet(key, Date.now() + COOLDOWN_MS),
            paint: () => {
                const left = api.left();
                if (api.busy) { button.disabled = true; return; }
                button.disabled = left > 0;
                label.textContent = left > 0 ? 'OiQor: ' + clock(left) : idle;
                if (hint) hint.textContent = left > 0 ? 'OiQor чатынан ' + clock(left) + ' кейін сұрай аласыз' : '';
            }
        };
        api.paint();
        setInterval(api.paint, 1000);
        return api;
    };

    const csvCell = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';

    window.GameKit = { el, lsGet, lsSet, lsDel, clock, shuffle, stamp, toast, download, sound, sfx, modal, btn, askOiQor, parseJson, cooldown, csvCell };
})();
