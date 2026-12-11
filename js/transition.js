/* Post login scene controller. Call WiflyTransition.start() after a successful login. */
(function () {
  var started = false;

  var S_START = 0.3;     // wifi starts small
  var S_END = 2.6;       // then zooms in until the bars fill the screen
  var ZOOM = 1500;       // zoom time in ms
  var FLY = 4200;        // time for the plane to travel all three bars
  var HOLD = 250;
  var FADE = 850;
  var PLANE_SCALE = 0.09;

  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeSine(t) { return -(Math.cos(Math.PI * t) - 1) / 2; }

  function start() {
    if (started) return;
    started = true;

    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();

    var W = window.innerWidth;
    var H = window.innerHeight;
    var box = document.createElement("div");
    box.className = "portal";
    box.innerHTML = window.WiflyZoom.markup(W, H);
    document.body.appendChild(box);

    var world = box.querySelector("#portal-world");
    var pathEl = box.querySelector("#portal-path");
    var plane = box.querySelector("#portal-plane");

    var K = Math.min(W * 0.6, H * 0.4) / 350; // base size of the wifi on this screen
    var total = pathEl.getTotalLength();
    var startPt = pathEl.getPointAtLength(0);

    function camera(s, fx, fy) {
      world.setAttribute(
        "transform",
        "translate(" + W / 2 + " " + H / 2 + ") scale(" + K * s + ") translate(" + -fx + " " + -fy + ")"
      );
    }

    function headingAt(len) {
      var a = pathEl.getPointAtLength(Math.max(0, len - 2));
      var b = pathEl.getPointAtLength(Math.min(total, len + 2));
      return (Math.atan2(b.x - a.x, -(b.y - a.y)) * 180) / Math.PI;
    }

    function placePlane(p, deg, opacity) {
      plane.setAttribute("transform", "translate(" + p.x + " " + p.y + ") rotate(" + deg + ") scale(" + PLANE_SCALE + ")");
      plane.setAttribute("opacity", opacity);
    }

    var cx0 = 450, cy0 = 500;
    var fx = cx0, fy = cy0;
    var ang = headingAt(0);
    var t0 = null, last = null, finished = false;

    camera(S_START, fx, fy);
    placePlane(startPt, ang, 0);
    requestAnimationFrame(function () { box.classList.add("on"); });

    function frame(now) {
      if (t0 === null) { t0 = now; last = now; }
      var el = now - t0;
      var dt = Math.min(64, now - last);
      last = now;

      if (el < ZOOM) {
        var e = easeInOut(el / ZOOM);
        fx = cx0 + (startPt.x - cx0) * e;
        fy = cy0 + (startPt.y - cy0) * e;
        camera(S_START + (S_END - S_START) * e, fx, fy);
        placePlane(startPt, ang, Math.max(0, (el / ZOOM - 0.7) / 0.3));
      } else {
        var u = Math.min(1, (el - ZOOM) / FLY);
        var len = total * easeSine(u);
        var p = pathEl.getPointAtLength(len);

        // Smoothly turn the plane to follow the bar, keeping the angle continuous
        var target = headingAt(len);
        while (target - ang > 180) target -= 360;
        while (target - ang < -180) target += 360;
        ang += (target - ang) * (1 - Math.exp(-dt / 55));

        // The camera trails the plane so we only ever see a small part of the wifi
        var follow = 1 - Math.exp(-dt / 140);
        fx += (p.x - fx) * follow;
        fy += (p.y - fy) * follow;

        camera(S_END, fx, fy);
        placePlane(p, ang, 1);

        if (u >= 1 && el > ZOOM + FLY + HOLD && !finished) {
          finished = true;
          box.classList.add("finish");
          setTimeout(function () { window.location.href = "home.html"; }, FADE);
        }
      }
      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  window.WiflyTransition = { start: start };
})();
