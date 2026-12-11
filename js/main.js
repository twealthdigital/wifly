/* Main: shared helpers used by every screen */
(function () {
  var root = document.documentElement;
  var vv = window.visualViewport;
  var baseHeight = vv ? vv.height : window.innerHeight;

  function isTyping() {
    var el = document.activeElement;
    return !!el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && el.type !== "checkbox";
  }

  // Track the visible area so the layout sits above the on screen keyboard
  function syncViewport() {
    var h = vv ? vv.height : window.innerHeight;
    var top = vv ? vv.offsetTop : 0;

    if (!isTyping() && h >= baseHeight - 80) baseHeight = h; // keep the baseline fresh
    var keyboardOpen = isTyping() && h < baseHeight - 120;

    root.style.setProperty("--app-height", Math.round(h) + "px");
    root.style.setProperty("--vv-top", Math.round(top) + "px");
    root.classList.toggle("kb-open", keyboardOpen);
  }

  syncViewport();
  if (vv) {
    vv.addEventListener("resize", syncViewport);
    vv.addEventListener("scroll", syncViewport);
  }
  window.addEventListener("resize", syncViewport);
  window.addEventListener("orientationchange", function () {
    baseHeight = 0;
    setTimeout(syncViewport, 300);
  });

  // Bring the field being typed in to the middle of the visible area
  document.addEventListener("focusin", function (e) {
    var el = e.target;
    syncViewport();
    var target = el.closest ? el.closest(".field") : null;
    if (!target) return;
    [120, 380].forEach(function (delay) {
      setTimeout(function () {
        if (document.activeElement === el) {
          target.scrollIntoView({ block: "center", behavior: "smooth" });
        }
      }, delay);
    });
  });
  document.addEventListener("focusout", function () { setTimeout(syncViewport, 150); });

  window.Wifly = {
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches
  };
})();
