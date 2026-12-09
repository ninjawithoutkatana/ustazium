const materials = [{
        id: 1,
        title: "Methodological recommendations for Summative Assessment GRADE 3",
        type: "БЖБ, ТЖБ",
        class: "3 сынып",
        format: "PDF",
        formatIcon: "/visual/icon/icon_pdf.svg",
        downloadLink: "https://getfile.dokpub.com/yandex/get/https://disk.yandex.com/i/gCk3_W2LekQ6Ww"
    },
    {
        id: 2,
        title: "Methodological recommendations for Summative Assessment GRADE 4",
        type: "БЖБ, ТЖБ",
        class: "4 сынып",
        format: "PDF",
        formatIcon: "/visual/icon/icon_pdf.svg",
        downloadLink: "https://getfile.dokpub.com/yandex/get/https://disk.yandex.com/i/x1hw6LBBO5NO5g"
    },
    {
        id: 3,
        title: "Specification of Summative Assessment for the UNIT GRADE 5 (аудио жоқ)",
        type: "БЖБ",
        class: "5 сынып",
        format: "PDF",
        formatIcon: "/visual/icon/icon_pdf.svg",
        downloadLink: "https://getfile.dokpub.com/yandex/get/https://disk.yandex.com/i/Mg_oAn-ioxrT4Q"
    },
    {
        id: 4,
        title: "Specification of Summative Assessment for the TERM GRADE 5",
        type: "ТЖБ",
        class: "5 сынып",
        format: "PDF",
        formatIcon: "/visual/icon/icon_pdf.svg",
        downloadLink: "https://getfile.dokpub.com/yandex/get/https://disk.yandex.com/i/anAqpyleEewEFg"
    },
    {
        id: 5,
        title: "Specification of Summative Assessment GRADE 6",
        type: "БЖБ, ТЖБ",
        class: "6 сынып",
        format: "ZIP",
        formatIcon: "/visual/icon/icon_zip.svg",
        downloadLink: "https://getfile.dokpub.com/yandex/get/https://disk.yandex.com/d/pKyiZAokxaxMLg"
    },
    {
        id: 6,
        title: "Specification of Summative Assessment GRADE 7",
        type: "БЖБ, ТЖБ",
        class: "7 сынып",
        format: "ZIP",
        formatIcon: "/visual/icon/icon_zip.svg",
        downloadLink: "https://getfile.dokpub.com/yandex/get/https://disk.yandex.com/d/8q7kDu8gxTOgfw"
    },
    {
        id: 7,
        title: "Specification of Summative Assessment GRADE 8",
        type: "БЖБ, ТЖБ",
        class: "8 сынып",
        format: "ZIP",
        formatIcon: "/visual/icon/icon_zip.svg",
        downloadLink: "https://getfile.dokpub.com/yandex/get/https://disk.yandex.com/d/wtcyMHyvw37Z3w"
    },
    {
        id: 8,
        title: "Specification of Summative Assessment GRADE 9",
        type: "БЖБ, ТЖБ",
        class: "9 сынып",
        format: "ZIP",
        formatIcon: "/visual/icon/icon_zip.svg",
        downloadLink: "url"
    }
];

const rows = document.querySelectorAll('.material-row');
const dialogToggle = document.getElementById('open-dialog');

const dialogContent = {
    title: document.querySelector('.dialog_title'),
    type: document.querySelector('.status.green'),
    grade: document.querySelector('.status.blue'),
    description: document.querySelectorAll('.dialog_description')[1],
    downloadLink: document.querySelector('.remotebutton'),
    formatIcon: document.querySelector('.format_icon'),
    formatText: document.querySelector('.format_text')
};

const typeClassMap = {
    "БЖБ": "yellow",
    "ТЖБ": "red",
    "БЖБ, ТЖБ": "green"
};

rows.forEach(row => {
    row.addEventListener('click', () => {
        const id = row.getAttribute('data-id');
        const material = materials.find(m => m.id == id);
        if (!material) return;

        dialogContent.title.innerText = 'Материал туралы мәліметтер';
        dialogContent.type.innerText = material.type;
        dialogContent.grade.innerText = material.class;
        dialogContent.description.innerText = material.title;
        dialogContent.formatText.innerText = material.format;
        dialogContent.formatIcon.src = material.formatIcon;
        dialogContent.downloadLink.href = material.downloadLink;

        const typeClass = typeClassMap[material.type] || 'yellow';
        dialogContent.type.className = 'status';
        dialogContent.type.classList.add(typeClass);

        dialogToggle.checked = true;
    });
});
