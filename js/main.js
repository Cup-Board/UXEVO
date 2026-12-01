
/* ========================================
   UXEVO — MAIN JAVASCRIPT
======================================== */

document.addEventListener("DOMContentLoaded", () => {

  // ======================================
  // MENÚ DE NAVEGACIÓN MÓVIL
  // ======================================

  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".main-navigation");

  if (menuToggle && navigation) {

    const closeMenu = () => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Abrir menú de navegación");
      navigation.classList.remove("is-open");
    };

    menuToggle.addEventListener("click", () => {
      const isExpanded =
        menuToggle.getAttribute("aria-expanded") === "true";

      menuToggle.setAttribute("aria-expanded", String(!isExpanded));

      menuToggle.setAttribute(
        "aria-label",
        isExpanded
          ? "Abrir menú de navegación"
          : "Cerrar menú de navegación"
      );

      navigation.classList.toggle("is-open", !isExpanded);
    });

    // Cerrar el menú al seleccionar un enlace.
    navigation.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    // Cerrar el menú al pulsar Escape.
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
        menuToggle.focus();
      }
    });

    // Cerrar el menú si se cambia a una pantalla grande.
    window.addEventListener("resize", () => {
      if (window.innerWidth > 850) {
        closeMenu();
      }
    });

  }

  // ======================================
  // AÑO AUTOMÁTICO DEL FOOTER
  // ======================================

  const currentYear = document.getElementById("current-year");

  if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
  }

});
