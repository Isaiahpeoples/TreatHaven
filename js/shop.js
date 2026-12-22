const shopRoot = document.querySelector("[data-shop]");
const filterRoot = document.querySelector("[data-filters]");

if (shopRoot && filterRoot) {
  let activeCategory = "all";

  function renderFilters() {
    filterRoot.innerHTML = CATEGORIES.map((category) => {
      const pressed = category.id === activeCategory;
      return `<button type="button" class="filter-btn${pressed ? " is-active" : ""}" data-filter="${category.id}" aria-pressed="${pressed}">${category.label}</button>`;
    }).join("");
  }

  function renderProducts() {
    const list =
      activeCategory === "all"
        ? PRODUCTS
        : PRODUCTS.filter((product) => product.category === activeCategory);

    shopRoot.innerHTML = list
      .map((product) => {
        return `
          <article class="inventory">
            <a class="inventory-media" href="product.html?id=${product.id}">
              <img src="${product.image}" alt="${escapeHtml(product.name)}" />
            </a>
            <div class="move">
              <h2><a href="product.html?id=${product.id}">${escapeHtml(product.name)}</a></h2>
              <p>${formatPrice(product)}</p>
              <div class="card-actions">
                <a class="btn ghost-btn" href="product.html?id=${product.id}">View</a>
                <button class="btn" type="button" data-add="${product.id}">Add</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  filterRoot.addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;
    activeCategory = button.dataset.filter;
    renderFilters();
    renderProducts();
  });

  shopRoot.addEventListener("click", (event) => {
    const button = event.target.closest("[data-add]");
    if (!button) return;
    const product = getProduct(button.dataset.add);
    Store.addItem(product.id, 1);
    showToast(`${product.name} added to your cart`);
  });

  renderFilters();
  renderProducts();
}
