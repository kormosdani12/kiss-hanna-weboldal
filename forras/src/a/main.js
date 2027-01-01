import * as THREE from 'three';
import './style.css';
import { MUVEK, MUVESZ, logo, portre, munka, loadImg, fontsReady, csokkentett, clamp, ease, damp } from '../shared/assets.js';
import { gestures, Spin } from '../shared/pointer.js';
import { createPainting, addLights, fenyIrany } from '../shared/painting.js';
import { viewerPanel } from '../shared/viewer.js';
import { initPlate } from '../shared/plate.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
document.documentElement.style.setProperty('--logo', `url("${new URL(logo, document.baseURI).href}")`);
$('[data-kep=munka]').src = munka; $('[data-kep=portre]').src = portre; $('#ev').textContent = new Date().getFullYear();
$$('[data-ig]').forEach(a => { a.href = MUVESZ.instagram; a.target = '_blank'; a.rel = 'noopener'; });

/* ---------- Falszín: a terem és az egész oldal átveszi ---------- */
const FALAK = [['Nyers vászon', '#EFE4CB', '#201C15'], ['Okker', '#C39D60', '#201C15'], ['Vasoxid', '#9C4528', '#FBF3E2'], ['Földzöld', '#5C6B40', '#FBF6EA'], ['Mélyzöld', '#313D26', '#F2EAD6'], ['Elefántcsontfekete', '#20221B', '#F2EAD6']];
const falCel = new THREE.Color(FALAK[0][1]), tintaCel = new THREE.Color(FALAK[0][2]);
const sor = $('.falszin__sor');
sor.innerHTML = FALAK.map(([n, c], i) => `<button role="radio" aria-checked="${!i}" tabindex="${i ? -1 : 0}" aria-label="${n}" title="${n}" style="--c:${c}"></button>`).join('');
function falszin(i) {
  const [, c, t] = FALAK[i]; falCel.set(c); tintaCel.set(t);
  document.documentElement.style.setProperty('--fal', c); document.documentElement.style.setProperty('--tinta', t);
  [...sor.children].forEach((b, k) => { b.setAttribute('aria-checked', k === i); b.tabIndex = k === i ? 0 : -1; });
}
sor.addEventListener('click', e => { const i = [...sor.children].indexOf(e.target); if (i >= 0) falszin(i); });
sor.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = ([...sor.children].indexOf(document.activeElement) + d + FALAK.length) % FALAK.length; falszin(i); sor.children[i].focus(); });

/* ---------- Lista ---------- */
const lista = $('.fal');
Promise.all(MUVEK.map(m => loadImg(m.src))).then(async kepek => {
  lista.innerHTML = MUVEK.map((m, i) => { const [a, b] = m.meret.match(/\d+/g).map(Number), w = Math.sqrt(a * b * kepek[i].width / kepek[i].height) / 10;
    return `<li data-st="${m.statusz}"><button data-i="${i}"><span class="k" style="--w:${w.toFixed(2)}"><img src="${m.src}" alt="${m.alt}" width="${kepek[i].width}" height="${kepek[i].height}"></span><strong>${m.cim}</strong><small class="${m.elkelt ? 'elk' : ''}">${m.elkelt ? 'Elkelt' : m.technika}</small></button></li>`; }).join('');
  await fontsReady();
  try { terem(kepek); } catch (e) { console.error(e); document.documentElement.classList.add('nincs3d'); }
});
$('.szuro').addEventListener('click', e => { const s = e.target.dataset.s; if (!s) return; $$('.szuro button').forEach(b => b.setAttribute('aria-pressed', b === e.target)); [...lista.children].forEach(l => l.hidden = s !== 'mind' && l.dataset.st !== s); });
initPlate($('#tanyer'), $('#tszoveg'), $$('[name=maz]'));

