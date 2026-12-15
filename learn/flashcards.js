let cards = [], i = 0;
const el = document.getElementById("card");

function approved(sign) {
  return sign.reviewStatus === "approved" && sign.consent && sign.consent.documented === true;
}

async function load() {
  try {
    const langs = await (await fetch("../data/languages.json")).json();
    for (const language of langs.languages || []) {
      try {
        const data = await (await fetch("../data/signs/" + language.id + ".json")).json();
        cards.push(...(data.signs || []).filter(approved));
      } catch {
        /* A missing language file leaves the deck unchanged. */
      }
    }
  } catch {
    /* show() reports the empty deck. */
  }
  show();
}

function show() {
  el.replaceChildren();
  if (!cards.length) {
    const p = document.createElement("p");
    p.textContent = "No approved entries available yet.";
    el.append(p);
    return;
  }
  const sign = cards[i % cards.length];
  const heading = document.createElement("h2");
  heading.textContent = sign.gloss || sign.id;
  const meaning = document.createElement("p");
  meaning.textContent = sign.meaning || "";
  el.append(heading, meaning);
}

document.getElementById("next").onclick = () => { i++; show(); };
load();
