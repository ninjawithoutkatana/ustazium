const instruments = document.querySelectorAll(".instrument_case");

const openInstruments = (instrument) => {
    const content = instrument.querySelector(".instrument_page");
    instrument.classList.add("instrument_case_active");
    content.style.maxHeight = content.scrollHeight + "px";
};

const closeInstruments = (instrument) => {
    const content = instrument.querySelector(".instrument_page");
    instrument.classList.remove("instrument_case_active");
    content.style.maxHeight = null;
};

instruments.forEach((instrument) => {
    const intro = instrument.querySelector(".instrument_intro");
    const content = instrument.querySelector(".instrument_page");

    if (intro && content) {
        intro.onclick = () => {
            if (content.style.maxHeight) {
                closeInstruments(instrument);
            } else {
                instruments.forEach((item) => closeInstruments(item));
                openInstruments(instrument);
            }
        };
    }
});

let globalData = {};
const API_BASE = (window.USTAZIUM_ACCOUNTS_API || "https://ustazium-accounts.ninjawithoutkatana.workers.dev").replace(/\/$/, "");
let dataLoaded = false;

function applyCountsToDom() {
    document.querySelectorAll("[id^='count_']").forEach(el => {
        const key = el.id.replace("count_", "");
        const count = globalData["usage_" + key] || 0;
        el.innerText = count + " рет";
    });
}

function refreshModalStats(instrumentId, appId) {
    const modalCountEl = document.getElementById("modalCountPlaceholder");
    if (modalCountEl) {
        const count = globalData["usage_" + instrumentId] || 0;
        modalCountEl.innerText = count + " рет";
    }

    const modalRatingEl = document.getElementById("modalRatingPlaceholder");
    if (modalRatingEl && appId) {
        const ratings = globalData[appId] || [];
        const count = ratings.length;
        const average = count ? ratings.reduce((sum, rating) => sum + rating, 0) / count : 0;
        const filled = Math.round(average);
        const starsText = "★".repeat(filled) + "☆".repeat(5 - filled);

        modalRatingEl.innerHTML = `
            <div class="block rating-view" data-id="${appId}" style="display: flex; align-items: center; gap: 6px; font-size: 14px; color: #000;">
                <span>Рейтинг: </span>
                <span class="rating-stars" aria-label="Қолданба рейтингі" style="color: #f5a623; letter-spacing: 1px;">${starsText}</span>
                <span class="summary" style="font-weight: bold; color: #000; font-size: 14px;">${average.toFixed(1)} (${count})</span>
            </div>
        `;
    }
}

function updateRatingDisplay(data) {
    document.querySelectorAll(".rating-view").forEach(block => {
        const ratings = data[block.dataset.id] || [];
        const count = ratings.length;
        const average = count ? ratings.reduce((sum, rating) => sum + rating, 0) / count : 0;
        const summary = block.querySelector(".summary");
        const stars = block.querySelector(".rating-stars");
        if (summary) summary.textContent = `${average.toFixed(1)} (${count})`;
        if (stars) {
            const filled = Math.round(average);
            stars.textContent = "★".repeat(filled) + "☆".repeat(5 - filled);
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    fetch(API_BASE + "/usage")
        .then(response => {
            if (!response.ok) throw new Error("Деректерді жүктеу қатесі");
            return response.json();
        })
        .then(data => {
            globalData = data || {};
            dataLoaded = true;
            applyCountsToDom();
            updateRatingDisplay(globalData);
            if (typeof window.onHubDataLoaded === "function") window.onHubDataLoaded();
            if (typeof window.refreshActiveHubModal === "function") {
                window.refreshActiveHubModal();
            }
        })
        .catch(error => {
            console.error("Деректерді жүктеу қатесі:", error);
            document.querySelectorAll("[id^='count_']").forEach(el => el.innerText = "0");
            updateRatingDisplay({});
        });
});

const AI_ONLY = ["oiqor", "imagegenerator", "gamegenerator", "worksheet", "textkit"];

function useInstrument(key, targetUrl) {
    if (AI_ONLY.includes(key) && window.UstaziumAccount && !window.UstaziumAccount.gate(undefined, { next: targetUrl })) return;
    const dataKey = "usage_" + key;
    const go = () => { window.location.href = targetUrl; };

    if (!dataLoaded) {
        go();
        return;
    }

    fetch(API_BASE + "/usage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: key }),
        keepalive: true
    }).catch(() => {}).finally(go);
}

(function () {
    const searchInput = document.getElementById('toolSearchInput');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.instrument_content');
    const noResults = document.getElementById('noToolsMessage');
    let activeFilter = 'all';

    function applyFilter() {
        if (!searchInput || !cards.length) return;
        const query = searchInput.value.trim().toLowerCase();
        let visibleCount = 0;

        cards.forEach(card => {
            const category = card.dataset.category || '';
            const text = card.textContent.toLowerCase();
            const matchesCategory = activeFilter === 'all' || category === activeFilter;
            const matchesQuery = !query || text.includes(query);
            const isVisible = matchesCategory && matchesQuery;

            card.style.display = isVisible ? '' : 'none';
            if (isVisible) visibleCount++;
        });

        if (noResults) {
            noResults.style.display = visibleCount === 0 ? 'block' : 'none';
        }
    }

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeFilter = btn.dataset.filter;
            applyFilter();
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', applyFilter);
    }
})();
