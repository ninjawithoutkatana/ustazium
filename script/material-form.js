(function () {
    'use strict';
    const A = window.UstaziumAccount;
    if (!A) return;
    const { el, field, modal } = A;

    const MAT = {
        types: ['Оқушы кітабы', 'Мұғалім кітабы', 'Жұмыс дәптері', 'Жауаптар', 'Аудиофайлдар', 'Презентация', 'Сабақ жоспары', 'Жұмыс парағы', 'Басқа'],
        formats: ['PDF', 'DOCX', 'PPTX', 'XLSX', 'ZIP', 'MP3', 'Сілтеме'],
        classes: ['Барлық сынып'].concat(Array.from({ length: 11 }, (_, i) => (i + 1) + ' сынып')),
        icons: { PDF: 'icon_pdf', DOCX: 'icon_word', PPTX: 'icon_powerpoint', XLSX: 'icon_doc', ZIP: 'icon_zip', MP3: 'icon_mp3', 'Сілтеме': 'icon_doc' },
        typeColor: { 'Оқушы кітабы': 'green', 'Мұғалім кітабы': 'red', 'Жұмыс дәптері': 'green', 'Жауаптар': 'red', 'Аудиофайлдар': 'yellow' }
    };
    A.MAT = MAT;

    const select = (list, value) => {
        const s = el('select', 'ua-select');
        list.forEach(v => { const o = el('option', '', v); o.value = v; s.append(o); });
        if (value) s.value = value;
        return s;
    };
    const input = (type, ph, max) => {
        const i = el('input', 'ua-input');
        i.type = type;
        i.placeholder = ph || '';
        if (max) i.maxLength = max;
        return i;
    };

    const RES_TYPES = ['Презентация', 'Сабақ жоспары', 'Жұмыс парағы', 'Басқа'];

    A.addMaterial = (onDone, sec) => {
        if (!A.requireLogin()) return;
        const isRes = sec === 'resource';
        modal(isRes ? 'Ресурс қосу' : 'Материал қосу', ({ body, close }) => {
            const title = input('text', 'Мысалы: 6 сынып, Present Simple тапсырмалары', 120);
            const link = input('url', 'https://drive.google.com/...', 500);
            const subject = input('text', isRes ? 'Мысалы: english presentation' : 'Мысалы: Ағылшын тілі', 40);
            const type = isRes ? select(RES_TYPES, 'Презентация') : select(MAT.types, 'Жұмыс парағы');
            const cls = select(MAT.classes);
            const format = select(MAT.formats, 'PDF');
            const author = input('text', 'Бос қалдырсаңыз, сіздің атыңыз жазылады', 80);
            const desc = el('textarea', 'ua-input');
            desc.rows = 3;
            desc.maxLength = 300;
            desc.placeholder = isRes ? 'Қысқаша: ресурс не туралы' : 'Қысқаша: материал не туралы';
            const err = el('p', 'ua-error');
            err.hidden = true;
            const row = el('div', 'ua-row2');
            row.append(field('Түрі', type), field('Сынып', cls));
            const row2 = el('div', 'ua-row2');
            row2.append(field(isRes ? 'Тақырып' : 'Пән', subject), field('Формат', format));
            const hint = el('p', 'ua-hint', 'Файлды Google Drive, Mega немесе басқа орынға жүктеп, ашық сілтемесін қойыңыз. ' + (isRes ? 'Ресурс' : 'Материал') + ' тексерілгеннен кейін жалпы бетте көрінеді.');
            const send = el('button', 'ua-btn primary', 'Жіберу');
            send.type = 'button';
            send.addEventListener('click', async () => {
                err.hidden = true;
                if (title.value.trim().length < 3) { err.textContent = 'Атауын жазыңыз.'; err.hidden = false; return; }
                if (!/^https:\/\/\S+$/i.test(link.value.trim())) { err.textContent = 'Сілтеме https:// деп басталуы керек.'; err.hidden = false; return; }
                send.disabled = true;
                try {
                    const res = await A.api('/materials', 'POST', {
                        title: title.value, link: link.value, subject: subject.value, type: type.value,
                        class: cls.value, format: format.value, author: author.value, desc: desc.value, sec: isRes ? 'resource' : 'material'
                    });
                    close();
                    if (onDone) onDone(res.item);
                } catch (e) {
                    err.textContent = e.code === 'too many' ? 'Күніне 10 жазбаға дейін қосуға болады.' : e.code === 'network' ? 'Серверге қосылу мүмкін емес.' : 'Жіберу мүмкін болмады. Деректерді тексеріңіз.';
                    err.hidden = false;
                    send.disabled = false;
                }
            });
            body.append(field('Атауы', title), field('Файлға сілтеме', link), row, row2, field('Автор', author), field('Сипаттама', desc), hint, err, send);
        });
    };
})();
