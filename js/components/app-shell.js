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

  // Decorative bars drawn from the flight number
  function barcode(text) {
    var x = 0, bars = "";
    (text + text + text).replace(/ /g, "").split("").forEach(function (ch) {
      var n = ch.charCodeAt(0), w = 1 + (n % 3);
      bars += '<rect x="' + x + '" width="' + w + '" height="40"/>';
      x += w + 1 + ((n >> 2) % 2);
    });
    return '<svg class="bars" viewBox="0 0 ' + x + ' 40" preserveAspectRatio="none" aria-hidden="true">' + bars + '</svg>';
  }

  var planeIcon = '<svg viewBox="-180 -180 360 360" aria-hidden="true"><path d="M0-172C14-172 22-150 22-120V-28L134 60Q140 66 135 78L22 38V112L68 146Q72 152 66 162L14 140Q8 175 0 178Q-8 175-14 140L-66 162Q-72 152-68 146L-22 112V38L-135 78Q-140 66-134 60L-22-28V-120C-22-150-14-172 0-172Z"/></svg>';

  function clock(t) {
    var h = Number(t.slice(0, 2));
    return (h % 12 || 12) + t.slice(2) + (h < 12 ? " AM" : " PM");
  }

  // A boarding pass: main ticket and a stub. Pass trip = {label, seat} for booked flights
  function card(r, day, trip) {
    function cell(label, value) { return '<div><small>' + label + '</small>' + value + '</div>'; }
    return '<article class="flight" tabindex="0">' +
      '<div class="main"><div class="band">' + r[7] + '<span>Non-stop</span></div>' +
      '<div class="body">' +
      '<div><small>FROM</small><b>' + r[0] + '</b><small>' + r[1] + '</small><time>' + clock(r[2]) + '</time></div>' +
      '<div class="path"><small>' + r[6] + '</small><div class="line"><i></i>' + planeIcon + '</div></div>' +
      '<div><small>TO</small><b>' + r[3] + '</b><small>' + r[4] + '</small><time>' + clock(r[5]) + '</time></div></div>' +
      '<div class="meta">' + cell("FLIGHT", copyButton(r[9], "Copy flight number")) + cell("CLASS", "<strong>Economy</strong>") +
      cell(trip ? "SEAT" : "SEATS", "<strong>" + (trip ? trip.seat : "9 left") + "</strong>") + '</div></div>' +
      '<div class="stub"><div class="band">' + day.replace(",", "").toUpperCase() + '</div><div class="side">' +
      (trip ? '<small>STATUS</small><strong>' + trip.label + '</strong>'
            : '<small>FROM</small><strong>' + r[10].replace(",000", "k") + '</strong><small>per person</small>') +
      barcode(r[9]) + '</div></div></article>';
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
