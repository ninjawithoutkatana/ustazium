'use strict';
let count = 2,
    maxima = ['', '', '', '', ''],
    tmax = '',
    rows = [];
const $ = id => document.getElementById(id);

function num(v) {
    const s = String(v).trim().replace(',', '.');
    return s === '' ? null : /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
}

function valid(n, max) {
    return n !== null && Number.isFinite(n) && n >= 0 && n <= max;
}

function grade(p) {
    return p >= 85 ? 5 : p >= 65 ? 4 : p >= 40 ? 3 : 2;
}

function calculate(r) {
    let err = [],
        sum = 0,
        den = 0,
        used = 0;
    const fb = num(r.fb);
    if (fb !== null && !valid(fb, 25)) err.push('ФБ пайызы 0–25 аралығында болуы керек.');
    for (let i = 0; i < count; i++) {
        const s = num(r.b[i]),
            m = num(maxima[i]);
        if (s === null) continue;
        if (!valid(m, Infinity) || m === 0 || !valid(s, m)) {
            err.push('БЖБ ' + (i + 1) + ' ұпайы мен ең жоғары ұпайды тексеріңіз.');
            continue;
        }
        sum += s;
        den += m;
        used++;
    }
    const t = num(r.t),
        tm = num(tmax);
    if (t !== null && (!valid(tm, Infinity) || tm === 0 || !valid(t, tm))) err.push('ТЖБ ұпайы мен ең жоғары ұпайды тексеріңіз.');
    const b = den ? sum / den * 25 : null,
        tp = t !== null && valid(tm, Infinity) && tm > 0 && valid(t, tm) ? t / tm * 50 : null;
    const total = !err.length && fb !== null && b !== null && tp !== null ? fb + b + tp : null;
    return {
        err,
        b,
        tp,
        total,
        rounded: total === null ? null : Math.round(total),
        used
    };
}

function fmt(x) {
    return x === null ? '—' : x.toFixed(2).replace('.', ',') + '%';
}

function input(value, label, change, cls = '') {
    let e = document.createElement('input');
    e.type = 'text';
    e.value = value;
    e.className = cls;
    e.setAttribute('aria-label', label);
    if (cls !== 'name') e.inputMode = 'decimal';
    e.addEventListener('input', () => {
        change(e.value);
        update();
    });
    return e;
}

function cell(tr, text, tag = 'td') {
    let c = document.createElement(tag);
    if (text !== undefined) c.textContent = text;
    tr.append(c);
    return c;
}

