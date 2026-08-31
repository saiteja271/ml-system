
/**
 * ML System application bootstrap
 */
(function () {
  const state = {
    page: "overview",
    theme: localStorage.getItem("ml_theme") || "light",
    models: typeof SEED_MODELS !== "undefined" ? SEED_MODELS : [],
    datasets: typeof SEED_DATASETS !== "undefined" ? SEED_DATASETS : [],
    jobs: typeof SEED_JOBS !== "undefined" ? SEED_JOBS : [],
    runs: typeof SEED_RUNS !== "undefined" ? SEED_RUNS : [],
    alerts: [],
    features: [],
  };

  function setTheme(theme) {
    state.theme = theme;
    document.body.dataset.theme = theme;
    localStorage.setItem("ml_theme", theme);
  }

  function render() {
    const root = document.getElementById("app");
    if (!root) return;
    const view = typeof navigate === "function" ? navigate(state.page, state) : { title: state.page };
    root.innerHTML = `
      <div class="shell">
        <aside class="sidebar">
          <div class="brand">ML System</div>
          <nav>
            ${["overview","models","experiments","training","monitoring","features","predictions","settings"]
              .map((p) => `<button data-page="${p}" class="${state.page===p?"active":""}">${p}</button>`)
              .join("")}
          </nav>
        </aside>
        <main class="content">
          <header class="topbar">
            <h1>${view.title || state.page}</h1>
            <button id="themeToggle">${state.theme === "light" ? "Dark" : "Light"}</button>
          </header>
          <section class="panel">
            <pre>${JSON.stringify(view, null, 2)}</pre>
          </section>
        </main>
      </div>`;
    root.querySelectorAll("[data-page]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.page = btn.getAttribute("data-page");
        render();
      });
    });
    const toggle = document.getElementById("themeToggle");
    if (toggle) toggle.addEventListener("click", () => {
      setTheme(state.theme === "light" ? "dark" : "light");
      render();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    setTheme(state.theme);
    render();
  });

  window.__ML_SYSTEM__ = { state, render, setTheme };
})();
