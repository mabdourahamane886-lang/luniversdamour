(() => {
  const root = document.documentElement;
  const palettes = {
    rose: ["Rose", "#bd2f57"],
    violet: ["Violet", "#7540ab"],
    sunset: ["Sunset", "#ad4327"],
    ocean: ["Bleu", "#2259b4"],
    midnight: ["Nuit", "#39447f"],
  };

  function load() {
    try {
      const style = localStorage.getItem("luniversStyle");
      root.dataset.style = Object.hasOwn(palettes, style) ? style : "rose";
      root.dataset.theme = localStorage.getItem("luniversTheme") === "dark" ? "dark" : "light";
    } catch {
      /* Le site reste lisible si le stockage est bloqué. */
    }
  }
  load();

  document.addEventListener("DOMContentLoaded", () => {
    const slot = document.querySelector(".palette-slot");
    if (slot) {
      slot.innerHTML = `
        <details class="popover" id="luniversStylePanel">
          <summary class="round" id="luniversStyleToggle" aria-label="Personnaliser les couleurs" title="Personnaliser les couleurs">
            <svg aria-hidden="true"><use href="/assets/icons.svg#palette"/></svg>
          </summary>
          <div class="popover-box style-menu" id="luniversStyleMenu">
            <strong>Couleurs du site</strong>
            <div class="style-colors">${Object.entries(palettes)
              .map(
                ([key, [label, color]]) =>
                  `<button data-style="${key}" style="--swatch:${color}">${label}</button>`,
              )
              .join("")}</div>
            <button class="btn" id="luniversThemeAction"></button>
          </div>
        </details>`;
      const mode = slot.querySelector("#luniversThemeAction");
      function update() {
        const dark = root.dataset.theme === "dark";
        mode.innerHTML = `<svg aria-hidden="true"><use href="/assets/icons.svg#${dark ? "sun" : "moon"}"/></svg> Mode ${dark ? "clair" : "nuit"}`;
        slot.querySelectorAll("[data-style]").forEach((button) => {
          button.setAttribute("aria-pressed", button.dataset.style === root.dataset.style ? "true" : "false");
        });
      }
      slot.addEventListener("click", (event) => {
        const button = event.target.closest("button");
        if (!button) return;
        if (button === mode) root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
        else root.dataset.style = button.dataset.style;
        update();
        try {
          localStorage.setItem("luniversTheme", root.dataset.theme);
          localStorage.setItem("luniversStyle", root.dataset.style);
        } catch {
          /* Les choix sont alors temporaires. */
        }
      });
      window.addEventListener("storage", () => {
        load();
        update();
      });
      update();
    }

    const toggle = document.querySelector(".menu-button");
    const menu = document.querySelector(".nav-links");
    function setMenu(open) {
      if (!toggle || !menu) return;
      menu.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
      toggle.querySelector("use").setAttribute("href", "/assets/icons.svg#" + (open ? "x" : "menu"));
    }
    toggle?.addEventListener("click", (event) => {
      const open = !menu.classList.contains("open");
      setMenu(open);
      if (open && event.detail === 0) menu.querySelector("a").focus();
    });

    function dismiss(event) {
      const followedLink = event.type === "click" && event.target.closest("a");
      document.querySelectorAll(".popover[open]").forEach((panel) => {
        if (!panel.contains(event.target) || followedLink) panel.open = false;
      });
      if (followedLink || (!toggle?.contains(event.target) && !menu?.contains(event.target))) setMenu(false);
    }
    document.addEventListener("click", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      const panel = document.querySelector(".popover[open]");
      if (panel) {
        panel.open = false;
        panel.querySelector("summary").focus();
      } else if (menu?.classList.contains("open")) {
        setMenu(false);
        toggle.focus();
      }
    });
  });
})();
