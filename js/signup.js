/* Sign up logic: view switching, validation, demo submit */
(function () {
  var sheet = document.querySelector(".sheet");
  var views = {
    login: document.getElementById("view-login"),
    signup: document.getElementById("view-signup")
  };
  var current = "login";
  var busy = false;

  views.signup.innerHTML = window.WiflySignupForm.markup();
  fillIcons(views.signup);
  wirePasswordToggles(views.signup);
  wireForm();

  // Any element with data-switch changes the view
  document.addEventListener("click", function (e) {
    var trigger = e.target.closest("[data-switch]");
    if (!trigger) return;
    e.preventDefault();
    show(trigger.getAttribute("data-switch"));
  });

  function fillIcons(root) {
    root.querySelectorAll("[data-icon]").forEach(function (el) {
      el.innerHTML = window.WiflyIcons.get(el.getAttribute("data-icon"));
    });
    root.querySelectorAll("[data-toggle]").forEach(function (el) {
      el.innerHTML = window.WiflyIcons.get("eye");
    });
  }

  function wirePasswordToggles(root) {
    root.querySelectorAll("[data-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var input = document.getElementById(btn.getAttribute("data-toggle"));
        var showing = input.type === "password";
        input.type = showing ? "text" : "password";
        btn.innerHTML = window.WiflyIcons.get(showing ? "eyeOff" : "eye");
        btn.setAttribute("aria-label", showing ? "Hide password" : "Show password");
      });
    });
  }

  // Swap views while the sheet height eases from the old size to the new one
  function show(name) {
    if (busy || name === current || !views[name]) return;
    busy = true;
    sheet.classList.add("revisit");

    var from = views[current];
    var to = views[name];
    var startHeight = sheet.offsetHeight;
    var reduced = window.Wifly && window.Wifly.reducedMotion;

    sheet.scrollTop = 0;
    from.classList.add("out");

    setTimeout(function () {
      from.hidden = true;
      from.classList.remove("out");
      to.hidden = false;

      sheet.style.height = "auto";
      var endHeight = sheet.offsetHeight;
      current = name;

      if (reduced || startHeight === endHeight) {
        sheet.style.height = "";
        busy = false;
        return;
      }

      sheet.style.height = startHeight + "px";
      sheet.classList.add("resizing");
      void sheet.offsetHeight; // commit the start height before animating
      sheet.style.height = endHeight + "px";

      setTimeout(function () {
        sheet.classList.remove("resizing");
        sheet.style.height = "";
        busy = false;
      }, 520);
    }, 170);
  }

  function setError(id, message) {
    var input = document.getElementById(id);
    var box = document.getElementById(id + "-error");
    var field = input.closest(".field");
    if (field) field.classList.toggle("invalid", !!message);
    box.textContent = message || "";
    return !message;
  }

  function wireForm() {
    var form = document.getElementById("signup-form");
    var btn = document.getElementById("signup-btn");
    var note = document.getElementById("signup-note");

    ["su-name", "su-email", "su-phone", "su-password", "su-confirm"].forEach(function (id) {
      document.getElementById(id).addEventListener("input", function () { setError(id, ""); });
    });
    document.getElementById("su-terms").addEventListener("change", function () { setError("su-terms", ""); });

    function validate() {
      var name = document.getElementById("su-name").value.trim();
      var mail = document.getElementById("su-email").value.trim();
      var phone = document.getElementById("su-phone").value.replace(/[\s()+]/g, "").replace(/^0+/, "0");
      var pass = document.getElementById("su-password").value;
      var confirm = document.getElementById("su-confirm").value;
      var terms = document.getElementById("su-terms").checked;
      var ok = true;

      ok = setError("su-name", name.length >= 2 ? "" : "Enter your full name.") && ok;
      ok = setError("su-email", /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail) ? "" : "Enter a valid email address.") && ok;
      ok = setError("su-phone", /^\d{7,15}$/.test(phone) ? "" : "Enter a valid phone number.") && ok;
      ok = setError("su-password", pass.length >= 8 ? "" : "Use at least 8 characters.") && ok;
      ok = setError("su-confirm", confirm && confirm === pass ? "" : "Passwords do not match.") && ok;
      ok = setError("su-terms", terms ? "" : "Please accept the terms to continue.") && ok;
      return ok;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      note.textContent = "";
      if (!validate()) return;

      btn.classList.add("loading");
      btn.disabled = true;

      // TODO: replace with the real backend call
      setTimeout(function () {
        btn.classList.remove("loading");
        btn.disabled = false;
        note.textContent = "Backend not connected yet.";
      }, 1200);
    });
  }
})();
