/* Auth page logic: icons, password toggle, validation, demo submit */
(function () {
  var form = document.getElementById("login-form");
  var email = document.getElementById("email");
  var password = document.getElementById("password");
  var emailError = document.getElementById("email-error");
  var passwordError = document.getElementById("password-error");
  var toggle = document.getElementById("toggle-password");
  var loginBtn = document.getElementById("login-btn");
  var note = document.getElementById("form-note");

  // Fill every icon slot from the shared icon component
  document.querySelectorAll("[data-icon]").forEach(function (el) {
    el.innerHTML = window.WiflyIcons.get(el.getAttribute("data-icon"));
  });

  // Show or hide the password
  toggle.innerHTML = window.WiflyIcons.get("eye");
  toggle.addEventListener("click", function () {
    var show = password.type === "password";
    password.type = show ? "text" : "password";
    toggle.innerHTML = window.WiflyIcons.get(show ? "eyeOff" : "eye");
    toggle.setAttribute("aria-label", show ? "Hide password" : "Show password");
  });

  function setError(input, box, message) {
    input.closest(".field").classList.toggle("invalid", !!message);
    box.textContent = message || "";
  }

  function validate() {
    var ok = true;
    var mailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim());
    setError(email, emailError, mailOk ? "" : "Enter a valid email address.");
    if (!mailOk) ok = false;

    var passOk = password.value.length >= 6;
    setError(password, passwordError, passOk ? "" : "Password must be at least 6 characters.");
    if (!passOk) ok = false;

    return ok;
  }

  email.addEventListener("input", function () { setError(email, emailError, ""); });
  password.addEventListener("input", function () { setError(password, passwordError, ""); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    note.textContent = "";
    if (!validate()) return;

    loginBtn.classList.add("loading");
    loginBtn.disabled = true;

    // TODO: replace with the real backend call
    setTimeout(function () {
      loginBtn.classList.remove("loading");
      loginBtn.disabled = false;
      note.textContent = "Backend not connected yet.";
    }, 1200);
  });

  document.getElementById("google-btn").addEventListener("click", function () {
    note.textContent = "Google sign in is not connected yet.";
  });

  // Placeholder links until those pages exist
  document.querySelectorAll('a[href="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); });
  });
})();
