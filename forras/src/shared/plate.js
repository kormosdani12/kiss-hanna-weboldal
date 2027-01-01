import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { gestures, Spin } from './pointer.js';
import { csokkentett, fontsReady } from './assets.js';
/* Forgatható kerámiatányér, amelyre élőben lehet írni. */
const SZIN = { zold: ['#37432B', '#6B7A4C', '#8FA06C'], voros: ['#7E3420', '#B5502E', '#D08A5E'], okker: ['#6E5228', '#9C7A45', '#CDA65F'] };
export function initPlate(canvas, input, radios) {
  let r; try { r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { return; }
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 50); cam.position.z = 9.4;
  const pm = new THREE.PMREMGenerator(r); sc.environment = pm.fromScene(new RoomEnvironment(), .04).texture; sc.environmentIntensity = .34;
  const key = new THREE.DirectionalLight('#fff1d8', 1.15); key.position.set(-4, 5, 6); sc.add(key);
  const c = document.createElement('canvas'); c.width = c.height = 1400; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  let szin = radios.find(e => e.checked)?.value || 'zold';
  function draw() {
    let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const C = SZIN[szin], M = 700; g.fillStyle = '#F8F1E0'; g.fillRect(0, 0, 1400, 1400);
    for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(120,90,50,${R() * .16})`; g.beginPath(); g.arc(R() * 1400, R() * 1400, R() * 2.2, 0, 7); g.fill(); }
    g.lineCap = 'round';
    for (let k = 0; k < 3; k++) { g.strokeStyle = C[0]; g.globalAlpha = .55; g.lineWidth = 5 + R() * 5; g.beginPath(); g.arc(M + R() * 4, M + R() * 4, 672 + k * 4, R() * 6, R() * 6 + 5); g.stroke(); }
    g.globalAlpha = 1;
    for (let i = 0; i < 46; i++) { // levélkoszorú a peremen
      const a = i / 46 * Math.PI * 2; g.save(); g.translate(M + Math.cos(a) * 574, M + Math.sin(a) * 574); g.rotate(a + Math.PI / 2 + (i % 2 ? .75 : -.75) + (R() - .5) * .3);
      g.globalAlpha = .88; g.fillStyle = C[i % 3]; const L = 62 + R() * 26, B = 15 + R() * 8;
      g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(0, -B * 1.6, L, 0); g.quadraticCurveTo(0, B * 1.3, -L, 0); g.fill();
      g.globalAlpha = .35; g.strokeStyle = '#F8F1E0'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-L * .7, 0); g.lineTo(L * .7, 0); g.stroke(); g.restore();
    }
    g.globalAlpha = .7; g.strokeStyle = C[1]; g.lineWidth = 7; g.beginPath(); g.arc(M, M, 468, .2, 6.4); g.stroke(); g.globalAlpha = 1;
    const words = (input.value.trim() || input.placeholder).split(/\s+/); let fs = 190, lines;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = C[0];
    for (;; fs -= 8) {
      g.font = `600 ${fs}px Caveat`; lines = ['']; for (const w of words) { const t = (lines.at(-1) + ' ' + w).trim(); if (g.measureText(t).width < 720 || !lines.at(-1)) lines[lines.length - 1] = t; else lines.push(w); }
      if (fs < 60 || (lines.length * fs * .9 < 560 && lines.every(l => g.measureText(l).width < 760))) break;
    }
    lines.forEach((l, i) => g.fillText(l, M, M + (i - (lines.length - 1) / 2) * fs * .9)); tex.needsUpdate = true;
  }
  const prof = [[0, 0], [1.3, 0], [1.42, .03], [1.56, .13], [1.72, .2], [2.0, .27], [2.03, .25], [2.02, .21], [1.74, .12], [1.58, .04], [1.44, -.07], [1.1, -.09], [1.08, -.15], [.98, -.15], [.96, -.09], [0, -.08]].map(a => new THREE.Vector2(...a));
  const top = prof.slice(0, 7), bot = prof.slice(6), P = new THREE.Group();
  const mk = (pts, o) => { const geo = new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(60).map(v => (v.x = Math.max(0, v.x), v)), 128); geo.rotateX(Math.PI / 2);
    const q = geo.attributes.position, u = geo.attributes.uv; for (let i = 0; i < q.count; i++) u.setXY(i, .5 + q.getX(i) / 4.1, .5 - q.getY(i) / -4.1); geo.computeVertexNormals();
    P.add(new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ roughness: .42, clearcoat: .45, clearcoatRoughness: .25, side: THREE.DoubleSide, ...o }))); };
  mk(top, { map: tex }); mk(bot, { color: '#E9DCC0' }); sc.add(P);
  const sp = new Spin(); sp.rx = sp.tx = -.25; sp.ry = -.7; sp.ty = -.3;
  gestures(canvas, { start: () => sp.start(), move: (x, y) => sp.move(x, y), end: () => sp.end() });
  input.addEventListener('input', () => { draw(); }); radios.forEach(e => e.addEventListener('change', () => { szin = e.value; draw(); }));
  let on = false, last = 0, T = 0;
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w) return; r.setSize(w, h, false); cam.aspect = w / h; cam.position.z = w < h ? 9.4 * h / w : 9.4; cam.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(canvas);
  const loop = t => { if (!on) return; requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000); last = t; T += dt; sp.update(dt);
    P.rotation.set(sp.rx - .32, sp.ry + (csokkentett ? 0 : Math.sin(T * .6) * .12), 0); r.render(sc, cam); };
  new IntersectionObserver(([e]) => { const v = e.isIntersecting; if (v && !on) { on = true; last = performance.now(); requestAnimationFrame(loop); } on = v; }).observe(canvas);
  draw(); fontsReady().then(draw);
}
