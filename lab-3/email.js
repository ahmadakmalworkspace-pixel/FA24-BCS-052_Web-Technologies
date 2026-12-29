const EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

const emailInput = document.getElementById("email");
const feedback = document.getElementById("feedback");

function validate() {
  const value = emailInput.value.trim();

  emailInput.classList.remove("is-valid", "is-invalid");
  feedback.classList.remove("text-success", "text-danger");

  if (value === "") {
    feedback.textContent = "";
    return;
  }

  if (EMAIL_PATTERN.test(value)) {
    emailInput.classList.add("is-valid");
    feedback.classList.add("text-success");
    feedback.textContent = "✓ Valid email address";
  } else {
    emailInput.classList.add("is-invalid");
    feedback.classList.add("text-danger");
    feedback.textContent = "✗ Enter a valid email, like name@example.com";
  }
}

emailInput.addEventListener("input", validate);
