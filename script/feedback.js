const API_BASE = 'https://68372aaf664e72d28e43d1b5.mockapi.io';

async function fetchLikeRecord(itemId) {
    try {
        const res = await fetch(`${API_BASE}/likes?itemId=${encodeURIComponent(itemId)}`);
        if (!res.ok) {
            console.error('Сұраныс қателігі:', res.status);
            return null;
        }
        const data = await res.json();
        if (data.length === 0) return null;
        return data[0];
    } catch (err) {
        console.error(`itemId=${itemId} үшін лайктарды жүктеу қатесі`, err);
        return null;
    }
}

async function createLikeRecord(itemId) {
    try {
        const res = await fetch(`${API_BASE}/likes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                itemId,
                count: 0
            })
        });
        if (!res.ok) {
            console.error('Сұраныс қателігі:', res.status);
            return null;
        }
        return await res.json();
    } catch (err) {
        console.error(`itemId=${itemId} үшін лайк жазбасын құру қатесі`, err);
        return null;
    }
}

async function updateLikeRecord(likeRecord) {
    try {
        const newCount = likeRecord.count + 1;
        const res = await fetch(`${API_BASE}/likes/${likeRecord.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                ...likeRecord,
                count: newCount
            })
        });
        return await res.json();
    } catch (err) {
        console.error(`itemId=${likeRecord.itemId} үшін лайкты жаңарту қатесі`, err);
        return likeRecord;
    }
}

async function initLikes() {
    const likeBlocks = document.querySelectorAll('[data-item-id]');

    likeBlocks.forEach(async block => {
        const itemId = block.dataset.itemId;
        const likeBtn = block.querySelector('[data-like-btn]');
        const likeCountSpan = block.querySelector('[data-like-count]');
        if (!likeCountSpan) return;

        let likeRecord = await fetchLikeRecord(itemId);

        if (!likeRecord) {
            likeRecord = await createLikeRecord(itemId);
        }

        if (!likeRecord) {
            likeCountSpan.textContent = 0;
            return;
        }

        likeCountSpan.textContent = likeRecord.count;

        if (likeBtn) {
            if (!likeBtn.dataset.listenerAdded) {
                likeBtn.addEventListener('click', async () => {
                    likeRecord = await updateLikeRecord(likeRecord);
                    likeCountSpan.textContent = likeRecord.count;
                });
                likeBtn.dataset.listenerAdded = 'true';
            }
        }
    });
};

