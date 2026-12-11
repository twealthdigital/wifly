/* Home page logic */
(function () {
  function $(id) { return document.getElementById(id); }
  var home = $("home"), from = $("from"), to = $("to"), swap = $("swap"), timer;
  requestAnimationFrame(function () { home.classList.add("ready"); });

  var hour = new Date().getHours();
  $("greeting").textContent = (hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening") + ", traveller";

  function toast(text) {
    clearTimeout(timer);
    $("toast").textContent = text;
    timer = setTimeout(function () { $("toast").textContent = ""; }, 2200);
  }
  function cities() {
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
