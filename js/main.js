/* Main: shared helpers used by every screen */
(function () {
  var root = document.documentElement;
  var width = window.innerWidth;
  var touchDevice = window.matchMedia("(pointer: coarse)").matches;

  // Lock the layout height so the keyboard never squashes it. Nothing moves or
  // scrolls on focus: the browser keeps the typed field visible by itself, and
  // moving a field while the keyboard opens can make the keyboard close again.
  function lockHeight() {
    width = window.innerWidth;
    root.style.setProperty("--app-height", window.innerHeight + "px");
  }

  lockHeight();
  window.addEventListener("resize", function () {
    // On phones a height-only resize is the keyboard or the address bar: ignore it
    if (!touchDevice || window.innerWidth !== width) lockHeight();
  });

  window.Wifly = {
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches
  };
})();
