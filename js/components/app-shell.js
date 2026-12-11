/* Shared by Home and Trips: flight cards, copy, dock and the stretching header */
(function () {
  function $(id) { return document.getElementById(id); }
  var timer;

  // Sample data until real flights are connected
  var routes = [
    ["LOS", "Lagos", "07:30", "ABV", "Abuja", "08:45", "1h 15m", "Air Peace", "AP", "P4 7120", "₦98,000", "Terminal 2"],
    ["ABV", "Abuja", "11:10", "PHC", "Rivers", "12:20", "1h 10m", "Ibom Air", "IA", "QI 0521", "₦105,000", "Terminal 1"],
    ["ENU", "Enugu", "15:40", "LOS", "Lagos", "16:45", "1h 05m", "United Nigeria", "UN", "U5 0304", "₦92,000", "Main terminal"]
  ];

  function dayFromToday(offset) {
    var d = new Date();
    d.setDate(d.getDate() + offset);
    return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  }

  var copyIcon = '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h9"/></svg>';
  function copyButton(text, label) {
    return '<button type="button" class="copy" data-copy="' + text + '" aria-label="' + label + '"><span>' + text + copyIcon + '</span></button>';
  }

  function card(r, day, foot) {
    var curve = "M6 40Q60 -6 114 40";
    return '<article class="flight" tabindex="0">' +
      '<div class="times"><div><small>' + r[1] + " (" + r[0] + ')</small><b>' + r[2] + '</b><small>' + day + '</small></div>' +
      '<div class="arc"><svg viewBox="0 0 120 44" aria-hidden="true"><path d="' + curve + '"/><path class="fill" pathLength="100" d="' + curve + '"/></svg><small>' + r[6] + '</small></div>' +
      '<div><small>' + r[4] + " (" + r[3] + ')</small><b>' + r[5] + '</b><small>' + day + '</small></div></div>' +
      '<div class="info"><span class="airline"><i>' + r[8] + '</i>' + r[7] + '</span>' + copyButton(r[9], "Copy flight number") + '</div>' +
      (foot || '<div class="extra"><small>Non-stop · Economy · ' + r[11] + '</small><span><small>from</small><strong>' + r[10] + '</strong></span></div>') +
      '</article>';
  }

  function toast(text) {
    clearTimeout(timer);
    $("toast").textContent = text;
    timer = setTimeout(function () { $("toast").textContent = ""; }, 2200);
  }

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

  // Fill the curves when seen, and make copy buttons say "Copied" in place
  function wireCards() {
    var watcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("seen"); watcher.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    document.querySelectorAll(".flight").forEach(function (el) { watcher.observe(el); });

    document.querySelectorAll(".copy").forEach(function (button) {
      var label = button.firstChild, original = label.innerHTML, back;
      function swapTo(html, done) {
        button.classList.add("swap");
        setTimeout(function () {
          label.innerHTML = html;
          button.classList.toggle("done", done);
          button.classList.remove("swap");
        }, 180);
      }
      button.addEventListener("click", function (e) {
        e.stopPropagation();
        clearTimeout(back);
        copyText(button.dataset.copy).then(function (ok) {
          swapTo(ok ? "Copied ✓" : "Not copied", ok);
          back = setTimeout(function () { swapTo(original, false); }, 1600);
        });
      });
    });
  }

  // Dock: the pill slides to the pressed tab, then the page opens
  var pages = ["home.html", "trips.html"];
  var dock = document.querySelector(".dock");
  var tabs = dock.querySelectorAll("button");
  var here = Number(dock.dataset.page);
  function select(i) {
    dock.style.setProperty("--tab", i);
    tabs.forEach(function (t, n) { t.classList.toggle("on", n === i); });
  }
  select(here);
  tabs.forEach(function (b, i) {
    b.addEventListener("click", function () {
      select(i);
      if (i !== here && pages[i]) setTimeout(function () { location.href = pages[i]; }, 320);
    });
  });
  window.addEventListener("pageshow", function () { select(here); });

  // The curved navy shape comes down as you scroll, while the header text fades
  var home = $("home"), page = document.querySelector(".page"), wash = $("wash");
  var hero = document.querySelector(".top"), heading = document.querySelector(".home h2");
  function stretch() {
    var y = page.scrollTop;
    var height = Math.min(page.clientHeight * 1.2, hero.offsetHeight + y * 2);
    wash.style.height = height + "px";
    wash.style.setProperty("--end", 1 - Math.min(1, y / 300) * 0.6);
    hero.style.opacity = Math.max(0, 1 - y / 100);
    hero.style.transform = "translateY(" + Math.min(y, 100) * 0.3 + "px)";
    if (heading) home.classList.toggle("washed", heading.getBoundingClientRect().top < height - 50);
  }
  page.addEventListener("scroll", stretch, { passive: true });
  window.addEventListener("resize", stretch);
  stretch();

  window.WiflyApp = { routes: routes, card: card, copyButton: copyButton, day: dayFromToday, wireCards: wireCards, toast: toast };
})();
