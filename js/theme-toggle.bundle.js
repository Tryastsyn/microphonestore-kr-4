(() => {
  // js/theme-toggle.jsx
  var React = window.MicrophoneStoreReact;
  var themeSettings = window.MicrophoneStoreTheme;
  function ThemeToggle() {
    const { useEffect, useLayoutEffect, useState } = React;
    const { key, system, readPreference, savePreference, applyTheme } = themeSettings;
    const [preference, setPreference] = useState(readPreference);
    const [systemDark, setSystemDark] = useState(() => system.matches);
    const theme = preference || (systemDark ? "dark" : "light");
    const isDark = theme === "dark";
    useLayoutEffect(() => {
      applyTheme(theme);
    }, [applyTheme, theme]);
    useEffect(() => {
      function restorePreference() {
        const saved = readPreference();
        if (saved !== void 0) setPreference(saved);
      }
      function syncSystem() {
        setSystemDark(system.matches);
      }
      function syncFromStorage(event) {
        if (event.key === key || event.key === null) restorePreference();
      }
      function restoreFromHistory(event) {
        if (!event.persisted) return;
        restorePreference();
        syncSystem();
      }
      system.addEventListener("change", syncSystem);
      window.addEventListener("storage", syncFromStorage);
      window.addEventListener("pageshow", restoreFromHistory);
      syncSystem();
      restorePreference();
      return () => {
        system.removeEventListener("change", syncSystem);
        window.removeEventListener("storage", syncFromStorage);
        window.removeEventListener("pageshow", restoreFromHistory);
      };
    }, [key, readPreference, system]);
    function toggleTheme() {
      const next = isDark ? "light" : "dark";
      savePreference(next);
      setPreference(next);
    }
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        className: "theme-toggle",
        type: "button",
        "aria-label": "\u0422\u0451\u043C\u043D\u0430\u044F \u0442\u0435\u043C\u0430",
        "aria-pressed": isDark,
        title: isDark ? "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0441\u0432\u0435\u0442\u043B\u0443\u044E \u0442\u0435\u043C\u0443" : "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0442\u0451\u043C\u043D\u0443\u044E \u0442\u0435\u043C\u0443",
        "data-theme-toggle": "",
        onClick: toggleTheme
      },
      /* @__PURE__ */ React.createElement("span", { className: "theme-toggle__icon", "aria-hidden": "true" })
    );
  }
  var root = document.querySelector("[data-theme-root]");
  if (root && React && themeSettings) React.createRoot(root).render(/* @__PURE__ */ React.createElement(ThemeToggle, null));
})();
