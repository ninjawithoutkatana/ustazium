window.onload = function() {

    let arr = [1, 2, 3, 4];

    for (let i = 0; i < arr.length; i++) {
        let body = document.getElementById("card_" + arr[i])
        let referenceImage = document.getElementById("img_" + arr[i]);
        let canvas = document.createElement("canvas");
        canvas.width = referenceImage.offsetWidth
        canvas.height = referenceImage.offsetHeight
        let context = canvas.getContext('2d')
        context.drawImage(referenceImage, 0, 0);
        let randomX = Math.floor(Math.random() * (referenceImage.offsetWidth - 1) + 1)
        let randomY = Math.floor(Math.random() * (referenceImage.offsetHeight - 1) + 1)
        let color = context.getImageData(randomX, randomY, 1, 1).data
        body.style.backgroundColor = `rgb(${color[0]},${color[1]},${color[2]})`
    }
}

const cardsData = [{
        id: "card_1",
        title: "Adjectives",
        description: `<p>
						Бұл карточка ағылшын тіліндегі сын есімдер туралы ойындарға арналған.
					</p>
					<p>
						<b>Жинақтаманың ішінде 11 ойын түрі бар:</b>
					</p>
					<ol>
						<li>Adjectives new words</li>
						<li>Ghostbuster</li>
						<li>Guess the word</li>
						<li>How are you feeling</li>
						<li>Opposites: Help Tweety Bird save the good eggs</li>
						<li>Opposites: Flashcards picture</li>
						<li>Pick the adjective activities</li>
						<li>Pluck the daisy</li>
						<li>Possessive adjectives</li>
						<li>The book of superlatives</li>
						<li>Watching the stars</li>
					</ol>`,
        previewImg: "/visual/preview/pack_adjectives.png",
        downloadLink: "/files/pack_adjectives.zip"
    },
    {
        id: "card_2",
        title: "Adverbs",
        description: "Бұл карточка ағылшын тіліндегі үстеулер туралы материалдар жинағы.",
        previewImg: "/visual/preview/pack_adverbs.png",
        downloadLink: "/files/pack_adverbs.zip"
    },
    {
        id: "card_3",
        title: "Alphabet",
        description: "Ағылшын алфавитін үйренуге арналған ойындар мен жаттығулар.",
        previewImg: "/visual/preview/pack_alphabet.png",
        downloadLink: "/files/pack_alphabet.zip"
    },
    {
        id: "card_4",
        title: "Animals",
        description: "Ағылшын тілінде жануарлар туралы ойындар мен сөздік.",
        previewImg: "/visual/preview/pack_animals.png",
        downloadLink: "/files/pack_animals.zip"
    }
];

function openModalWithCard(cardId) {
    const cardData = cardsData.find(card => card.id === cardId);
    if (!cardData) return;

    const modal = document.querySelector('.dialog');
    if (modal) {
        modal.style.width = '90vw';
        modal.style.overflow = 'hidden';
    }

    const previewImg = document.querySelector('.material_preview');
    previewImg.src = cardData.previewImg;
    previewImg.alt = cardData.title;
    previewImg.style.width = '50%';
    previewImg.style.height = 'auto';

    const titleText = document.querySelector('.dialog_title_text');
    titleText.textContent = cardData.title;
    titleText.style.fontSize = '1.5rem';
    titleText.style.fontWeight = 'bold';
    titleText.style.margin = '0';

    const descriptions = document.querySelectorAll('.dialog_description');
    if (descriptions.length > 1) descriptions[1].innerHTML = cardData.description;

    const downloadLink = document.querySelector('.download_link');
    downloadLink.href = cardData.downloadLink;

    const itemId = `item${cardId.split('_')[1]}`;
    const likePlaceholder = document.querySelector('.like_placeholder');
    likePlaceholder.innerHTML = '';

    const likeDiv = document.createElement('div');
    likeDiv.setAttribute('data-item-id', itemId);

    const likeBtn = document.createElement('button');
    likeBtn.setAttribute('data-like-btn', '');
    likeBtn.innerHTML = '<i class="fas fa-heart"></i> ';
    likeBtn.style.marginTop = '10px';

    const likeCountSpan = document.createElement('span');
    likeCountSpan.setAttribute('data-like-count', '');
    likeCountSpan.innerHTML = '<i class="fas fa-sync-alt"></i>';

    likeBtn.appendChild(likeCountSpan);
    likeDiv.appendChild(likeBtn);
    likePlaceholder.appendChild(likeDiv);

    (async function initializeLikes() {
        await initLikes();
    })();

    document.getElementById('open-dialog').checked = true;
}

document.querySelectorAll('.carousel_item').forEach(item => {
    item.addEventListener('click', () => {
        const cardId = item.getAttribute('data-card-id');
        if (!cardId) return;
        openModalWithCard(cardId);
    });
});

document.querySelectorAll('.card_link').forEach(link => {
    link.addEventListener('click', e => {
        e.preventDefault();
        const cardId = link.getAttribute('data-card-id');
        if (!cardId) return;
        openModalWithCard(cardId);
    });
});
