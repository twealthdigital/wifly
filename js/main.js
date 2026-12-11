/* Main: shared helpers used by every screen */
(function () {
  var root = document.documentElement;
  var vv = window.visualViewport;
  var baseHeight = window.innerHeight;
  var shift = 0;        // how far the page is lifted for the keyboard
  var resetTimer = null;

  var touchDevice =
    window.matchMedia("(pointer: coarse)").matches || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

  function typingField() {
    var el = document.activeElement;
    var ok = !!el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && el.type !== "checkbox";
    return ok ? el : null;
  }

  // The layout keeps its full height, so the keyboard never squashes it
  function syncHeight() {
    if (!typingField()) baseHeight = window.innerHeight;
    root.style.setProperty("--app-height", Math.round(baseHeight) + "px");
  }

  function setShift(px) {
    shift = Math.max(0, Math.round(px));
    root.style.setProperty("--kb-shift", shift + "px");
  }

  // Where the keyboard starts, in page coordinates
  function keyboardTop() {
    var resized = vv && vv.height < baseHeight - 120; // the browser resized for the keyboard
    if (resized) return vv.offsetTop + vv.height;
    if (!touchDevice) return baseHeight;
    return baseHeight - Math.round(baseHeight * 0.4); // overlay keyboards do not report a size
  }

  // Lift the page just enough that the field being typed in sits above the keyboard
  function liftForField() {
    var el = typingField();
    if (!el) return;
    var field = el.closest(".field");
    if (!field) return;

    var sheet = document.querySelector(".sheet");
    if (sheet) field.scrollIntoView({ block: "nearest", behavior: "instant" });

    var box = field.parentElement.getBoundingClientRect();
    var bottomWithoutLift = box.bottom + shift;
    var limit = baseHeight * 0.4;
    setShift(Math.min(limit, bottomWithoutLift + 14 - keyboardTop()));
  }

  syncHeight();
  window.addEventListener("resize", syncHeight);
  window.addEventListener("orientationchange", function () { setTimeout(syncHeight, 300); });

  document.addEventListener("focusin", function () {
    clearTimeout(resetTimer);
    liftForField();
    setTimeout(liftForField, 350); // a real keyboard may report its size a moment later
  });

  document.addEventListener("focusout", function () {
    resetTimer = setTimeout(function () {
      if (!typingField()) { setShift(0); syncHeight(); }
    }, 120);
  });

  window.Wifly = {
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches
  };
})();
