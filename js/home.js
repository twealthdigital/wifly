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

  // Popular routes (sample data until real flights are connected)
  var routes = [
    ["LOS", "Lagos", "07:30", "ABV", "Abuja", "08:45", "1h 15m", "Air Peace", "AP", "P4 7120", "₦98,000", "Terminal 2"],
    ["ABV", "Abuja", "11:10", "PHC", "Rivers", "12:20", "1h 10m", "Ibom Air", "IA", "QI 0521", "₦105,000", "Terminal 1"],
    ["ENU", "Enugu", "15:40", "LOS", "Lagos", "16:45", "1h 05m", "United Nigeria", "UN", "U5 0304", "₦92,000", "Main terminal"]
  ];
  var day = new Date().toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  var copyIcon = '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h9"/></svg>';
  var curve = "M6 40Q60 -6 114 40";
  $("flights").innerHTML = routes.slice(0, 1).map(function (r) {
    return '<article class="flight" tabindex="0" data-from="' + r[0] + '" data-to="' + r[3] + '">' +
      '<div class="times"><div><small>' + r[1] + " (" + r[0] + ')</small><b>' + r[2] + '</b><small>' + day + '</small></div>' +
      '<div class="arc"><svg viewBox="0 0 120 44" aria-hidden="true"><path d="' + curve + '"/><path class="fill" pathLength="100" d="' + curve + '"/></svg><small>' + r[6] + '</small></div>' +
      '<div><small>' + r[4] + " (" + r[3] + ')</small><b>' + r[5] + '</b><small>' + day + '</small></div></div>' +
      '<div class="info"><span class="airline"><i>' + r[8] + '</i>' + r[7] + '</span><button type="button" class="copy" aria-label="Copy flight number"><span>' + r[9] + copyIcon + '</span></button></div>' +
      '<div class="extra"><small>Non-stop · Economy · ' + r[11] + '</small><span><small>from</small><strong>' + r[10] + '</strong></span></div></article>';
  }).join("");

  // The curve fills to halfway when its card scrolls into view
  var watcher = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { entry.target.classList.add("seen"); watcher.unobserve(entry.target); }
    });
  }, { threshold: 0.6 });

  document.querySelectorAll(".flight").forEach(function (card) {
    watcher.observe(card);
    function pick() {
      from.value = card.dataset.from; to.value = card.dataset.to; cities();
      document.querySelector(".page").scrollTo({ top: 0, behavior: "smooth" });
    }
    card.addEventListener("click", pick);
    card.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target === card) pick(); });
    var copy = card.querySelector(".copy"), label = copy.firstChild;
    var original = label.innerHTML, code = label.textContent, back;
    function swapTo(html, done) {
      copy.classList.add("swap");
      setTimeout(function () {
        label.innerHTML = html;
        copy.classList.toggle("done", done);
        copy.classList.remove("swap");
      }, 180);
    }
    copy.addEventListener("click", function (e) {
      e.stopPropagation();
      clearTimeout(back);
      copyText(code).then(function (ok) {
        swapTo(ok ? "Copied \u2713" : "Not copied", ok);
        back = setTimeout(function () { swapTo(original, false); }, 1600);
      });
    });
  });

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
  // Dock: the white pill slides to the pressed tab
  var dock = document.querySelector(".dock");
  var tabs = dock.querySelectorAll("button");
  tabs.forEach(function (b, i) {
    b.addEventListener("click", function () {
      dock.style.setProperty("--tab", i);
      tabs.forEach(function (t) { t.classList.toggle("on", t === b); });
    });
  });

  // The curved navy shape comes down as you scroll, while the greeting fades away
  var page = document.querySelector(".page"), wash = $("wash"), hero = document.querySelector(".top");
  var heading = document.querySelector(".home h2");
  function stretch() {
    var y = page.scrollTop;
    var height = Math.min(page.clientHeight * 1.2, hero.offsetHeight + y * 2);
    wash.style.height = height + "px";
    wash.style.setProperty("--end", 1 - Math.min(1, y / 300) * 0.6);
    hero.style.opacity = Math.max(0, 1 - y / 100);
    hero.style.transform = "translateY(" + Math.min(y, 100) * 0.3 + "px)";
    home.classList.toggle("washed", heading.getBoundingClientRect().top < height - 50);
  }
  page.addEventListener("scroll", stretch, { passive: true });
  window.addEventListener("resize", stretch);
  stretch();

  // Clipboard, with a fallback for previews that block the modern API
  function copyText(text) {
    function fallback() {
      var area = document.createElement("textarea");
      area.value = text;
      area.readOnly = true;
      document.body.appendChild(area);
      area.select();
      var ok = document.execCommand("copy");
      area.remove();
      return ok;
    }
    if (!navigator.clipboard) return Promise.resolve(fallback());
    return navigator.clipboard.writeText(text).then(function () { return true; }, fallback);
  }
})();
