// Home page: loads products.json with fetch, renders the grid, then wires up
// search, category filter, sort and "Add to Cart".

const premiumLimit = 5200;

const grid = document.getElementById("product-grid");
const searchBox = document.getElementById("search");
const sortButton = document.getElementById("sort-btn");
const noResults = document.getElementById("no-results");
const loadStatus = document.getElementById("load-status");
const radios = document.querySelectorAll('input[name="category"]');

let products = []; // the rendered .product elements (set by renderProducts)
let ascending = true;

// One product card as HTML. Built from the JSON data, not hardcoded in the page.
function productCard(p) {
  const premium = p.price > premiumLimit ? '<span class="badge bg-dark d-inline-block mb-2">Premium</span>' : "";
  return `
    <div class="col product" data-category="${escapeHtml(p.category)}" data-price="${p.price}">
      <div class="card h-100 text-center">
        <a href="/products/${escapeHtml(p.slug)}"><img src="/images/${escapeHtml(p.image)}" class="card-img-top product-img" alt="${escapeHtml(p.name)}"></a>
        <div class="card-body">
          ${premium}
          <h5 class="card-title"><a href="/products/${escapeHtml(p.slug)}" class="text-dark text-decoration-none">${escapeHtml(p.name)}</a></h5>
          <p class="price">Rs. ${p.price}</p>
          <button type="button" class="btn btn-warning add-to-cart" data-slug="${escapeHtml(p.slug)}">Add to Cart</button>
        </div>
      </div>
    </div>`;
}

function renderProducts(list) {
  grid.innerHTML = list.map(productCard).join("");
  products = Array.from(grid.querySelectorAll(".product"));
}

function getPrice(product) {
  return Number(product.dataset.price);
}

function filterProducts() {
  const typed = searchBox.value.trim().toLowerCase();
  const category = document.querySelector('input[name="category"]:checked').value;
  let visibleCount = 0;

  products.forEach(function (product) {
    const name = product.querySelector(".card-title").textContent.toLowerCase();
    const matchesSearch = name.includes(typed);
    const matchesCategory = category === "all" || product.dataset.category === category;
    const visible = matchesSearch && matchesCategory;

    product.classList.toggle("d-none", !visible);
    if (visible) visibleCount = visibleCount + 1;
  });

  grid.classList.toggle("d-none", visibleCount === 0);
  noResults.classList.toggle("d-none", visibleCount !== 0);
}

function sortProducts() {
  const sorted = [...products].sort(function (a, b) {
    return ascending ? getPrice(a) - getPrice(b) : getPrice(b) - getPrice(a);
  });

  sorted.forEach(function (product) {
    grid.appendChild(product);
  });

  ascending = !ascending;
}

// Add to Cart: one listener on the grid handles every button (event delegation)
grid.addEventListener("click", function (event) {
  const button = event.target.closest(".add-to-cart");
  if (!button) return;
  Cart.add(button.dataset.slug, 1);
  flashButton(button, "Added ✓");
});

searchBox.addEventListener("input", filterProducts);
radios.forEach(function (radio) {
  radio.addEventListener("change", filterProducts);
});
sortButton.addEventListener("click", sortProducts);

// Fetch the product data, then draw the grid
Cart.loadProducts()
  .then(function (data) {
    renderProducts(data);
    loadStatus.classList.add("d-none");
    filterProducts();
  })
  .catch(function (error) {
    console.error(error);
    loadStatus.textContent = "Could not load products. Please refresh the page.";
    loadStatus.className = "alert alert-danger";
  });
