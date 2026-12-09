'use strict';
let abCount = 2,
    maxima = ['12', '12', '12', '12', '12'],
    rows = [];
const $ = id => document.getElementById(id);

function gradeMax() {
    return {
        '2-сынып': 12,
        '3-сынып': 14,
        '4-сынып': 16
    } [$('grade').value] || 12;
}

function blank(name = '') {
    return {
        name,
        fb: '',
        ab: Array(abCount).fill('')
    };
}

function num(v) {
    if (String(v).trim() === '') return null;
    const n = Number(String(v).trim().replace(',', '.'));
    return Number.isFinite(n) ? n : null;
}

function valid(v, max) {
    return v !== null && v >= 0 && (max === Infinity || v <= max);
}

function grade(p) {
    return p >= 85 ? 5 : p >= 65 ? 4 : p >= 40 ? 3 : 2;
}

function fmt(v) {
    return v === null ? '—' : v.toFixed(2).replace('.', ',') + '%';
}

function calculate(r) {
    const fb = num(r.fb),
        abs = [],
        errs = [];
    if (r.fb.trim() !== '' && !valid(fb, 50)) errs.push('ФБ пайызы 0–50 аралығында болуы керек.');
    for (let i = 0; i < abCount; i++) {
        const v = num(r.ab[i]),
            m = num(maxima[i]);
        if (r.ab[i].trim() === '') continue;
        if (!valid(m, Infinity) || m === 0 || !valid(v, m)) {
            errs.push('АБ ұпайы мен ең жоғары ұпайды тексеріңіз.');
            continue;
        }
        abs.push({
            v,
            m
        });
    }
    const a = abs.length ? abs.reduce((s, x) => s + x.v, 0) / abs.reduce((s, x) => s + x.m, 0) * 50 : null;
    const total = fb !== null && a !== null && !errs.length ? fb + a : null;
    return {
        errs,
        fb,
        a,
        total,
        rounded: total === null ? null : Math.round(total),
        hasAb: abs.length > 0
    };
}

function inp(value, label, onchange, cls = '') {
    const e = document.createElement('input');
    e.type = 'text';
    e.value = value;
    e.className = cls;
    e.setAttribute('aria-label', label);
    e.inputMode = cls === 'name' ? 'text' : 'decimal';
    e.addEventListener('input', () => {
        onchange(e.value);
        update();
    });
    return e;
}

function cell(tr, text = '', tag = 'td') {
    const c = document.createElement(tag);
    if (text) c.textContent = text;
    tr.append(c);
    return c;
}

function render() {
    const h = $('head');
    h.replaceChildren();
    const hr = document.createElement('tr');
    h.append(hr);
    ['№', 'Аты-жөні', '%ФБ (0–50)'].forEach(x => cell(hr, x, 'th'));

    for (let i = 0; i < abCount; i++) {
        const th = cell(hr, 'АБ ' + (i + 1), 'th');
        const small = document.createElement('small');
        const input = document.createElement('input');
        small.textContent = 'Ең жоғары ұпай';
        input.value = maxima[i] ?? String(gradeMax());
        input.setAttribute('aria-label', 'АБ ' + (i + 1) + ' ең жоғары ұпай');
        input.inputMode = 'decimal';
        input.addEventListener('input', () => {
            maxima[i] = input.value;
            update();
        });
        th.append(small, input);
    }
    ['%АБ', 'Жалпы пайыз', 'Ұсынылатын баға', 'Әрекет'].forEach(x => cell(hr, x, 'th'));

    const body = $('body');
    body.replaceChildren();
    rows.forEach((r, index) => {
        const tr = document.createElement('tr');
        body.append(tr);
        cell(tr, index + 1);
        cell(tr).append(inp(r.name, 'Оқушы ' + (index + 1) + ' аты-жөні', v => r.name = v, 'name'));
        cell(tr).append(inp(r.fb, 'Оқушы ' + (index + 1) + ' ФБ пайызы', v => r.fb = v));
        for (let i = 0; i < abCount; i++) {
            cell(tr).append(inp(r.ab[i] ?? '', 'АБ ' + (i + 1) + ' ұпай', v => r.ab[i] = v));
        }
        for (let i = 0; i < 3; i++) {
            cell(tr, '', 'td').className = 'output result';
        }
        const btn = document.createElement('button');
        btn.className = 'delete';
        btn.innerHTML = '<i class="fas fa-trash"></i> Жою';
        btn.setAttribute('aria-label', (index + 1) + '-оқушыны жою');
        btn.onclick = () => {
            if (confirm('Осы оқушының жолын жою керек пе?')) {
                rows.splice(index, 1);
                render();
            }
        };
        cell(tr).append(btn);
    });
    update();
}

