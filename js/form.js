/* =========================================================
   KAPCSOLATI ŰRLAP — EmailJS + validáció + visszajelzés
   ---------------------------------------------------------
   BEÁLLÍTÁS (EmailJS):
   1) Hozz létre fiókot: https://www.emailjs.com/
   2) Add meg lent a SERVICE_ID, TEMPLATE_ID, PUBLIC_KEY értékeket.
   3) Az EmailJS template mezői egyezzenek a paraméternevekkel:
      name, email, phone, painting, message
   Amíg a kulcsok placeholder-ek, az űrlap DEMO módban fut:
   validál és sikeres visszajelzést mutat, de nem küld e-mailt.
   ========================================================= */
(function () {
  "use strict";

  const CONFIG = {
    SERVICE_ID: "YOUR_SERVICE_ID",
    TEMPLATE_ID: "YOUR_TEMPLATE_ID",
    PUBLIC_KEY: "YOUR_PUBLIC_KEY"
  };

  const form = document.getElementById("contactForm");
  const statusEl = document.getElementById("formStatus");
  const submitBtn = document.getElementById("submitBtn");
  const paintingSelect = document.getElementById("painting");
  if (!form) return;

  const isConfigured =
    CONFIG.SERVICE_ID !== "YOUR_SERVICE_ID" &&
    CONFIG.TEMPLATE_ID !== "YOUR_TEMPLATE_ID" &&
    CONFIG.PUBLIC_KEY !== "YOUR_PUBLIC_KEY";

  if (isConfigured && window.emailjs) {
    emailjs.init({ publicKey: CONFIG.PUBLIC_KEY });
  }

  /* ---------- Festmény legördülő feltöltése ---------- */
  if (paintingSelect && typeof FESTMENYEK !== "undefined") {
    FESTMENYEK.forEach(function (f) {
      const opt = document.createElement("option");
      opt.value = f.cim;
      opt.textContent = f.cim + (f.statusz === "elkelt" ? " (elkelt)" : "");
      paintingSelect.appendChild(opt);
    });
  }

  // Lightbox "Érdeklődöm" gomb ezt hívja
  window.prefillPainting = function (cim) {
    if (!paintingSelect) return;
    const exists = Array.prototype.some.call(paintingSelect.options, function (o) { return o.value === cim; });
    if (exists) paintingSelect.value = cim;
  };

  /* ---------- Validáció ---------- */
  const validators = {
    name: function (v) { return v.trim().length >= 2 ? "" : "Kérlek, add meg a neved."; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Kérlek, adj meg egy érvényes e-mail címet."; },
    phone: function (v) {
      if (!v.trim()) return "";
      return /^[+\d][\d\s\-()]{5,}$/.test(v.trim()) ? "" : "A telefonszám formátuma érvénytelen.";
    },
    message: function (v) { return v.trim().length >= 5 ? "" : "Kérlek, írj egy rövid üzenetet."; }
  };

  function setError(name, msg) {
    const field = form.querySelector('[name="' + name + '"]');
    if (!field) return;
    const wrap = field.closest(".field");
    const errEl = form.querySelector('[data-error-for="' + name + '"]');
    if (msg) {
      wrap.classList.add("has-error");
      field.setAttribute("aria-invalid", "true");
      if (errEl) errEl.textContent = msg;
    } else {
      wrap.classList.remove("has-error");
      field.removeAttribute("aria-invalid");
      if (errEl) errEl.textContent = "";
    }
  }

  function validateAll() {
    let firstInvalid = null;
    Object.keys(validators).forEach(function (name) {
      const field = form.querySelector('[name="' + name + '"]');
      const msg = validators[name](field ? field.value : "");
      setError(name, msg);
      if (msg && !firstInvalid) firstInvalid = field;
    });
    return firstInvalid;
  }

  // Élő validáció, miután egy mezőt már megérintettek
  Object.keys(validators).forEach(function (name) {
    const field = form.querySelector('[name="' + name + '"]');
    if (!field) return;
    field.addEventListener("blur", function () { setError(name, validators[name](field.value)); });
    field.addEventListener("input", function () {
      if (field.closest(".field").classList.contains("has-error")) {
        setError(name, validators[name](field.value));
      }
    });
  });

  /* ---------- Beküldés ---------- */
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    setStatus("", "");

    const firstInvalid = validateAll();
    if (firstInvalid) { firstInvalid.focus(); return; }

    const params = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim() || "—",
      painting: form.painting.value || "Általános érdeklődés",
      message: form.message.value.trim()
    };

    setLoading(true);

    if (isConfigured && window.emailjs) {
      emailjs.send(CONFIG.SERVICE_ID, CONFIG.TEMPLATE_ID, params)
        .then(function () { onSuccess(); })
        .catch(function (err) {
          console.error("EmailJS hiba:", err);
          setLoading(false);
          setStatus("Sajnos nem sikerült elküldeni az üzenetet. Próbáld újra, vagy írj közvetlenül e-mailben.", "error");
        });
    } else {
      // DEMO mód — nincs beállított EmailJS kulcs
      console.info("[DEMO] Űrlap adatok (EmailJS nincs beállítva):", params);
      setTimeout(onSuccess, 700);
    }
  });

  function onSuccess() {
    setLoading(false);
    form.reset();
    Object.keys(validators).forEach(function (name) { setError(name, ""); });
    setStatus("Köszönöm! Megkaptam az üzeneted, hamarosan válaszolok.", "success");
  }

  function setLoading(on) {
    submitBtn.classList.toggle("is-loading", on);
    submitBtn.textContent = on ? "Küldés…" : "Üzenet küldése";
  }

  function setStatus(msg, type) {
    statusEl.textContent = msg;
    statusEl.className = "form__status" + (type ? " is-" + type : "");
  }
})();
