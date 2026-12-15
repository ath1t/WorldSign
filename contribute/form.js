const form = document.querySelector("#entry-form");
let payload = null;

function text(key) {
  return window.WorldSign && WorldSign.t ? WorldSign.t(key) : key;
}

function value(id) {
  return document.getElementById(id).value.trim();
}

function showOutput(message) {
  document.querySelector("#output").textContent = message;
  const panel = document.querySelector("#output-panel");
  panel.hidden = false;
  document.querySelector("#output-heading").focus();
}

function httpsOrEmpty(url) {
  return !url || Boolean(window.WorldSign && WorldSign.isSafeHttpUrl(url));
}

function labelCategories() {
  document.querySelectorAll("#category option").forEach((option) => {
    if (window.WorldSign && WorldSign.categoryLabel) option.textContent = WorldSign.categoryLabel(option.value);
  });
}

async function fillChoices() {
  try {
    const get = (url) => fetch(url).then((response) => {
      if (!response.ok) throw new Error(url);
      return response.json();
    });
    const [languages, categories] = await Promise.all([
      get("/data/languages.json"),
      get("/data/categories.json")
    ]);
    const languageSelect = document.querySelector("#language");
    const categorySelect = document.querySelector("#category");
    const selectedLanguage = languageSelect.value;
    const selectedCategory = categorySelect.value;
    languageSelect.replaceChildren();
    (languages.languages || []).forEach((language) => {
      const option = document.createElement("option");
      option.value = language.id;
      option.textContent = language.name;
      languageSelect.append(option);
    });
    categorySelect.replaceChildren();
    (categories.categories || []).forEach((category) => {
      const option = document.createElement("option");
      option.value = category.id;
      option.textContent = window.WorldSign && WorldSign.categoryLabel ? WorldSign.categoryLabel(category.id) : category.label;
      categorySelect.append(option);
    });
    if ([...languageSelect.options].some((option) => option.value === selectedLanguage)) languageSelect.value = selectedLanguage;
    if ([...categorySelect.options].some((option) => option.value === selectedCategory)) categorySelect.value = selectedCategory;
  } catch (error) {
    labelCategories();
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const id = value("id");
  const source = value("source");
  const media = value("media");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
    payload = null;
    showOutput(text("id_error"));
    return;
  }
  if (!httpsOrEmpty(source) || !httpsOrEmpty(media)) {
    payload = null;
    showOutput(text("url_error"));
    return;
  }
  payload = {
    id: id,
    language: value("language"),
    gloss: value("gloss"),
    meaning: value("meaning"),
    category: value("category"),
    region: value("region"),
    source: { url: source },
    media: { type: "image", url: media },
    license: value("license"),
    consent: { documented: document.getElementById("consent").checked },
    reviewStatus: "draft",
    reviewer: "",
    created: new Date().toISOString().slice(0, 10)
  };
  showOutput(JSON.stringify(payload, null, 2));
});

document.querySelector("#download").addEventListener("click", () => {
  if (!payload) return;
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  const name = payload.id.replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "submission";
  link.href = URL.createObjectURL(blob);
  link.download = name + ".json";
  link.click();
  URL.revokeObjectURL(link.href);
});

document.addEventListener("worldsign:language", labelCategories);
fillChoices();
