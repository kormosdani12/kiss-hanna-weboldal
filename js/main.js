/* =========================================================
   FŐ SCRIPT — nav állapot, mobil menü, tartalom-injektálás,
   scroll fade-in (reveal), interaktív effektek

   Fontos: ez a fájl előbb töltődik be, mint a gallery.js, mert a
   galéria-kártyák a window.attachTilt / window.observeReveals
   globálokat használják rendereléskor.
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Mozgás- és pointer-preferenciák (több effekt is használja) ---------- */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ---------- Reveal on scroll — ELŐBB definiáljuk, mint bármi használná ---------- */
  const supportsIO = "IntersectionObserver" in window;
  let io = null;
  if (supportsIO) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
  }

  // Globális, hogy a gallery.js és a lenti kódrészek is használhassák
  window.observeReveals = function (nodes) {
    if (!io) { nodes.forEach(function (n) { n.classList.add("is-visible"); }); return; }
    nodes.forEach(function (n) { io.observe(n); });
  };

  /* ---------- Galéria-kártya 3D dőlés a kurzor követésével — szintén korán, hogy a gallery.js elérje ---------- */
  window.attachTilt = function (el) {
    if (reduceMotion || !finePointer) return;
    const media = el.querySelector(".card__media");
    if (!media) return;
    el.addEventListener("pointermove", function (e) {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      media.style.transform = "perspective(700px) rotateX(" + (py * -8).toFixed(2) + "deg) rotateY(" + (px * 10).toFixed(2) + "deg)";
    });
    el.addEventListener("pointerleave", function () {
      media.style.transform = "";
    });
  };

  /* ---------- Év a footerben ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Segédfüggvények ---------- */
  function setText(id, text) {
    const el = document.getElementById(id);
    if (el && text != null) el.textContent = text;
  }
  function detailItem(icon, html) {
    const li = document.createElement("li");
    li.innerHTML = icon + "<span>" + html + "</span>";
    return li;
  }
  function socialLink(href, label, icon) {
    const li = document.createElement("li");
    li.innerHTML = '<a href="' + href + '" target="_blank" rel="noopener" aria-label="' + label + '">' + icon + "</a>";
    return li;
  }

  /* ---------- SVG ikonok ---------- */
  function mailIcon() {
    return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
  }
  function phoneIcon() {
    return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.6A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.5 2.8.6a2 2 0 0 1 1.7 2Z"/></svg>';
  }
  function instagramIcon() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none"/></svg>';
  }
  function facebookIcon() {
    return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 9h3l.5-3H14V4.5c0-.9.3-1.5 1.6-1.5H17V.3A21 21 0 0 0 14.7 0C12.3 0 10.6 1.5 10.6 4.1V6H8v3h2.6v9H14Z"/></svg>';
  }

  /* ---------- Tartalom a data.js-ből ---------- */
  if (typeof MUVESZ !== "undefined") {
    // Megjegyzés: a hero főcímet (heroNev) szándékosan NEM írjuk felül a
    // textContenttel — a cím statikus HTML-ben él (em kiemeléssel),
    // hogy a kézírásos stílus megmaradjon.
    setText("heroMotto", MUVESZ.motto);
    setText("aboutBio1", MUVESZ.eletrajz && MUVESZ.eletrajz[0]);
    setText("aboutBio2", MUVESZ.eletrajz && MUVESZ.eletrajz[1]);

    // Hero festmény kép
    const heroMedia = document.getElementById("heroMedia");
    if (heroMedia && typeof FESTMENYEK !== "undefined") {
      const hero = FESTMENYEK.find(function (f) { return f.id === MUVESZ.heroFestmenyId; }) || FESTMENYEK[0];
      if (hero) {
        const img = document.createElement("img");
        img.src = hero.kep;
        img.alt = hero.alt || hero.cim;
        img.width = 640; img.height = 800;
        heroMedia.appendChild(img);
        setText("heroLabel", hero.cim + " · " + hero.technika);
      }
    }

    // Hero statisztikák (bizalomépítés)
    const heroStats = document.getElementById("heroStats");
    if (heroStats && MUVESZ.stats) {
      heroStats.innerHTML = "";
      MUVESZ.stats.forEach(function (s) {
        const li = document.createElement("li");
        li.innerHTML = '<strong>' + s.szam + '</strong><span>' + s.label + '</span>';
        heroStats.appendChild(li);
      });
    }

    // Kapcsolat elérhetőségek
    const details = document.getElementById("contactDetails");
    if (details) {
      details.innerHTML = "";
      if (MUVESZ.email) {
        details.appendChild(detailItem(mailIcon(),
          '<a href="mailto:' + MUVESZ.email + '">' + MUVESZ.email + "</a>"));
      }
      if (MUVESZ.telefon) {
        details.appendChild(detailItem(phoneIcon(),
          '<a href="tel:' + MUVESZ.telefon.replace(/\s/g, "") + '">' + MUVESZ.telefon + "</a>"));
      }
    }

    // Footer közösségi linkek
    const social = document.getElementById("footerSocial");
    if (social) {
      social.innerHTML = "";
      if (MUVESZ.instagram) social.appendChild(socialLink(MUVESZ.instagram, "Instagram", instagramIcon()));
      if (MUVESZ.facebook) social.appendChild(socialLink(MUVESZ.facebook, "Facebook", facebookIcon()));
    }
  }

  /* ---------- Nav: scroll állapot ---------- */
  const nav = document.getElementById("nav");
  const onScroll = function () {
    if (window.scrollY > 40) nav.classList.add("is-scrolled");
    else nav.classList.remove("is-scrolled");
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Nav: mobil menü ---------- */
  const toggle = document.getElementById("navToggle");
  const menu = document.getElementById("navMenu");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      const open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Menü bezárása" : "Menü megnyitása");
    });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        menu.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Menü megnyitása");
      });
    });
  }

  // Kezdeti reveal-elemek megfigyelése (a galéria saját kártyáit a gallery.js veszi fel)
  window.observeReveals(document.querySelectorAll(".reveal, .reveal-mask"));

  /* ---------- "Nedves festék" kurzor-nyom a hero festményen ----------
     Csak finom pointerrel (egér) és mozgás-preferenciát tiszteletben
     tartva fut — érintőn és reduced-motion esetén ki sem épül. */
  const heroTrailTarget = document.querySelector(".hero__media");

  if (heroTrailTarget && !reduceMotion && finePointer) {
    const canvas = document.createElement("canvas");
    canvas.className = "hero__trail";
    canvas.setAttribute("aria-hidden", "true");
    heroTrailTarget.appendChild(canvas);
    const ctx = canvas.getContext("2d");

    const wetColor = getComputedStyle(document.documentElement).getPropertyValue("--wet").trim() || "#B5502E";
    let w = 0, h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resizeTrail() {
      w = heroTrailTarget.clientWidth; h = heroTrailTarget.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      canvas.style.width = w + "px"; canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeTrail();
    window.addEventListener("resize", resizeTrail);

    function hexToRgba(hex, a) {
      const c = hex.replace("#", "");
      const r = parseInt(c.substring(0, 2), 16), g = parseInt(c.substring(2, 4), 16), b = parseInt(c.substring(4, 6), 16);
      return "rgba(" + r + "," + g + "," + b + "," + a + ")";
    }

    function stamp(x, y) {
      const r = 30;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, hexToRgba(wetColor, 0.26));
      grad.addColorStop(1, hexToRgba(wetColor, 0));
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }

    let running = false;
    function loop() {
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.035)";
      ctx.fillRect(0, 0, w, h);
      requestAnimationFrame(loop);
    }

    let last = null;
    heroTrailTarget.addEventListener("pointermove", function (e) {
      if (!running) { running = true; requestAnimationFrame(loop); }
      const rect = heroTrailTarget.getBoundingClientRect();
      const x = e.clientX - rect.left, y = e.clientY - rect.top;
      if (last) {
        const dx = x - last.x, dy = y - last.y;
        const dist = Math.hypot(dx, dy);
        const steps = Math.max(1, Math.floor(dist / 7));
        for (let i = 1; i <= steps; i++) stamp(last.x + (dx * i) / steps, last.y + (dy * i) / steps);
      } else {
        stamp(x, y);
      }
      last = { x: x, y: y };
    });
    heroTrailTarget.addEventListener("pointerleave", function () { last = null; });
  }
})();
