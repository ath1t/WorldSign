const $ = (s) => document.querySelector(s);
const PAGE_SIZE = 24;
const state = {
  languages: [],
  categories: [],
  sources: [],
  signs: [],
  query: "",
  language: "",
  category: "",
  limit: PAGE_SIZE,
  ready: false
};

function t(key, vars) {
  return window.WorldSign && WorldSign.t ? WorldSign.t(key, vars) : key;
}

function externalLink(href, label) {
  const url = window.WorldSign && WorldSign.cleanUrl ? WorldSign.cleanUrl(href) : "";
  if (!window.WorldSign || !WorldSign.isSafeHttpUrl(url)) return null;
  if (/\.(?:mp4|webm|mov)(?:$|\?)/i.test(url)) return null;
  const link = document.createElement("a");
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.append(document.createTextNode(label));
  const arrow = document.createElement("span");
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = " ↗";
  link.append(arrow);
  const hidden = document.createElement("span");
  hidden.className = "sr-only";
  hidden.textContent = " " + t("new_tab");
  link.append(hidden);
  return link;
}

function renderLanguages() {
  const box = $("#language-list");
  const filter = $("#language-filter");
  if (!box || !filter) return;
  box.replaceChildren();
  const current = state.language;
  [...filter.options].slice(1).forEach((option) => option.remove());
  state.languages.forEach((language) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "language-card" + (language.priority ? " featured" : "");
    btn.dataset.id = language.id;
    btn.setAttribute("aria-pressed", "false");
    if (language.priority) {
      const kicker = document.createElement("span");
      kicker.className = "card-kicker";
      kicker.dataset.i18n = "priority";
      kicker.textContent = t("priority");
      btn.append(kicker);
    }
    const name = document.createElement("strong");
    name.textContent = language.name;
    const meta = document.createElement("span");
    meta.className = "card-meta";
    meta.textContent = [language.region, language.family].filter(Boolean).join(" · ");
    const status = document.createElement("small");
    status.textContent = language.id === "ysm" ? t("priority_research") : (language.status || t("research_directory"));
    btn.append(name, meta, status);
    btn.addEventListener("click", () => {
      state.language = state.language === language.id ? "" : language.id;
      filter.value = state.language;
      state.limit = PAGE_SIZE;
      syncLanguageSelection();
      renderSigns();
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      $("#sign-grid")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
    box.append(btn);
    const option = document.createElement("option");
    option.value = language.id;
    option.textContent = language.name;
    filter.append(option);
  });
  filter.value = current;
  syncLanguageSelection();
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
  if (count) count.textContent = t("source_count", { count: sources.length });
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
    langs.textContent = t("languages_label", { list: source.languages.join(", ") });
    const license = document.createElement("p");
    license.textContent = t("licence_label", { name: source.license });
    const reuse = document.createElement("p");
    reuse.textContent = source.reuse;
    card.append(status, heading, size, kind, langs, license, reuse);
    const link = externalLink(source.url, t("open_source"));
    if (link) card.append(link);
    box.append(card);
  });
}

function renderFilters() {
  const filter = $("#category-filter");
  if (!filter) return;
  const current = state.category;
  [...filter.options].slice(1).forEach((option) => option.remove());
  state.categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category.id;
    option.textContent = window.WorldSign && WorldSign.categoryLabel ? WorldSign.categoryLabel(category.id) : category.label;
    filter.append(option);
  });
  filter.value = current;
}

function norm(value) {
  return String(value ?? "").normalize("NFKC").toLocaleLowerCase().trim();
}

function matches(sign) {
  const q = norm(state.query);
  const label = window.WorldSign && WorldSign.displayGloss ? WorldSign.displayGloss(sign) : (sign.gloss || sign.id);
  const text = norm([sign.id, sign.gloss, label, sign.meaning, sign.transcription, sign.notes, ...(sign.alternates || [])].join(" "));
  return (!q || text.includes(q)) && (!state.language || sign.language === state.language) && (!state.category || sign.category === state.category);
}

function resultCount(shown, total) {
  if (!total) return t("result_zero");
  if (total === 1) return t("result_one");
  const formatted = total.toLocaleString("en");
  if (shown < total) return t("result_showing", { shown: shown.toLocaleString("en"), total: formatted });
  return t("result_entries", { total: formatted });
}

function renderSigns() {
  if (!state.ready) return;
  const results = state.signs.filter(matches);
  const shown = results.slice(0, state.limit);
  const grid = $("#sign-grid");
  grid.replaceChildren();
  grid.setAttribute("aria-busy", "false");
  const count = $("#result-count");
  if (count) count.textContent = resultCount(shown.length, results.length);
  const loading = $("#loading-state");
  if (loading) loading.hidden = true;
  const empty = $("#empty-state");
  if (empty) {
    empty.hidden = results.length > 0;
    empty.textContent = t("empty_results");
  }
  shown.forEach((sign) => {
    const label = WorldSign.displayGloss(sign);
    const card = document.createElement("article");
    card.className = "sign-card";
    const meta = document.createElement("span");
    meta.className = "status";
    meta.textContent = WorldSign.statusLabel(sign.reviewStatus || "needs-review");
    const heading = document.createElement("h3");
    heading.textContent = label;
    const meaning = document.createElement("p");
    meaning.textContent = sign.meaning || t("meaning_missing");
    const transcription = document.createElement("p");
    transcription.className = "sign-transcription";
    transcription.textContent = sign.transcription ? `${t("transcription_prefix")} ${sign.transcription}` : t("media_unavailable");
    const button = document.createElement("button");
    button.className = "button secondary";
    button.type = "button";
    button.textContent = t("details");
    button.setAttribute("aria-label", `${t("details")}: ${label} (${sign.id})`);
    button.addEventListener("click", () => showDetails(sign));
    card.append(meta, heading, meaning, transcription, button);
    grid.append(card);
  });
  const more = $("#load-more");
  if (more) {
    more.hidden = shown.length >= results.length;
    more.textContent = t("load_more");
  }
}

