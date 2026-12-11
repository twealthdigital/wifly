/* Trips page: booked trips and the full list of routes (sample data) */
(function () {
  function $(id) { return document.getElementById(id); }
  var app = window.WiflyApp;

  function status(text) { return '<span class="status">' + text + '</span>'; }
  function detail(label, value) { return '<div><small>' + label + '</small><b>' + value + '</b></div>'; }

  $("list-trips").innerHTML =
    '<div class="trip">' + app.card(app.routes[0], app.day(3), status("Upcoming · in 3 days")) +
      '<div class="details">' + detail("Departure", "Terminal 2") + detail("Gate", "B4") +
      '<div><small>Booking code</small>' + app.copyButton("WF7K2Q", "Copy booking code") + '</div>' + detail("Seat", "14C (Aisle)") +
      '</div></div>' +
    app.card(app.routes[2], app.day(-20), status("Completed"));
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