/* ---------- A terem ---------- */
function terem(kepek) {
  const cv = $('#vaszon'), N = MUVEK.length, R = 10, PADLO = -3.15, LEP = Math.PI * 2 / (N + 1.6);
  const szog = i => (i + 1.3) * LEP;
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); r.autoClear = false; r.setPixelRatio(Math.min(devicePixelRatio, 2));
  const S = new THREE.Scene(), K = new THREE.Scene(), cam = new THREE.PerspectiveCamera(46, 1, .1, 120), kcam = cam.clone();
  addLights(S); addLights(K);

  const sl = { value: MUVEK.map(() => new THREE.Vector4()) }, uFal = { value: falCel.clone() }, uT = { value: 0 };
  const zaj = `float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    float fb(vec2 p){return n(p)*.5+n(p*2.1)*.27+n(p*4.7)*.15+n(p*11.)*.08;}`;
  const fal = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 22, 160, 1, true), new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms: { c: uFal, sl, pad: { value: PADLO } },
    vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 c; uniform vec4 sl[${N}]; uniform float pad; varying vec3 p; ${zaj}
      void main(){ float y=p.y<pad?2.*pad-p.y:p.y; float a=atan(p.x,-p.z); float X=a*${R.toFixed(1)};
        float v=fb(vec2(X*.9,y*.9)), sz=fb(vec2(X*7.+y*2.,y*9.));
        float fe=.92+(v-.5)*.11+(sz-.5)*.05, ar=1.;
        fe*=mix(.72,1.,smoothstep(pad-.2,pad+3.4,y)); fe*=mix(1.,.86,smoothstep(2.5,5.5,y));
        for(int i=0;i<${N};i++){ float d=a-sl[i].x; d=atan(sin(d),cos(d))*${R.toFixed(1)};
          fe+=.2*exp(-d*d/5.5-(y-.9)*(y-.9)/9.);
          vec2 q=abs(vec2(d-.1,y-.2+.26))-sl[i].yz+.12; float s=length(max(q,0.))+min(max(q.x,q.y),0.);
          ar*=1.-.5*sl[i].w*(1.-smoothstep(-.12,.62,s));
          vec2 q2=abs(vec2(d,y-.2))-sl[i].yz; float s2=length(max(q2,0.)); ar*=1.-.3*sl[i].w*exp(-s2*9.);
          fe+=.05*(1.-sl[i].w)*(1.-smoothstep(-.02,.03,max(q2.x,q2.y)));
        }
        vec2 tt=vec2(a*${R.toFixed(1)},y); fe+=.12*exp(-tt.x*tt.x/9.-(y-.6)*(y-.6)/10.);
        float lab=smoothstep(pad+.34,pad+.31,y); vec3 o=c*fe*ar; o=mix(o,c*.8*fe,lab*.5); o*=1.-.55*smoothstep(.05,.0,abs(y-pad-.33));
        gl_FragColor=vec4(o,1.);
        #include <colorspace_fragment>
      }` })); S.add(fal);
  const padlo = new THREE.Mesh(new THREE.CircleGeometry(R + .02, 128), new THREE.ShaderMaterial({ transparent: true, uniforms: { c: uFal },
    vertexShader: 'varying vec2 q; void main(){ q=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 c; varying vec2 q; ${zaj}
      void main(){ vec2 u=q/vec2(.92,1.); float id=floor(u.x); float y=u.y+h(vec2(id,3.))*7.; float b=floor(y/4.6); float t=h(vec2(id,b));
        float e=min(min(fract(u.x),1.-fract(u.x))*.92, min(fract(y/4.6),1.-fract(y/4.6))*4.6);
        float er=fb(vec2(u.x*6.+t*20.,y*.5))+.35*fb(vec2(u.x*26.,y*1.6+t*9.));
        vec3 o=mix(vec3(.40,.25,.125),vec3(.60,.42,.235),er*.75)*(.84+.26*t); o*=.55+.45*smoothstep(0.,.022,e);
        float L=length(q); o*=.72+.5*exp(-L*L/46.); o*=1.-.45*smoothstep(${(R - 1.3).toFixed(1)},${R.toFixed(1)},L);
        o=mix(o,o*(c+.3),.12)*1.12;
        gl_FragColor=vec4(o,mix(.96,.8,smoothstep(3.,${R.toFixed(1)},L)));
        #include <colorspace_fragment>
      }` })); padlo.rotation.x = -Math.PI / 2; padlo.position.y = PADLO; padlo.renderOrder = 2; S.add(padlo);
  const menny = new THREE.Mesh(new THREE.CircleGeometry(R, 96), new THREE.ShaderMaterial({ uniforms: { c: uFal }, vertexShader: 'varying vec2 q; void main(){ q=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 c; varying vec2 q; void main(){ float L=length(q); vec3 o=mix(c,vec3(1.,.97,.9),.35)*(.62+.3*exp(-L*L/30.)); o=mix(vec3(1.,.985,.94),o,smoothstep(3.9,4.,L)); gl_FragColor=vec4(o,1.);
        #include <colorspace_fragment>
      }` })); menny.rotation.x = Math.PI / 2; menny.position.y = 5.6; S.add(menny);

  /* Falfelirat: a cím a falra van festve */
  const fc = document.createElement('canvas'); fc.width = 2048; fc.height = 1536; const fg = fc.getContext('2d'); fg.fillStyle = '#fff';
  fg.font = '500 430px "Ibarra Real Nova"'; fg.letterSpacing = '-10px'; fg.fillText('A fal,', 30, 400); fg.fillText('ami rólad', 30, 780); fg.fillText('szól.', 30, 1160);
  fg.letterSpacing = '0px'; fg.font = '400 76px "Work Sans"'; fg.fillText('Kiss Hanna eredeti, kézzel festett képei.', 48, 1330); fg.fillText('Fordulj körbe, és vedd le, amelyik tetszik.', 48, 1434);
  const ft = new THREE.CanvasTexture(fc); ft.anisotropy = 8; const iv = .535, feMag = iv * R * .75;
  const felirat = new THREE.Mesh(new THREE.CylinderGeometry(R - .03, R - .03, feMag, 48, 1, true, Math.PI - iv / 2, iv), new THREE.ShaderMaterial({ transparent: true, side: THREE.BackSide, uniforms: { t: { value: ft }, c: { value: tintaCel.clone() } },
    vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D t; uniform vec3 c; varying vec2 u; void main(){ gl_FragColor=vec4(c,texture2D(t,vec2(1.-u.x,u.y)).a*.95);
        #include <colorspace_fragment>
      }` })); felirat.position.y = .35; S.add(felirat);

  /* Festmények a falon */
  const kep = MUVEK.map((m, i) => {
    const g = createPainting(m, kepek[i], r), a = szog(i), { W, H } = g.userData, rr = R - .16 - (W * W / 8 / R);
    const hely = new THREE.Object3D(); hely.position.set(Math.sin(a) * rr, .2, -Math.cos(a) * rr); hely.rotation.y = -a; hely.updateMatrixWorld(); S.add(hely); hely.add(g); g.userData.hely = hely; g.userData.i = i;
    sl.value[i].set(a, W / 2, H / 2, 1);
    const kc = document.createElement('canvas'); kc.width = 20; kc.height = 20; const kx = kc.getContext('2d'); kx.filter = 'blur(1.5px)'; kx.drawImage(kepek[i], 2, 2, 16, 16); const kt = new THREE.CanvasTexture(kc); kt.colorSpace = THREE.SRGBColorSpace;
    const tk = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.2, H * 1.2), new THREE.MeshBasicMaterial({ map: kt, transparent: true, opacity: .8 })); tk.scale.y = -1; tk.material.side = THREE.DoubleSide; tk.position.y = 2 * (PADLO - .2); hely.add(tk); g.userData.tukor = tk;
    const szeg = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .16, 10), new THREE.MeshStandardMaterial({ color: '#7a7466', metalness: .7, roughness: .4 })); szeg.rotation.x = Math.PI / 2; szeg.position.set(0, H * .33, -.04); hely.add(szeg);
    // falcímke, elkelt képnél piros ponttal
    const c = document.createElement('canvas'); c.width = 440; c.height = 200; const x = c.getContext('2d'); x.fillStyle = '#FBF6EA'; x.fillRect(0, 0, 440, 200); x.fillStyle = '#201C15'; x.font = '500 52px "Ibarra Real Nova"'; x.fillText(m.cim, 26, 76, 390); x.font = '400 32px "Work Sans"'; x.fillText(m.technika, 26, 124, 390); x.fillText(m.elkelt ? '      Elkelt' : m.meret, 26, 168); if (m.elkelt) { x.fillStyle = '#C2371F'; x.beginPath(); x.arc(40, 157, 13, 0, 7); x.fill(); }
    const ct = new THREE.CanvasTexture(c); ct.colorSpace = THREE.SRGBColorSpace; ct.anisotropy = 8; const ca = a + (W / 2 + .62) / R * 1.02; const cm = new THREE.Mesh(new THREE.PlaneGeometry(.88, .4), new THREE.MeshBasicMaterial({ map: ct, color: '#f2ece0' })); cm.position.set(Math.sin(ca) * (R - .05), .2 - H / 2 + .2, -Math.cos(ca) * (R - .05)); cm.rotation.y = -ca; S.add(cm);
    return g;
  });

  /* Sötétítés a kézbe vett kép mögött */
  const sotet = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: '#15130d', transparent: true, opacity: 0, depthTest: false, depthWrite: false })); sotet.position.z = -60; sotet.renderOrder = -1;
  const D = new THREE.Scene(); D.add(sotet);

  /* ---------- Állapot ---------- */
  let W = 1, H = 1, mobil = false, otthon = 0;
  let th = 0, cel = 0, vel = 0, pit = 0, pitC = 0, huz = false, kezd = csokkentett ? 1 : 0, akt = -2, erint = 0;
  let fogott = null, ki = []; const sp = new Spin(), eg = { x: 0, y: 0, sx: 0, sy: 0 };
  const TAU = Math.PI * 2, norm = a => Math.atan2(Math.sin(a), Math.cos(a));
  const pontok = () => [otthon, ...MUVEK.map((_, i) => szog(i))];
  const legk = a => { let b = 0, d = 9; pontok().forEach((p, i) => { const e = Math.abs(norm(p - a)); if (e < d) { d = e; b = i; } }); return b; };
  const menj = k => { const p = pontok()[(k + N + 1) % (N + 1)]; cel = cel + norm(p - cel); vel = 0; };
  function meret() { W = cv.clientWidth; H = cv.clientHeight; r.setSize(W, H, false); const a = W / H; mobil = innerWidth <= 900;
    const regi = otthon; otthon = a > 1.15 ? .3 : 0; if (Math.abs(norm(cel - regi)) < .01) cel = th = otthon;
    for (const c of [cam, kcam]) { c.aspect = a; c.fov = clamp(THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(a > 1.15 ? 37 : 16.4)) / a)), 42, 66); c.updateProjectionMatrix(); } }
  new ResizeObserver(meret).observe(cv); meret();

  /* ---------- Alaprajz ---------- */
  const rajz = $('.rajz'); rajz.innerHTML = `<circle class="kor" r="46"/><path class="latas"/>` + MUVEK.map((m, i) => { const d = szog(i) * 180 / Math.PI; return `<g data-i="${i}" transform="rotate(${d})"><title>${m.cim}</title><rect x="-13" y="-58" width="26" height="26" fill="transparent"/><rect class="kep" x="-8" y="-48" width="16" height="5"/>${m.elkelt ? '<circle class="pont" cy="-37" r="2.6"/>' : ''}</g>`; }).join('');
  rajz.addEventListener('click', e => { const g = e.target.closest('[data-i]'); if (g) menj(+g.dataset.i + 1); });
  $('.alaprajz').addEventListener('click', e => { const l = e.target.closest('[data-l]')?.dataset.l; if (l) menj(legk(cel) + +l); });
  const ter = $('.felirat__ter');
  function kiir(k) { akt = k; $$('.rajz g').forEach((g, i) => g.classList.toggle('akt', i === k - 1));
    if (!k) { ter.innerHTML = `<button class="gomb" data-n>Körbenézek</button>`; return; } const m = MUVEK[k - 1];
    ter.innerHTML = `<h2>${m.cim}</h2><p class="${m.elkelt ? 'elk' : ''}">${m.elkelt ? 'Elkelt' : `${m.technika}, ${m.meret}`}</p><button class="gomb" data-v>Leveszem a falról</button>`; }
  ter.addEventListener('click', e => { if (e.target.dataset.n !== undefined) menj(1); if (e.target.dataset.v !== undefined) vedd(akt - 1); });

  /* ---------- Levétel a falról ---------- */
  const lap = viewerPanel({ closeLabel: 'Visszateszem a falra', close: () => vissza(), flip: () => sp.flip(), in: () => sp.zoomBy(1.35), out: () => sp.zoomBy(1 / 1.35), turn: d => { sp.ty += d * .5; }, prev: () => csere(-1), next: () => csere(1) });
  function vedd(i) {
    const g = kep[i]; if (fogott === g) return; if (fogott) vissza(true);
    ki = ki.filter(k => k.g !== g); g.removeFromParent(); K.add(g); sp.reset(true); fogott = g; g.userData.t = 0; lap.show(MUVEK[i]); document.documentElement.classList.add('kezben'); cv.style.touchAction = 'none'; menj(i + 1);
  }
  function vissza(csere) { const g = fogott; if (!g) return; sp.reset(); ki.push({ g, t: 1, ry: sp.ry, rx: sp.rx, z: sp.zoom }); fogott = null; if (!csere) { lap.hide(); document.documentElement.classList.remove('kezben'); cv.style.touchAction = ''; } }
  function csere(d) { const i = (fogott.userData.i + d + N) % N; vedd(i); }
  lista.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i; menj(i + 1); $('#terem').scrollIntoView(); setTimeout(() => vedd(i), csokkentett ? 0 : 750); });

  /* ---------- Bemenet ---------- */
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  const talal = e => { const b = cv.getBoundingClientRect(); v2.set((e.clientX - b.left) / W * 2 - 1, 1 - (e.clientY - b.top) / H * 2); ray.setFromCamera(v2, cam); const h = ray.intersectObjects(kep.filter(k => k.parent !== K), true)[0]; let o = h?.object; while (o && o.userData.i === undefined) o = o.parent; return o ? o.userData.i : -1; };
  gestures(cv, {
    start() { erint = performance.now(); cv.classList.add('huz'); if (fogott) return sp.start(); huz = true; vel = 0; cel = th; },
    move(dx, dy) { if (fogott) return sp.move(dx, dy); const k = THREE.MathUtils.degToRad(cam.fov) / H * 1.25; cel -= dx * k; vel = -dx * k; pitC = clamp(pitC + dy * k * .6, -.13, .2); },
    end() { cv.classList.remove('huz'); if (fogott) return sp.end(); if (!huz) return; huz = false; menj(legk(cel + clamp(vel * 9, -LEP * .6, LEP * .6))); pitC = 0; },
    tap(e) { if (fogott) return; const i = talal(e); if (i >= 0) vedd(i); },
    hover(e) { eg.x = e.clientX / innerWidth * 2 - 1; eg.y = e.clientY / innerHeight * 2 - 1; if (!fogott && e.pointerType === 'mouse' && !huz) cv.classList.toggle('rajta', talal(e) >= 0); },
    pinch(f) { if (fogott) sp.zoomBy(f); },
  });
  let kw = 0; cv.addEventListener('wheel', e => { if (fogott) { e.preventDefault(); sp.zoomBy(Math.exp(-e.deltaY * .0013)); } else if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); cel += e.deltaX * .0016; clearTimeout(kw); kw = setTimeout(() => menj(legk(cel)), 160); } }, { passive: false });
  cv.addEventListener('keydown', e => { if (fogott) return; if (e.key === 'ArrowRight') menj(legk(cel) + 1); else if (e.key === 'ArrowLeft') menj(legk(cel) - 1); else if (e.key === 'Enter' && akt > 0) vedd(akt - 1); else return; e.preventDefault(); });

  /* ---------- Rajzolás ---------- */
  const m4 = new THREE.Matrix4(), pA = new THREE.Vector3(), qA = new THREE.Quaternion(), sA = new THREE.Vector3(), pB = new THREE.Vector3(), qB = new THREE.Quaternion(), eu = new THREE.Euler();
  function tart(g, t, s) { // a falhelyzet és a kézben tartott helyzet között
    const u = g.userData, f = Math.tan(THREE.MathUtils.degToRad(kcam.fov / 2)), a = W / H;
    const lapSz = mobil ? 0 : Math.min(400, innerWidth * .36) / W, szabW = 1 - lapSz, szabH = mobil ? .36 : .68;
    const d = Math.max(u.H / (2 * f * szabH), u.W / (2 * f * a * (szabW - (mobil ? .2 : .1)))), cy = mobil ? f * d * .46 : f * d * .05, cx = -f * a * d * lapSz;
    m4.copy(cam.matrixWorld).invert().multiply(u.hely.matrixWorld).decompose(pA, qA, sA);
    pB.set(cx + s.ox * .01 * s.zoom, cy + s.oy * .01 * s.zoom, -d / s.zoom); if (s.zoom > 1) { pB.x = cx / s.zoom + s.ox * .01; pB.y = cy / s.zoom + s.oy * .01; }
    qB.setFromEuler(eu.set(s.rx, s.ry, 0)); const e = ease(t);
    g.position.lerpVectors(pA, pB, e); g.position.z += Math.sin(e * Math.PI) * .8; g.quaternion.slerpQuaternions(qA, qB, e);
  }
  const feL = new THREE.Vector3(); let last = performance.now(), lat = true;
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !lat) { lat = true; last = performance.now(); requestAnimationFrame(kor); } lat = e.isIntersecting; }).observe(cv);
  const indul = csokkentett ? 0 : 1.15;
  function kor(now) {
    if (!lat) return; requestAnimationFrame(kor); const dt = Math.min(.05, (now - last) / 1000); last = now; uT.value += dt;
    kezd = Math.min(1, kezd + dt / 2.6); const be = (1 - ease(kezd)) * indul;
    th = huz ? damp(th, cel, 22, dt) : damp(th, cel, 4.2, dt); pit = damp(pit, pitC, 7, dt); eg.sx = damp(eg.sx, eg.x, 3, dt); eg.sy = damp(eg.sy, eg.y, 3, dt);
    const px = csokkentett ? 0 : eg.sx; cam.position.set(Math.cos(th) * px * .35, csokkentett ? 0 : -eg.sy * .15, Math.sin(th) * px * .35); cam.rotation.set(pit - (mobil ? .09 : .035), -(th - be), 0, 'YXZ'); cam.updateMatrixWorld();
    uFal.value.lerp(falCel, 1 - Math.exp(-4 * dt)); felirat.material.uniforms.c.value.lerp(tintaCel, 1 - Math.exp(-4 * dt));
    feL.set(eg.sx * 1.1, -eg.sy * 1.1 + .25, .55); fenyIrany.value.copy(feL);
    const k = legk(th); if (k !== akt && !(huz && Math.abs(vel) > .05)) kiir(k);
    const f = clamp(THREE.MathUtils.degToRad(cam.fov / 2) * Math.min(1.9, W / H), .2, .8), q = a => `${Math.sin(a) * 40} ${-Math.cos(a) * 40}`; rajz.querySelector('.latas').setAttribute('d', `M0 0L${q(th - be - f)}A40 40 0 0 1 ${q(th - be + f)}Z`);
    if (fogott) { sp.update(dt); const u = fogott.userData; u.t = csokkentett ? 1 : Math.min(1, u.t + dt / 1.15); tart(fogott, u.t, sp); }
    ki = ki.filter(o => { o.t = csokkentett ? 0 : o.t - dt / .95; if (o.t <= 0) { o.g.removeFromParent(); o.g.position.set(0, 0, 0); o.g.quaternion.identity(); o.g.userData.hely.add(o.g); return false; } tart(o.g, o.t, { ry: o.ry, rx: o.rx, zoom: o.z, ox: 0, oy: 0 }); return true; });
    kep.forEach((g, i) => { const b = g.parent !== K ? 1 : g === fogott ? 0 : 1 - ease(ki.find(o => o.g === g)?.t ?? 1); sl.value[i].w = damp(sl.value[i].w, b, 9, dt); g.userData.tukor.material.opacity = .8 * sl.value[i].w; });
    sotet.material.opacity = damp(sotet.material.opacity, fogott ? .84 : 0, 5, dt);
    r.clear(); r.render(S, cam); if (sotet.material.opacity > .004) r.render(D, kcam); if (K.children.length > 3) { r.clearDepth(); r.render(K, kcam); }
  }
  requestAnimationFrame(kor);
}