function detailRow(list, term, value) {
  const dt = document.createElement("dt");
  dt.textContent = term;
  const dd = document.createElement("dd");
  dd.textContent = value;
  list.append(dt, dd);
}

function showDetails(sign) {
  const box = $("#dialog-content");
  box.replaceChildren();
  const label = WorldSign.displayGloss(sign);
  const heading = document.createElement("h2");
  heading.id = "dialog-title";
  heading.textContent = label;
  const meaning = document.createElement("p");
  meaning.className = "dialog-meaning";
  meaning.textContent = sign.meaning || t("meaning_missing");
  const list = document.createElement("dl");
  list.className = "meta-list";
  const recorded = String(sign.gloss || "").trim();
  if (recorded && recorded !== label) detailRow(list, t("dialog_recorded"), recorded);
  detailRow(list, t("dialog_language"), sign.language);
  detailRow(list, t("dialog_category"), (window.WorldSign && WorldSign.categoryLabel(sign.category)) || sign.category || t("uncategorized"));
  detailRow(list, t("dialog_status"), WorldSign.statusLabel(sign.reviewStatus || "needs-review"));
  if (sign.transcription) detailRow(list, t("dialog_transcription"), sign.transcription);
  if (sign.license) detailRow(list, t("dialog_licence"), sign.license);
  box.append(heading, meaning, list);
  if (sign.notes) {
    const notes = document.createElement("p");
    notes.className = "dialog-notes";
    notes.textContent = sign.notes;
    box.append(notes);
  }
  const sourceData = sign.sourceData && typeof sign.sourceData === "object" ? sign.sourceData : {};
  if (typeof sourceData.video === "string" && sourceData.video.trim()) {
    const note = document.createElement("p");
    note.className = "dialog-notes";
    note.textContent = t("video_note");
    box.append(note);
  }
  const links = document.createElement("div");
  links.className = "dialog-links";
  const sourceLink = externalLink(sign.source && sign.source.url, t("view_source"));
  const pageLink = externalLink((sign.source && sign.source.originalEntryUrl) || sourceData.links, t("external_page"));
  if (sourceLink) links.append(sourceLink);
  if (pageLink) links.append(pageLink);
  const approved = sign.reviewStatus === "approved" && sign.consent && sign.consent.documented === true;
  if (approved) {
    const mediaLink = externalLink(sign.media && sign.media.url, t("open_media"));
    if (mediaLink) links.append(mediaLink);
  }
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
  let searchTimer = 0;
  $("#search-input").addEventListener("input", (event) => {
    state.query = event.target.value;
    state.limit = PAGE_SIZE;
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(renderSigns, 200);
  });
  $("#language-filter").addEventListener("change", (event) => {
    state.language = event.target.value;
    state.limit = PAGE_SIZE;
    syncLanguageSelection();
    renderSigns();
  });
  $("#category-filter").addEventListener("change", (event) => {
    state.category = event.target.value;
    state.limit = PAGE_SIZE;
    renderSigns();
  });
  $("#load-more").addEventListener("click", () => {
    const before = document.querySelectorAll(".sign-card").length;
    state.limit += PAGE_SIZE;
    renderSigns();
    const cards = document.querySelectorAll(".sign-card");
    cards[before]?.querySelector("button")?.focus();
  });
  const dialog = $("#sign-dialog");
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  document.addEventListener("worldsign:language", () => {
    if (state.sources.length) renderSources(state.sources);
    renderLanguages();
    renderFilters();
    if (state.ready) renderSigns();
  });
}

function showLoadError() {
  const loading = $("#loading-state");
  if (loading) loading.hidden = true;
  const empty = $("#empty-state");
  if (empty) {
    empty.hidden = false;
    empty.textContent = t("load_error");
  }
  const count = $("#result-count");
  if (count) count.textContent = t("dictionary_unavailable");
  const grid = $("#sign-grid");
  if (grid) grid.setAttribute("aria-busy", "false");
  const sources = $("#source-count");
  if (sources && !$("#source-grid")?.childElementCount) sources.textContent = t("sources_unavailable");
}

async function init() {
  bindControls();
  const get = (url) => fetch(url).then((response) => {
    if (!response.ok) throw Error(url);
    return response.json();
  });
  const [languages, categories, sources] = await Promise.all([
    "/data/languages.json",
    "/data/categories.json",
    "/data/sources.json"
  ].map(get));
  state.languages = languages.languages;
  state.categories = categories.categories;
  state.sources = sources.sources;
  renderSources(state.sources);
  renderLanguages();
  renderFilters();
  const signFiles = await Promise.allSettled(state.languages.map((language) => get("/data/signs/" + encodeURIComponent(language.id) + ".json")));
  const fulfilled = signFiles.filter((result) => result.status === "fulfilled");
  if (!fulfilled.length) throw new Error("signs");
  state.signs = fulfilled.flatMap((result) => result.value.signs || []);
  state.ready = true;
  renderSigns();
}

init().catch((error) => {
  console.error(error);
  showLoadError();
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch(() => {});
}
