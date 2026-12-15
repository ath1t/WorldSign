(function () {
  var root = document.documentElement;
  root.classList.add("js");
  var theme = "light";
  try {
    var stored = localStorage.getItem("worldsign-theme");
    if (stored === "dark" || stored === "light") theme = stored;
  } catch (error) {
    theme = "light";
  }
  root.dataset.theme = theme;
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "dark" ? "#000000" : "#f5f5f7");
})();
