const BAKERY = {
  addressLines: ["631 S Rivercrest Ave", "Los Angeles, CA 90048"],
  email: "treathaven@outlook.com",
  phone: "(323) 555-0184",
  phoneHref: "tel:+13235550184",
  hours: "Monday–Saturday, 8 AM – 6 PM",
};

const NAV_LINKS = [
  { href: "index.html", label: "Home", match: ["", "index.html"] },
  { href: "inventory.html", label: "Products", match: ["inventory.html", "product.html"] },
  { href: "services.html", label: "Services", match: ["services.html", "catering.html"] },
  { href: "about.html", label: "About", match: ["about.html"] },
  { href: "contact.html", label: "Contact", match: ["contact.html"] },
];

function currentPage() {
  const file = window.location.pathname.split("/").pop() || "index.html";
  return decodeURIComponent(file).toLowerCase();
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[char];
  });
}

function renderHeader() {
  const mount = document.getElementById("site-header");
  if (!mount) return;
  const page = currentPage();
  const session = Store.getSession();
  const count = Store.cartCount();
  const links = NAV_LINKS.map((link) => {
    const active = link.match.includes(page) ? " is-active" : "";
    return `<li><a class="site-link${active}" href="${link.href}" data-nav-link>${link.label}</a></li>`;
  }).join("");
  const accountHref = session ? "account.html" : "login.html";
  const accountLabel = session ? escapeHtml(session.name.split(" ")[0]) : "Login";

  mount.innerHTML = `
    <header class="site-header">
      <nav class="site-nav" aria-label="Primary">
        <a class="site-brand" href="index.html">
          <img src="./images/logo.svg" alt="Treat Haven" />
        </a>
        <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-menu" data-nav-toggle>
          <span class="sr-only">Menu</span>
          <i class="fas fa-bars" aria-hidden="true"></i>
        </button>
        <ul class="site-links" id="site-menu">${links}</ul>
        <div class="site-actions">
          <a class="site-action" href="${accountHref}" data-account-link>
            <i class="fa-regular fa-circle-user" aria-hidden="true"></i>
            <span data-account-label>${accountLabel}</span>
          </a>
          <a class="site-action cart-link" href="cart.html" aria-label="Cart">
            <i class="fas fa-shopping-bag" aria-hidden="true"></i>
            <span>Cart</span>
            <span class="cart-count" data-cart-count ${count ? "" : "hidden"}>${count}</span>
          </a>
        </div>
      </nav>
    </header>
  `;
}

function renderFooter() {
  const mount = document.getElementById("site-footer");
  if (!mount) return;
  const year = new Date().getFullYear();
  const links = NAV_LINKS.map(
    (link) => `<li><a class="footer-link" href="${link.href}">${link.label}</a></li>`
  ).join("");
  mount.innerHTML = `
    <footer class="footer site-footer">
      <div class="footer-grid">
        <div>
          <img class="footer-logo" src="./images/logo.svg" alt="" />
          <p>Fresh cakes, cupcakes, and everyday treats from our Los Angeles bakery.</p>
        </div>
        <div>
          <h3>Visit</h3>
          <p>${BAKERY.addressLines.join("<br />")}</p>
          <p>${BAKERY.hours}</p>
        </div>
        <div>
          <h3>Explore</h3>
          <ul class="footer-links">${links}</ul>
        </div>
        <div>
          <h3>Say hello</h3>
          <p><a href="${BAKERY.phoneHref}">${BAKERY.phone}</a></p>
          <p><a href="mailto:${BAKERY.email}">${BAKERY.email}</a></p>
          <p><a href="catering.html">Catering &amp; custom cakes</a></p>
        </div>
      </div>
      <div class="social-icons">
        <a href="https://www.facebook.com" class="social-icon" aria-label="Facebook"><i class="fab fa-facebook"></i></a>
        <a href="https://www.twitter.com" class="social-icon" aria-label="Twitter"><i class="fab fa-twitter"></i></a>
        <a href="https://www.instagram.com" class="social-icon" aria-label="Instagram"><i class="fab fa-instagram"></i></a>
      </div>
      <p class="footer-text">&copy; ${year} <span class="company">Treat Haven</span> all rights reserved</p>
    </footer>
  `;
}

function refreshChrome() {
  const session = Store.getSession();
  const count = Store.cartCount();
  document.querySelectorAll("[data-cart-count]").forEach((badge) => {
    badge.textContent = String(count);
    badge.hidden = count === 0;
  });
  document.querySelectorAll("[data-account-label]").forEach((label) => {
    label.textContent = session ? session.name.split(" ")[0] : "Login";
  });
  document.querySelectorAll("[data-account-link]").forEach((link) => {
    link.href = session ? "account.html" : "login.html";
  });
}

function mountLayout() {
  renderHeader();
  renderFooter();
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector("[data-nav-toggle]");

  if (toggle && header) {
    toggle.addEventListener("click", () => {
      const open = header.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      const icon = toggle.querySelector("i");
      if (icon) {
        icon.className = open ? "fas fa-times" : "fas fa-bars";
      }
    });
    document.querySelectorAll("[data-nav-link]").forEach((link) => {
      link.addEventListener("click", () => header.classList.remove("is-open"));
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        header.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }
}

window.addEventListener("treathaven-store", refreshChrome);
mountLayout();
