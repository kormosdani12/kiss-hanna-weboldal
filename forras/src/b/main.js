import * as THREE from 'three';
import './style.css';
import { MUVEK, MUVESZ, logo, portre, munka, loadImg, fontsReady, csokkentett, clamp, ease, sstep, damp } from '../shared/assets.js';
import { gestures, Spin } from '../shared/pointer.js';
import { createPainting, addLights, fenyIrany } from '../shared/painting.js';
import { viewerPanel } from '../shared/viewer.js';
import { initPlate } from '../shared/plate.js';
import { elemez, alairas, vonasok } from './strokes.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], gy = document.documentElement;
gy.style.setProperty('--logo', `url(${logo})`); $('[data-kep=munka]').src = munka; $('[data-kep=portre]').src = portre; $('#ev').textContent = new Date().getFullYear();
$$('[data-ig]').forEach(a => { a.href = MUVESZ.instagram; a.target = '_blank'; a.rel = 'noopener'; });

/* Sorrend és háttér: minden képnek saját alapszíne van a festő palettájából */
const V = '#F2EAD6', F = '#201C15';
const SOR = [['kh-07', '#2C3722', V], ['kh-02', '#F2EAD6', F], ['kh-01', '#8A3B22', '#FBF3E2'], ['kh-06', '#E4D5B5', F], ['kh-04', '#45512F', V], ['kh-05', '#F2EAD6', F], ['kh-08', '#4A2A2E', V], ['kh-09', '#C39D60', F], ['kh-03', '#37432B', V]]
  .map(([id, b, t]) => ({ ...MUVEK.find(m => m.id === id), b, t }));
const N = SOR.length, nyito = $('#eleje'), kapcs = $('#kapcsolat');
nyito.style.cssText = `--b:${SOR[0].b};--t:${SOR[0].t}`; kapcs.style.cssText = `--b:#2C3722;--t:${V}`;
$('#kepek').outerHTML = SOR.map((m, i) => `<section class="kep" id="m${i + 1}" data-k="${i}" style="--b:${m.b};--t:${m.t}"><div class="kep__szoveg"><img class="tartalek" src="${m.src}" alt="${m.alt}"><h2>${m.cim}</h2><p class="tech ${m.elkelt ? 'elk' : ''}">${m.elkelt ? 'Elkelt' : `${m.technika}, ${m.meret}`}</p><p class="leir">${m.leiras}</p><button class="gomb" data-v="${i}">Kézbe veszem</button></div></section>`).join('');
const pal = $('.paletta'); pal.innerHTML = SOR.map((m, i) => `<a href="#m${i + 1}" style="--c:${m.swatch}" aria-label="${m.cim}"><span>${m.cim}</span></a>`).join('');

/* Névsor */
const nev = $('.nevsor'), leb = $('.lebego');
nev.innerHTML = SOR.map((m, i) => `<li data-st="${m.statusz}"><button data-v="${i}"><img src="${m.src}" alt="">${m.cim}<small class="${m.elkelt ? 'elk' : ''}">${m.elkelt ? 'Elkelt' : m.technika}</small></button></li>`).join('');
$('.szuro').addEventListener('click', e => { const s = e.target.dataset.s; if (!s) return; $$('.szuro button').forEach(b => b.setAttribute('aria-pressed', b === e.target)); [...nev.children].forEach(l => l.hidden = s !== 'mind' && l.dataset.st !== s); });
if (matchMedia('(hover:hover)').matches) {
  nev.addEventListener('pointerover', e => { const b = e.target.closest('button'); if (b) { leb.src = SOR[b.dataset.v].src; leb.style.opacity = 1; } });
  nev.addEventListener('pointerleave', () => leb.style.opacity = 0);
  nev.addEventListener('pointermove', e => { const r = leb.getBoundingClientRect(); leb.style.transform = `translate(${innerWidth * .64 + (e.clientX / innerWidth - .5) * 90}px,${clamp(e.clientY - r.height / 2, 20, innerHeight - r.height - 20)}px) rotate(${((e.clientX / innerWidth) - .5) * 5}deg)`; });
}
initPlate($('#tanyer'), $('#tszoveg'), $$('[name=maz]'));
Promise.all([...SOR.map(m => loadImg(m.src)), loadImg(logo), fontsReady()]).then(k => { try { festek(k); } catch (e) { console.error(e); gy.classList.add('nincs3d'); } });

