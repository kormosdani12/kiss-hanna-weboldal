import { MUVESZ } from './assets.js';
/* A kézbe vett festmény adatlapja (mindkét stílus használja, más-más CSS-sel). */
export function viewerPanel(h) {
  const el = document.createElement('div'); el.className = 'lap'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'lapCim');
  el.innerHTML = `
  <div class="lap__eszkoz" role="group" aria-label="A festmény mozgatása">
    <button data-a="flip">Megfordítom</button>
    <button data-a="out" aria-label="Kicsinyítés">−</button><button data-a="in" aria-label="Nagyítás">+</button>
  </div>
  <p class="lap__sugo" aria-hidden="true">Húzd a forgatáshoz, görgess a nagyításhoz</p>
  <div class="lap__adat">
    <button class="lap__bezar" data-a="close"></button>
    <h2 id="lapCim" tabindex="-1"></h2><p class="lap__leiras"></p>
    <dl><div><dt>Technika</dt><dd data-f="technika"></dd></div><div><dt>Méret</dt><dd data-f="meret"></dd></div><div><dt>Év</dt><dd data-f="ev"></dd></div><div><dt>Ár</dt><dd data-f="ar"></dd></div></dl>
    <a class="gomb" target="_blank" rel="noopener"></a>
    <p class="lap__jegyzet" role="status"></p>
    <div class="lap__lepes"><button data-a="prev">Előző</button><button data-a="next">Következő</button></div>
  </div>`;
  document.body.append(el); const $ = s => el.querySelector(s); let cur, vissza;
  $('[data-a=close]').textContent = h.closeLabel;
  el.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a) h[a]?.(); });
  $('.gomb').addEventListener('click', () => {
    const t = cur.elkelt ? `Szia Hanna! Szeretnék egy hasonló festményt, mint ez: „${cur.cim}”.` : `Szia Hanna! Érdekel ez a festményed: „${cur.cim}” (${cur.technika}, ${cur.meret}).`;
    navigator.clipboard?.writeText(t).then(() => $('.lap__jegyzet').textContent = 'Az üzenetet a vágólapra másoltuk, Instagramon csak be kell illesztened.').catch(() => {});
  });
  document.addEventListener('keydown', e => {
    if (el.hidden) return;
    if (e.key === 'Escape') h.close(); else if (e.key === 'ArrowLeft') h.turn(-1); else if (e.key === 'ArrowRight') h.turn(1); else if (e.key === '+') h.in(); else if (e.key === '-') h.out();
    else if (e.key === 'Tab') { const f = [...el.querySelectorAll('button,a')], i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    else return;
    if (e.key !== 'Tab') e.preventDefault();
  });
  return {
    el, get open() { return !el.hidden; },
    show(p) {
      if (el.hidden) vissza = document.activeElement;
      cur = p; el.hidden = false; $('h2').textContent = p.cim; $('.lap__leiras').textContent = p.leiras;
      for (const f of ['technika', 'meret', 'ev']) $(`[data-f=${f}]`).textContent = p[f];
      $('[data-f=ar]').textContent = p.elkelt ? 'Elkelt' : p.ar || 'Egyeztetés szerint'; el.classList.toggle('elkelt', p.elkelt);
      const g = $('.gomb'); g.href = MUVESZ.instagram; g.textContent = p.elkelt ? 'Kérek egy hasonlót' : 'Érdeklődöm Instagramon';
      $('.lap__jegyzet').textContent = p.vaszon ? '' : 'A keret és a paszpartu szemléltetés.'; $('.lap__adat').scrollTop = 0; $('h2').focus({ preventScroll: true });
    },
    hide() { el.hidden = true; vissza?.focus?.({ preventScroll: true }); },
  };
}
