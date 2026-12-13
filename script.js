// Chase Arrington — artist homepage. No frameworks, no tracking.

// NEWSLETTER_FORM_ACTION: paste the signup form's POST URL here (for example a Kit form endpoint
// like "https://app.kit.com/forms/XXXXXXX/subscriptions"). While it is empty, the form shows
// a friendly "Signups open soon" state and nothing is sent anywhere.
var NEWSLETTER_FORM_ACTION = "https://app.kit.com/forms/10328221/subscriptions";

(function () {
  var form = document.getElementById("newsForm");
  var input = document.getElementById("newsEmail");
  var btn = document.getElementById("newsBtn");
  var msg = document.getElementById("newsMsg");
  if (!form) return;

  if (!NEWSLETTER_FORM_ACTION) {
    input.disabled = true;
    btn.disabled = true;
    btn.textContent = "Signups open soon";
    msg.textContent = "The newsletter opens soon. Check back, or follow along on Instagram and YouTube below.";
    msg.hidden = false;
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    return;
  }

  form.setAttribute("action", NEWSLETTER_FORM_ACTION);
  form.addEventListener("submit", function (e) {
    if (!input.value || input.value.indexOf("@") < 1) {
      e.preventDefault();
      msg.textContent = "Please enter a valid email address.";
      msg.hidden = false;
      input.focus();
    }
  });
})();
