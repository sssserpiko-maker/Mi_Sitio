(() => {
  "use strict";

  const form = document.getElementById("contact-form");
  const feedback = document.getElementById("form-feedback");
  if (!form) return;

  const validators = {
    name: (value) => value.trim().length >= 2 ? "" : "Escribe tu nombre (mínimo 2 caracteres).",
    email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? "" : "Ingresa un correo electrónico válido.",
    subject: (value) => value.trim().length >= 3 ? "" : "El asunto debe tener al menos 3 caracteres.",
    message: (value) => value.trim().length >= 20 ? "" : "El mensaje debe tener al menos 20 caracteres."
  };

  function validateField(field) {
    const errorElement = document.getElementById(`${field.name}-error`);
    const error = validators[field.name](field.value);
    field.setAttribute("aria-invalid", String(Boolean(error)));
    errorElement.textContent = error;
    return !error;
  }

  Object.keys(validators).forEach((name) => {
    const field = form.elements.namedItem(name);
    field.addEventListener("input", () => {
      validateField(field);
      feedback.textContent = "";
    });
    field.addEventListener("blur", () => validateField(field));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const fieldsAreValid = Object.keys(validators)
      .map((name) => validateField(form.elements.namedItem(name)))
      .every(Boolean);
    if (!fieldsAreValid) {
      feedback.textContent = "Revisa los campos marcados antes de enviar.";
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    form.reset();
    Object.keys(validators).forEach((name) => {
      const field = form.elements.namedItem(name);
      field.removeAttribute("aria-invalid");
      document.getElementById(`${name}-error`).textContent = "";
    });
    feedback.textContent = "¡Mensaje enviado! Gracias por escribirnos. Te responderemos pronto.";
  });
})();
