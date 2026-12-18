const form = document.getElementById("login-form") || document.getElementById("register-form");
const isRegister = form.id === "register-form";
const errorBox = document.getElementById("form-error");
const submitButton = form.querySelector('button[type="submit"]');
const fields = Array.from(form.elements).filter((el) => el.tagName === "INPUT");

function nextUrl() {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

(function keepNextInSwitchLink() {
  const link = document.getElementById("switch-link");
  const next = new URLSearchParams(window.location.search).get("next");
  if (link && next) link.href = `${link.getAttribute("href")}?next=${encodeURIComponent(next)}`;
})();

if (Auth.isLoggedIn()) {
  window.location.replace(nextUrl());
}

Validation.watch(fields);

form.addEventListener("submit", async function (event) {
  event.preventDefault();
  errorBox.classList.add("d-none");

  const results = fields.map((input) => Validation.validateInput(input));
  const firstBad = fields.find((_, i) => !results[i]);
  if (firstBad) {
    firstBad.focus();
    return;
  }

  const body = {};
  fields.forEach((input) => {
    body[input.name] = Validation.value(input);
  });

  submitButton.disabled = true;
  try {
    const data = await api(isRegister ? "/api/auth/register" : "/api/auth/login", { method: "POST", body });
    Auth.save(data.token, data.user);
    window.location.href = nextUrl();
  } catch (error) {
    const fieldErrors = (error.data && error.data.errors) || [];
    fieldErrors.forEach(({ field, message }) => {
      const input = form.elements.namedItem(field);
      if (input) Validation.showError(input, message);
    });
    errorBox.textContent = error.message;
    errorBox.classList.remove("d-none");
  } finally {
    submitButton.disabled = false;
  }
});
