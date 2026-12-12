const React = window.MicrophoneStoreReact;
const themeSettings = window.MicrophoneStoreTheme;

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
      if (saved !== undefined) setPreference(saved);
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

  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label="Тёмная тема"
      aria-pressed={isDark}
      title={isDark ? "Включить светлую тему" : "Включить тёмную тему"}
      data-theme-toggle=""
      onClick={toggleTheme}
    >
      <span className="theme-toggle__icon" aria-hidden="true" />
    </button>
  );
}

const root = document.querySelector("[data-theme-root]");
if (root && React && themeSettings) React.createRoot(root).render(<ThemeToggle />);
