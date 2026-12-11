/* Home page logic */
(function () {
  function $(id) { return document.getElementById(id); }
  var home = $("home"), from = $("from"), to = $("to"), swap = $("swap");
  requestAnimationFrame(function () { home.classList.add("ready"); });

  var toast = window.WiflyApp.toast;
  // Custom dropdowns: the hidden select keeps the value, we draw the button and list
  var menus = [];
  function closeMenus(except) {
    menus.forEach(function (m) {
      if (m.list !== except) { m.list.hidden = true; m.btn.setAttribute("aria-expanded", "false"); }
    });
  }
  document.querySelectorAll(".search select").forEach(function (select) {
    var btn = document.createElement("button");
    var list = document.createElement("ul");
    btn.type = "button";
    btn.className = "pick";
    btn.setAttribute("aria-expanded", "false");
    list.className = "menu";
    list.hidden = true;
    function sync() {
      btn.textContent = select.options[select.selectedIndex].text;
      list.querySelectorAll("button").forEach(function (b, i) { b.setAttribute("aria-selected", i === select.selectedIndex); });
    }
    Array.prototype.forEach.call(select.options, function (option, i) {
      var item = document.createElement("button");
      item.type = "button";
      item.textContent = option.text;
      item.addEventListener("click", function () {
        select.selectedIndex = i;
        select.dispatchEvent(new Event("change"));
        sync();
        closeMenus();
      });
      list.appendChild(document.createElement("li")).appendChild(item);
    });
    btn.addEventListener("click", function () {
      closeMenus(list);
      list.hidden = !list.hidden;
      btn.setAttribute("aria-expanded", String(!list.hidden));
    });
    select.hidden = true;
    select.after(btn, list);
    menus.push({ btn: btn, list: list, sync: sync });
    sync();
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".pick, .menu")) closeMenus();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenus(); });

  function cities() {
    menus.forEach(function (m) { m.sync(); });
    [from, to].forEach(function (s) { $(s.id + "-city").textContent = s.options[s.selectedIndex].dataset.city; });
  }
  from.addEventListener("change", cities);
  to.addEventListener("change", cities);
  swap.addEventListener("click", function () {
    var a = from.value; from.value = to.value; to.value = a;
    swap.classList.toggle("flip");
    cities();
  });

  var now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  $("depart").min = $("return").min = $("depart").value = now.toISOString().slice(0, 10);

  document.querySelectorAll(".tabs button").forEach(function (btn, i, all) {
    btn.addEventListener("click", function () {
      all.forEach(function (b) { b.classList.toggle("on", b === btn); });
      $("return-box").hidden = i === 0;
      btn.parentElement.classList.toggle("round", i === 1);
    });
  });

  // One popular route on Home; it and "See more" open the Routes list
  var app = window.WiflyApp;
  $("flights").innerHTML = app.card(app.routes[0], app.day(0));
  app.wireCards();
  function openRoutes() { location.href = "trips.html#routes"; }
  var popular = document.querySelector(".flight");
  popular.addEventListener("click", openRoutes);
  popular.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target === popular) openRoutes(); });
  document.querySelector(".more").addEventListener("click", openRoutes);

  $("go").addEventListener("click", function () {
    var go = this;
    if (from.value === to.value) return toast("Pick two different cities");
    closeMenus();
    go.disabled = true;
    go.classList.add("loading");
    setTimeout(function () {
      go.classList.remove("loading");
      go.disabled = false;
    }, 2000);
  });
})();

/* Next trip countdown, details sheet, misc buttons */
(function () {
  var app = window.WiflyApp;
  function details() {
    var r = ["ABV", "Abuja", "07:40", "LOS", "Lagos", "08:50", "1h 10m", "Air Peace", "AP", "WF 212", "₦98,000", "Main terminal"];
    app.sheet("ABV → LOS", app.tripSheet(r, "Fri, 18 Dec", { label: "Upcoming", seat: "14C" }, { code: "WF7K2Q" }));
  }
  document.getElementById("next-details").addEventListener("click", details);
  document.querySelector(".next").addEventListener("click", details);
  var toast = window.WiflyApp && window.WiflyApp.toast;
  var left = document.getElementById("checkin-left");
  var flight = new Date("2026-12-18T07:40:00+01:00"), opens = flight - 24 * 3600e3;
  if (left) {
    var ms = opens - Date.now(), next = left.parentNode;
    if (ms <= 0) { left.textContent = "open now"; next.classList.add("ok"); next.parentNode.style.setProperty("--done", 2); }
    else { var h = Math.floor(ms / 3600e3); left.textContent = "opens in " + (h >= 24 ? Math.floor(h / 24) + "d" : h + "h"); }
  }
  document.querySelectorAll("[data-msg]").forEach(function (b) {
    b.addEventListener("click", function () { if (toast) toast(b.dataset.msg); });
  });
})();
