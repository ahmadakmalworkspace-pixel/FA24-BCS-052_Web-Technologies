const rowsEl = document.getElementById("cart-rows");
const emptyEl = document.getElementById("cart-empty");
const contentEl = document.getElementById("cart-content");
const totalEl = document.getElementById("cart-total");
const itemsCountEl = document.getElementById("cart-items-count");
const successEl = document.getElementById("order-success");
const errorEl = document.getElementById("load-error");
const orderErrorEl = document.getElementById("order-error");
const loginNoticeEl = document.getElementById("login-notice");
const loginNoticeText = document.getElementById("login-notice-text");
const form = document.getElementById("checkout-form");
const submitButton = form.querySelector('button[type="submit"]');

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

const fields = Array.from(form.elements).filter((el) => Validation.rules[Validation.ruleName(el)]);
Validation.watch(fields);

function showLoginNotice(message) {
  loginNoticeText.textContent = message || "Please log in to place your order.";
  loginNoticeEl.classList.remove("d-none");
  loginNoticeEl.scrollIntoView({ behavior: "smooth", block: "center" });
}

function prefillFromAccount() {
  const user = Auth.user();
  if (!Auth.isLoggedIn() || !user) return;
  const nameInput = form.elements.namedItem("name");
  const emailInput = form.elements.namedItem("email");
  if (!nameInput.value) nameInput.value = user.name;
  if (!emailInput.value) emailInput.value = user.email;
}

form.addEventListener("submit", async function (event) {
  event.preventDefault();
  orderErrorEl.classList.add("d-none");
  successEl.classList.add("d-none");

  const results = fields.map((input) => Validation.validateInput(input));
  const firstBad = fields.find((_, i) => !results[i]);
  if (firstBad) {
    firstBad.focus();
    return;
  }

  if (!Auth.isLoggedIn()) {
    showLoginNotice();
    return;
  }

  const customer = {};
  fields.forEach((input) => {
    customer[input.name] = Validation.value(input);
  });
  const items = Cart.items.map((item) => ({ product: item.slug, qty: item.qty }));

  submitButton.disabled = true;
  try {
    const data = await api("/api/orders", { method: "POST", auth: true, body: { items, customer } });

    successEl.textContent = `Thank you, ${customer.name}! Order ${data.order._id} for Rs. ${data.order.total} has been placed.`;
    successEl.classList.remove("d-none");
    loginNoticeEl.classList.add("d-none");

    Cart.clear();
    form.reset();
    fields.forEach((el) => el.classList.remove("is-valid", "is-invalid"));
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (error) {
    if (error.status === 401) {
      Auth.logout();
      showLoginNotice(error.message);
      return;
    }
    const fieldErrors = (error.data && error.data.errors) || [];
    fieldErrors.forEach(({ field, message }) => {
      const input = form.elements.namedItem(field);
      if (input) Validation.showError(input, message);
    });
    orderErrorEl.textContent = error.message;
    orderErrorEl.classList.remove("d-none");
  } finally {
    submitButton.disabled = false;
  }
});

Cart.loadProducts()
  .then(function () {
    Cart.pruneUnknown();
    render();
    prefillFromAccount();
  })
  .catch(function (error) {
    console.error(error);
    errorEl.classList.remove("d-none");
  });
