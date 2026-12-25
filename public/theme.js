// Apply the saved palette before the first paint, including on direct gallery links.
(() => {
  const system = matchMedia("(prefers-color-scheme: dark)");
  let preference;
  try { preference = localStorage.getItem("sahara-theme"); } catch {}
  function apply() {
    const night = preference === "dark" || (!preference && system.matches);
    document.documentElement.dataset.theme = night ? "dark" : "light";
    document.querySelector('meta[name="theme-color"]').content = night ? "#0d0923" : "#fbf5ec";
  }
  apply();
  system.addEventListener("change", apply);
  window.addEventListener("storage", event => {
    if (event.key !== "sahara-theme" && event.key !== null) return;
    preference = event.newValue;
    apply();
  });
  window.addEventListener("toggle-theme", () => {
    preference = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("sahara-theme", preference); } catch {}
    apply();
  });
})();
