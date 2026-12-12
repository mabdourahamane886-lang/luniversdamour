(() => {
  const track = document.querySelector(".categories");
  const previous = document.querySelector(".previous");
  const next = document.querySelector(".next");

  function updateControls() {
    previous.disabled = track.scrollLeft < 2;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  }

  function browse(direction) {
    const [first, second] = track.children;
    track.scrollBy({ left: direction * (second.offsetLeft - first.offsetLeft), behavior: "auto" });
  }
  previous.addEventListener("click", () => browse(-1));
  next.addEventListener("click", () => browse(1));
  track.addEventListener("scroll", updateControls, { passive: true });
  window.addEventListener("resize", updateControls);
  updateControls();

  const dialog = document.getElementById("luniversAIOverlay");
  const frame = document.getElementById("luniversAIFrame");
  document.getElementById("luniversAIFab").addEventListener("click", (event) => {
    if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (!frame.src) frame.src = "/amour-ai.html?embedded=1";
    dialog.showModal();
  });
  document.getElementById("luniversAIClose").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
})();
