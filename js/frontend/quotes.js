(() => {
  const quotes = [
    ["couple", "Aimer, c’est apprendre chaque jour à mieux se comprendre."],
    ["amour", "L’amour véritable ne se cherche pas, il se construit chaque jour."],
    ["couple", "Aimer, c’est choisir la même personne chaque jour."],
    ["amour", "Le plus beau voyage est celui que l’on fait avec la personne que l’on aime."],
    ["couple", "Une relation heureuse se construit avec de petites attentions répétées."],
    ["motivation", "L’amour donne le courage de devenir une meilleure version de soi-même."],
    ["amour", "Quand deux cœurs se comprennent, même le silence devient un langage."],
    ["couple", "Le secret d’un couple solide est de rester une équipe, même pendant les désaccords."],
    ["motivation", "Ne renoncez jamais à un amour qui vous apporte paix, respect et bonheur."],
  ];
  const section = document.getElementById("citations");
  const feedback = section.querySelector(".quote-feedback");
  const favorite = document.getElementById("favoriteDaily");
  const filter = document.getElementById("category");
  const search = document.getElementById("searchInput");
  const grid = document.getElementById("quotesGrid");
  let index = 0;
  let favorites = new Set();
  try {
    favorites = new Set(JSON.parse(localStorage.getItem("loveFavorites") || "[]"));
  } catch {
    /* Les favoris restent disponibles pendant la visite. */
  }

  function show(i) {
    index = i;
    const text = quotes[index][1];
    const saved = favorites.has(text);
    feedback.textContent = "";
    document.getElementById("dailyQuote").textContent = text;
    favorite.setAttribute("aria-pressed", String(saved));
    favorite.setAttribute("aria-label", saved ? "Retirer des favoris" : "Ajouter aux favoris");
    document.getElementById("shareDaily").href = "https://wa.me/?text=" + encodeURIComponent(text);
  }

  const simplify = (value) =>
    value
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replaceAll("’", "'");
  function results() {
    grid.replaceChildren();
    const query = simplify(search.value.trim());
    quotes.forEach(([category, text], i) => {
      if (!simplify(text).includes(query)) return;
      if (filter.value === "favoris" ? !favorites.has(text) : filter.value && category !== filter.value)
        return;
      const button = document.createElement("button");
      button.textContent = (favorites.has(text) ? "♥ " : "") + text;
      button.addEventListener("click", () => {
        show(i);
        section.querySelector("details").open = false;
        section.scrollIntoView();
        favorite.focus({ preventScroll: true });
      });
      grid.append(button);
    });
    if (!grid.childElementCount) grid.textContent = "Aucune citation trouvée.";
  }

  favorite.addEventListener("click", () => {
    const text = quotes[index][1];
    if (favorites.has(text)) favorites.delete(text);
    else favorites.add(text);
    show(index);
    results();
    try {
      localStorage.setItem("loveFavorites", JSON.stringify([...favorites]));
      feedback.textContent = favorites.has(text) ? "Ajoutée aux favoris" : "Retirée des favoris";
    } catch {
      feedback.textContent = "Votre navigateur ne peut pas conserver les favoris.";
    }
  });
  document.getElementById("nextQuote").addEventListener("click", () => show((index + 1) % quotes.length));
  document.getElementById("copyDaily").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(quotes[index][1]);
      feedback.textContent = "Citation copiée";
    } catch {
      feedback.textContent = "Sélectionnez la citation pour la copier.";
    }
  });
  filter.addEventListener("change", results);
  search.addEventListener("input", results);
  show(0);
  results();
})();
