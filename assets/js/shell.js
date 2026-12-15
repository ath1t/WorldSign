(function () {
  var root = document.documentElement;
  var header = document.querySelector(".site-header");
  var toggle = document.getElementById("theme-toggle");
  var navToggle = document.getElementById("nav-toggle");
  var nav = document.getElementById("site-nav");
  var year = document.getElementById("year");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var desktopNav = window.matchMedia("(min-width: 901px)");

  function text(key, fallback) {
    if (window.WorldSign && typeof WorldSign.t === "function") return WorldSign.t(key);
    return fallback;
  }

  function applyTheme(theme) {
    var dark = theme === "dark";
    root.dataset.theme = dark ? "dark" : "light";
    if (themeMeta) themeMeta.setAttribute("content", dark ? "#000000" : "#f5f5f7");
    if (toggle) {
      toggle.setAttribute("aria-pressed", dark ? "true" : "false");
      toggle.setAttribute("aria-label", dark ? text("theme_to_light", "Switch to light theme") : text("theme_to_dark", "Switch to dark theme"));
    }
  }

  function setNav(open) {
    if (!header || !navToggle) return;
    header.classList.toggle("nav-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? text("menu_close", "Close menu") : text("menu_open", "Open menu"));
  }

  if (year) year.textContent = String(new Date().getFullYear());

  var stored = null;
  try { stored = localStorage.getItem("worldsign-theme"); } catch (error) { stored = null; }
  applyTheme(stored === "dark" || stored === "light" ? stored : (root.dataset.theme || "light"));

  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem("worldsign-theme", next); } catch (error) { /* the theme still applies for this visit */ }
    });
  }

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      setNav(navToggle.getAttribute("aria-expanded") !== "true");
    });
  }
  if (nav) {
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setNav(false);
    });
  }
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") setNav(false);
  });
  function closeOnDesktop() {
    if (desktopNav.matches) setNav(false);
  }
  if (desktopNav.addEventListener) desktopNav.addEventListener("change", closeOnDesktop);
  else if (desktopNav.addListener) desktopNav.addListener(closeOnDesktop);

  document.addEventListener("worldsign:language", function () {
    applyTheme(root.dataset.theme === "dark" ? "dark" : "light");
    if (navToggle) setNav(navToggle.getAttribute("aria-expanded") === "true");
  });
})();