function render() {
    const h = $('head');
    h.replaceChildren();
    let tr = document.createElement('tr');
    h.append(tr);
    ['№', 'Аты-жөні', '%ФБ (0–25)'].forEach(t => cell(tr, t, 'th'));
    for (let i = 0; i < count; i++) {
        let th = cell(tr, 'БЖБ ' + (i + 1), 'th');
        let small = document.createElement('small');
        small.textContent = 'Ең жоғары ұпай';
        th.append(small, input(maxima[i], 'БЖБ ' + (i + 1) + ' ең жоғары ұпай', v => maxima[i] = v));
    }
    let th = cell(tr, 'ТЖБ', 'th'),
        s = document.createElement('small');
    s.textContent = 'Ең жоғары ұпай';
    th.append(s, input(tmax, 'ТЖБ ең жоғары ұпай', v => tmax = v));
    ['%БЖБ', '%ТЖБ', 'Жалпы пайыз', 'Ұсынылатын баға', 'Әрекет'].forEach(t => cell(tr, t, 'th'));
    $('body').replaceChildren();
    rows.forEach((r, index) => {
        let tr = document.createElement('tr');
        $('body').append(tr);
        cell(tr, index + 1);
        cell(tr).append(input(r.name, 'Оқушы ' + (index + 1) + ' аты-жөні', v => r.name = v, 'name'));
        cell(tr).append(input(r.fb, 'Оқушы ' + (index + 1) + ' ФБ пайызы', v => r.fb = v));
        for (let i = 0; i < count; i++) cell(tr).append(input(r.b[i], 'Оқушы ' + (index + 1) + ' БЖБ ' + (i + 1), v => r.b[i] = v));
        cell(tr).append(input(r.t, 'Оқушы ' + (index + 1) + ' ТЖБ', v => r.t = v));
        for (let i = 0; i < 4; i++) cell(tr).className = 'output result';
        let btn = document.createElement('button');
        btn.innerHTML = '<i class="fas fa-trash"></i> Жою';
        btn.className = 'delete';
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
    $('body').querySelectorAll('tr').forEach((tr, i) => {
        let r = rows[i],
            c = calculate(r),
            out = tr.querySelectorAll('.output');
        out[0].textContent = fmt(c.b);
        out[1].textContent = fmt(c.tp);
        out[2].replaceChildren();
        out[3].replaceChildren();
        if (c.err.length) {
            out[2].textContent = c.err.join(' ');
            out[2].className = 'output error';
        } else {
            out[2].className = 'output result';
            out[2].textContent = fmt(c.total);
            if (c.total !== null) {
                let small = document.createElement('div');
                small.className = 'muted';
                small.textContent = 'Жуықпен ' + c.rounded + '%';
                out[2].append(small);

                let g = grade(c.rounded);
                let scoreClass = g === 2 ? 'red' : g === 3 ? 'orange' : g === 4 ? 'green' : 'cyan';

                let badge = document.createElement('span');
                badge.className = 'badge ' + scoreClass;
                badge.textContent = g;
                out[3].append(badge);
                ready++;
            } else {
                out[3].textContent = '—';
            }
        }
        let ins = tr.querySelectorAll('input');
        ins[1].setAttribute('aria-invalid', r.fb.trim() !== '' && !valid(num(r.fb), 25));
        for (let j = 0; j < count; j++) {
            ins[j + 2].setAttribute('aria-invalid', r.b[j].trim() !== '' && (!valid(num(maxima[j]), Infinity) || num(maxima[j]) === 0 || !valid(num(r.b[j]), num(maxima[j]))));
        }
        ins[count + 2].setAttribute('aria-invalid', r.t.trim() !== '' && (!valid(num(tmax), Infinity) || num(tmax) === 0 || !valid(num(r.t), num(tmax))));
    });
    $('status').textContent = 'Оқушы: ' + rows.length + ' · Нәтижесі есептелген: ' + ready;
}

function blank(name = '') {
    return {
        name,
        fb: '',
        b: ['', '', '', '', ''],
        t: ''
    };
}
$('add').onclick = () => {
    rows.push(blank());
    render();
    $('body').lastElementChild.querySelector('.name').focus();
};
$('batch').onclick = () => {
    let names = $('names').value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    rows.push(...names.map(blank));
    $('names').value = '';
    render();
};
$('count').onchange = () => {
    count = Number($('count').value);
    render();
};
$('example').onclick = () => {
    if (rows.some(r => r.fb || r.t || r.b.some(Boolean)) && !confirm('Үлгі үшін БЖБ саны 2, ең жоғары ұпайлар 11, 10 және ТЖБ 24 болып өзгереді. Жалғастыру керек пе?')) return;
    count = 2;
    $('count').value = '2';
    maxima[0] = '11';
    maxima[1] = '10';
    tmax = '24';
    let r = blank('* Үлгі оқушы');
    r.fb = '22,5';
    r.b[0] = '10';
    r.b[1] = '8';
    r.t = '22';
    rows.push(r);
    render();
};
$('print').onclick = () => window.print();
$('csv').onclick = () => {
    const head = ['Аты-жөні', '%ФБ', ...Array.from({
        length: count
    }, (_, i) => 'БЖБ ' + (i + 1) + ' (ұпай / максимум)'), 'ТЖБ (ұпай / максимум)', '%БЖБ', '%ТЖБ', 'Жалпы пайыз', 'Жуықталған пайыз', 'Ұсынылатын баға', 'Ескерту'];
    let data = rows.map(r => {
        let c = calculate(r);
        return [
            r.name,
            r.fb,
            ...r.b.slice(0, count).map((s, i) => s === '' ? '' : s + ' (барлығы ' + maxima[i] + ')'),
            r.t === '' ? '' : r.t + ' (барлығы ' + tmax + ')',
            fmt(c.b),
            fmt(c.tp),
            fmt(c.total),
            c.rounded === null ? '' : c.rounded,
            c.total === null ? '' : grade(c.rounded),
            c.err.join(' ') || (c.total === null ? 'Деректер толық емес' : c.used < count ? 'Кейбір БЖБ енгізілмеген' : '')
        ];
    });
    const quote = v => '"' + String(v).replace(/^[=+@\-]/, "'$&").replace(/"/g, '""') + '"';
    let csv = '\uFEFF' + [head, ...data].map(r => r.map(quote).join(';')).join('\r\n');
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
