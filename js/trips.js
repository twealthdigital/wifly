/* Trips page: booked trips and the full list of routes (sample data) */
(function () {
  function $(id) { return document.getElementById(id); }
  var app = window.WiflyApp;

  var trips = [
    [app.routes[0], app.day(3), { label: "Upcoming", seat: "14C" }, { gate: "B4", boarding: "6:55 AM", code: "WF7K2Q" }],
    [app.routes[2], app.day(-20), { label: "Flown", seat: "8A" }, { gate: "A2", boarding: "3:05 PM", code: "WF3M8D" }]
  ];
  $("list-trips").innerHTML =
    '<div class="head"><h2>Upcoming</h2></div>' + app.card.apply(null, trips[0].slice(0, 3)) +
    '<div class="head"><h2>Flown</h2><a class="more" href="status.html#flown">See all</a></div>' + app.card.apply(null, trips[1].slice(0, 3));
  $("list-trips").querySelectorAll(".flight").forEach(function (el, i) {
    function open() { var t = trips[i]; app.sheet(t[0][0] + " → " + t[0][3], app.tripSheet(t[0], t[1], t[2], t[3])); }
    el.addEventListener("click", open);
    el.addEventListener("keydown", function (e) { if (e.key === "Enter") open(); });
  });
  $("list-routes").innerHTML = app.routes.map(function (r) { return app.card(r, app.day(0)); }).join("");
  app.wireCards();

  // Trips / Routes switch, sliding like One way / Round trip
  var buttons = document.querySelectorAll(".tabs button");
  function show(i) {
    buttons[0].parentElement.classList.toggle("round", i === 1);
    buttons.forEach(function (b, n) { b.classList.toggle("on", n === i); });
    $("list-trips").hidden = i === 1;
    $("list-routes").hidden = i === 0;
  }
  buttons.forEach(function (b, i) { b.addEventListener("click", function () { show(i); }); });
  if (location.hash === "#routes") show(1);

  requestAnimationFrame(function () { $("home").classList.add("ready"); });
})();
