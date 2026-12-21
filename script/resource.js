(function () {
    'use strict';
    const A = window.UstaziumAccount;
    const FREE = 'free', PAID = 'paid';
    const PP = '/visual/icon/icon_powerpoint.svg', WD = '/visual/icon/icon_word.svg';
    const base = [
        { icon: PP, prev: 1, paid: true, date: '22.01.2023', tag: 'english presentation', title: 'Animals & Degrees of Comparison', desc: 'Жануарлар және Сын есімнің шырайлары' },
        { icon: PP, prev: 2, date: '22.01.2023', tag: 'english presentation', title: 'Flora and Fauna in Kazakhstan', desc: 'Қазақстанның флора және фаунасы', link: 'https://getfile.dokpub.com/yandex/get/https://disk.yandex.com/i/yFs81RR6Tm88Gw' },
        { icon: PP, prev: 3, date: '23.01.2023', tag: 'english presentation', title: 'Past Simple', desc: 'Жай өткен шақ', link: 'https://getfile.dokpub.com/yandex/get/https://disk.yandex.com/i/IikccFFhinisJQ' },
        { icon: PP, prev: 4, date: '23.01.2023', tag: 'english presentation', title: 'Have got: affirmative', desc: 'Иелік ету, адамдар мен заттарға байланысты қолданылатын етістік', link: 'https://getfile.dokpub.com/yandex/get/https://disk.yandex.com/i/YobyljIm-aKp8w' },
        { icon: PP, prev: 5, paid: true, date: '23.01.2023', tag: 'english presentation', title: 'Wh-questions', desc: 'Арнайы сұраулар. Жиі қолданылатын сұраулы сөздер' },
        { icon: WD, prev: 6, paid: true, date: '23.01.2023', tag: 'әдіс-тәсіл', title: 'Әдіс-тәсілдер жинағы', desc: 'Сабақта қолданылатын әдіс-тәсілдермен психологиялық тренингтер жинағы' },
        { icon: WD, prev: 7, paid: true, date: '23.01.2023', tag: 'әдіс-тәсіл', title: 'Әдіс-тәсілдер қоймасы', desc: 'Оқытудағы жаңа әдіс-тәсілдер қоржыны' }
    ];
    const ICONS = { PDF: 'icon_pdf', DOCX: 'icon_word', PPTX: 'icon_powerpoint', XLSX: 'icon_doc', ZIP: 'icon_zip', MP3: 'icon_mp3' };
    const two = n => String(n).padStart(2, '0');
    const dateOf = t => { const d = new Date(t); return two(d.getDate()) + '.' + two(d.getMonth() + 1) + '.' + d.getFullYear(); };

    let items = base.map(b => ({ icon: b.icon, thumb: '/visual/preview/preview_resource(' + b.prev + ').png', paid: !!b.paid, date: b.date, tag: b.tag, title: b.title, desc: b.desc, link: b.link, by: '' }));

    const list = document.getElementById('rsList');
    const search = document.getElementById('rsSearch');
    const count = document.getElementById('rsCount');
    const more = document.getElementById('rsMore');
    const STEP = 8;
    let shown = STEP;

    const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

    const card = it => {
        const row = mk('div', 'rs-item');
        const th = mk('div', 'rs-thumb' + (it.thumb ? '' : ' rs-thumb-icon'));
        if (it.thumb) {
            const img = mk('img');
            img.loading = 'lazy';
            img.alt = '';
            img.src = it.thumb;
            th.append(img);
        }
        const ic = mk('img', 'rs-fmt');
        ic.alt = '';
        ic.src = it.icon;
        th.append(ic);
        const info = mk('div', 'rs-info');
        const meta = mk('div', 'rs-meta');
        const badge = mk('span', 'rs-badge ' + (it.paid ? PAID : FREE));
        const bi = mk('i', 'fas ' + (it.paid ? 'fa-money-bill' : 'fa-thumbs-up'));
        badge.append(bi, document.createTextNode(' ' + (it.paid ? 'Ақылы' : 'Тегін')));
        meta.append(badge, mk('span', '', it.date));
        if (it.tag) meta.append(mk('span', 'rs-tag', '#' + it.tag));
        if (it.by) meta.append(mk('span', '', 'Қосқан: ' + it.by));
        info.append(meta, mk('h4', 'rs-title', it.title));
        if (it.desc) info.append(mk('p', 'rs-desc', it.desc));
        let go;
        if (it.paid) {
            go = mk('label', 'rs-btn');
            go.htmlFor = 'open-dialog';
            go.append(mk('i', 'fa-solid fa-cart-arrow-down'), document.createTextNode(' Жүктеу'));
        } else {
            go = mk('a', 'rs-btn');
            go.href = /^https:\/\//i.test(it.link || '') ? it.link : '#';
            go.target = '_blank';
            go.rel = 'noopener noreferrer';
            go.append(mk('i', 'fas fa-download'), document.createTextNode(' Жүктеу'));
        }
        row.append(th, info, go);
        return row;
    };

    const render = () => {
        const q = search.value.trim().toLowerCase();
        const found = items.filter(it => !q || (it.title + ' ' + (it.desc || '') + ' ' + (it.tag || '')).toLowerCase().includes(q));
        list.replaceChildren();
        found.slice(0, shown).forEach(it => list.append(card(it)));
        if (!found.length) list.append(mk('p', 'rs-empty', 'Ештеңе табылмады.'));
        count.textContent = 'Табылды: ' + found.length;
        more.hidden = found.length <= shown;
    };

    search.addEventListener('input', () => { shown = STEP; render(); });
    more.addEventListener('click', () => { shown += STEP; render(); });

    const addBtn = document.getElementById('addResourceBtn');
    if (addBtn) {
        if (A) addBtn.addEventListener('click', () => A.addMaterial(() => {
            addBtn.textContent = 'Жіберілді. Тексеруден кейін көрінеді';
            addBtn.disabled = true;
        }, 'resource'));
        else addBtn.hidden = true;
    }

    render();
    if (A) {
        A.api('/materials?sec=resource').then(res => {
            const mine = (res.items || []).filter(m => m.sec === 'resource').map(m => ({
                icon: '/visual/icon/' + (ICONS[m.format] || 'icon_doc') + '.svg',
                thumb: '',
                paid: false,
                date: dateOf(m.at),
                tag: m.subject && m.subject !== 'Жалпы' ? m.subject : '',
                title: m.title,
                desc: m.desc,
                link: m.link,
                by: m.by
            }));
            items = mine.concat(items);
            render();
        }).catch(() => { });
    }
})();
