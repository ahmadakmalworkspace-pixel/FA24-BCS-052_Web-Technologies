const statusEl = document.getElementById("status");
const listEl = document.getElementById("product-list");

function renderProducts(products) {
  listEl.innerHTML = "";

  products.forEach(function (product) {
    const item = document.createElement("li");
    item.className = "list-group-item d-flex justify-content-between align-items-center";

    const left = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = product.name;
    const category = document.createElement("span");
    category.className = "text-muted ms-2 small";
    category.textContent = product.category;
    left.append(name, category);

    const price = document.createElement("span");
    price.className = "badge bg-warning text-dark fs-6";
    price.textContent = `Rs. ${product.price}`;

    item.append(left, price);
    listEl.appendChild(item);
  });
}

fetch("/api/products")
  .then(function (response) {
    if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
    return response.json();
  })
  .then(function (products) {
    statusEl.textContent = `${products.length} products loaded from the server.`;
    renderProducts(products);
  })
  .catch(function (error) {
    console.error(error);
    statusEl.textContent = "Could not load products. Is the server running?";
    statusEl.className = "alert alert-danger";
  });