function festek(kepek) {
  const cv = $('#festek'), r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const kicsi = innerWidth <= 900; r.setPixelRatio(Math.min(devicePixelRatio, kicsi ? 2 : 1.75));
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 80); cam.position.z = 12; addLights(S);
  const n = kicsi ? 15000 : 34000, G = new THREE.Group(), von = vonasok(n), U = von.U; S.add(G); G.add(von); U.ero.value = csokkentett ? .05 : 1;
  const mu = SOR.map((m, i) => { const g = createPainting(m, kepek[i], r); g.visible = false; G.add(g); return g; });
  const adat = []; const adatok = i => adat[i] ||= i < N ? elemez(kepek[i], mu[i].userData.w, mu[i].userData.h, n) : alairas(kepek[N], 7.6, n, V);
  // a többi képet üresjáratban készítjük elő, hogy görgetéskor ne akadjon
  let elo = 0; const elokeszit = () => { if (elo > N) return; adatok(elo++); setTimeout(elokeszit, 60); }; setTimeout(elokeszit, 600);

  let W = 1, H = 1, mobil = false, lathH = 1, lathW = 1, pontok = [];
  const szekc = [nyito, ...$$('.kep[id^=m]'), kapcs], K = [0, ...SOR.map((_, i) => i), N]; // melyik szekció melyik képet mutatja
  function meret() { W = innerWidth; H = cv.clientHeight; mobil = W <= 900; r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); lathH = 2 * 12 * Math.tan(THREE.MathUtils.degToRad(16)); lathW = lathH * cam.aspect;
    mobil ? U.zona.value.set(-1.2, .8, .0, .8) : U.zona.value.set(-.1, .86, -1.3, .8);
    pontok = szekc.map(s => s.offsetTop + s.offsetHeight / 2 - innerHeight / 2); pontok[0] = 0; pontok[pontok.length - 1] = gy.scrollHeight - innerHeight; }
  new ResizeObserver(meret).observe(document.body); addEventListener('resize', meret); meret();
  const tomor = $('.tomor');

  // hely és méret szekciónként
  function hely(j) {
    const k = K[j]; if (k === N) { const s = Math.min(lathW * .8 / 7.6, 1); return { x: 0, y: lathH * (mobil ? .3 : .2), s }; }
    const u = mu[k].userData;
    if (mobil) { const s = Math.min(lathH * (j ? .4 : .42) / u.H, lathW * .74 / u.W); return { x: -lathW * .03, y: lathH * (j ? .2 : .2), s }; }
    const s = Math.min(lathH * (j ? .7 : .78) / u.H, lathW * .4 / u.W); return { x: lathW * (j === 0 ? .25 : szekc[j].matches(':nth-child(even)') ? -.235 : .225), y: 0, s };
  }

  const sp = new Spin(), eg = { x: 9, y: 9, be: 0, sx: 0, sy: 0 }, lap = viewerPanel({ closeLabel: 'Vissza a képekhez', close: bezar, flip: () => sp.flip(), in: () => sp.zoomBy(1.35), out: () => sp.zoomBy(1 / 1.35), turn: d => { sp.ty += d * .5; }, prev: () => lepj(-1), next: () => lepj(1) });
  let par = [-1, -1], valt = -1, szabad = true, nyit = csokkentett ? 0 : 1, kez = 0, kezK = 0, huz = false, bg = new THREE.Color(SOR[0].b), lep = 1;
  const A = new THREE.Color(), Bc = new THREE.Color();
  function parBe(a, b) { if (par[0] !== a) { von.tolt('0', adatok(a)); par[0] = a; } if (par[1] !== b) { von.tolt('1', adatok(b)); par[1] = b; } }

  function kezbe(i) {
    kezK = i; lep = 1; lap.show(SOR[i]); lap.el.style.cssText = `--b:${SOR[i].b};--t:${SOR[i].t}`; gy.classList.add('kezben'); sp.reset(true);
    valt = i; ugorj(i);
  }
  const ugorj = i => { gy.style.scrollBehavior = 'auto'; scrollTo(0, pontok[i + 1]); gy.style.scrollBehavior = ''; };
  function bezar() { sp.reset(); lap.hide(); gy.classList.remove('kezben'); valt = -1; }
  let lepes = null; // lapozás kézben: a vonások átalakulnak a következő képpé
  function lepj(d) { if (lepes) return; const a = kezK, b = (a + d + N) % N; sp.reset(); lepes = { a, b, t: 0 }; kezK = b; lap.show(SOR[b]); lap.el.style.cssText = `--b:${SOR[b].b};--t:${SOR[b].t}`; ugorj(b); }
  document.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) { leb.style.opacity = 0; kezbe(+b.dataset.v); } });

  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), sik = new THREE.Plane(), pt = new THREE.Vector3(), nor = new THREE.Vector3(), inv = new THREE.Matrix4();
  addEventListener('pointermove', e => { eg.x = e.clientX / W * 2 - 1; eg.y = 1 - e.clientY / H * 2; eg.be = 1; }, { passive: true }); document.addEventListener('pointerleave', () => eg.be = 0);
  gestures(cv, { start() { huz = true; sp.start(); cv.classList.add('huz'); }, move(x, y) { sp.move(x, valt >= 0 ? y : y * .6); }, end(e) { huz = false; sp.end(); cv.classList.remove('huz'); if (valt < 0) sp.pihen = 2.2; if (e.pointerType !== 'mouse') eg.be = 0; }, pinch(f) { if (valt >= 0) sp.zoomBy(f); },
    tap() { if (valt >= 0) return; const v = allapot(); if (Math.abs(v.f) < .2 && K[v.j] < N) kezbe(K[v.j]); } });
  cv.addEventListener('wheel', e => { if (valt >= 0) { e.preventDefault(); sp.zoomBy(Math.exp(-e.deltaY * .0013)); } }, { passive: false });

  function allapot() { const y = scrollY; let j = 0; while (j < pontok.length - 2 && y >= pontok[j + 1]) j++; return { j, f: clamp((y - pontok[j]) / (pontok[j + 1] - pontok[j]), 0, 1) }; }
  let last = performance.now(), simJ = 0, regiY = scrollY, aktP = -1;
  const sm = { x: null, y: 0, s: 1 };
  function kor(now) {
    requestAnimationFrame(kor); const dt = Math.min(.05, (now - last) / 1000); last = now; U.ido.value += csokkentett ? 0 : dt;
    const t = tomor.getBoundingClientRect(), takar = t.top <= 0 && t.bottom >= H; gy.classList.toggle('takar', t.top < H * .5 || valt >= 0);
    const y = scrollY; $('.fej').classList.toggle('fel', y > regiY && y > H * .5 || (y === regiY && $('.fej').classList.contains('fel'))); regiY = y;
    if (takar && valt < 0) { gy.style.setProperty('--tinta', F); return; }
    nyit = Math.max(0, nyit - dt / 2.4); kez = csokkentett ? +(valt >= 0) : damp(kez, valt >= 0 ? 1 : 0, 5, dt);

    const { j, f } = allapot(), a = K[j], b = K[j + 1];
    // egyenletes, simított haladás, hogy a görgő lépcsői ne látszódjanak
    simJ = Math.abs(simJ - (j + f)) > 1.6 || csokkentett ? j + f : damp(simJ, j + f, 9, dt);
    let J = clamp(Math.floor(simJ), 0, K.length - 2), ff = simJ - J, kA = K[J], kB = K[J + 1], m = sstep(.2, .8, ff); if (m > 0 && m < 1) m = clamp((ff - .2) / .6, 0, 1);
    const h0 = hely(J), h1 = hely(J + 1), q = sstep(.15, .85, ff); let hx = h0.x + (h1.x - h0.x) * q, hy = h0.y + (h1.y - h0.y) * q, hs = h0.s + (h1.s - h0.s) * q;
    A.set(J < 1 ? SOR[0].b : kA < N ? SOR[kA].b : '#2C3722'); Bc.set(kB < N ? SOR[kB].b : '#2C3722'); A.lerp(Bc, sstep(.38, .62, ff));
    let tin = ff < .5 ? (SOR[kA]?.t ?? V) : (SOR[kB]?.t ?? V), latott = ff < .5 ? kA : kB;
    if (kA === kB) m = 0;
    let valo = kA === kB ? 1 : ff < .5 ? 1 - sstep(.1, .2, ff) : sstep(.8, .9, ff);
    if (valt >= 0) {
      kA = kB = latott = kezK; m = 0; valo = 1; A.set(SOR[kezK].b); tin = SOR[kezK].t;
      if (lepes) { lepes.t += dt / (csokkentett ? .1 : 1.5); const T = Math.min(1, lepes.t); kA = lepes.a; kB = lepes.b; m = clamp((T - .12) / .76, 0, 1); valo = T < .5 ? 1 - sstep(0, .12, T) : sstep(.88, 1, T); latott = T < .5 ? kA : kB; if (T >= 1) { lepes = null; kA = kB; m = 0; valo = 1; } }
    }
    valo *= 1 - sstep(0, .25, nyit);
    if (latott === N) valo = 0;
    bg.lerp(A, 1 - Math.exp(-9 * dt)); const css = '#' + bg.getHexString(); gy.style.setProperty('--hatter', css); gy.style.setProperty('--tinta', t.top < 50 && t.bottom > 50 ? F : tin);
    parBe(kA, kB); U.mixT.value = m; U.valo.value = valo; U.szor.value = ease(nyit); U.laza.value = valt >= 0 ? damp(U.laza.value, 0, 8, dt) : 1 - sstep(.05, .7, simJ);
    mu.forEach((g, i) => g.setOpacity(i === latott ? valo : 0));

    // kézben: középre, nagyobbra
    const u = latott < N ? mu[latott].userData : null;
    if (kez > .001 && u) { const pw = mobil ? 0 : Math.min(430, W * .37) / W * lathW, e = ease(clamp(kez, 0, 1)), s = (mobil ? Math.min(lathH * .36 / u.H, lathW * .76 / u.W) : Math.min(lathH * .7 / u.H, (lathW - pw) * .8 / u.W)) * sp.zoom;
      hx += (-pw / 2 + sp.ox * .01 * hs - hx) * e; hy += ((mobil ? lathH * .24 : lathH * .02) + sp.oy * .01 * hs - hy) * e; hs += (s - hs) * e; }
    if (valt < 0 && !huz && Math.abs(sp.vy) < .004) { sp.pihen = (sp.pihen || 0) - dt; if (sp.pihen <= 0) { const c = Math.round(sp.ty / 6.28319) * 6.28319; sp.ty = damp(sp.ty, c, 2, dt); } }
    sp.update(dt); eg.sx = damp(eg.sx, eg.x, 4, dt); eg.sy = damp(eg.sy, eg.y, 4, dt);
    G.position.set(hx, hy, 0); G.scale.setScalar(hs); const le = csokkentett ? 0 : 1 - kez;
    G.rotation.set(sp.rx - clamp(eg.sy, -1, 1) * .1 * le, sp.ry + clamp(eg.sx, -1, 1) * .2 * le + (latott === N ? 0 : Math.sin(Math.PI * m) * .5 * le), 0); G.updateMatrixWorld();
    const z = u ? u.z : 0; von.position.z = z + .012;
    fenyIrany.value.set(clamp(eg.sx, -1, 1) * 1.1, clamp(eg.sy, -1, 1) * 1.1 + .25, .55); U.L.value.copy(fenyIrany.value);
    // az egér alatt felpöndörödnek a vonások
    nor.set(0, 0, 1).applyQuaternion(G.quaternion); sik.setFromNormalAndCoplanarPoint(nor, G.position); ray.setFromCamera(v2.set(eg.x, eg.y), cam);
    const el = ray.ray.intersectPlane(sik, pt) && nor.z > .3 && !huz && !csokkentett ? eg.be * (1 - kez) : 0; if (el) { pt.applyMatrix4(inv.copy(G.matrixWorld).invert()); U.eg.value.x = damp(U.eg.value.x, pt.x, 12, dt); U.eg.value.y = damp(U.eg.value.y, pt.y, 12, dt); } U.eg.value.z = damp(U.eg.value.z, el, 6, dt);

    szekc.forEach((s, i) => { const d = Math.abs(simJ - i); if (d < 1.5) s.firstElementChild.style.opacity = i === N + 1 ? 1 : 1 - sstep(.24, .44, d); });
    if (latott !== aktP || simJ < .5) { aktP = simJ < .5 ? -1 : latott; [...pal.children].forEach((x, i) => i === aktP ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current')); }
    r.render(S, cam);
  }
  requestAnimationFrame(kor);
}
