(() => {
  const key = "luniversdamour.experience.v1";
  const $ = (id) => document.getElementById(id);
  const tabs = document.querySelectorAll(".tabs a");
  const sections = document.querySelectorAll(".panels section");

  function showSection() {
    const tab = Array.from(tabs).find((link) => link.hash === location.hash) || tabs[0];
    for (const link of tabs) link.removeAttribute("aria-current");
    tab.setAttribute("aria-current", "page");
    for (const section of sections) section.hidden = tab.hash !== "#" + section.id;
    const nav = tab.parentElement;
    nav.scrollLeft = tab.offsetLeft - (nav.clientWidth - tab.clientWidth) / 2;
  }
  showSection();
  window.addEventListener("hashchange", () => {
    showSection();
    if (window.scrollY > document.querySelector(".workspace").offsetTop) {
      document.querySelector(".workspace").scrollIntoView();
    }
  });

  let state = {};
  try {
    state = JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    $("saveError").hidden = false;
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      $("saveError").hidden = true;
      return true;
    } catch {
      $("saveError").hidden = false;
      return false;
    }
  }

  const fields = ["nickname", "location", "seeking", "about"];
  fields.forEach((id) => {
    if (state.profile?.[id]) $(id).value = state.profile[id];
  });
  document.querySelectorAll('[name="interest"]').forEach((input) => {
    input.checked = state.profile?.interests?.includes(input.value) || false;
  });
  $("profileForm").addEventListener("submit", (event) => {
    event.preventDefault();
    state.profile = { ...state.profile, interests: new FormData(event.target).getAll("interest") };
    fields.forEach((id) => {
      state.profile[id] = $(id).value.trim();
    });
    $("profileSaved").textContent = save() ? "Profil enregistré sur cet appareil." : "";
  });

  function newCode() {
    return "LOVE-" + Math.floor(1000 + Math.random() * 9000);
  }
  state.coupleCode ||= newCode();
  $("coupleCode").textContent = state.coupleCode;
  $("partnerCode").value = state.partnerCode || "";
  $("newCode").addEventListener("click", () => {
    state.coupleCode = newCode();
    $("coupleCode").textContent = state.coupleCode;
    $("coupleSaved").textContent = save() ? "Nouveau code généré." : "";
  });
  $("copyCode").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(state.coupleCode);
      if (save()) $("coupleSaved").textContent = "Code copié.";
    } catch {
      $("coupleSaved").textContent = "Sélectionnez le code pour le copier manuellement.";
    }
  });
  $("coupleForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const value = $("partnerCode").value.trim();
    if (!value) {
      $("coupleSaved").textContent = "Entrez un code partenaire.";
      return;
    }
    state.partnerCode = value;
    $("coupleSaved").textContent = save() ? "Code de votre partenaire enregistré sur cet appareil." : "";
  });

  const choose = (items) => items[Math.floor(Math.random() * items.length)];
  $("runCompat").addEventListener("click", () => {
    const score = choose([79, 82, 86, 88, 90, 92].filter((n) => n + "%" !== $("score").value));
    $("score").value = score + "%";
    [Math.min(95, score + 4), score - 3, score - 8].forEach((n, i) => {
      $("bar" + (i + 1)).style.width = n + "%";
    });
  });
  const questions = {
    know: [
      "Quel souvenir vous fait le plus rire ?",
      "Quelle qualité admirez-vous le plus ?",
      "Quel voyage rêvez-vous de faire ensemble ?",
    ],
    truth: [
      "Quelle petite chose te fait te sentir aimé(e) ?",
      "Quel est ton souvenir préféré de nous ?",
      "Qu’aimerais-tu améliorer ensemble ?",
      "Défi du soir, improvise un poème de quatre vers pour ton partenaire.",
    ],
    question: [
      "Qu’est-ce que tu veux construire dans les trois prochaines années ?",
      "Quelle habitude veux-tu garder toute ta vie ?",
      "Quel moment récent t’a rendu heureux ou heureuse ?",
    ],
    date: [
      "Préparez une boisson et regardez le coucher du soleil ensemble.",
      "Faites une promenade sans téléphone pendant 30 minutes.",
      "Écrivez chacun trois choses que vous appréciez chez l’autre.",
    ],
  };
  document.querySelectorAll(".gameBtn").forEach((button) => {
    button.addEventListener("click", () => {
      const type = button.dataset.type;
      $(type).textContent = choose(questions[type].filter((q) => q !== $(type).textContent));
    });
  });

  // Un même défi ne compte qu’une fois par jour, même après un rechargement.
  const today = new Date();
  const day = Math.floor(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000);
  if (state.lastDay !== day) state.completed = [];
  if (state.lastDay < day - 1) state.days = 0;

  function updateStats() {
    $("days").textContent = state.days || 0;
    $("done").textContent = state.done || 0;
    $("daysLabel").textContent = state.days > 1 ? "jours de série" : "jour de série";
    $("doneLabel").textContent = state.done > 1 ? "défis réalisés" : "défi réalisé";
    $("memoryCount").textContent = state.memories?.length || 0;
    $("memoryLabel").textContent = state.memories?.length > 1 ? "souvenirs" : "souvenir";
  }
  function markDone(button) {
    button.disabled = true;
    button.textContent = "✓ Terminé";
  }
  document.querySelectorAll(".challengeBtn").forEach((button, index) => {
    if (state.completed.includes(index)) markDone(button);
    button.addEventListener("click", () => {
      if (state.lastDay !== day) state.days = (state.days || 0) + 1;
      state.lastDay = day;
      state.completed.push(index);
      state.done = (state.done || 0) + 1;
      markDone(button);
      updateStats();
      save();
    });
  });

  function renderTimeline() {
    const timeline = $("timeline");
    timeline.replaceChildren();
    if (!state.memories?.length) timeline.textContent = "Votre premier souvenir apparaîtra ici.";
    for (const memory of (state.memories || []).slice().reverse()) {
      const item = document.createElement("article");
      item.className = "entry";
      const date = document.createElement("time");
      date.dateTime = memory.date;
      date.textContent = memory.date.split("-").reverse().join("/");
      const title = document.createElement("h3");
      title.textContent = memory.title;
      const body = document.createElement("p");
      body.textContent = memory.text;
      item.append(date, title, body);
      timeline.append(item);
    }
    updateStats();
  }
  const localDate = new Date(day * 86400000).toISOString().slice(0, 10);
  $("memoryDate").value = localDate;
  $("memoryForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const title = $("memoryTitle").value.trim();
    const text = $("memoryText").value.trim();
    if (!title || !text) return;
    state.memories ||= [];
    state.memories.push({ date: $("memoryDate").value || localDate, title, text });
    if (!save()) {
      state.memories.pop();
      return;
    }
    $("memoryTitle").value = "";
    $("memoryText").value = "";
    renderTimeline();
  });
  renderTimeline();
})();
