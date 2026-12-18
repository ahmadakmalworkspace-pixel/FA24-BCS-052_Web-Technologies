// Shared cart logic. Loaded on EVERY page (see views/layout.ejs).
//
// How the cart is stored:
//   - Cart.items is the in-memory cart: an array of { slug, qty }.
//   - A page reload wipes JavaScript memory, so every change is also copied into
//     localStorage. That is what lets the cart survive the trip from the store
//     page to the cart page.

const CART_KEY = "te-store-cart";
const MAX_QTY = 99;

const Cart = {
  items: [],     // in-memory cart: [{ slug, qty }]
  products: [],  // product data from products.json (filled by loadProducts)
  productsPromise: null,

  // ---------- storage ----------
  load() {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY));
      this.items = Array.isArray(saved)
        ? saved.filter((i) => i && typeof i.slug === "string" && Number.isInteger(i.qty) && i.qty > 0)
        : [];
    } catch {
      this.items = [];
    }
  },

  save() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(this.items));
    } catch {
      // storage can be blocked (private mode); the in-memory cart still works on this page
    }
    this.updateBadge();
  },

  // ---------- changing the cart ----------
  add(slug, qty = 1) {
    const existing = this.items.find((item) => item.slug === slug);
    if (existing) {
      existing.qty = Math.min(existing.qty + qty, MAX_QTY);
    } else {
      this.items.push({ slug, qty: Math.min(qty, MAX_QTY) });
    }
    this.save();
  },

  setQty(slug, qty) {
    const safeQty = Math.min(Math.max(Math.floor(qty) || 1, 1), MAX_QTY);
    this.items = this.items.map((item) => (item.slug === slug ? { ...item, qty: safeQty } : item));
    this.save();
  },

  remove(slug) {
    this.items = this.items.filter((item) => item.slug !== slug);
    this.save();
  },

  clear() {
    this.items = [];
    this.save();
  },

  // ---------- reading the cart ----------
  count() {
    return this.items.reduce((sum, item) => sum + item.qty, 0);
  },

  // cart items joined with their product data: [{ ...product, qty }]
  lines() {
    return this.items
      .map((item) => {
        const product = this.products.find((p) => p.slug === item.slug);
        return product ? { ...product, qty: item.qty } : null;
      })
      .filter(Boolean);
  },

  total(lines) {
    return lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  },

  // ---------- products.json (Fetch API) ----------
  loadProducts() {
    if (!this.productsPromise) {
      this.productsPromise = fetch("/products.json")
        .then((response) => {
          if (!response.ok) throw new Error(`products.json failed: ${response.status}`);
          return response.json();
        })
        .then((data) => {
          this.products = data;
          return data;
        });
    }
    return this.productsPromise;
  },

  // drop cart entries whose product no longer exists in products.json
  pruneUnknown() {
    this.items = this.items.filter((item) => this.products.some((p) => p.slug === item.slug));
    this.save();
  },

  // ---------- header badge ----------
  updateBadge() {
    const badge = document.getElementById("cart-count");
    if (badge) badge.textContent = this.count();
  }
};

// Small helpers shared by the page scripts
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

// Briefly change a button's label after it was clicked ("Added ✓")
function flashButton(button, text) {
  const original = button.dataset.label || button.textContent;
  button.dataset.label = original;
  button.textContent = text;
  clearTimeout(button.flashTimer);
  button.flashTimer = setTimeout(() => {
    button.textContent = original;
  }, 900);
}

Cart.load();
Cart.updateBadge();

// keep the badge right if the cart is changed in another browser tab
window.addEventListener("storage", (event) => {
  if (event.key === CART_KEY) {
    Cart.load();
    Cart.updateBadge();
  }
});
