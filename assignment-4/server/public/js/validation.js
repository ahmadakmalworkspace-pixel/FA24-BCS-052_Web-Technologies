const Validation = {
  rules: {
    name: {
      regex: /^[A-Za-z][A-Za-z .'-]{1,49}$/,
      message: "Enter your full name using letters only (2 to 50 characters)."
    },
    email: {
      regex: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/,
      message: "Enter a valid email address, like name@example.com."
    },
    phone: {
      regex: /^(\+92|0)3\d{2}-?\d{7}$/,
      message: "Enter a valid mobile number, like 0300-1234567 or +923001234567."
    },
    address: {
      regex: /^[A-Za-z0-9][A-Za-z0-9 ,.'#\/-]{9,99}$/,
      message: "Enter your full address (10 to 100 characters: letters, numbers and , . # / -)."
    },
    password: {
      regex: /^.{8,72}$/,
      message: "Password must be 8 to 72 characters."
    },
    loginPassword: {
      regex: /^.+$/,
      message: "Enter your password."
    }
  },

  ruleName(input) {
    return input.dataset.rule || input.name;
  },

  value(input) {
    const raw = input.value;
    return this.ruleName(input).toLowerCase().includes("password") ? raw : raw.replace(/\s+/g, " ").trim();
  },

  validateInput(input) {
    const rule = this.rules[this.ruleName(input)];
    const ok = rule.regex.test(this.value(input));
    input.classList.toggle("is-invalid", !ok);
    input.classList.toggle("is-valid", ok);
    const feedback = input.parentElement.querySelector(".invalid-feedback");
    if (feedback) feedback.textContent = ok ? "" : rule.message;
    return ok;
  },

  showError(input, message) {
    input.classList.remove("is-valid");
    input.classList.add("is-invalid");
    const feedback = input.parentElement.querySelector(".invalid-feedback");
    if (feedback) feedback.textContent = message;
  },

  watch(inputs) {
    inputs.forEach((input) => {
      input.addEventListener("blur", () => this.validateInput(input));
      input.addEventListener("input", () => {
        if (input.classList.contains("is-invalid") || input.classList.contains("is-valid")) this.validateInput(input);
      });
    });
  }
};
