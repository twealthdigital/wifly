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

    wireCopy(document);
  }

  function wireCopy(root) {
    root.querySelectorAll(".copy").forEach(function (button) {
      if (button.dataset.wired) return;
      button.dataset.wired = "1";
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
  var pages = ["home.html", "trips.html", "status.html"];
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
      if (i === 3) return openSheet("Profile", profileSheet(), function () { select(here); });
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

  // Bottom sheets: drag the handle up to expand, down to close. Sheets can stack.
  var open = [];
  function makeSheet(extra) {
    var sy = 0, onClose, back = document.createElement("div"), sheet = document.createElement("section");
    back.className = "sheet-back " + extra; sheet.className = "sheet " + extra;
    sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-modal", "true");
    sheet.innerHTML = '<header class="grab"><i></i><h3></h3><button type="button" class="x" aria-label="Close">✕</button></header><div class="sheet-body"></div>';
    home.appendChild(back); home.appendChild(sheet);
    function rest() { return extra ? 0 : Math.round(sheet.offsetHeight * 0.1); }
    function place(y) { sy = y; sheet.style.transform = "translateY(" + y + "px)"; back.style.opacity = Math.max(0, Math.min(1, 1 - y / sheet.offsetHeight)); }
    var api = {
      open: function (title, html, cb) {
        onClose = cb;
        sheet.querySelector("h3").textContent = title;
        var body = sheet.querySelector(".sheet-body");
        body.innerHTML = html; body.scrollTop = 0;
        wireCopy(body); wireBody(body);
        sheet.classList.add("drag"); place(sheet.offsetHeight); sheet.offsetHeight;
        sheet.classList.remove("drag");
        sheet.classList.add("on"); back.classList.add("on");
        if (open.indexOf(api) < 0) open.push(api);
        page.style.overflow = "hidden";
        requestAnimationFrame(function () { place(rest()); });
      },
      close: function () {
        if (!sheet.classList.contains("on")) return;
        sheet.classList.remove("on"); back.classList.remove("on");
        open.splice(open.indexOf(api), 1);
        if (!open.length) page.style.overflow = "";
        if (onClose) { var c = onClose; onClose = null; c(); }
        place(sheet.offsetHeight + 20);
      }
    };
    back.addEventListener("click", api.close);
    sheet.querySelector(".x").addEventListener("click", api.close);
    var grab = sheet.querySelector(".grab"), start = null, t0, base;
    grab.addEventListener("pointerdown", function (e) {
      if (e.target.closest(".x")) return;
      start = e.clientY; t0 = Date.now(); base = sy;
      grab.setPointerCapture(e.pointerId); sheet.classList.add("drag");
    });
    grab.addEventListener("pointermove", function (e) {
      if (start == null) return;
      var y = base + e.clientY - start;
      place(y < 0 ? y / 3 : y);
    });
    function release(e) {
      if (start == null) return;
      var dy = e.clientY - start, v = dy / Math.max(1, Date.now() - t0), gap = rest();
      start = null; sheet.classList.remove("drag");
      if (dy > 0 && (v > 0.6 || sy > gap + 110)) return api.close();
      if (dy < 0 && (v < -0.4 || sy < gap / 2)) return place(0);
      place(sy < gap / 2 ? 0 : gap);
    }
    grab.addEventListener("pointerup", release);
    grab.addEventListener("pointercancel", release);
    return api;
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && open.length) open[open.length - 1].close(); });
  function wireBody(body) {
    body.querySelectorAll("[data-msg]").forEach(function (b) {
      b.addEventListener("click", function () {
        var sw = b.querySelector(".switch");
        if (sw) { var on = sw.classList.toggle("on"); sw.setAttribute("aria-checked", on); return toast(on ? "Notifications on" : "Notifications off"); }
        toast(b.dataset.msg);
      });
    });
    body.querySelectorAll("[data-receipt]").forEach(function (b) { b.addEventListener("click", getReceipt); });
  }
  var mainSheet, receiptSheet;
  function openSheet(title, html, cb) { mainSheet = mainSheet || makeSheet(""); mainSheet.open(title, html, cb); }
  function closeSheet() { if (mainSheet) mainSheet.close(); }

  // Receipt: wifi loader with the plane circling, then a shorter sheet on top
  var lastTrip, loader, flying;

  // Same logo and flight as the splash screen, but the plane carries on round the back
  function flyPlane(box) {
    var plane = box.querySelector("#plane"), cut = box.querySelector("#cut-use"), arcs = box.querySelector("#arcs");
    var IN = [[350, 432], [255, 560], [500, 560], [655, 405]];   // behind, under, up to the front
    var OUT = [[655, 405], [785, 266], [445, 304], [350, 432]];  // on past the front, back round behind
    var T_IN = 1500, T_OUT = 1200, start = null;

    function point(c, t, k) {
      var u = 1 - t;
      return u * u * u * c[0][k] + 3 * u * u * t * c[1][k] + 3 * u * t * t * c[2][k] + t * t * t * c[3][k];
    }
    function slope(c, t, k) {
      var u = 1 - t;
      return 3 * u * u * (c[1][k] - c[0][k]) + 6 * u * t * (c[2][k] - c[1][k]) + 3 * t * t * (c[3][k] - c[2][k]);
    }
    function frame(now) {
      if (start === null) start = now;
      var ms = (now - start) % (T_IN + T_OUT), going = ms < T_IN;
      var c = going ? IN : OUT, t = going ? ms / T_IN : (ms - T_IN) / T_OUT;
      var front = going ? t >= 0.45 : t < 0.35;
      var scale = going ? 0.14 + 0.81 * Math.pow(t, 1.35) : 0.95 - 0.81 * t;
      var rot = Math.atan2(slope(c, t, 0), -slope(c, t, 1)) * 180 / Math.PI;
      var tf = "translate(" + point(c, t, 0) + " " + point(c, t, 1) + ") rotate(" + rot + ") scale(" + scale + ")";
      plane.setAttribute("transform", tf);
      cut.setAttribute("transform", tf);
      cut.setAttribute("opacity", front ? "1" : "0");
      if (front && arcs.nextElementSibling !== plane) arcs.after(plane);
      if (!front && plane.nextElementSibling !== arcs) arcs.before(plane);
      plane.style.opacity = 1;
      flying = requestAnimationFrame(frame);
    }
    flying = requestAnimationFrame(frame);
  }

  // Receipt: splash style loader, then the shorter sheet on top
  function getReceipt() {
    if (!loader) {
      loader = document.createElement("div");
      loader.className = "rc-load";
      home.appendChild(loader);
    }
    var logo = window.WiflyLogo.markup()
      .replace(/class="arc /g, 'class="rc-arc ').replace('class="dot"', 'class="rc-dot"')
      .replace('class="wordmark"', 'class="rc-word"').replace('class="plane"', 'class="rc-plane"');
    loader.innerHTML = '<div class="rc-logo">' + logo + '</div><p>Generating receipt…</p>';
    loader.classList.remove("out"); loader.classList.add("on");
    var wait = setTimeout(function () { flyPlane(loader); }, 1300);
    setTimeout(function () {
      loader.classList.add("out");
      receiptSheet = receiptSheet || makeSheet("short");
      receiptSheet.open("Receipt", receiptHtml());
      printReceipt();
      setTimeout(function () {
        cancelAnimationFrame(flying);
        clearTimeout(wait);
        loader.classList.remove("on", "out");
        loader.innerHTML = "";
      }, 350);
    }, 4400);
  }
  // The paper comes out of the printer in short jerks, lifts off, then the buttons replace the printer
  function printReceipt() {
    var all = home.querySelectorAll(".pr"), pr = all[all.length - 1];
    var paper = pr.querySelector(".rc"), scroller = pr.closest(".sheet-body");
    if (window.Wifly && window.Wifly.reducedMotion) { pr.classList.add("lifted", "done"); return; }
    var feeds = [7, 12, 20, 27, 36, 43, 52, 61, 68, 77, 85, 93, 100], i = 0;
    function feed() {
      if (!pr.isConnected) return;
      scroller.scrollTop = scroller.scrollHeight;   // keep the printer in view on small phones
      pr.classList.add("feeding");
      paper.style.transform = "translateY(" + (100 - feeds[i]) + "%)";
      setTimeout(function () { pr.classList.remove("feeding"); }, 110);
      if (++i < feeds.length) return setTimeout(feed, i % 4 === 0 ? 420 : 250);
      setTimeout(function () { paper.style.transform = ""; pr.classList.add("lifted"); }, 500);
      setTimeout(function () { pr.classList.add("done"); }, 1200);
    }
    setTimeout(feed, 650);
  }
  function receiptHtml() {
    var r = lastTrip[0], day = lastTrip[1], trip = lastTrip[2], x = lastTrip[3] || {};
    var total = Number(String(r[10]).replace(/[^\d]/g, "")) || 0, base = Math.round(total * 0.8 / 50) * 50, tax = Math.round(total * 0.15 / 50) * 50;
    function n(v) { return "₦" + v.toLocaleString("en-NG"); }
    function row(a, b) { return '<div><span>' + a + '</span><b>' + b + '</b></div>'; }
    return '<div class="pr"><div class="pr-window"><div class="rc">' +
      '<div class="rc-top"><span class="rc-paid">✓ Paid</span><strong>' + r[10] + '</strong><small>' + r[0] + ' → ' + r[3] + ' · ' + day + '</small></div>' +
      '<div class="rc-rows">' + row("Receipt no.", "RC-" + (x.code || "WF7K2Q")) + row("Passenger", "Fortune") + row("Flight", r[9] + " · " + r[7]) + row("Seat", trip.seat + " · Economy") + row("Payment", "Card •••• 4417") + '</div>' +
      '<div class="rc-rows rc-sum">' + row("Base fare", n(base)) + row("Taxes & charges", n(tax)) + row("Service fee", n(total - base - tax)) + '<div class="rc-total"><span>Total paid</span><b>' + r[10] + '</b></div></div></div></div>' +
      '<div class="pr-dock"><div class="printer" aria-hidden="true"><span class="pr-slot"></span><span class="pr-brand">wifly</span><span class="pr-led"></span><span class="pr-vent"></span></div>' +
      '<div class="sheet-actions"><button type="button" class="ghost" data-msg="Receipt shared">Share</button><button type="button" class="solid" data-msg="Receipt downloaded">Download</button></div></div></div>';
  }

  // Notifications side panel (80% width, slides in from the right)
  var panel, shade;
  var notes = [
    ["plane", "Check-in opens tomorrow", "ABV → LOS · WF 212 on Fri, 18 Dec. Check in online from 07:40.", "2h", true],
    ["gate", "Gate assigned", "Your LOS → ABV flight boards at Gate B4.", "5h", true],
    ["tag", "Price drop on LOS → PHC", "Fares are down 12% for next week.", "1d", true],
    ["check", "Trip complete", "Thanks for flying with us. Your receipt is ready.", "3d", false],
    ["shield", "New sign-in", "Your account was opened on a new device.", "6d", false]
  ];
  var nic = {
    plane: '<path d="M10.5 3.5 13 10l6.5 2.5-6.5 1.5-2.5 6.5L9 14 3.5 12 9 10z"/>',
    gate: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 3v18M9 12h.01M15 12h.01"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>'
  };
  function unread() { return notes.filter(function (n) { return n[4]; }).length; }
  function badge() {
    var n = unread();
    document.querySelectorAll(".bell i").forEach(function (i) { i.textContent = n; i.hidden = !n; });
  }
  function renderNotes() {
    panel.querySelector(".np-list").innerHTML = notes.map(function (n, i) {
      return '<li' + (n[4] ? ' class="new"' : '') + '><button type="button" data-i="' + i + '"><span class="np-ic"><svg viewBox="0 0 24 24">' + nic[n[0]] + '</svg></span><span class="np-tx"><b>' + n[1] + '</b><small>' + n[2] + '</small></span><time>' + n[3] + '</time></button></li>';
    }).join("");
    panel.querySelector(".np-all").disabled = !unread();
  }
  function openPanel() {
    if (!panel) {
      shade = document.createElement("div"); shade.className = "np-shade";
      panel = document.createElement("aside"); panel.className = "np"; panel.setAttribute("aria-label", "Notifications");
      panel.innerHTML = '<header><h3>Notifications</h3><button type="button" class="np-all">Mark all read</button><button type="button" class="np-x" aria-label="Close">✕</button></header><ul class="np-list"></ul>';
      home.appendChild(shade); home.appendChild(panel);
      shade.addEventListener("click", closePanel);
      panel.querySelector(".np-x").addEventListener("click", closePanel);
      panel.querySelector(".np-all").addEventListener("click", function () { notes.forEach(function (n) { n[4] = false; }); renderNotes(); badge(); });
      panel.querySelector(".np-list").addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        notes[b.dataset.i][4] = false; renderNotes(); badge();
      });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") closePanel(); });
      // swipe right to close
      var sx = null;
      panel.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; panel.classList.add("drag"); }, { passive: true });
      panel.addEventListener("touchmove", function (e) { if (sx == null) return; var dx = Math.max(0, e.touches[0].clientX - sx); panel.style.transform = "translateX(" + dx + "px)"; }, { passive: true });
      panel.addEventListener("touchend", function (e) {
        var dx = e.changedTouches[0].clientX - sx; sx = null; panel.classList.remove("drag"); panel.style.transform = "";
        if (dx > 80) closePanel();
      });
    }
    renderNotes();
    home.classList.add("np-on"); page.style.overflow = "hidden";
  }
  function closePanel() { if (!home.classList.contains("np-on")) return; home.classList.remove("np-on"); page.style.overflow = ""; }
  document.querySelectorAll(".bell").forEach(function (b) { b.addEventListener("click", openPanel); });
  badge();

  // Profile sheet
  function profileSheet() {
    var ic = {
      user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
      doc: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 17h6"/>',
      group: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .7 3 2.3 3.5 5"/>',
      card: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
      bell: '<path d="M18 8.5a6 6 0 0 0-12 0c0 6.5-2.5 8.5-2.5 8.5h17S18 15 18 8.5M10.2 20.5a2 2 0 0 0 3.6 0"/>',
      cash: '<circle cx="12" cy="12" r="9"/><path d="M8 9h8M8 13h8M10 7l2 10 2-10"/>',
      help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
      lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'
    };
    function row(icon, label, value, toggle) {
      return '<li><button type="button" data-msg="' + label + '"><svg viewBox="0 0 24 24">' + ic[icon] + '</svg><span>' + label + '</span>' +
        (toggle ? '<i class="switch on" role="switch" aria-checked="true"></i>' : (value ? '<em>' + value + '</em>' : '') + '<b>›</b>') + '</button></li>';
    }
    return '<div class="prof-head"><div class="prof-av">F</div><div><h4>Fortune</h4><small>fortune@wifly.app · +234 801 234 5678</small></div><button type="button" class="prof-edit" data-msg="Edit profile">Edit</button></div>' +
      '<div class="prof-stats"><div><b>3</b><small>Trips</small></div><div><b>2</b><small>Flown</small></div><div><b>1,240</b><small>Miles</small></div></div>' +
      '<h5>Account</h5><ul class="prof-list">' + row("user", "Personal info") + row("doc", "Travel documents", "NIN, Passport") + row("group", "Saved travellers", "2") + row("card", "Payment methods", "•••• 4417") + '</ul>' +
      '<h5>Preferences</h5><ul class="prof-list">' + row("bell", "Flight notifications", "", true) + row("cash", "Currency", "₦ NGN") + '</ul>' +
      '<h5>Support</h5><ul class="prof-list">' + row("help", "Help centre") + row("lock", "Privacy & security") + '</ul>' +
      '<button type="button" class="prof-out" data-msg="Logged out">Log out</button>';
  }

  // Full trip details for the sheet
  function tripSheet(r, day, trip, extra) {
    extra = extra || {};
    lastTrip = [r, day, trip, extra];
    function row(label, value) { return '<div><small>' + label + '</small><b>' + value + '</b></div>'; }
    var done = trip.label === "Flown" ? 4 : 1;
    return '<div class="trip-sheet">' + card(r, day, trip) + '</div>' +
      '<ol class="steps light" style="--done:' + (done === 4 ? 3 : 0) + '">' + ["Booked", "Check in", "Bag drop", "Boarding"].map(function (s, i) { return '<li' + (i < done ? ' class="ok"' : '') + '>' + s + '</li>'; }).join("") + '</ol>' +
      '<div class="sheet-grid">' + row("Date", day) + row("Status", trip.label) + row("Terminal", r[11]) + row("Gate", extra.gate || "TBA") +
      row("Boarding", extra.boarding || "TBA") + row("Seat", trip.seat) + row("Class", "Economy") + row("Baggage", "23 kg") +
      '<div><small>Booking code</small>' + copyButton(extra.code || "WF7K2Q", "Copy booking code") + '</div>' + row("Airline", r[7]) + '</div>' +
      '<div class="sheet-actions"><button type="button" class="ghost" data-msg="Opening booking">Manage booking</button>' + (trip.label === "Flown" ? '<button type="button" class="solid" data-receipt>Get receipt</button>' : '<button type="button" class="solid" data-msg="Check-in opens 24h before departure">Check in</button>') + '</div>';
  }

  window.WiflyApp = { routes: routes, card: card, copyButton: copyButton, day: dayFromToday, wireCards: wireCards, wireCopy: wireCopy, toast: toast, sheet: openSheet, closeSheet: closeSheet, tripSheet: tripSheet };
})();
