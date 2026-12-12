(() => {
  const panel = document.getElementById("imagePanel");
  const quick = document.getElementById("imageToggleQuick");
  const generate = document.getElementById("generateImage");
  const close = document.getElementById("closeImage");
  const promptField = document.getElementById("imagePrompt");
  const result = document.getElementById("imageResult");
  const input = document.getElementById("input");
  const mic = document.getElementById("mic");

  const embedded =
    window.frameElement?.id === "luniversAIFrame" &&
    new URLSearchParams(location.search).get("embedded") === "1";
  document.body.classList.toggle("embedded", embedded);
  const sidebar = document.getElementById("sidebar");
  const menu = document.getElementById("menu");
  const closeSidebar = document.getElementById("closeSidebar");
  const backdrop = document.getElementById("sidebarBackdrop");
  const conversation = document.querySelector(".conversation");

  function updateSidebar() {
    const open = sidebar.classList.contains("open");
    menu.setAttribute("aria-expanded", String(open));
    conversation.inert = open;
    document.querySelector(".site-header").inert = open;
    if (open) closeSidebar.focus();
  }
  function shut() {
    sidebar.classList.remove("open");
    updateSidebar();
    menu.focus();
  }
  const persistentSidebar = window.matchMedia("(min-width: 981px)");
  persistentSidebar.addEventListener("change", () => {
    if (document.body.classList.contains("dashboard")) {
      sidebar.classList.remove("open");
      updateSidebar();
    }
  });
  backdrop.addEventListener("click", shut);
  closeSidebar.addEventListener("click", shut);
  menu.addEventListener("click", updateSidebar);
  document.getElementById("newChat").addEventListener("click", () => {
    sidebar.classList.remove("open");
    updateSidebar();
    input.focus();
  });
  document.getElementById("history").addEventListener("click", (event) => {
    if (event.target.closest("[data-id]")) {
      updateSidebar();
      input.focus();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (sidebar.classList.contains("open")) shut();
    else if (panel.classList.contains("open")) close.click();
    else if (embedded) window.parent.document.getElementById("luniversAIOverlay")?.close();
  });

  const draft = new URLSearchParams(location.search).get("prompt");
  if (draft?.trim()) {
    input.value = draft.slice(0, input.maxLength);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.focus();
  }

  const openPanel = () => {
    panel?.classList.add("open");
    promptField?.focus();
  };
  quick.addEventListener("click", () => (panel.classList.contains("open") ? close.click() : openPanel()));
  close.addEventListener("click", () => {
    panel.classList.remove("open");
    quick.focus();
  });
  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-image-suggestion]")) openPanel();
  });

  generate?.addEventListener("click", async () => {
    const prompt = promptField?.value.trim();
    if (!prompt || !generate || !result) return;
    promptField.disabled = true;
    generate.disabled = true;
    generate.textContent = "Création…";
    result.textContent = "Amour AI crée votre image…";
    try {
      const response = await fetch("/api/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok)
        throw new Error(data?.error?.message || data?.error || data?.message || "HTTP " + response.status);
      const imageUrl = data?.data?.url || data?.url || data?.image;
      const base64 = data?.data?.b64_json || data?.b64_json;
      if (imageUrl) {
        const image = document.createElement("img");
        image.className = "generated";
        image.src = imageUrl;
        image.alt = "Image générée par Amour AI";
        result.replaceChildren(image);
      } else if (base64) {
        const image = document.createElement("img");
        image.className = "generated";
        image.src = "data:image/png;base64," + base64;
        image.alt = "Image générée par Amour AI";
        result.replaceChildren(image);
      } else {
        throw new Error("Aucune image n’a été retournée par le service.");
      }
    } catch (error) {
      result.textContent =
        "Impossible de générer l’image pour le moment : " + (error.message || "erreur inconnue");
    } finally {
      promptField.disabled = false;
      generate.disabled = false;
      generate.textContent = "Générer l’image";
    }
  });

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    if (mic) {
      mic.disabled = true;
      mic.title = "La dictée vocale n’est pas disponible sur ce navigateur.";
    }
  } else if (mic && input) {
    const recognition = new SpeechRecognition();
    recognition.lang = "fr-FR";
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript || "";
      if (spoken) {
        input.value = ((input.value ? input.value + " " : "") + spoken).slice(0, input.maxLength);
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.focus();
      }
    };
    recognition.onstart = () => mic.classList.add("recording");
    recognition.onend = () => mic.classList.remove("recording");
    recognition.onerror = () => mic.classList.remove("recording");
    mic.addEventListener("click", () => {
      try {
        recognition.start();
      } catch (error) {
        /* Recognition is already active. */
      }
    });
  }
})();
