// Replaces inline onclick="scrollToTarget(...)" handlers so the page works
// under a strict CSP (no script-src 'unsafe-inline').
(function () {
  function handle(event) {
    var trigger = event.target.closest("[data-scroll-target]");
    if (!trigger) return;
    if (typeof window.scrollToTarget !== "function") return;
    event.preventDefault();
    window.scrollToTarget(trigger.getAttribute("data-scroll-target"), trigger);
  }
  document.addEventListener("click", handle);
})();
