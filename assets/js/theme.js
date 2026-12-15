(function () {
  var theme = "light";
  try {
    var stored = localStorage.getItem("worldsign-theme");
    if (stored === "dark" || stored === "light") theme = stored;
  } catch (error) {
    theme = "light";
  }
  document.documentElement.dataset.theme = theme;
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "dark" ? "#1d1d1f" : "#f5f5f7");
})();
