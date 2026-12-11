/* Main: shared helpers used by every screen */
(function () {
  function setAppHeight() {
    document.documentElement.style.setProperty("--app-height", window.innerHeight + "px");
  }
  setAppHeight();
  window.addEventListener("resize", setAppHeight);
  window.addEventListener("orientationchange", setAppHeight);

  window.Wifly = {
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches
  };
})();
