/* =========================================================
   GALÉRIA — grid render + lightbox modal
   ========================================================= */
(function () {
  "use strict";

  const grid = document.getElementById("galleryGrid");
  const filtersWrap = document.getElementById("galleryFilters");
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbStatus = document.getElementById("lbStatus");
  const lbTitle = document.getElementById("lbTitle");
  const lbDesc = document.getElementById("lbDesc");
  const lbSize = document.getElementById("lbSize");
  const lbTech = document.getElementById("lbTech");
  const lbYear = document.getElementById("lbYear");
  const lbInquire = document.getElementById("lbInquire");
  const lbClose = document.getElementById("lbClose");

  if (!grid || typeof FESTMENYEK === "undefined") return;

  const statuszLabel = { elado: "Eladó", elkelt: "Elkelt" };
  let currentFilter = "mind";
  let lastFocused = null;

  /* ---------- Grid render ---------- */
  function renderGrid() {
    const list = FESTMENYEK.filter(function (f) {
      return currentFilter === "mind" || f.statusz === currentFilter;
    });

    grid.innerHTML = "";

    if (list.length === 0) {
      const empty = document.createElement("p");
      empty.className = "section__lead";
      empty.style.textAlign = "center";
      empty.style.gridColumn = "1 / -1";
      empty.textContent = "Ebben a kategóriában jelenleg nincs alkotás.";
      grid.appendChild(empty);
      return;
    }

    list.forEach(function (f) {
      const card = document.createElement("article");
      card.className = "card reveal";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", f.cim + " — részletek megtekintése");

      card.innerHTML =
        '<div class="card__frame">' +
          '<div class="card__media">' +
            '<span class="badge badge--' + f.statusz + '">' + (statuszLabel[f.statusz] || "") + "</span>" +
            '<img src="' + f.kep + '" alt="' + escapeAttr(f.alt || f.cim) + '" loading="lazy" width="600" height="750" />' +
            '<span class="card__view">Megtekintés <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>' +
          "</div>" +
        "</div>" +
        '<div class="card__body">' +
          '<h3 class="card__title">' + escapeHtml(f.cim) + "</h3>" +
          '<p class="card__meta">' + escapeHtml(f.meret) + " · " + escapeHtml(f.technika) + "</p>" +
          '<p class="card__pigment"><span class="card__swatch" style="background:' + (f.swatch || "#999") + '"></span>' + escapeHtml(f.pigment || "") + "</p>" +
        "</div>";

      card.addEventListener("click", function () { openLightbox(f); });
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(f); }
      });
      if (window.attachTilt) window.attachTilt(card);

      grid.appendChild(card);
    });

    // Az újonnan beszúrt kártyák reveal-je (main.js observer felveszi)
    if (window.observeReveals) window.observeReveals(grid.querySelectorAll(".reveal"));
  }

  /* ---------- Szűrők ---------- */
  if (filtersWrap) {
    filtersWrap.addEventListener("click", function (e) {
      const btn = e.target.closest(".filter");
      if (!btn) return;
      filtersWrap.querySelectorAll(".filter").forEach(function (b) { b.classList.remove("is-active"); });
      btn.classList.add("is-active");
      currentFilter = btn.dataset.filter;
      renderGrid();
    });
  }

  /* ---------- Lightbox ---------- */
  function openLightbox(f) {
    lastFocused = document.activeElement;
    lbImg.src = f.kep;
    lbImg.alt = f.alt || f.cim;
    lbTitle.textContent = f.cim;
    lbDesc.textContent = f.leiras || "";
    lbSize.textContent = f.meret || "—";
    lbTech.textContent = f.technika || "—";
    lbYear.textContent = f.ev || "—";
    lbStatus.textContent = statuszLabel[f.statusz] || "";
    lbStatus.className = "badge badge--" + f.statusz;

    const lbSwatch = document.getElementById("lbSwatch");
    const lbPigmentCode = document.getElementById("lbPigmentCode");
    if (lbSwatch) lbSwatch.style.background = f.swatch || "#999";
    if (lbPigmentCode) lbPigmentCode.textContent = f.pigment || "";

    // Elkelt festménynél a gomb szövege módosul, de az űrlap elérhető marad
    lbInquire.textContent = f.statusz === "elkelt"
      ? "Hasonlót szeretnék"
      : "Érdeklődöm / Megrendelem";

    lbInquire.onclick = function () {
      closeLightbox();
      if (window.prefillPainting) window.prefillPainting(f.cim);
      const target = document.getElementById("kapcsolat");
      if (target) target.scrollIntoView({ behavior: "smooth" });
      setTimeout(function () {
        const nameField = document.getElementById("name");
        if (nameField) nameField.focus();
      }, 600);
    };

    lb.classList.add("is-open");
    lb.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    lbClose.focus();
    document.addEventListener("keydown", onKeydown);
  }

  function closeLightbox() {
    lb.classList.remove("is-open");
    lb.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    document.removeEventListener("keydown", onKeydown);
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  function onKeydown(e) {
    if (e.key === "Escape") { closeLightbox(); return; }
    if (e.key === "Tab") trapFocus(e);
  }

  // Egyszerű fókuszcsapda a modálon belül
  function trapFocus(e) {
    const focusable = lb.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  lb.addEventListener("click", function (e) {
    if (e.target.hasAttribute("data-close")) closeLightbox();
  });

  /* ---------- Segédfüggvények ---------- */
  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function escapeAttr(str) {
    return escapeHtml(str).replace(/"/g, "&quot;");
  }

  // Indulás
  renderGrid();
})();
