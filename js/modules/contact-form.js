
/* ========================================
   UXEVO — CONTACT FORM
======================================== */

document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#contact-form");

  if (!form) return;

  const status = document.querySelector("#form-status");
  const submitButton = form.querySelector('button[type="submit"]');

  const showStatus = (message, state) => {
    status.textContent = message;
    status.dataset.state = state;
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const originalText = submitButton.innerHTML;

    submitButton.disabled = true;
    submitButton.textContent = "ENVIANDO...";
    showStatus("Estamos enviando tu solicitud...", "loading");

    const formData = new FormData(form);

    const payload = {
      name: formData.get("name")?.trim(),
      email: formData.get("email")?.trim(),
      business: formData.get("business")?.trim(),
      country: formData.get("country")?.trim(),
      service: formData.get("service"),
      budget: formData.get("budget"),
      message: formData.get("message")?.trim(),
      website: formData.get("website")
    };

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "No fue posible enviar tu solicitud."
        );
      }

      form.reset();

      showStatus(
        "¡Gracias por contactarnos! Hemos recibido tu solicitud.",
        "success"
      );

    } catch (error) {
      const message = error.name === "AbortError"
        ? "La solicitud tardó demasiado. Inténtalo nuevamente."
        : error.message;

      showStatus(message, "error");

    } finally {
      clearTimeout(timeout);
      submitButton.disabled = false;
      submitButton.innerHTML = originalText;
    }
  });
});
