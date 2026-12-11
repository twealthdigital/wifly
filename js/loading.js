/* Loading screen logic: mounts the logo and flies the plane out from behind the wifi */
(function () {
  var splash = document.getElementById("splash");
  document.getElementById("logo-mount").innerHTML = window.WiflyLogo.markup();

  var plane = document.getElementById("plane");
  var cut = document.getElementById("cut-use");
  var arcs = document.getElementById("arcs");

  // Final resting pose of the plane (matches the logo)
  var FINAL = { x: 655, y: 405, rot: 43, scale: 0.95 };
  var START_SCALE = 0.14;

  // Flight path: starts behind the left side of the wifi, swings below, then curves up to the front
  var P0 = { x: 350, y: 432 };
  var P1 = { x: 255, y: 560 };
  var P2 = { x: 500, y: 560 };
  var P3 = { x: FINAL.x, y: FINAL.y };

  var DELAY = 3100;     // wait for the wifi bars to finish climbing
  var DURATION = 1900;  // flight time

  function bez(t, a, b, c, d) {
    var u = 1 - t;
    return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
  }

  function dbez(t, a, b, c, d) {
    var u = 1 - t;
    return 3 * u * u * (b - a) + 6 * u * t * (c - b) + 3 * t * t * (d - c);
  }

  function pos(t) {
    return { x: bez(t, P0.x, P1.x, P2.x, P3.x), y: bez(t, P0.y, P1.y, P2.y, P3.y) };
  }

  // Heading angle (degrees, 0 is nose up, clockwise positive), unwrapped so turns stay smooth
  var STEPS = 240;
  var heading = [];
  (function () {
    var prev = null;
    for (var i = 0; i <= STEPS; i++) {
      var t = i / STEPS;
      var dx = dbez(t, P0.x, P1.x, P2.x, P3.x);
      var dy = dbez(t, P0.y, P1.y, P2.y, P3.y);
      var a = Math.atan2(dx, -dy) * 180 / Math.PI;
      if (prev !== null) {
        while (a - prev > 180) a -= 360;
        while (a - prev < -180) a += 360;
      }
      heading.push(a);
      prev = a;
    }
  })();

  function headingAt(t) {
    var f = t * STEPS;
    var i = Math.min(STEPS - 1, Math.floor(f));
    return heading[i] + (heading[i + 1] - heading[i]) * (f - i);
  }

  var finalRot = FINAL.rot + 360 * Math.round((heading[STEPS] - FINAL.rot) / 360);

  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function smooth(a, b, t) {
    var x = Math.min(1, Math.max(0, (t - a) / (b - a)));
    return x * x * (3 - 2 * x);
  }

  function place(x, y, rot, scale) {
    var tf = "translate(" + x + " " + y + ") rotate(" + rot + ") scale(" + scale + ")";
    plane.setAttribute("transform", tf);
    cut.setAttribute("transform", tf);
  }

  var inFront = false;
  function bringToFront() {
    if (inFront) return;
    inFront = true;
    arcs.after(plane);            // plane now sits in front of the wifi
    cut.setAttribute("opacity", "1"); // wifi bars open a gap around the plane
  }

  function finish() {
    place(FINAL.x, FINAL.y, FINAL.rot, FINAL.scale);
    plane.style.opacity = 1;
    bringToFront();
    splash.dispatchEvent(new CustomEvent("wifly:logo-ready", { bubbles: true }));
    setTimeout(goToAuth, 1000);
  }

  // Lift the logo away, then open the auth page
  function goToAuth() {
    splash.classList.add("leaving");
    setTimeout(function () { window.location.href = "auth.html"; }, 500);
  }

  if (window.Wifly && window.Wifly.reducedMotion) {
    splash.classList.add("reduced");
    finish();
    return;
  }

  place(P0.x, P0.y, headingAt(0), START_SCALE);

  setTimeout(function () {
    var start = null;

    function frame(now) {
      if (start === null) start = now;
      var t = Math.min(1, (now - start) / DURATION);
      var e = easeInOut(t);

      var p = pos(e);
      var rot = headingAt(e) + (finalRot - headingAt(e)) * smooth(0.7, 1, t);
      var s = START_SCALE + (FINAL.scale - START_SCALE) * Math.pow(t, 1.35);

      place(p.x, p.y, rot, s);
      plane.style.opacity = Math.min(1, t / 0.12);

      if (t >= 0.45) bringToFront();

      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        finish();
      }
    }

    requestAnimationFrame(frame);
  }, DELAY);
})();
