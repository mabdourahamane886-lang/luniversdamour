(() => {
  const $ = (id) => document.getElementById(id);
  function historyOpen(open) {
    $("appHistory").classList.toggle("open", open);
    $("mobileHistory").setAttribute("aria-expanded", String(open));
    if (open) $("closeHistory").focus();
  }
  $("mobileHistory").addEventListener("click", () => historyOpen(true));
  $("historyBackdrop").addEventListener("click", () => historyOpen(false));
  $("closeHistory").addEventListener("click", () => historyOpen(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") historyOpen(false);
  });
  $("mobileNew").addEventListener("click", () => $("newAiChat").click());
  $("newAiChat").addEventListener("click", () => historyOpen(false));
  $("aiConvList").addEventListener("click", (event) => {
    if (event.target.closest("[data-conv-id]")) historyOpen(false);
  });

  let installPrompt;
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
  });
  function install() {
    if (!installPrompt)
      return alert("Utilisez le menu de votre navigateur puis « Ajouter à l’écran d’accueil ».");
    installPrompt.prompt();
    installPrompt = null;
  }
  $("installBtn").addEventListener("click", install);
  $("mobileInstall").addEventListener("click", install);
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/app/sw.js").catch(() => {});
  }
})();
