const form = document.querySelector("[data-inquiry]");

if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = form.querySelector('[type="submit"]');
    if (!form.reportValidity()) return;

    const data = Object.fromEntries(new FormData(form).entries());
    button.disabled = true;
    let sent = false;
    try {
      const response = await fetch("https://formspree.io/f/xkgweolk", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      sent = response.ok;
    } catch (error) {
      sent = false;
    }

    const saved = JSON.parse(localStorage.getItem("treathaven-inquiries") || "[]");
    saved.unshift({ ...data, savedAt: new Date().toISOString(), sent });
    localStorage.setItem("treathaven-inquiries", JSON.stringify(saved));

    const notice = sent
      ? "Message sent. We'll reply from the bakery inbox."
      : "The mail service did not respond, so this request was saved in this browser instead.";
    form.innerHTML = `<p class="form-message">${notice}</p>`;
  });
}
