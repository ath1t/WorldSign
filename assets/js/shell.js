(function () {
  var root = document.documentElement;
  var header = document.querySelector(".site-header");
  var toggle = document.getElementById("theme-toggle");
  var navToggle = document.getElementById("nav-toggle");
  var nav = document.getElementById("site-nav");
  var year = document.getElementById("year");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var desktopNav = window.matchMedia("(min-width: 901px)");

  function applyTheme(theme) {
    var dark = theme === "dark";
    root.dataset.theme = dark ? "dark" : "light";
    if (themeMeta) themeMeta.setAttribute("content", dark ? "#000000" : "#f5f5f7");
    if (toggle) {
      toggle.setAttribute("aria-pressed", dark ? "true" : "false");
      toggle.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    }
  }

  if (year) year.textContent = String(new Date().getFullYear());

  var stored = null;
  try { stored = localStorage.getItem("worldsign-theme"); } catch (e) {}
  applyTheme(stored === "dark" || stored === "light" ? stored : (root.dataset.theme || "light"));

  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem("worldsign-theme", next); } catch (e) {}
    });
  }

  function setNav(open) {
    if (!header || !navToggle) return;
    header.classList.toggle("nav-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      setNav(navToggle.getAttribute("aria-expanded") !== "true");
    });
  }
  if (nav) {
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setNav(false);
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setNav(false);
  });
  function closeOnDesktop() {
    if (desktopNav.matches) setNav(false);
  }
  if (desktopNav.addEventListener) desktopNav.addEventListener("change", closeOnDesktop);
  else if (desktopNav.addListener) desktopNav.addListener(closeOnDesktop);
})();
