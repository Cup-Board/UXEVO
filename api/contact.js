
/* ========================================
   UXEVO — CONTACT API
   Vercel Serverless Function
======================================== */

const allowedServices = [
  "corporativa",
  "informativa",
  "profesional",
  "redisenio",
  "otro"
];

const allowedBudgets = [
  "",
  "menos-300",
  "300-600",
  "600-1000",
  "mas-1000"
];

const cleanText = (value, maxLength) => {
  if (typeof value !== "string") return "";

  return value
    .trim()
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .slice(0, maxLength);
};

const validEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      message: "Método no permitido."
    });
  }

  const siteUrl = process.env.SITE_URL;

  if (!siteUrl) {
    return res.status(500).json({
      message: "El servicio no está configurado."
    });
  }

  const allowedOrigin = new URL(siteUrl).origin;
  const origin = req.headers.origin;

  if (origin && origin !== allowedOrigin) {
    return res.status(403).json({
      message: "Origen no autorizado."
    });
  }

  const {
    name,
    email,
    business,
    country,
    service,
    budget,
    message,
    website
  } = req.body || {};

  // Honeypot: aparenta éxito, pero no procesa el mensaje.
  if (typeof website === "string" && website.trim() !== "") {
    return res.status(200).json({
      message: "Solicitud recibida."
    });
  }

  const safeName = cleanText(name, 100);
  const safeEmail = cleanText(email, 254);
  const safeBusiness = cleanText(business, 120);
  const safeCountry = cleanText(country, 80);
  const safeMessage = cleanText(message, 3000);

  const safeService = cleanText(service, 30);
  const safeBudget = cleanText(budget, 30);

  if (
    safeName.length < 2 ||
    !validEmail(safeEmail) ||
    safeMessage.length < 20 ||
    !allowedServices.includes(safeService) ||
    !allowedBudgets.includes(safeBudget)
  ) {
    return res.status(400).json({
      message: "Revisa los datos del formulario e inténtalo nuevamente."
    });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const recipient = process.env.CONTACT_EMAIL;
  const sender = process.env.CONTACT_FROM_EMAIL;

  if (!apiKey || !recipient || !sender) {
    return res.status(500).json({
      message: "El servicio de contacto no está disponible todavía."
    });
  }

  const emailContent = [
    "Nueva solicitud desde el sitio web de UXEVO",
    "",
    `Nombre: ${safeName}`,
    `Correo: ${safeEmail}`,
    `Negocio: ${safeBusiness || "No indicado"}`,
    `País: ${safeCountry || "No indicado"}`,
    `Servicio: ${safeService}`,
    `Presupuesto: ${safeBudget || "No indicado"}`,
    "",
    "Mensaje:",
    safeMessage
  ].join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: sender,
        to: [recipient],
        reply_to: safeEmail,
        subject: "Nueva consulta desde UXEVO",
        text: emailContent
      })
    });

    if (!response.ok) {
      return res.status(502).json({
        message: "No pudimos enviar tu solicitud. Inténtalo más tarde."
      });
    }

    return res.status(200).json({
      message: "Solicitud enviada correctamente."
    });

  } catch {
    return res.status(500).json({
      message: "Ocurrió un error al procesar tu solicitud."
    });
  }
}
