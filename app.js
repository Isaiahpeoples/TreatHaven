const dateEl = document.getElementById("date");
if (dateEl) {
  dateEl.textContent = new Date().getFullYear();
}

const navBtn = document.getElementById("nav-btn");
const navbar = document.getElementById("navbar");
const navClose = document.getElementById("nav-close");
if (navBtn && navbar && navClose) {
  navBtn.addEventListener("click", () => {
    navbar.classList.add("showNav");
  });
  navClose.addEventListener("click", () => {
    navbar.classList.remove("showNav");
  });
}

// Toggle
const toggles = document.querySelectorAll(".faq-toggle");

toggles.forEach((toggle) => {
  toggle.addEventListener("click", () => {
    toggle.parentNode.classList.toggle("active");
  });
});
