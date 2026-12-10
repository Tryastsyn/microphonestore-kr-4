(() => {
  const key = "microphonestore.theme";
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  const toolbarColor = document.querySelector('meta[name="theme-color"]');

  function readPreference() {
    try {
      const value = localStorage.getItem(key);
      return value === "dark" || value === "light" ? value : null;
    } catch {
      return undefined;
    }
  }

  function savePreference(theme) {
    try {
      localStorage.setItem(key, theme);
    } catch {
      // The current page can still switch themes when storage is disabled.
    }
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    if (toolbarColor) toolbarColor.content = theme === "dark" ? "#1a1319" : "#fdf8fa";
  }

  // Set the colors before the stylesheets and the React button load.
  applyTheme(readPreference() || (system.matches ? "dark" : "light"));
  window.MicrophoneStoreTheme = { key, system, readPreference, savePreference, applyTheme };
})();
