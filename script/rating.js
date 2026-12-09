const VOTE_STORAGE_PREFIX = "ustazium-vote-";
let ratingsData = {};
const API_BASE = (window.USTAZIUM_ACCOUNTS_API || "https://ustazium-accounts.ninjawithoutkatana.workers.dev").replace(/\/$/, "");

function updateSummary(id, summaryEl) {
    const ratings = ratingsData[id] || [];
    const count = ratings.length;
    const avg = count ? (ratings.reduce((a, b) => a + b, 0) / count).toFixed(1) : "0.0";
    if (summaryEl) {
        summaryEl.innerText = `${avg} (${count})`;
    }
}

function getMyVote(itemId) {
    try {
        const v = Number(localStorage.getItem(VOTE_STORAGE_PREFIX + itemId));
        return v >= 1 && v <= 5 ? v : null;
    } catch (e) {
        return null;
    }
}

function setMyVote(itemId, value) {
    try {
        localStorage.setItem(VOTE_STORAGE_PREFIX + itemId, String(value));
    } catch (e) {}
}

async function submitRating(itemId, rating) {
    const r = await fetch(API_BASE + "/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: itemId, rating: rating })
    });
    if (!r.ok) throw new Error("Дауыс қабылданбады");
    ratingsData[itemId] = (await r.json()).ratings || [];
    setMyVote(itemId, rating);
}

function initApp() {
    fetch(API_BASE + "/ratings")
        .then(r => {
            if (!r.ok) throw new Error("Жүктеу қатесі");
            return r.json();
        })
        .then(data => {
            ratingsData = data || {};

            document.querySelectorAll(".block").forEach(block => {
                const itemId = block.dataset.id;
                if (!itemId) return;
                const inputs = block.querySelectorAll("input[name]");
                const summary = block.querySelector(".summary");
                updateSummary(itemId, summary);

                const mine = getMyVote(itemId);
                if (mine !== null) {
                    const mineInput = block.querySelector(`input[value="${mine}"]`);
                    if (mineInput) mineInput.checked = true;
                }

                inputs.forEach(input => {
                    input.addEventListener("change", () => {
                        submitRating(itemId, +input.value)
                            .then(() => { updateSummary(itemId, summary); if (window.UstaziumFX) UstaziumFX.celebrate(); })
                            .catch(err => console.error("Сақтау сәтсіз аяқталды:", err));
                    });
                });
            });
        })
        .catch(err => console.error("Деректі жүктеу мүмкін болмады:", err));
}

document.addEventListener("DOMContentLoaded", initApp);
