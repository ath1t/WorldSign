const text = (key) => (window.WorldSign && WorldSign.t ? WorldSign.t(key) : key);
let deck = [];
let index = 0;
let active = false;

function readProgress() {
  try {
    const parsed = JSON.parse(localStorage.getItem("worldsign-progress-v1") || "[]");
    if (Array.isArray(parsed)) return parsed.filter((item) => typeof item === "string");
  } catch (error) {
    /* ignore unreadable progress */
  }
  return [];
}

function show() {
  if (!active || !deck.length) return;
  const sign = deck[index % deck.length];
  const gloss = document.querySelector("#study-gloss");
  const meaning = document.querySelector("#study-meaning");
  gloss.textContent = window.WorldSign && WorldSign.displayGloss ? WorldSign.displayGloss(sign) : (sign.gloss || sign.id);
  meaning.textContent = text("study_hidden");
  document.querySelector("#reveal").onclick = () => {
    meaning.textContent = sign.meaning || text("meaning_missing");
  };
  document.querySelector("#known").onclick = () => {
    const progress = readProgress();
    if (!progress.includes(sign.id)) progress.push(sign.id);
    localStorage.setItem("worldsign-progress-v1", JSON.stringify(progress));
    document.querySelector("#progress").textContent = String(progress.length);
    index += 1;
    show();
  };
}

async function load() {
  const progress = readProgress();
  const progressNode = document.querySelector("#progress");
  if (progressNode) progressNode.textContent = String(progress.length);
  const response = await fetch("/data/catalog-stats.json");
  if (!response.ok) throw new Error("stats");
  const stats = await response.json();
  document.querySelector("#total").textContent = Number(stats.entries || 0).toLocaleString("en");
  document.querySelector("#reviewed").textContent = Number(stats.approvedWithConsent || 0).toLocaleString("en");
  const languages = Object.entries(stats.approvedWithConsentByLanguage || {}).filter((entry) => entry[1] > 0);
  if (!languages.length) return;
  for (const [id] of languages) {
    const file = await fetch("/data/signs/" + encodeURIComponent(id) + ".json");
    if (!file.ok) continue;
    const data = await file.json();
    deck.push(...(data.signs || []).filter((sign) => sign.reviewStatus === "approved" && sign.consent && sign.consent.documented === true));
  }
  if (!deck.length) return;
  active = true;
  document.querySelector("#study-card").hidden = false;
  document.querySelector("#study-state").hidden = true;
  show();
}

load().catch(() => {
  const stateNode = document.querySelector("#study-state");
  if (stateNode) stateNode.textContent = text("learn_error");
});

document.addEventListener("worldsign:language", () => {
  const reveal = document.querySelector("#reveal");
  const known = document.querySelector("#known");
  if (reveal) reveal.textContent = text("reveal");
  if (known) known.textContent = text("known");
  show();
});
