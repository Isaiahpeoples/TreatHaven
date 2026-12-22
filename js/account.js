const root = document.getElementById("account-root");

if (root) {
  const session = Store.getSession();
  if (!session) {
    window.location.replace("login.html?next=account.html");
  } else {
    const orders = Store.getOrders().filter((order) => order.email === session.email);
    root.innerHTML = `
      <div class="page-heading">
        <h1>Hello, ${escapeHtml(session.name.split(" ")[0])}</h1>
        <p>Signed in as ${escapeHtml(session.email)}. Orders placed on this browser stay here.</p>
      </div>
      <div class="account-actions">
        <a class="btn" href="inventory.html">Order treats</a>
        <button class="btn ghost-btn" type="button" id="logout-btn">Log out</button>
      </div>
      <section class="order-list">
        <h2>Your orders</h2>
        ${
          orders.length
            ? orders
                .map((order) => {
                  const date = new Date(order.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  });
                  return `
                    <article class="order-card">
                      <div>
                        <h3><a href="confirmation.html?id=${encodeURIComponent(order.id)}">${escapeHtml(order.id)}</a></h3>
                        <p>${date} · ${order.fulfillment} · ${formatMoney(order.totals.total)}</p>
                      </div>
                      <p>${order.items.map((item) => `${item.qty} ${escapeHtml(item.name)}`).join(", ")}</p>
                    </article>
                  `;
                })
                .join("")
            : `<p class="fine-print">No test orders yet. The demo account starts with an empty history.</p>`
        }
      </section>
    `;
    document.getElementById("logout-btn").addEventListener("click", () => {
      Store.logout();
      window.location.href = "index.html";
    });
  }
}
