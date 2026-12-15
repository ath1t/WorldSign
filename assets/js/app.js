const $ = (s) => document.querySelector(s);
const PAGE_SIZE = 24;
const state = {
  languages: [],
  categories: [],
  signs: [],
  query: "",
  language: "",
  category: "",
  ui: "en",
  limit: PAGE_SIZE,
  ready: false
};
const i18n = {
  en: {
    nav_dictionary: "Dictionary",
    nav_learn: "Learn",
    nav_contribute: "Contribute",
    nav_about: "About",
    nav_sources: "Data sources",
    hero_eyebrow: "A community-led open project",
    hero_title: "Every sign has a story.",
    hero_desc: "Explore sign languages as distinct, living languages — documented with respect, consent and community review.",
    explore_dictionary: "Explore dictionary",
    msl_note: "is included as a priority research area.",
    directory_eyebrow: "Explore",
    directory_title: "Sign dictionary",
    principles_title: "Language first. Community always.",
    search_label: "Search signs",
    filter_language: "Sign language",
    filter_category: "Category",
    all_languages: "All languages",
    all_categories: "All categories",
    load_more: "Show more entries",
    details: "Details",
    priority: "Priority"
  },
  my: {
    nav_dictionary: "အဘိဓာန်",
    nav_learn: "လေ့လာရန်",
    nav_contribute: "ပါဝင်ကူညီရန်",
    nav_about: "အကြောင်း",
    nav_sources: "ရင်းမြစ်များ",
    hero_eyebrow: "အသိုင်းအဝိုင်းဦးဆောင်သော ပွင့်လင်းစီမံကိန်း",
    hero_title: "လက်ဟန်တိုင်းတွင် အဓိပ္ပာယ်ရှိသည်။",
    hero_desc: "လက်ဟန်ဘာသာစကားများကို သီးခြားအသက်ဝင်သော ဘာသာစကားများအဖြစ် လေးစားမှု၊ သဘောတူညီမှုနှင့် လူမှုအသိုင်းအဝိုင်းစိစစ်မှုတို့ဖြင့် လေ့လာပါ။",
    explore_dictionary: "အဘိဓာန်ကြည့်ရန်",
    msl_note: "ကို ဦးစားပေးသုတေသနအဖြစ် ထည့်သွင်းထားသည်။",
    directory_eyebrow: "ရှာဖွေရန်",
    directory_title: "လက်ဟန်အဘိဓာန်",
    principles_title: "ဘာသာစကားကို ဦးစားပေး၊ အသိုင်းအဝိုင်းကို အမြဲလေးစားပါ။",
    search_label: "လက်ဟန်များ ရှာရန်",
    filter_language: "လက်ဟန်ဘာသာစကား",
    filter_category: "အမျိုးအစား",
    all_languages: "ဘာသာစကားအားလုံး",
    all_categories: "အမျိုးအစားအားလုံး",
    load_more: "နောက်ထပ်ကြည့်ရန်",
    details: "အသေးစိတ်",
    priority: "ဦးစားပေး"
  }
};

function t(key) {
  return (i18n[state.ui] && i18n[state.ui][key]) || i18n.en[key] || key;
}

function translate(lang) {
  state.ui = lang;
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const value = i18n[lang] && i18n[lang][el.dataset.i18n];
    if (value) el.textContent = value;
  });
  if (state.ready) renderSigns();
}

function norm(s) {
  return String(s ?? "").normalize("NFKC").toLocaleLowerCase().trim();
}

function externalLink(href, label) {
  const link = document.createElement("a");
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.append(document.createTextNode(label));
  const arrow = document.createElement("span");
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = " ↗";
  link.append(arrow);
  const hidden = document.createElement("span");
  hidden.className = "sr-only";
  hidden.textContent = " (opens in a new tab)";
  link.append(hidden);
  return link;
}

