const CART_KEY = "te-store-cart";
const MAX_QTY = 99;

const Cart = {
  items: [],
  products: [],
  productsPromise: null,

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
    }
    this.updateBadge();
  },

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

  count() {
    return this.items.reduce((sum, item) => sum + item.qty, 0);
  },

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

  loadProducts() {
    if (!this.productsPromise) {
      this.productsPromise = fetch("/api/products")
        .then((response) => {
          if (!response.ok) throw new Error(`GET /api/products failed: ${response.status}`);
          return response.json();
        })
        .then((data) => {
          this.products = data;
          return data;
        });
    }
    return this.productsPromise;
  },

  pruneUnknown() {
    this.items = this.items.filter((item) => this.products.some((p) => p.slug === item.slug));
    this.save();
  },

  updateBadge() {
    const badge = document.getElementById("cart-count");
    if (badge) badge.textContent = this.count();
  }
};

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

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

window.addEventListener("storage", (event) => {
  if (event.key === CART_KEY) {
    Cart.load();
    Cart.updateBadge();
  }
});
