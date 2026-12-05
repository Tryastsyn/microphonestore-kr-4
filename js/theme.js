(() => {
    const key = "microphonestore.theme";
    const root = document.documentElement;
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    const toolbarColor = document.querySelector('meta[name="theme-color"]');
    let choice;
    let button;

    function applyTheme() {
        const theme = choice || (system.matches ? "dark" : "light");
        const isDark = theme === "dark";
        root.dataset.theme = theme;
        if (toolbarColor) toolbarColor.content = isDark ? "#1a1319" : "#fdf8fa";
        if (button) button.setAttribute("aria-pressed", String(isDark));
    }

    function validTheme(value) {
        return value === "dark" || value === "light" ? value : null;
    }

    function restoreTheme() {
        try {
            choice = validTheme(localStorage.getItem(key));
        } catch {
            // The system preference remains available when storage is disabled.
        }
        applyTheme();
    }
    restoreTheme();

    system.addEventListener("change", applyTheme);
    window.addEventListener("pageshow", (event) => {
        if (event.persisted) restoreTheme();
    });
    window.addEventListener("storage", (event) => {
        if (event.key !== key && event.key !== null) return;
        choice = validTheme(event.newValue);
        applyTheme();
    });

    document.addEventListener("DOMContentLoaded", () => {
        button = document.querySelector("[data-theme-toggle]");
        if (!button) return;
        applyTheme();
        button.addEventListener("click", () => {
            choice = root.dataset.theme === "dark" ? "light" : "dark";
            applyTheme();
            try {
                localStorage.setItem(key, choice);
            } catch {
                // The current page can still switch themes when storage is disabled.
            }
        });
        button.hidden = false;
    }, { once: true });
})();