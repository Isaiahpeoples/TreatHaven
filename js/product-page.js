const root = document.getElementById("product-root");

if (root) {
  const params = new URLSearchParams(window.location.search);
  const product = getProduct(params.get("id"));

  if (!product) {
    root.innerHTML = `
      <div class="empty-state">
        <h1>We couldn't find that treat</h1>
        <p>It may have left the case. Browse the rest of the bakery instead.</p>
        <a class="btn" href="inventory.html">Back to products</a>
      </div>
    `;
  } else {
    document.title = `Treat Haven || ${product.name}`;
    const related = PRODUCTS.filter(
      (item) => item.category === product.category && item.id !== product.id
    ).slice(0, 3);

    root.innerHTML = `
      <article class="product-detail">
        <div class="product-photo">
          <img src="${product.image}" alt="${escapeHtml(product.name)}" />
        </div>
        <div>
          <p class="eyebrow">${escapeHtml(product.category)}</p>
          <h1>${escapeHtml(product.name)}</h1>
          <p class="detail-price">${formatPrice(product)}</p>
          <p>${escapeHtml(product.description)}</p>
          <form class="detail-form" id="add-form">
            <label>
              Quantity
              <input type="number" name="qty" min="1" max="24" value="1" required />
            </label>
            <label>
              Note for the bakery
              <input type="text" name="note" maxlength="120" placeholder="Birthday message, nut allergy, extra frosting" />
            </label>
            <button class="btn" type="submit">Add to cart</button>
          </form>
          <p class="fine-print">Pickup is ready the same day before 4 PM. Whole custom cakes start on the <a href="catering.html">catering page</a>.</p>
        </div>
      </article>
      ${
        related.length
          ? `<section class="related">
              <h2>More ${escapeHtml(product.category)}</h2>
              <div class="related-grid">
                ${related
                  .map(
                    (item) => `
                      <a class="related-card" href="product.html?id=${item.id}">
                        <span class="photo-frame"><img src="${item.image}" alt="" /></span>
                        <span>${escapeHtml(item.name)}</span>
                        <strong>${formatMoney(item.price)}</strong>
                      </a>
                    `
                  )
                  .join("")}
              </div>
            </section>`
          : ""
      }
    `;

    document.getElementById("add-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      Store.addItem(product.id, data.get("qty"), data.get("note"));
      showToast(`${product.name} added to your cart`);
      event.currentTarget.reset();
      event.currentTarget.qty.value = 1;
    });
  }
}
