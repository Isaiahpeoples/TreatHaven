const root = document.getElementById("confirmation-root");

if (root) {
  const params = new URLSearchParams(window.location.search);
  const order = Store.getOrder(params.get("id"));

  if (!order) {
    root.innerHTML = `
      <div class="empty-state">
        <h1>No order to show</h1>
        <p>Place a test order and the confirmation will land here.</p>
        <a class="btn" href="inventory.html">Browse products</a>
      </div>
    `;
  } else {
    const when = new Date(`${order.when}T12:00:00`).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
    root.innerHTML = `
      <div class="confirm-card">
        <p class="eyebrow">Test order confirmed</p>
        <h1>Thank you, ${escapeHtml(order.name.split(" ")[0])}</h1>
        <p>Order <strong>${escapeHtml(order.id)}</strong> is saved in this browser. No payment was captured. Card ending in ${escapeHtml(order.cardLast4)} was approved as a test.</p>
        <dl class="confirm-meta">
          <div><dt>${order.fulfillment === "delivery" ? "Delivery" : "Pickup"}</dt><dd>${when}</dd></div>
          <div><dt>Contact</dt><dd>${escapeHtml(order.email)}<br />${escapeHtml(order.phone)}</dd></div>
          ${
            order.fulfillment === "delivery"
              ? `<div><dt>Address</dt><dd>${escapeHtml(order.address)}</dd></div>`
              : `<div><dt>Bakery</dt><dd>${BAKERY.addressLines.join("<br />")}</dd></div>`
          }
        </dl>
        <ul class="summary-items">
          ${order.items
            .map(
              (item) =>
                `<li><span>${item.qty} × ${escapeHtml(item.name)}</span><span>${formatMoney(item.price * item.qty)}</span></li>`
            )
            .join("")}
        </ul>
        <p class="confirm-total">Total ${formatMoney(order.totals.total)}</p>
        <div class="card-actions">
          <a class="btn" href="account.html">View account</a>
          <a class="btn ghost-btn" href="inventory.html">Order more</a>
        </div>
      </div>
    `;
  }
}
