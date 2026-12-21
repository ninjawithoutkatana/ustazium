const cardsData=[{id:"card_1",title:"Adjectives",description:`<p>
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
					</ol>`,previewImg:"/visual/preview/pack_adjectives.webp"},{id:"card_2",title:"Adverbs",description:"Бұл карточка ағылшын тіліндегі үстеулер туралы материалдар жинағы.",previewImg:"/visual/preview/pack_adverbs.webp"},{id:"card_3",title:"Alphabet",description:"Ағылшын алфавитін үйренуге арналған ойындар мен жаттығулар.",previewImg:"/visual/preview/pack_alphabet.webp"},{id:"card_4",title:"Animals",description:"Ағылшын тілінде жануарлар туралы ойындар мен сөздік.",previewImg:"/visual/preview/pack_animals.webp"}];function openModalWithCard(cardId){const cardData=cardsData.find(card=>card.id===cardId);if(!cardData)return;const modal=document.querySelector(".dialog");modal&&(modal.style.width="90vw",modal.style.overflow="hidden");const previewImg=document.querySelector(".material_preview");previewImg.src=cardData.previewImg,previewImg.alt=cardData.title,previewImg.style.width="50%",previewImg.style.height="auto";const titleText=document.querySelector(".dialog_title_text");titleText.textContent=cardData.title,titleText.style.fontSize="1.5rem",titleText.style.fontWeight="bold",titleText.style.margin="0";const descriptions=document.querySelectorAll(".dialog_description");descriptions.length>1&&(descriptions[1].innerHTML=cardData.description);const itemId=`item${cardId.split("_")[1]}`,likePlaceholder=document.querySelector(".like_placeholder");likePlaceholder.innerHTML="";const likeDiv=document.createElement("div");likeDiv.setAttribute("data-item-id",itemId);const likeBtn=document.createElement("button");likeBtn.setAttribute("data-like-btn",""),likeBtn.innerHTML='<i class="fas fa-heart"></i> ',likeBtn.style.marginTop="10px";const likeCountSpan=document.createElement("span");likeCountSpan.setAttribute("data-like-count",""),likeCountSpan.innerHTML='<i class="fas fa-sync-alt"></i>',likeBtn.appendChild(likeCountSpan),likeDiv.appendChild(likeBtn),likePlaceholder.appendChild(likeDiv),(async function(){await initLikes()})(),document.getElementById("open-dialog").checked=!0}document.querySelectorAll(".carousel_item").forEach(item=>{item.addEventListener("click",()=>{const cardId=item.getAttribute("data-card-id");cardId&&openModalWithCard(cardId)})}),document.querySelectorAll(".card_link").forEach(link=>{link.addEventListener("click",e=>{e.preventDefault();const cardId=link.getAttribute("data-card-id");cardId&&openModalWithCard(cardId)})});
