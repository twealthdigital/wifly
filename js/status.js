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
  // Search + status filter
  var input = document.getElementById("find"), clear = document.getElementById("find-clear"), chips = document.querySelectorAll(".find-chips button"), want = "";
  var cards = list.querySelectorAll(".flight"), empty = document.createElement("p");
  empty.className = "find-empty"; empty.textContent = "No flights match that search"; list.appendChild(empty);
  function filter() {
    var q = input.value.trim().toLowerCase(), shown = 0;
    clear.hidden = !q;
    flights.forEach(function (f, i) {
      var text = [f[0][0], f[0][1], f[0][3], f[0][4], f[0][7], f[0][9], f[0][9].replace(/ /g, ""), f[3].code, f[2].label].join(" ").toLowerCase();
      var ok = (!want || f[2].label === want) && (!q || text.indexOf(q) > -1);
      cards[i].hidden = !ok; if (ok) shown++;
    });
    empty.hidden = shown > 0;
  }
  input.addEventListener("input", filter);
  clear.addEventListener("click", function () { input.value = ""; filter(); input.focus(); });
  chips.forEach(function (c) { c.addEventListener("click", function () {
    chips.forEach(function (b) { b.classList.toggle("on", b === c); }); want = c.dataset.f; filter();
  }); });
  if (location.hash === "#flown") chips[2].click(); else filter();

  requestAnimationFrame(function () { document.getElementById("home").classList.add("ready"); });
})();
