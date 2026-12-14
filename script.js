// Add the business WhatsApp number with country code and no "+" or spaces.
// Example format: 2547XXXXXXXX
const WHATSAPP_PHONE = "2547XXXXXXXX";

const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");
const backToTopButton = document.querySelector(".back-to-top");
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");

document.querySelector("#current-year").textContent = new Date().getFullYear();

function isWhatsAppConfigured() {
  return /^\d{8,15}$/.test(WHATSAPP_PHONE) && !/X/i.test(WHATSAPP_PHONE);
}

function openWhatsApp(message) {
  if (!isWhatsAppConfigured()) {
    formStatus.textContent = "WhatsApp orders are not set up yet. Please use the contact details once they are added.";
    formStatus.classList.add("is-error");
    document.querySelector("#contact").scrollIntoView({ behavior: "smooth" });
    return false;
  }

  const url = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
  return true;
}

document.querySelectorAll("[data-whatsapp]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    openWhatsApp(link.dataset.whatsapp);
    closeMenu();
  });
});

function closeMenu() {
  if (!menuToggle || !primaryNav) return;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
  primaryNav.classList.remove("is-open");
  document.body.classList.remove("menu-open");
}

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
  primaryNav.classList.toggle("is-open", !isExpanded);
  document.body.classList.toggle("menu-open", !isExpanded);
});

primaryNav.querySelectorAll('a[href^="#"]:not([data-whatsapp])').forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

function updateBackToTop() {
  backToTopButton.classList.toggle("is-visible", window.scrollY > 500);
}

window.addEventListener("scroll", updateBackToTop, { passive: true });
updateBackToTop();
backToTopButton.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

const formFields = {
  name: document.querySelector("#name"),
  phone: document.querySelector("#phone"),
  message: document.querySelector("#message")
};

function setFieldError(field, message) {
  const error = document.querySelector(`#${field.id}-error`);
  error.textContent = message;
  field.setAttribute("aria-invalid", message ? "true" : "false");
}

function validateForm() {
  let isValid = true;
  const name = formFields.name.value.trim();
  const phone = formFields.phone.value.trim();
  const message = formFields.message.value.trim();
  const phoneDigits = phone.replace(/\D/g, "");

  setFieldError(formFields.name, "");
  setFieldError(formFields.phone, "");
  setFieldError(formFields.message, "");

  if (name.length < 2) {
    setFieldError(formFields.name, "Please enter your name (at least 2 characters).");
    isValid = false;
  }
  if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    setFieldError(formFields.phone, "Enter a valid phone number with 7 to 15 digits.");
    isValid = false;
  }
  if (message.length < 5) {
    setFieldError(formFields.message, "Please enter a message of at least 5 characters.");
    isValid = false;
  }
  return isValid;
}

Object.values(formFields).forEach((field) => {
  field.addEventListener("input", () => {
    setFieldError(field, "");
    formStatus.textContent = "";
    formStatus.classList.remove("is-error");
  });
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formStatus.textContent = "";
  formStatus.classList.remove("is-error");

  if (!validateForm()) {
    formStatus.textContent = "Please correct the highlighted fields.";
    formStatus.classList.add("is-error");
    contactForm.querySelector('[aria-invalid="true"]').focus();
    return;
  }

  const name = formFields.name.value.trim();
  const phone = formFields.phone.value.trim();
  const message = formFields.message.value.trim();
  const whatsappMessage = `Hello, I'm ${name}. My phone number is ${phone}. ${message}`;

  if (isWhatsAppConfigured()) {
    openWhatsApp(whatsappMessage);
    formStatus.textContent = "Your message is ready in WhatsApp. Review it there before sending.";
    contactForm.reset();
  } else {
    formStatus.textContent = "Your details are valid, but WhatsApp is not configured yet. Please contact the business after its phone number is added.";
    formStatus.classList.add("is-error");
  }
});
