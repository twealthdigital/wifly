/* Status page: every booked flight, newest first (sample data) */
(function () {
  var app = window.WiflyApp, list = document.getElementById("list-status");
  var flights = [
    [app.routes[0], app.day(3), { label: "Upcoming", seat: "14C" }, { gate: "B4", boarding: "6:55 AM", code: "WF7K2Q" }],
    [app.routes[2], app.day(-20), { label: "Flown", seat: "8A" }, { gate: "A2", boarding: "3:05 PM", code: "WF3M8D" }],
    [app.routes[1], app.day(-48), { label: "Flown", seat: "21F" }, { gate: "C1", boarding: "10:25 AM", code: "WF9P1X" }]
  ];
  list.innerHTML = flights.map(function (f) { return app.card(f[0], f[1], f[2]); }).join("");
  app.wireCards();
  list.querySelectorAll(".flight").forEach(function (el, i) {
    function open() { var f = flights[i]; app.sheet(f[0][0] + " → " + f[0][3], app.tripSheet(f[0], f[1], f[2], f[3])); }
    el.addEventListener("click", open);
    el.addEventListener("keydown", function (e) { if (e.key === "Enter") open(); });
  });
  requestAnimationFrame(function () { document.getElementById("home").classList.add("ready"); });
})();
