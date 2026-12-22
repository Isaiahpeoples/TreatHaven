const Store = (() => {
  const CART_KEY = "treathaven-cart";
  const USERS_KEY = "treathaven-users";
  const SESSION_KEY = "treathaven-session";
  const ORDERS_KEY = "treathaven-orders";
  const PROMO_KEY = "treathaven-promo";
  const TAX_RATE = 0.095;
  const DELIVERY_FEE = 5;
  const FREE_DELIVERY_AT = 40;
  const DEMO_USER = {
    name: "Demo Baker",
    email: "demo@treathaven.com",
    password: "treats123",
  };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("treathaven-store"));
  }

  function getCart() {
    const cart = read(CART_KEY, []);
    return Array.isArray(cart) ? cart : [];
  }

  function saveCart(cart) {
    write(CART_KEY, cart);
  }

  function cartDetailed() {
    return getCart()
      .map((item) => {
        const product = getProduct(item.id);
        if (!product) return null;
        return { ...product, qty: item.qty, note: item.note || "" };
      })
      .filter(Boolean);
  }

  function getUsers() {
    const users = read(USERS_KEY, []);
    return Array.isArray(users) ? users : [];
  }

  function findUser(email) {
    const normalized = email.trim().toLowerCase();
    if (normalized === DEMO_USER.email) return { ...DEMO_USER };
    return getUsers().find((user) => user.email === normalized) || null;
  }

  function publicUser(user) {
    return { name: user.name, email: user.email };
  }

  return {
    TAX_RATE,
    DEMO_USER,
    getCart,
    cartDetailed,
    cartCount() {
      return getCart().reduce((sum, item) => sum + item.qty, 0);
    },
    addItem(id, qty = 1, note = "") {
      const product = getProduct(id);
      const amount = Math.max(1, Math.min(24, Number(qty) || 1));
      if (!product) return;
      const cart = getCart();
      const existing = cart.find((item) => item.id === id);
      if (existing) {
        existing.qty = Math.min(24, existing.qty + amount);
        if (note) existing.note = note;
      } else {
        cart.push({ id, qty: amount, note });
      }
      saveCart(cart);
    },
    setQty(id, qty) {
      const amount = Number(qty);
      const cart = getCart().filter((item) => item.id !== id || amount > 0);
      const item = cart.find((entry) => entry.id === id);
      if (item) item.qty = Math.max(1, Math.min(24, amount));
      saveCart(cart);
    },
    removeItem(id) {
      saveCart(getCart().filter((item) => item.id !== id));
    },
    clearCart() {
      saveCart([]);
      sessionStorage.removeItem(PROMO_KEY);
    },
    getPromo() {
      return (sessionStorage.getItem(PROMO_KEY) || "").toUpperCase();
    },
    setPromo(code) {
      const next = (code || "").trim().toUpperCase();
      if (!next) {
        sessionStorage.removeItem(PROMO_KEY);
        window.dispatchEvent(new CustomEvent("treathaven-store"));
        return { ok: true, code: "" };
      }
      if (next !== "SWEET10") {
        return { ok: false, message: "That code is not active. Try SWEET10." };
      }
      sessionStorage.setItem(PROMO_KEY, next);
      window.dispatchEvent(new CustomEvent("treathaven-store"));
      return { ok: true, code: next };
    },
    totals(delivery) {
      const subtotal = cartDetailed().reduce(
        (sum, item) => sum + item.price * item.qty,
        0
      );
      const discount = this.getPromo() === "SWEET10" ? subtotal * 0.1 : 0;
      const afterDiscount = Math.max(0, subtotal - discount);
      const deliveryFee =
        delivery && afterDiscount > 0 && afterDiscount < FREE_DELIVERY_AT
          ? DELIVERY_FEE
          : 0;
      const tax = (afterDiscount + deliveryFee) * TAX_RATE;
      const total = afterDiscount + deliveryFee + tax;
      return { subtotal, discount, deliveryFee, tax, total };
    },
    getSession() {
      return read(SESSION_KEY, null);
    },
    login(email, password) {
      const user = findUser(email);
      if (!user || user.password !== password) {
        return { ok: false, message: "Email or password does not match." };
      }
      const session = publicUser(user);
      write(SESSION_KEY, session);
      return { ok: true, user: session };
    },
    register({ name, email, password }) {
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      if (cleanName.length < 2) {
        return { ok: false, message: "Add your name to create an account." };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false, message: "Enter a valid email address." };
      }
      if (password.length < 6) {
        return { ok: false, message: "Use at least 6 characters for the password." };
      }
      if (findUser(cleanEmail)) {
        return { ok: false, message: "An account with that email already exists." };
      }
      const users = getUsers();
      users.push({ name: cleanName, email: cleanEmail, password });
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      const session = { name: cleanName, email: cleanEmail };
      write(SESSION_KEY, session);
      return { ok: true, user: session };
    },
    logout() {
      localStorage.removeItem(SESSION_KEY);
      window.dispatchEvent(new CustomEvent("treathaven-store"));
    },
    placeOrder(details) {
      const items = cartDetailed();
      if (!items.length) {
        return { ok: false, message: "Your cart is empty." };
      }
      const order = {
        id: `TH-${Math.floor(10000 + Math.random() * 90000)}`,
        createdAt: new Date().toISOString(),
        name: details.name.trim(),
        email: details.email.trim().toLowerCase(),
        phone: details.phone.trim(),
        fulfillment: details.fulfillment,
        address: details.address.trim(),
        when: details.when,
        note: details.note.trim(),
        promo: this.getPromo(),
        cardLast4: details.cardLast4,
        items: items.map((item) => ({
          id: item.id,
          name: item.name,
          qty: item.qty,
          price: item.price,
          unit: item.unit,
          note: item.note,
        })),
        totals: this.totals(details.fulfillment === "delivery"),
      };
      const orders = read(ORDERS_KEY, []);
      orders.unshift(order);
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
      saveCart([]);
      sessionStorage.removeItem(PROMO_KEY);
      return { ok: true, order };
    },
    getOrders() {
      const orders = read(ORDERS_KEY, []);
      return Array.isArray(orders) ? orders : [];
    },
    getOrder(id) {
      return this.getOrders().find((order) => order.id === id) || null;
    },
  };
})();

function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2400);
}
