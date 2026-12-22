const root = document.getElementById("checkout-root");

function cardDigits(value) {
  return String(value).replace(/\D/g, "").slice(0, 16);
}

function formatCard(value) {
  return cardDigits(value).replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

function renderCheckout() {
  if (!root) return;
  const items = Store.cartDetailed();
  if (!items.length) {
    root.innerHTML = `
      <div class="empty-state">
        <h1>Nothing to check out</h1>
        <p>Add a treat first, then come back to place a test order.</p>
        <a class="btn" href="inventory.html">Browse products</a>
      </div>
    `;
    return;
  }

  const session = Store.getSession();
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000);
  const minDate = localToday.toISOString().slice(0, 10);

  root.innerHTML = `
    <div class="page-heading">
      <h1>Checkout</h1>
      <p>This is a test checkout. No real charge is made. Use card <strong>4242 4242 4242 4242</strong>.</p>
    </div>
    <form id="checkout-form" class="checkout-layout" novalidate>
      <div class="stack-card">
        <h2>Contact</h2>
        <div class="field-grid">
          <label>Name<input name="name" required value="${escapeHtml(session ? session.name : "Demo Baker")}" autocomplete="name" /></label>
          <label>Email<input name="email" type="email" required value="${escapeHtml(session ? session.email : "demo@treathaven.com")}" autocomplete="email" /></label>
          <label>Phone<input name="phone" type="tel" required value="(323) 555-0184" autocomplete="tel" /></label>
        </div>
        <fieldset class="choice-row">
          <legend>How should we get this to you?</legend>
          <label><input type="radio" name="fulfillment" value="pickup" checked /> Pickup</label>
          <label><input type="radio" name="fulfillment" value="delivery" /> Delivery</label>
        </fieldset>
        <label id="address-field" hidden>
          Delivery address
          <input name="address" autocomplete="street-address" placeholder="Street, city, ZIP" />
        </label>
        <label>
          Pickup or delivery date
          <input name="when" type="date" required min="${minDate}" value="${minDate}" />
        </label>
        <label>
          Order note
          <textarea name="note" rows="3" maxlength="240" placeholder="Gate code, candle count, or a short message"></textarea>
        </label>
        <h2>Test payment</h2>
        <label>Name on card<input name="cardName" required value="${escapeHtml(session ? session.name : "Demo Baker")}" autocomplete="cc-name" /></label>
        <label>Card number<input name="card" inputmode="numeric" required value="4242 4242 4242 4242" autocomplete="cc-number" /></label>
        <div class="field-grid">
          <label>Expiry<input name="expiry" required value="12/28" autocomplete="cc-exp" /></label>
          <label>CVC<input name="cvc" required inputmode="numeric" maxlength="4" value="123" autocomplete="cc-csc" /></label>
        </div>
        <p id="checkout-error" class="form-message is-error"></p>
        <button class="btn" type="submit">Place test order</button>
      </div>
      <aside class="summary-card" id="checkout-summary"></aside>
    </form>
  `;

  const form = document.getElementById("checkout-form");
  const cardInput = form.card;
  const addressField = document.getElementById("address-field");
  const error = document.getElementById("checkout-error");

  function syncSummary() {
    const delivery = form.fulfillment.value === "delivery";
    addressField.hidden = !delivery;
    form.address.required = delivery;
    const totals = Store.totals(delivery);
    document.getElementById("checkout-summary").innerHTML = `
      <h2>Your treats</h2>
      <ul class="summary-items">
        ${items
          .map(
            (item) =>
              `<li><span>${item.qty} × ${escapeHtml(item.name)}</span><span>${formatMoney(item.price * item.qty)}</span></li>`
          )
          .join("")}
      </ul>
      <dl class="totals">
        <div><dt>Subtotal</dt><dd>${formatMoney(totals.subtotal)}</dd></div>
        ${totals.discount ? `<div><dt>Promo</dt><dd>-${formatMoney(totals.discount)}</dd></div>` : ""}
        <div><dt>Delivery</dt><dd>${totals.deliveryFee ? formatMoney(totals.deliveryFee) : "Free"}</dd></div>
        <div><dt>Tax</dt><dd>${formatMoney(totals.tax)}</dd></div>
        <div class="grand"><dt>Total</dt><dd>${formatMoney(totals.total)}</dd></div>
      </dl>
      <p class="fine-print">Promo codes can be applied on the cart page. SWEET10 takes 10% off.</p>
    `;
  }

  form.addEventListener("change", syncSummary);
  cardInput.addEventListener("input", () => {
    cardInput.value = formatCard(cardInput.value);
  });
  form.expiry.addEventListener("input", () => {
    const digits = form.expiry.value.replace(/\D/g, "").slice(0, 4);
    form.expiry.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    error.textContent = "";
    const data = new FormData(form);
    const digits = cardDigits(data.get("card"));
    const expiry = String(data.get("expiry"));
    const cvc = String(data.get("cvc")).replace(/\D/g, "");
    const [monthText, yearText] = expiry.split("/");
    const month = Number(monthText);
    const year = Number(yearText);

    if (!form.reportValidity()) return;
    if (digits !== "4242424242424242") {
      error.textContent = "This demo only approves the test card 4242 4242 4242 4242.";
      return;
    }
    if (!month || month < 1 || month > 12 || String(yearText || "").length !== 2) {
      error.textContent = "Enter an expiry date as MM/YY.";
      return;
    }
    const expiryDate = new Date(2000 + year, month);
    if (expiryDate <= new Date()) {
      error.textContent = "That card is expired. Use a future MM/YY.";
      return;
    }
    if (cvc.length < 3) {
      error.textContent = "Enter the 3-digit CVC from the test card.";
      return;
    }
    if (data.get("fulfillment") === "delivery" && String(data.get("address")).trim().length < 6) {
      error.textContent = "Add a delivery address so we know where to send the treats.";
      return;
    }

    const result = Store.placeOrder({
      name: data.get("name"),
      email: data.get("email"),
      phone: data.get("phone"),
      fulfillment: data.get("fulfillment"),
      address: data.get("address") || "",
      when: data.get("when"),
      note: data.get("note") || "",
      cardLast4: digits.slice(-4),
    });

    if (!result.ok) {
      error.textContent = result.message;
      return;
    }
    window.location.href = `confirmation.html?id=${encodeURIComponent(result.order.id)}`;
  });

  syncSummary();
}

renderCheckout();