function renderLanguages() {
  const box = $("#language-list");
  const filter = $("#language-filter");
  if (!box || !filter) return;
  box.replaceChildren();
  state.languages.forEach((l) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "language-card" + (l.priority ? " featured" : "");
    btn.dataset.id = l.id;
    btn.setAttribute("aria-pressed", "false");
    if (l.priority) {
      const kicker = document.createElement("span");
      kicker.className = "card-kicker";
      kicker.dataset.i18n = "priority";
      kicker.textContent = t("priority");
      btn.append(kicker);
    }
    const name = document.createElement("strong");
    name.textContent = l.name;
    const meta = document.createElement("span");
    meta.className = "card-meta";
    meta.textContent = [l.region, l.family].filter(Boolean).join(" · ");
    const status = document.createElement("small");
    status.textContent = l.id === "ysm" ? "Myanmar priority research" : (l.status || "Research directory");
    btn.append(name, meta, status);
    btn.addEventListener("click", () => {
      state.language = state.language === l.id ? "" : l.id;
      filter.value = state.language;
      state.limit = PAGE_SIZE;
      syncLanguageSelection();
      renderSigns();
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      $("#sign-grid")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
    box.append(btn);
    const option = document.createElement("option");
    option.value = l.id;
    option.textContent = l.name;
    filter.append(option);
  });
}

function syncLanguageSelection() {
  document.querySelectorAll(".language-card").forEach((btn) => {
    const on = btn.dataset.id === state.language;
    btn.classList.toggle("is-selected", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
}

function renderSources(sources) {
  const box = $("#source-grid");
  if (!box) return;
  box.replaceChildren();
  const count = $("#source-count");
  if (count) count.textContent = `${sources.length} documented sources`;
  sources.forEach((source) => {
    const card = document.createElement("article");
    card.className = "source-card";
    const status = document.createElement("span");
    status.className = "status";
    status.textContent = source.status;
    const heading = document.createElement("h3");
    heading.textContent = source.name;
    const size = document.createElement("p");
    size.className = "source-size";
    size.textContent = source.size;
    const kind = document.createElement("p");
    kind.textContent = source.kind;
    const langs = document.createElement("p");
    langs.textContent = `Languages: ${source.languages.join(", ")}`;
    const license = document.createElement("p");
    license.textContent = `Licence: ${source.license}`;
    const reuse = document.createElement("p");
    reuse.textContent = source.reuse;
    card.append(status, heading, size, kind, langs, license, reuse, externalLink(source.url, "Open original source"));
    box.append(card);
  });
}

function renderFilters() {
  const filter = $("#category-filter");
  if (!filter) return;
  state.categories.forEach((c) => {
    const option = document.createElement("option");
    option.value = c.id;
    option.textContent = c.label;
    filter.append(option);
  });
}

function matches(sign) {
  const q = norm(state.query);
  const text = norm([sign.id, sign.gloss, sign.meaning, sign.transcription, sign.notes, ...(sign.alternates || [])].join(" "));
  return (!q || text.includes(q)) && (!state.language || sign.language === state.language) && (!state.category || sign.category === state.category);
}

function renderSigns() {
  if (!state.ready) return;
  const results = state.signs.filter(matches);
  const shown = results.slice(0, state.limit);
  const grid = $("#sign-grid");
  grid.replaceChildren();
  grid.setAttribute("aria-busy", "false");
  const count = $("#result-count");
  if (!results.length) count.textContent = "0 entries";
  else if (shown.length < results.length) count.textContent = `Showing ${shown.length.toLocaleString("en")} of ${results.length.toLocaleString("en")} entries`;
  else count.textContent = `${results.length.toLocaleString("en")} ${results.length === 1 ? "entry" : "entries"}`;
  const empty = $("#empty-state");
  empty.hidden = results.length > 0;
  shown.forEach((sign) => {
    const card = document.createElement("article");
    card.className = "sign-card";
    const meta = document.createElement("span");
    meta.className = "status";
    meta.textContent = sign.reviewStatus || "needs-review";
    const heading = document.createElement("h3");
    heading.textContent = sign.gloss || sign.id;
    const meaning = document.createElement("p");
    meaning.textContent = sign.meaning || "Meaning pending community review.";
    const transcription = document.createElement("p");
    transcription.className = "sign-transcription";
    transcription.textContent = sign.transcription ? `Sign transcription: ${sign.transcription}` : "Visual sign media not available.";
    const button = document.createElement("button");
    button.className = "button secondary";
    button.type = "button";
    button.textContent = t("details");
    button.setAttribute("aria-label", `${t("details")}: ${sign.gloss || sign.id}`);
    button.addEventListener("click", () => showDetails(sign));
    card.append(meta, heading, meaning, transcription, button);
    grid.append(card);
  });
  const more = $("#load-more");
  if (more) more.hidden = shown.length >= results.length;
}

function showDetails(sign) {
  const box = $("#dialog-content");
  box.replaceChildren();
  const heading = document.createElement("h2");
  heading.id = "dialog-title";
  heading.textContent = sign.gloss || sign.id;
  const meaning = document.createElement("p");
  meaning.className = "dialog-meaning";
  meaning.textContent = sign.meaning || "Meaning pending community review.";
  const list = document.createElement("dl");
  list.className = "meta-list";
  function row(term, value) {
    const dt = document.createElement("dt");
    dt.textContent = term;
    const dd = document.createElement("dd");
    dd.textContent = value;
    list.append(dt, dd);
  }
  row("Language", sign.language);
  row("Category", sign.category || "Uncategorized");
  row("Status", sign.reviewStatus || "needs-review");
  if (sign.transcription) row("Transcription", sign.transcription);
  if (sign.license) row("Licence", sign.license);
  box.append(heading, meaning, list);
  if (sign.notes) {
    const notes = document.createElement("p");
    notes.className = "dialog-notes";
    notes.textContent = sign.notes;
    box.append(notes);
  }
  const links = document.createElement("div");
  links.className = "dialog-links";
  if (sign.source?.url) links.append(externalLink(sign.source.url, "View original corpus and attribution"));
  if (sign.media?.url) links.append(externalLink(sign.media.url, "Open approved media"));
  if (links.childElementCount) box.append(links);
  const dialog = $("#sign-dialog");
  if (!dialog.open) dialog.showModal();
}

function bindControls() {
  const paramsQ = new URLSearchParams(location.search).get("q");
  if (paramsQ) {
    $("#search-input").value = paramsQ;
    state.query = paramsQ;
  }
  $("#search-input").addEventListener("input", (e) => {
    state.query = e.target.value;
    state.limit = PAGE_SIZE;
    renderSigns();
  });
  $("#language-filter").addEventListener("change", (e) => {
    state.language = e.target.value;
    state.limit = PAGE_SIZE;
    syncLanguageSelection();
    renderSigns();
  });
  $("#category-filter").addEventListener("change", (e) => {
    state.category = e.target.value;
    state.limit = PAGE_SIZE;
    renderSigns();
  });
  $("#language-ui").addEventListener("change", (e) => translate(e.target.value));
  $("#load-more").addEventListener("click", () => {
    const before = document.querySelectorAll(".sign-card").length;
    state.limit += PAGE_SIZE;
    renderSigns();
    const cards = document.querySelectorAll(".sign-card");
    cards[before]?.querySelector("button")?.focus();
  });
  const dialog = $("#sign-dialog");
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
}

async function init() {
  bindControls();
  const get = (u) => fetch(u).then((r) => {
    if (!r.ok) throw Error(u);
    return r.json();
  });
  const [languages, categories, sources] = await Promise.all(["data/languages.json", "data/categories.json", "data/sources.json"].map(get));
  state.languages = languages.languages;
  state.categories = categories.categories;
  renderSources(sources.sources);
  renderLanguages();
  renderFilters();
  const signFiles = await Promise.allSettled(state.languages.map((language) => get(`data/signs/${language.id}.json`)));
  state.signs = signFiles.flatMap((result) => result.status === "fulfilled" ? (result.value.signs || []) : []);
  state.ready = true;
  renderSigns();
}

init().catch((err) => {
  console.error(err);
  const empty = $("#empty-state");
  if (empty) {
    empty.hidden = false;
    empty.textContent = "Could not load dictionary data. Run this site through a local web server or GitHub Pages.";
  }
  const count = $("#result-count");
  if (count) count.textContent = "Dictionary unavailable";
  const grid = $("#sign-grid");
  if (grid) grid.setAttribute("aria-busy", "false");
  const sources = $("#source-count");
  if (sources && !$("#source-grid")?.childElementCount) sources.textContent = "Sources unavailable";
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
