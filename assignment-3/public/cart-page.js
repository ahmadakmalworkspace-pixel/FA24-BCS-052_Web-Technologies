// Cart page: renders the cart from JavaScript, handles quantity/remove,
// and validates the checkout form with regular expressions.

const rowsEl = document.getElementById("cart-rows");
const emptyEl = document.getElementById("cart-empty");
const contentEl = document.getElementById("cart-content");
const totalEl = document.getElementById("cart-total");
const itemsCountEl = document.getElementById("cart-items-count");
const successEl = document.getElementById("order-success");
const errorEl = document.getElementById("load-error");
const form = document.getElementById("checkout-form");

// ---------- rendering ----------
function rowTemplate(line) {
  return `
    <tr data-slug="${escapeHtml(line.slug)}">
      <td>
        <div class="d-flex align-items-center gap-3">
          <img src="/images/${escapeHtml(line.image)}" alt="" class="cart-img">
          <a href="/products/${escapeHtml(line.slug)}" class="text-dark text-decoration-none fw-semibold">${escapeHtml(line.name)}</a>
        </div>
      </td>
      <td>Rs. ${line.price}</td>
      <td>
        <input type="number" class="form-control qty-input" min="1" max="${MAX_QTY}" value="${line.qty}" aria-label="Quantity for ${escapeHtml(line.name)}">
      </td>
      <td class="text-end">Rs. ${line.price * line.qty}</td>
      <td class="text-end">
        <button type="button" class="btn btn-outline-danger btn-sm remove-btn">Remove</button>
      </td>
    </tr>`;
}

function render() {
  const lines = Cart.lines();
  const isEmpty = lines.length === 0;

  emptyEl.classList.toggle("d-none", !isEmpty);
  contentEl.classList.toggle("d-none", isEmpty);

  rowsEl.innerHTML = lines.map(rowTemplate).join("");
  totalEl.textContent = `Rs. ${Cart.total(lines)}`;
  itemsCountEl.textContent = lines.reduce((sum, line) => sum + line.qty, 0);
}

// ---------- quantity / remove / clear ----------
rowsEl.addEventListener("change", function (event) {
  if (!event.target.classList.contains("qty-input")) return;
  const slug = event.target.closest("tr").dataset.slug;
  Cart.setQty(slug, Number(event.target.value));
  render();
});

rowsEl.addEventListener("click", function (event) {
  const button = event.target.closest(".remove-btn");
  if (!button) return;
  Cart.remove(button.closest("tr").dataset.slug);
  render();
});

document.getElementById("clear-cart").addEventListener("click", function () {
  Cart.clear();
  render();
});

// ---------- checkout validation (regular expressions) ----------
const rules = {
  name: {
    regex: /^[A-Za-z][A-Za-z .'-]{1,49}$/,
    message: "Enter your full name using letters only (2 to 50 characters)."
  },
  email: {
    regex: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/,
    message: "Enter a valid email address, like name@example.com."
  },
  phone: {
    // Pakistani mobile: 0300-1234567, 03001234567 or +923001234567
    regex: /^(\+92|0)3\d{2}-?\d{7}$/,
    message: "Enter a valid mobile number, like 0300-1234567 or +923001234567."
  },
  address: {
    regex: /^[A-Za-z0-9][A-Za-z0-9 ,.'#\/-]{9,99}$/,
    message: "Enter your full address (10 to 100 characters: letters, numbers and , . # / -)."
  }
};

function cleanValue(input) {
  return input.value.replace(/\s+/g, " ").trim(); // also turns line breaks in the address into spaces
}

function validateField(input) {
  const rule = rules[input.name];
  const ok = rule.regex.test(cleanValue(input));
  input.classList.toggle("is-invalid", !ok);
  input.classList.toggle("is-valid", ok);
  input.nextElementSibling.textContent = ok ? "" : rule.message;
  return ok;
}

const fields = Array.from(form.elements).filter((el) => rules[el.name]);

// live feedback once the user has left a field, then on every keystroke
fields.forEach(function (input) {
  input.addEventListener("blur", () => validateField(input));
  input.addEventListener("input", function () {
    if (input.classList.contains("is-invalid") || input.classList.contains("is-valid")) validateField(input);
  });
});

form.addEventListener("submit", function (event) {
  event.preventDefault(); // we decide whether the form may go through

  const results = fields.map(validateField); // validate every field so all errors show at once
  const firstBad = fields.find((_, i) => !results[i]);
  if (firstBad) {
    firstBad.focus();
    return; // invalid: submission is blocked
  }

  // Valid. There is no server yet (Assignment 4), so we only confirm the order here.
  const total = Cart.total(Cart.lines());
  const name = cleanValue(form.elements.namedItem("name"));
  successEl.textContent = `Thank you, ${name}! Your order of Rs. ${total} has been placed.`;
  successEl.classList.remove("d-none");

  Cart.clear();
  form.reset();
  fields.forEach((el) => el.classList.remove("is-valid", "is-invalid"));
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// ---------- start ----------
Cart.loadProducts()
  .then(function () {
    Cart.pruneUnknown();
    render();
  })
  .catch(function (error) {
    console.error(error);
    errorEl.classList.remove("d-none");
  });
