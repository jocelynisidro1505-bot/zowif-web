// Configuración centralizada de WhatsApp (ZOWIF-7)
const WHATSAPP_ENABLED = true; // Cambia a false para ocultar WhatsApp
const WHATSAPP_CONFIG = {
  phone: "524422845592",
  message: "Hola, me comunico desde zowif.com.mx para solicitar información.",
};

// Fecha objetivo de lanzamiento (ej. "2027-01-31T12:00:00"). Vacío = 30 días desde hoy.
const LAUNCH_DATE = "2027-03-22T12:00:00";

document.addEventListener("DOMContentLoaded", () => {
  // Año automático en el footer
  document.getElementById("year").textContent = new Date().getFullYear();

  // Alternar Modo Oscuro / Claro
  const htmlEl = document.documentElement;
  const themeBtn = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const themeLabel = document.getElementById("themeLabel");

  const applyTheme = (theme) => {
    htmlEl.setAttribute("data-theme", theme);
    if (theme === "light") {
      themeIcon.textContent = "🌙";
      themeLabel.textContent = "Oscuro";
    } else {
      themeIcon.textContent = "☀️";
      themeLabel.textContent = "Claro";
    }
  };

  themeBtn.addEventListener("click", () => {
    const next = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
  });

  // Activar enlaces y burbuja flotante de WhatsApp
  if (WHATSAPP_ENABLED && WHATSAPP_CONFIG.phone) {
    const waUrl = `https://wa.me/${WHATSAPP_CONFIG.phone}?text=${encodeURIComponent(WHATSAPP_CONFIG.message)}`;
    ["whatsappFloat", "whatsappInline", "whatsappHero"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.href = waUrl;
        el.style.display = id === "whatsappFloat" ? "flex" : "inline-flex";
      }
    });
  }

  // Selector entre Anillos y Flip Clock
  const modeBtns = document.querySelectorAll(".mode-btn");
  const viewRings = document.getElementById("viewRings");
  const viewFlip = document.getElementById("viewFlip");

  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      modeBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const mode = btn.dataset.clockMode;
      viewRings.style.display = mode === "rings" ? "flex" : "none";
      viewFlip.style.display = mode === "flip" ? "block" : "none";
    });
  });

  // Cronómetro regresivo (actualiza Anillos + Flip)
  const getTargetTime = () => {
    if (LAUNCH_DATE) {
      const parsed = new Date(LAUNCH_DATE).getTime();
      if (!Number.isNaN(parsed) && parsed > Date.now()) return parsed;
    }
    return Date.now() + 30 * 24 * 60 * 60 * 1000;
  };

  const targetTime = getTargetTime();
  const pad = (n) => String(n).padStart(2, "0");

  const ringDays = document.getElementById("ringDays");
  const ringHours = document.getElementById("ringHours");
  const ringMins = document.getElementById("ringMins");
  const ringSecs = document.getElementById("ringSecs");
  const progressText = document.getElementById("progressText");

  const updateClock = () => {
    const diff = Math.max(0, targetTime - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    document.getElementById("r-days").textContent = pad(d);
    document.getElementById("r-hours").textContent = pad(h);
    document.getElementById("r-mins").textContent = pad(m);
    document.getElementById("r-secs").textContent = pad(s);

    document.getElementById("f-days").textContent = pad(d);
    document.getElementById("f-hours").textContent = pad(h);
    document.getElementById("f-mins").textContent = pad(m);
    document.getElementById("f-secs").textContent = pad(s);

    if (progressText) progressText.textContent = `94% · Faltan ${d} días`;

    // Progreso circular de anillos
    if (ringDays) ringDays.style.strokeDashoffset = (326.7 * (1 - Math.min(d, 30) / 30)).toFixed(1);
    if (ringHours) ringHours.style.strokeDashoffset = (213.6 * (1 - h / 24)).toFixed(1);
    if (ringMins) ringMins.style.strokeDashoffset = (213.6 * (1 - m / 60)).toFixed(1);
    if (ringSecs) ringSecs.style.strokeDashoffset = (213.6 * (1 - s / 60)).toFixed(1);
  };

  updateClock();
  setInterval(updateClock, 1000);

  // Efecto Tilt 3D en tarjeta del cronómetro (solo escritorio)
  const tiltCard = document.getElementById("tiltCard");
  if (tiltCard && window.matchMedia("(pointer: fine)").matches) {
    tiltCard.addEventListener("mousemove", (e) => {
      const rect = tiltCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      tiltCard.style.transform = `perspective(900px) rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 7).toFixed(2)}deg)`;
    });
    tiltCard.addEventListener("mouseleave", () => {
      tiltCard.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg)";
    });
  }

  // Efecto Spotlight en tarjetas de especialidades
  document.querySelectorAll(".spotlight").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  // Botones "Cotizar esta área" seleccionan el área y bajan al formulario
  const areaSelect = document.getElementById("area");
  document.querySelectorAll(".btn-quote").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (areaSelect) areaSelect.value = btn.dataset.area;
      document.getElementById("contacto").scrollIntoView({ behavior: "smooth" });
      document.getElementById("nombre").focus({ preventScroll: true });
    });
  });

  // Fondo interactivo Canvas de red de nodos
  const canvas = document.getElementById("networkCanvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let w, h, nodes = [];
    const resize = () => {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
      const count = Math.min(48, Math.floor((w * h) / 22000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
      }));
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const isLight = htmlEl.getAttribute("data-theme") === "light";
      const dotColor = isLight ? "rgba(29, 111, 226, 0.35)" : "rgba(56, 189, 248, 0.45)";
      const lineBase = isLight ? "29, 111, 226" : "56, 189, 248";

      nodes.forEach((n, i) => {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;

        ctx.beginPath();
        ctx.arc(n.x, n.y, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const dx = n.x - nodes[j].x;
          const dy = n.y - nodes[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.strokeStyle = `rgba(${lineBase}, ${(1 - dist / 130) * 0.22})`;
            ctx.stroke();
          }
        }
      });
      requestAnimationFrame(draw);
    };
    draw();
  }

  // Botones para copiar correos
  document.querySelectorAll(".btn-copy").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const email = btn.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
        const originalText = btn.textContent;
        btn.textContent = "¡Copiado!";
        setTimeout(() => (btn.textContent = originalText), 1800);
      } catch {
        btn.textContent = "Error";
      }
    });
  });

  // Validación y envío del formulario hacia api/contact.php
  const form = document.getElementById("contactForm");
  const submitBtn = document.getElementById("submitBtn");
  const formAlert = document.getElementById("formAlert");

  const setError = (id, message) => {
    document.getElementById(`error-${id}`).textContent = message;
  };

  const clearErrors = () => {
    ["nombre", "correo", "telefono_empresa", "mensaje"].forEach((id) => setError(id, ""));
    formAlert.className = "form-alert";
    formAlert.textContent = "";
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearErrors();

    const nombre = form.nombre.value.trim();
    const correo = form.correo.value.trim();
    const telefonoEmpresa = form.telefono_empresa.value.trim();
    const area = form.area.value;
    const mensaje = form.mensaje.value.trim();
    const website = form.website.value.trim();

    let isValid = true;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (nombre.length < 3 || nombre.length > 100) {
      setError("nombre", "Ingresa tu nombre completo (entre 3 y 100 caracteres).");
      isValid = false;
    }

    if (!emailRegex.test(correo) || correo.length > 120) {
      setError("correo", "Ingresa un correo electrónico válido.");
      isValid = false;
    }

    if (telefonoEmpresa.length > 120) {
      setError("telefono_empresa", "Máximo 120 caracteres.");
      isValid = false;
    }

    if (mensaje.length < 10 || mensaje.length > 1000) {
      setError("mensaje", "Escribe un mensaje de entre 10 y 1000 caracteres.");
      isValid = false;
    }

    if (!isValid) return;

    submitBtn.disabled = true;
    submitBtn.textContent = "Enviando...";

    try {
      const response = await fetch("api/contact.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre,
          correo,
          telefono_empresa: telefonoEmpresa,
          area,
          mensaje,
          website,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        formAlert.className = "form-alert success";
        formAlert.textContent = "¡Gracias! Tu mensaje ha sido enviado correctamente.";
        form.reset();
      } else {
        throw new Error(data.message || "No se pudo enviar el mensaje.");
      }
    } catch (err) {
      formAlert.className = "form-alert error";
      formAlert.textContent =
        "Hubo un problema al enviar tu mensaje. Por favor intenta de nuevo o escríbenos directamente por correo.";
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Enviar mensaje";
    }
  });
});