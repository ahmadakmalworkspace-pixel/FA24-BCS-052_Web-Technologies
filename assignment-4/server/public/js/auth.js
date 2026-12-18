const TOKEN_KEY = "te-store-token";
const USER_KEY = "te-store-user";

const Auth = {
  token() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },

  user() {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY));
    } catch {
      return null;
    }
  },

  isLoggedIn() {
    return Boolean(this.token());
  },

  save(token, user) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch {
      return;
    }
    this.updateHeader();
  },

  logout() {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch {
      return;
    }
    this.updateHeader();
  },

  updateHeader() {
    const box = document.getElementById("auth-links");
    if (!box) return;
    const user = this.user();
    if (this.isLoggedIn() && user) {
      box.innerHTML = `
        <span class="text-white small">Hi, ${escapeHtml(user.name.split(" ")[0])}</span>
        <button type="button" class="btn btn-outline-light btn-sm" id="logout-btn">Log out</button>`;
      document.getElementById("logout-btn").addEventListener("click", () => {
        this.logout();
        window.location.href = "/";
      });
    } else {
      box.innerHTML = `
        <a href="/login" class="btn btn-outline-light btn-sm">Log in</a>
        <a href="/register" class="btn btn-warning btn-sm">Sign up</a>`;
    }
  },

  async verify() {
    if (!this.isLoggedIn()) return;
    try {
      const data = await api("/api/auth/me", { auth: true });
      this.save(this.token(), data.user);
    } catch (error) {
      if (error.status === 401) this.logout();
    }
  }
};

async function api(path, { method = "GET", body, auth = false } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth && Auth.token()) headers.Authorization = `Bearer ${Auth.token()}`;

  const response = await fetch(path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error((data && data.error) || `Request failed (${response.status})`);
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
}

Auth.updateHeader();
Auth.verify();
