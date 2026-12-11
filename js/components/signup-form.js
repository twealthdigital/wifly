/* Reusable sign up view markup, mounted into the auth sheet by signup.js */
window.WiflySignupForm = {
  field: function (id, icon, type, placeholder, autocomplete, extra) {
    return '' +
      '<div class="stagger">' +
        '<label class="field" for="' + id + '">' +
          '<span class="icon" data-icon="' + icon + '"></span>' +
          '<input id="' + id + '" name="' + id + '" type="' + type + '" placeholder="' + placeholder + '" autocomplete="' + autocomplete + '"' + (extra || "") + '>' +
          (type === "password" ? '<button class="eye" type="button" data-toggle="' + id + '" aria-label="Show password"></button>' : "") +
        '</label>' +
        '<p class="error" id="' + id + '-error" role="alert"></p>' +
      '</div>';
  },

  markup: function () {
    var f = this.field;
    return '' +
      '<h2 class="title stagger">Create your account</h2>' +
      '<p class="subtitle stagger">Book flights and keep every trip in one place.</p>' +
      '<form class="form" id="signup-form" novalidate>' +
        f("su-name", "user", "text", "Full name", "name") +
        f("su-email", "mail", "email", "Email address", "email", ' inputmode="email"') +
        f("su-phone", "phone", "tel", "Phone number", "tel", ' inputmode="tel"') +
        f("su-password", "lock", "password", "Create a password", "new-password") +
        f("su-confirm", "lock", "password", "Confirm password", "new-password") +
        '<div class="stagger">' +
          '<label class="check terms">' +
            '<input type="checkbox" id="su-terms">' +
            '<span class="box" aria-hidden="true"></span>' +
            '<span>I agree to the <a class="link" href="#">Terms</a> and <a class="link" href="#">Privacy Policy</a></span>' +
          '</label>' +
          '<p class="error" id="su-terms-error" role="alert"></p>' +
        '</div>' +
        '<button class="btn primary stagger" id="signup-btn" type="submit">' +
          '<span class="btn-label">Create account</span>' +
          '<span class="spinner" aria-hidden="true"></span>' +
        '</button>' +
        '<p class="note" id="signup-note" role="status"></p>' +
      '</form>' +
      '<p class="switch stagger">Already have an account? <a class="link strong" href="#" data-switch="login">Login</a></p>';
  }
};
