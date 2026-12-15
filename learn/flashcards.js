let cards = [];
let index = 0;
const card = document.getElementById("card");

function text(key) {
  return window.WorldSign && WorldSign.t ? WorldSign.t(key) : key;
}

function approved(sign) {
  return sign.reviewStatus === "approved" && sign.consent && sign.consent.documented === true;
}

async function load() {
  try {
    const response = await fetch("/data/catalog-stats.json");
    if (!response.ok) throw new Error("stats");
    const stats = await response.json();
    const languages = Object.entries(stats.approvedWithConsentByLanguage || {}).filter((entry) => entry[1] > 0);
    for (const [id] of languages) {
      try {
        const file = await fetch("/data/signs/" + encodeURIComponent(id) + ".json");
        if (!file.ok) continue;
        const data = await file.json();
        cards.push(...(data.signs || []).filter(approved));
      } catch (error) {
        /* a missing language file leaves the deck unchanged */
      }
    }
  } catch (error) {
    /* show() reports the empty deck */
  }
  show();
}

function show() {
  card.replaceChildren();
  if (!cards.length) {
    const message = document.createElement("p");
    message.textContent = text("flash_empty");
    card.append(message);
    return;
  }
  const sign = cards[index % cards.length];
  const heading = document.createElement("h2");
  heading.textContent = window.WorldSign && WorldSign.displayGloss ? WorldSign.displayGloss(sign) : (sign.gloss || sign.id);
  const meaning = document.createElement("p");
  meaning.textContent = sign.meaning || "";
  card.append(heading, meaning);
}

document.getElementById("next").addEventListener("click", () => {
  index += 1;
  show();
});
document.addEventListener("worldsign:language", show);
load();
