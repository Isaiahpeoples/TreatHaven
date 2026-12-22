const root = document.getElementById("cart-root");

function renderCart() {
  if (!root) return;
  const items = Store.cartDetailed();

  if (!items.length) {
    root.innerHTML = `
      <div class="empty-state">
        <h1>Your cart is empty</h1>
        <p>The case is full of cakes, cookies, and donuts whenever you're ready.</p>
        <a class="btn" href="inventory.html">Browse products</a>
      </div>
    `;
    return;
  }

  const totals = Store.totals(false);
  root.innerHTML = `
    <div class="page-heading">
      <h1>Your cart</h1>
      <p>${Store.cartCount()} item${Store.cartCount() === 1 ? "" : "s"} ready for pickup or delivery.</p>
    </div>
    <div class="cart-layout">
      <div class="cart-lines">
        ${items
          .map(
            (item) => `
              <article class="cart-line">
                <img src="${item.image}" alt="" />
                <div>
                  <h2><a href="product.html?id=${item.id}">${escapeHtml(item.name)}</a></h2>
                  <p>${formatMoney(item.price)} ${item.unit === "slice" ? "per slice" : "each"}</p>
                  ${item.note ? `<p class="line-note">Note: ${escapeHtml(item.note)}</p>` : ""}
                </div>
                <label class="qty-label">
                  Qty
                  <input type="number" min="1" max="24" value="${item.qty}" data-qty="${item.id}" />
                </label>
                <strong>${formatMoney(item.price * item.qty)}</strong>
                <button class="text-btn" type="button" data-remove="${item.id}">Remove</button>
              </article>
            `
          )
          .join("")}
      </div>
      <aside class="summary-card">
        <h2>Order summary</h2>
        <form id="promo-form" class="promo-form">
          <label>
            Promo code
            <input type="text" name="promo" value="${escapeHtml(Store.getPromo())}" placeholder="SWEET10" />
          </label>
          <button class="btn ghost-btn" type="submit">Apply</button>
        </form>
        <p id="promo-message" class="form-message"></p>
        ${summaryRows(totals)}
        <a class="btn checkout-btn" href="checkout.html">Checkout</a>
        <a class="text-link" href="inventory.html">Continue shopping</a>
      </aside>
    </div>
  `;

  root.querySelectorAll("[data-qty]").forEach((input) => {
    input.addEventListener("change", () => {
      Store.setQty(input.dataset.qty, input.value);
      renderCart();
    });
  });
  root.querySelectorAll("[data-remove]").forEach((button) => {
    button.addEventListener("click", () => {
      Store.removeItem(button.dataset.remove);
      renderCart();
    });
  });
  const promoForm = document.getElementById("promo-form");
  promoForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const result = Store.setPromo(new FormData(promoForm).get("promo"));
    renderCart();
    const message = document.getElementById("promo-message");
    if (!message) return;
    message.textContent = result.ok
      ? result.code
        ? "SWEET10 applied: 10% off."
        : "Promo removed."
      : result.message;
  });
}

function summaryRows(totals) {
  return `
    <dl class="totals">
      <div><dt>Subtotal</dt><dd>${formatMoney(totals.subtotal)}</dd></div>
      ${
        totals.discount
          ? `<div><dt>Promo</dt><dd>-${formatMoney(totals.discount)}</dd></div>`
          : ""
      }
      <div><dt>Tax (9.5%)</dt><dd>${formatMoney(totals.tax)}</dd></div>
      <div class="grand"><dt>Total</dt><dd>${formatMoney(totals.total)}</dd></div>
    </dl>
    <p class="fine-print">Delivery is calculated at checkout. Orders over $40 deliver free.</p>
  `;
}

renderCart();