function initComments() {
    const commentsList = document.querySelector('[data-comments-list]');
    const commentForm = document.querySelector('[data-comment-form]');
    const commentTextInput = document.querySelector('[data-text-input]');
    const paginationControls = document.querySelector('[data-pagination-controls]');
    const loginBox = document.querySelector('[data-comment-login]');
    const loginBtn = document.querySelector('[data-comment-login-btn]');
    const asBox = document.querySelector('[data-comment-as]');
    const modBox = document.querySelector('[data-moderation]');
    const noteEl = document.querySelector('[data-comment-note]');

    if (!commentsList || !commentForm || !commentTextInput || !paginationControls) return;

    const sectionId = commentsList.dataset.sectionId;
    const COMMENTS_PER_PAGE = 5;
    const LIKES_KEY = 'ustazium-comment-likes';
    let currentPage = 1;

    const account = () => window.UstaziumAccount;
    const isAdmin = () => !!(account() && account().loggedIn() && account().isAdmin());
    const currentUser = () => (account() && account().loggedIn()) ? account().user() : null;

    function likedSet() {
        try { return new Set(JSON.parse(localStorage.getItem(LIKES_KEY) || '[]')); } catch { return new Set(); }
    }

    function saveLiked(set) {
        try { localStorage.setItem(LIKES_KEY, JSON.stringify([...set])); } catch { }
    }

    function syncAuth() {
        const user = currentUser();
        commentForm.hidden = !user;
        if (loginBox) loginBox.hidden = !!user;
        if (user && asBox) asBox.textContent = user.name;
        if (noteEl && !user) noteEl.hidden = true;
        loadModeration();
        if (loginBtn) loginBtn.href = '/sign.html?next=' + encodeURIComponent(location.pathname + location.search);
    }

    async function fetchComments(page = 1) {
        try {
            const res = await fetch(`${API_BASE}/comments?sectionId=${encodeURIComponent(sectionId)}&approved=true&sortBy=timestamp&order=desc&page=${page}&limit=${COMMENTS_PER_PAGE}`);
            const data = await res.json();
            renderComments(Array.isArray(data) ? data : []);
            updatePaginationControls(Array.isArray(data) ? data.length : 0);
        } catch (err) {
            console.error('Пікірлерді жүктеу қатесі', err);
        }
    };

    async function toggleLike(id, button, countEl) {
        const liked = likedSet();
        const wasLiked = liked.has(String(id));
        button.disabled = true;
        try {
            const cur = await (await fetch(`${API_BASE}/comments/${id}`)).json();
            const base = Number(cur.likes) || 0;
            const next = Math.max(0, base + (wasLiked ? -1 : 1));
            const res = await fetch(`${API_BASE}/comments/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...cur, likes: next })
            });
            if (!res.ok) throw new Error(res.status);
            if (wasLiked) liked.delete(String(id)); else liked.add(String(id));
            saveLiked(liked);
            countEl.textContent = next;
            button.classList.toggle('is-liked', !wasLiked);
            button.setAttribute('aria-pressed', String(!wasLiked));
        } catch (err) {
            console.error('Лайк қатесі', err);
        }
        button.disabled = false;
    }


    function adminButton(icon, label, kind, handler) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'comment-admin ' + kind;
        b.title = label;
        b.setAttribute('aria-label', label);
        const i = document.createElement('i');
        i.className = 'fas ' + icon;
        b.append(i);
        b.addEventListener('click', async () => {
            b.disabled = true;
            await handler();
            b.disabled = false;
        });
        return b;
    }

    async function removeComment(id) {
        if (!isAdmin() || !confirm('Пікірді жою керек пе?')) return;
        try {
            const res = await fetch(`${API_BASE}/comments/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error(res.status);
        } catch (err) {
            console.error('Пікірді жою қатесі', err);
        }
        fetchComments(currentPage);
        loadModeration();
    }

    async function approveComment(item) {
        if (!isAdmin()) return;
        try {
            const res = await fetch(`${API_BASE}/comments/${item.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...item, approved: true })
            });
            if (!res.ok) throw new Error(res.status);
        } catch (err) {
            console.error('Пікірді бекіту қатесі', err);
        }
        fetchComments(currentPage);
        loadModeration();
    }

    async function loadModeration() {
        if (!modBox) return;
        if (!isAdmin()) { modBox.hidden = true; modBox.innerHTML = ''; return; }
        try {
            const res = await fetch(`${API_BASE}/comments?sectionId=${encodeURIComponent(sectionId)}&sortBy=timestamp&order=desc&limit=100`);
            const all = await res.json();
            const pending = (Array.isArray(all) ? all : []).filter(c => c.approved !== true);
            modBox.innerHTML = '';
            if (!pending.length) { modBox.hidden = true; return; }
            modBox.hidden = false;
            const title = document.createElement('h2');
            title.className = 'cm-mod_title';
            title.textContent = 'Модерацияда: ' + pending.length;
            modBox.append(title);
            pending.forEach(item => {
                const row = document.createElement('div');
                row.className = 'cm-mod_item';
                const info = document.createElement('div');
                info.className = 'cm-mod_info';
                const who = document.createElement('b');
                who.textContent = item.author;
                const when = document.createElement('span');
                when.textContent = new Date(item.timestamp * 1000).toLocaleString('kk-KZ');
                const txt = document.createElement('p');
                txt.textContent = item.text;
                info.append(who, when, txt);
                const actions = document.createElement('div');
                actions.className = 'cm-mod_actions';
                actions.append(
                    adminButton('fa-check', 'Бекіту', 'is-ok', () => approveComment(item)),
                    adminButton('fa-trash', 'Жою', 'is-danger', () => removeComment(item.id))
                );
                row.append(info, actions);
                modBox.append(row);
            });
        } catch (err) {
            console.error('Модерация қатесі', err);
        }
    }

    function renderComments(comments) {
        commentsList.innerHTML = '';
        if (comments.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'cm-empty';
            empty.textContent = 'Әзірге пікірлер жоқ. Бірінші болыңыз!';
            commentsList.appendChild(empty);
            return;
        }
        const liked = likedSet();
        comments.forEach(({ id, author, text, timestamp, likes }) => {
            const dateStr = new Date(timestamp * 1000).toLocaleString('kk-KZ');
            const commentDiv = document.createElement('div');
            commentDiv.className = 'comment';

            const avatar = document.createElement('div');
            avatar.className = 'comment-avatar';
            avatar.textContent = (author || '?').trim().charAt(0).toUpperCase();

            const body = document.createElement('div');
            body.className = 'comment-body';

            const head = document.createElement('div');
            head.className = 'comment-head';

            const authorDiv = document.createElement('span');
            authorDiv.className = 'comment-author';
            authorDiv.textContent = author;

            const dateDiv = document.createElement('span');
            dateDiv.className = 'comment-date';
            dateDiv.textContent = dateStr;

            head.append(authorDiv, dateDiv);

            const textDiv = document.createElement('div');
            textDiv.className = 'comment-text';
            textDiv.textContent = text;

            const likeBtn = document.createElement('button');
            likeBtn.type = 'button';
            likeBtn.className = 'comment-like' + (liked.has(String(id)) ? ' is-liked' : '');
            likeBtn.setAttribute('aria-pressed', String(liked.has(String(id))));
            likeBtn.setAttribute('aria-label', 'Ұнады');
            const heart = document.createElement('i');
            heart.className = 'fas fa-heart';
            const count = document.createElement('span');
            count.textContent = Number(likes) || 0;
            likeBtn.append(heart, count);
            likeBtn.addEventListener('click', () => toggleLike(id, likeBtn, count));

            body.append(head, textDiv);
            commentDiv.append(avatar, body, likeBtn);
            if (isAdmin()) commentDiv.append(adminButton('fa-trash', 'Жою', 'is-danger', () => removeComment(id)));
            commentsList.appendChild(commentDiv);
        });
    };

    function updatePaginationControls(receivedCount) {
        if (receivedCount < COMMENTS_PER_PAGE && currentPage === 1) {
            paginationControls.classList.remove('visible');
            return;
        }

        paginationControls.classList.add('visible');
        paginationControls.innerHTML = `
      <button ${currentPage === 1 ? 'disabled' : ''} data-prev-btn>Алдыңғы</button>
      <span>${currentPage}-бет</span>
      <button ${receivedCount < COMMENTS_PER_PAGE ? 'disabled' : ''} data-next-btn>Келесі</button>
    `;

        const prevBtn = paginationControls.querySelector('[data-prev-btn]');
        const nextBtn = paginationControls.querySelector('[data-next-btn]');

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (currentPage > 1) {
                    currentPage--;
                    fetchComments(currentPage);
                }
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                currentPage++;
                fetchComments(currentPage);
            });
        }
    };

    commentForm.addEventListener('submit', async e => {
        e.preventDefault();

        const user = currentUser();
        if (!user) { syncAuth(); return; }

        const text = commentTextInput.value.trim();
        if (!text) return;

        const newComment = {
            sectionId,
            author: user.name,
            text,
            likes: 0,
            approved: false,
            timestamp: Math.floor(Date.now() / 1000)
        };

        try {
            await fetch(`${API_BASE}/comments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newComment)
            });
            commentTextInput.value = '';
            currentPage = 1;
            if (noteEl) noteEl.hidden = false;
            fetchComments(currentPage);
            loadModeration();
        } catch (err) {
            console.error('Пікірді қосу қатесі', err);
        };
    });

    syncAuth();
    window.addEventListener('ustazium:auth', syncAuth);
    window.addEventListener('load', syncAuth);
    fetchComments(currentPage);
}

document.addEventListener('DOMContentLoaded', () => {
    initLikes();
    initComments();
});

document.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-like-btn]');
    if (!btn) return;

    btn.style.animation = 'heartPulse 0.5s ease';
    btn.addEventListener('animationend', () => {
        btn.style.animation = '';
    }, {
        once: true
    });

    setTimeout(() => {
        fx.remove();
    }, 600);
});
