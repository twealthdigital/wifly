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

  // Any details sign you in for now. A short spinner, then the welcome scene.
  function signIn() {
    loginBtn.classList.add("loading");
    loginBtn.disabled = true;
    setTimeout(window.WiflyTransition.start, 600);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    note.textContent = "";
    signIn();
  });

  document.getElementById("google-btn").addEventListener("click", signIn);

  // Placeholder links until those pages exist
  document.querySelectorAll('a[href="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); });
  });
})();
