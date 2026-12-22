const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");

function nextUrl() {
  const next = new URLSearchParams(window.location.search).get("next");
  if (!next || next.includes("://") || next.startsWith("/")) return "account.html";
  return next;
}

if (Store.getSession() && (loginForm || registerForm)) {
  window.location.replace(nextUrl());
}

if (loginForm) {
  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(loginForm);
    const result = Store.login(data.get("email"), data.get("password"));
    const message = document.getElementById("auth-message");
    if (!result.ok) {
      message.textContent = result.message;
      return;
    }
    window.location.href = nextUrl();
  });
}

if (registerForm) {
  registerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(registerForm);
    const message = document.getElementById("auth-message");
    if (data.get("password") !== data.get("confirm")) {
      message.textContent = "Those passwords do not match.";
      return;
    }
    const result = Store.register({
      name: data.get("name"),
      email: data.get("email"),
      password: data.get("password"),
    });
    if (!result.ok) {
      message.textContent = result.message;
      return;
    }
    window.location.href = "account.html";
  });
}
