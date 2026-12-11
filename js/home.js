/* Home page logic */
(function () {
  function $(id) { return document.getElementById(id); }
  var home = $("home"), from = $("from"), to = $("to"), swap = $("swap"), timer;
  requestAnimationFrame(function () { home.classList.add("ready"); });

  function toast(text) {
    clearTimeout(timer);
    $("toast").textContent = text;
    timer = setTimeout(function () { $("toast").textContent = ""; }, 2200);
  }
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

  document.querySelectorAll(".ticket").forEach(function (t) {
    t.addEventListener("click", function () {
      from.value = t.dataset.from; to.value = t.dataset.to; cities();
      document.querySelector(".page").scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  $("go").addEventListener("click", function () {
    toast(from.value === to.value ? "Pick two different cities" : "Flight results are coming next");
  });
  document.querySelectorAll(".dock button:not(.on)").forEach(function (b) {
    b.addEventListener("click", function () { toast(b.textContent + " is coming soon"); });
  });
})();
