/* Main: shared helpers used by every screen */
(function () {
  var root = document.documentElement;
  var vv = window.visualViewport;
  var baseHeight = vv ? vv.height : window.innerHeight;
  var overlayKb = 0; // keyboard height we assume when the browser does not resize for it

  var touchDevice =
    window.matchMedia("(pointer: coarse)").matches || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

  function typingField() {
    var el = document.activeElement;
    var ok = !!el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && el.type !== "checkbox";
    return ok ? el : null;
  }

  // Keep the layout inside the area the keyboard leaves free
  function syncViewport() {
    var raw = vv ? vv.height : window.innerHeight;
    var top = vv ? vv.offsetTop : 0;
    var typing = !!typingField();

    if (!typing && raw >= baseHeight - 80) baseHeight = raw;

    var shrunk = typing && raw < baseHeight - 120; // the browser resized for the keyboard
    if (shrunk) overlayKb = 0;
    if (!typing) overlayKb = 0;

    var height = raw - overlayKb;
    root.style.setProperty("--app-height", Math.round(height) + "px");
    root.style.setProperty("--vv-top", Math.round(top) + "px");
    root.classList.toggle("kb-open", shrunk || overlayKb > 0);
  }

  // Some webviews and simulators draw the keyboard over the page without resizing it
  function checkOverlay() {
    var raw = vv ? vv.height : window.innerHeight;
    if (!typingField() || !touchDevice) return;
    if (raw < baseHeight - 120) return; // real resize, already handled
    overlayKb = Math.max(260, Math.round(baseHeight * 0.41));
    syncViewport();
    keepFieldVisible();
  }

  function keepFieldVisible() {
    var el = typingField();
    var sheet = document.querySelector(".sheet");
    var field = el && el.closest(".field");
    if (!field || !sheet) return;
    var f = field.getBoundingClientRect();
    var s = sheet.getBoundingClientRect();
    var visibleTop = Math.max(s.top, 0);
    var visibleBottom = Math.min(s.bottom, window.innerHeight - overlayKb);
    var target = visibleTop + (visibleBottom - visibleTop) * 0.4;
    var delta = f.top + f.height / 2 - target;
    if (Math.abs(delta) > 4) sheet.scrollBy({ top: delta, behavior: "smooth" });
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

  document.addEventListener("focusin", function () {
    syncViewport();
    // Give a real keyboard time to resize the page, then fall back to the overlay estimate
    setTimeout(checkOverlay, 350);
    setTimeout(keepFieldVisible, 120);
    setTimeout(keepFieldVisible, 600);
  });
  document.addEventListener("focusout", function () { setTimeout(syncViewport, 150); });

  window.Wifly = {
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches
  };
})();