function update() {
    let ready = 0;
    document.querySelectorAll('#body tr').forEach((tr, i) => {
        const r = rows[i],
            c = calculate(r),
            out = tr.querySelectorAll('.output');
        out[0].textContent = fmt(c.a);
        out[1].replaceChildren();
        out[2].replaceChildren();

        if (c.errs.length) {
            out[1].textContent = c.errs.join(' ');
            out[1].className = 'output error';
            out[2].textContent = '—';
        } else if (c.total !== null) {
            out[1].textContent = fmt(c.total);
            const small = document.createElement('div');
            small.className = 'muted';
            small.textContent = 'Жуықпен ' + c.rounded + '%';
            out[1].append(small);

            const g = grade(c.rounded);
            const badge = document.createElement('span');
            badge.className = 'badge ' + (g === 2 ? 'red' : g === 3 ? 'orange' : g === 4 ? 'green' : 'cyan');
            badge.textContent = g;
            out[2].append(badge);
            ready++;
        } else {
            out[1].textContent = '—';
            out[1].className = 'output result';
            out[2].textContent = '—';
        }

        const ins = tr.querySelectorAll('input');
        const fv = num(r.fb);
        ins[1].classList.toggle('invalid', r.fb.trim() !== '' && !valid(fv, 50));
        for (let j = 0; j < abCount; j++) {
            const v = num(r.ab[j]),
                m = num(maxima[j]);
            ins[j + 2].classList.toggle('invalid', r.ab[j].trim() !== '' && (!valid(m, Infinity) || m === 0 || !valid(v, m)));
        }
    });
    $('status').textContent = 'Оқушы: ' + rows.length + ' · Нәтижесі есептелген: ' + ready;
    const readyEl = $('ready');
    if (readyEl) readyEl.textContent = ready + ' оқушы';
}

$('grade').onchange = () => {
    maxima = Array(abCount).fill(String(gradeMax()));
    render();
};
$('abcount').onchange = () => {
    abCount = Number($('abcount').value);
    maxima = Array.from({
        length: abCount
    }, (_, i) => maxima[i] ?? String(gradeMax()));
    rows.forEach(r => r.ab = Array.from({
        length: abCount
    }, (_, i) => r.ab[i] ?? ''));
    render();
};
$('add').onclick = () => {
    rows.push(blank());
    render();
    $('body').lastElementChild.querySelector('.name').focus();
};
$('batch').onclick = () => {
    const names = $('names').value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    rows.push(...names.map(blank));
    $('names').value = '';
    render();
};
$('sample').onclick = () => {
    if (rows.some(r => r.fb || r.ab.some(Boolean)) && !confirm('Үлгі деректерді жүктеу арқылы бар мәліметтер өзгереді. Жалғастыру керек пе?')) return;
    abCount = 2;
    $('abcount').value = '2';
    maxima[0] = String(gradeMax());
    maxima[1] = String(gradeMax());
    let r = blank('* Үлгі оқушы');
    r.fb = '40';
    r.ab = [String(Math.round(gradeMax() * 0.75)), String(Math.round(gradeMax() * 0.8))];
    rows.push(r);
    render();
};
$('print').onclick = () => window.print();
$('csv').onclick = () => {
    const head = ['Сынып', 'Аты-жөні', '%ФБ (0–50)', ...Array.from({
        length: abCount
    }, (_, i) => 'АБ ' + (i + 1) + ' ұпай (ең жоғары ' + maxima[i] + ')'), '%АБ', 'Жалпы пайыз', 'Жуықталған пайыз', 'Ұсынылатын баға', 'Ескерту'];
    const quote = v => '"' + String(v ?? '').replace(/^[=+@\-]/, "'$&").replace(/"/g, '""') + '"';
    const data = rows.map(r => {
        const c = calculate(r);
        return [
            $('grade').value,
            r.name,
            r.fb,
            ...r.ab,
            fmt(c.a),
            fmt(c.total),
            c.rounded ?? '',
            c.total === null ? '' : grade(c.rounded),
            c.errs.join(' ') || (c.total === null ? (c.hasAb ? 'ФБ пайызы енгізілмеген' : 'АБ ұпайы енгізілмеген') : '')
        ];
    });
    let csv = '\uFEFF' + [head, ...data].map(row => row.map(quote).join(';')).join('\r\n');
    let url = URL.createObjectURL(new Blob([csv], {
        type: 'text/csv;charset=utf-8;'
    }));
    let a = document.createElement('a');
    a.href = url;
    a.download = 'toqsan_natizheleri.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
};

rows.push(blank());
render();
