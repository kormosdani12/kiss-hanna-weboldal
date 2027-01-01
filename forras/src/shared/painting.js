import * as THREE from 'three';
/* Egy festmény valódi tárgyként: vászon feszítőkerettel, vagy papír paszpartuval és fakerettel.
   Mindkettőnek van oldala és hátlapja, ezért körbeforgatható. 1 egység = 10 cm. */
export const fenyIrany = { value: new THREE.Vector3(-.5, .6, .8) };

const artMat = tex => new THREE.ShaderMaterial({
  uniforms: { map: { value: tex }, uL: fenyIrany, uO: { value: 1 }, px: { value: new THREE.Vector2(1 / tex.image.width, 1 / tex.image.height) } },
  vertexShader: `varying vec2 vUv; varying vec3 vN; void main(){ vUv=uv; vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform sampler2D map; uniform vec3 uL; uniform vec2 px; uniform float uO; varying vec2 vUv; varying vec3 vN;
    float l(vec2 o){ return dot(texture2D(map,vUv+o*px*1.3).rgb,vec3(.33)); }
    void main(){ vec3 c=texture2D(map,vUv).rgb;
      vec2 g=vec2(l(vec2(-1,0))-l(vec2(1,0)), l(vec2(0,-1))-l(vec2(0,1)));
      vec3 L=normalize(uL); float relief=dot(g,L.xy);
      float f=.6+.4*clamp(abs(vN.z)*1.2,0.,1.);
      float spec=pow(clamp(dot(normalize(vN+vec3(g*3.,0.)),normalize(L+vec3(0,0,1))),0.,1.),40.)-pow(clamp(dot(normalize(vN),normalize(L+vec3(0,0,1))),0.,1.),40.);
      c=c*f*(1.06+relief*1.5)+max(spec,0.)*.16;
      gl_FragColor=vec4(c,uO);
      #include <colorspace_fragment>
    }`,
});
export function ringShape(W, H, w, h) {
  const s = new THREE.Shape([[-W, -H], [W, -H], [W, H], [-W, H]].map(a => new THREE.Vector2(a[0] / 2, a[1] / 2)));
  s.holes.push(new THREE.Path([[-w, -h], [-w, h], [w, h], [w, -h]].map(a => new THREE.Vector2(a[0] / 2, a[1] / 2))));
  return s;
}
function backTexture(p, w, h) {
  const c = document.createElement('canvas'), S = 200; c.width = w * S; c.height = h * S; const g = c.getContext('2d');
  g.fillStyle = p.vaszon ? '#CDB98F' : '#B58F5E'; g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 5200; i++) {
    g.fillStyle = `rgba(${Math.random() < .5 ? '60,42,18' : '255,240,205'},${Math.random() * .09})`;
    const x = Math.random() * c.width, y = Math.random() * c.height;
    Math.random() < .5 ? g.fillRect(x, y, 30 + Math.random() * 90, 1.3) : g.fillRect(x, y, 1.3, 30 + Math.random() * 90);
  }
  g.save(); g.translate(c.width * .5, c.height * (p.vaszon ? .27 : .46)); g.rotate(-.035); g.fillStyle = '#2b2015'; g.textAlign = 'center';
  let fs = 74; g.font = `600 ${fs}px Caveat`; const m = g.measureText(p.cim).width; if (m > c.width * .74) fs *= c.width * .74 / m;
  g.font = `600 ${fs}px Caveat`; g.fillText(p.cim, 0, 0);
  g.font = '500 40px Caveat'; g.fillText(p.technika, 0, 56); g.fillText(p.meret, 0, 102); g.fillText('Kiss Hanna', c.width * .1, p.vaszon ? c.height * .4 : 168);
  g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const KERET = { 'kh-01': '#5A3B22', 'kh-02': '#C9AE80', 'kh-03': '#6B5638', 'kh-05': '#2A2A22', 'kh-07': '#8A5A34' };

export function createPainting(p, img, renderer) {
  const tex = new THREE.Texture(img); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy(); tex.needsUpdate = true;
  const [a, b] = p.meret.match(/\d+/g).map(Number), s = Math.sqrt(a * b) / 10, r = Math.sqrt(img.width / img.height), w = s * r, h = s / r;
  const G = new THREE.Group(), mats = [];
  const std = o => { const m = new THREE.MeshStandardMaterial({ roughness: .8, ...o }); mats.push(m); return m; };
  const add = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); G.add(m); return m; };
  const art = artMat(tex); mats.push(art);
  const back = std({ map: backTexture(p, w, h), roughness: .95 });
  let W = w, H = h, z;
  if (p.vaszon) {
    const d = .24, e = .03, side = std({ color: '#EDE3CC' }), fa = std({ color: '#C39B62' }); z = d / 2;
    add(new THREE.PlaneGeometry(w, h), art, 0, 0, z);
    const hat = add(new THREE.PlaneGeometry(w, h), back, 0, 0, z - .03); hat.rotation.y = Math.PI;
    for (const k of [-1, 1]) {
      add(new THREE.BoxGeometry(e, h, d), side, k * (w - e) / 2, 0, -.001); add(new THREE.BoxGeometry(w, e, d), side, 0, k * (h - e) / 2, -.001);
      add(new THREE.BoxGeometry(.3, h - .07, .13), fa, k * (w / 2 - .19), 0, -.04); add(new THREE.BoxGeometry(w - .62, .3, .125), fa, 0, k * (h / 2 - .19), -.04);
    }
    add(new THREE.BoxGeometry(w - .62, .24, .09), fa, 0, 0, -.03);
  } else {
    const m = .36, f = .17; W = w + 2 * (m + f); H = h + 2 * (m + f); z = .05;
    add(new THREE.PlaneGeometry(w, h), art, 0, 0, z);
    add(new THREE.ExtrudeGeometry(ringShape(w + 2 * m + .1, h + 2 * m + .1, w - .03, h - .03), { depth: .025, bevelEnabled: false }), std({ color: '#F8F2E4', roughness: 1 }), 0, 0, z + .005);
    add(new THREE.ExtrudeGeometry(ringShape(W - .04, H - .04, w + 2 * m, h + 2 * m), { depth: .2, bevelThickness: .02, bevelSize: .02, bevelSegments: 2 }), std({ color: KERET[p.id] || '#5A3B22', roughness: .5 }), 0, 0, -.06);
    const hat = add(new THREE.PlaneGeometry(W - .2, H - .2), back, 0, 0, -.045); hat.rotation.y = Math.PI;
    const drot = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-W * .38, H * .3, -.07), new THREE.Vector3(0, H * .36, -.12), new THREE.Vector3(W * .38, H * .3, -.07));
    add(new THREE.TubeGeometry(drot, 20, .012, 5), std({ color: '#8d8878', metalness: .6, roughness: .4 }));
  }
  G.userData = { p, w, h, W, H, z, mats };
  G.setOpacity = o => { G.visible = o > .004; for (const m of mats) { const tr = o < .995; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } if (m.uniforms) m.uniforms.uO.value = o; else m.opacity = o; } };
  return G;
}
export function addLights(scene) {
  scene.add(new THREE.HemisphereLight('#fff8ea', '#8d7c5c', 2.1));
  const d = new THREE.DirectionalLight('#fff3dc', 1.9); d.position.set(-3, 5, 6); scene.add(d);
  const b = new THREE.DirectionalLight('#e7ecd9', .8); b.position.set(4, 2, -5); scene.add(b); return d;
}
