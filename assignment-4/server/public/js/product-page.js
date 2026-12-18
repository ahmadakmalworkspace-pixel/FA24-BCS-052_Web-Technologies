const root = document.getElementById("product-root");
const statusEl = document.getElementById("product-status");
const layoutEl = document.getElementById("product-layout");
const addButton = document.getElementById("add-to-cart");
const qtyInput = document.getElementById("qty");

let currentProduct = null;

function renderProduct(product) {
  document.title = `${product.name} - teenage engineering`;

  const img = document.getElementById("product-img");
  img.src = `/images/${product.image}`;
  img.alt = product.name;

  document.getElementById("product-name").textContent = product.name;
  document.getElementById("product-price").textContent = `Rs. ${product.price}`;

  document.getElementById("product-description").innerHTML = product.description
    .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
    .join("");
  document.getElementById("product-details").innerHTML = product.details
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");

  statusEl.classList.add("d-none");
  layoutEl.classList.remove("d-none");
}

addButton.addEventListener("click", function () {
  if (!currentProduct) return;
  const qty = Number(qtyInput.value);
  const valid = Number.isInteger(qty) && qty >= 1 && qty <= MAX_QTY;

  qtyInput.classList.toggle("is-invalid", !valid);
  if (!valid) return;

  Cart.add(currentProduct.slug, qty);
  flashButton(addButton, "Added ✓");
});

qtyInput.addEventListener("input", function () {
  qtyInput.classList.remove("is-invalid");
});

api(`/api/products/${encodeURIComponent(root.dataset.slug)}`)
  .then(function (product) {
    currentProduct = product;
    renderProduct(product);
  })
  .catch(function (error) {
    console.error(error);
    statusEl.textContent = error.status === 404 ? "Product not found." : "Could not load this product. Please refresh the page.";
    statusEl.className = "alert alert-danger mt-3";
  });
