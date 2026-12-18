// Product detail page: "Add to Cart" with the chosen quantity.

const addButton = document.getElementById("add-to-cart");
const qtyInput = document.getElementById("qty");

addButton.addEventListener("click", function () {
  const qty = Number(qtyInput.value);
  const valid = Number.isInteger(qty) && qty >= 1 && qty <= MAX_QTY;

  qtyInput.classList.toggle("is-invalid", !valid);
  if (!valid) return;

  Cart.add(addButton.dataset.slug, qty);
  flashButton(addButton, "Added ✓");
});

qtyInput.addEventListener("input", function () {
  qtyInput.classList.remove("is-invalid");
});
