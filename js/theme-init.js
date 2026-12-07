(function () {
  try {
    var saved = localStorage.getItem("fably_cafe_theme") || localStorage.getItem("origen_cafe_theme");
    var theme =
      saved === "night" || saved === "day"
        ? saved
        : window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "night"
        : "day";
    document.documentElement.setAttribute("data-theme", theme);
    var meta = document.getElementById("meta-theme-color");
    if (meta) meta.setAttribute("content", theme === "night" ? "#14100D" : "#F8F4EE");
  } catch (e) {}
})();
