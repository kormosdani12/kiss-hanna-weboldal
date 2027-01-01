import * as THREE from 'three';
/* Festmény → ecsetvonások. Három réteg: széles alapozó, közepes, majd finom vonások ott,
   ahol a képen részlet van. Minden vonás a kép helyi irányát követi. */
export const ARANY = [.1, .3, .6];
export function elemez(img, w, h, n) {
  const c = document.createElement('canvas'), cw = 220, ch = Math.round(220 * img.height / img.width); c.width = cw; c.height = ch;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, cw, ch); const d = g.getImageData(0, 0, cw, ch).data;
  const L = new Float32Array(cw * ch); for (let i = 0; i < L.length; i++) L[i] = (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255;
  const B = new Float32Array(L.length), at = (A, x, y) => A[Math.min(ch - 1, Math.max(0, y)) * cw + Math.min(cw - 1, Math.max(0, x))];
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { let s = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) s += at(L, x + i, y + j); B[y * cw + x] = s / 25; }
  const P = new Float32Array(n * 4), S = new Float32Array(n * 2), C = new Uint8Array(n * 3); let k = 0;
  const grad = (x, y) => [at(B, x + 2, y) - at(B, x - 2, y), at(B, x, y + 2) - at(B, x, y - 2)];
  ARANY.forEach((ar, r) => {
    const m = r === 2 ? n - k : Math.round(n * ar), al = Math.sqrt(w * h / m), nx = Math.max(1, Math.round(w / al)), ny = Math.ceil(m / nx);
    for (let i = 0; i < m; i++, k++) {
      let u = ((i % nx) + Math.random()) / nx, v = (Math.floor(i / nx) + Math.random()) / ny;
      if (r === 2 && i % 5 < 3) for (let t = 0; t < 7; t++) { const uu = Math.random(), vv = Math.random(), [a, b] = grad(uu * cw | 0, vv * ch | 0); if (Math.hypot(a, b) > .03 + Math.random() * .25) { u = uu; v = vv; break; } }
      const x = Math.min(cw - 1, u * cw | 0), y = Math.min(ch - 1, v * ch | 0), [gx, gy] = grad(x, y), mag = Math.hypot(gx, gy);
      const ang = (mag > .035 ? Math.atan2(-gy, gx) + Math.PI / 2 : Math.sin(u * 5 + v * 3) * 1.1 + .4) + (Math.random() - .5) * .45;
      const o = (y * cw + x) * 4, j = (Math.random() - .5) * (r ? 10 : 20), e = [.125, .072, .034][r] * (.8 + Math.random() * .5) * Math.sqrt(26000 / n) * (r ? 1 : 1.25);
      const lum = B[y * cw + x];
      const px = e * 1.5 / w, py = e * 1.5 / h; u = Math.min(1 - px, Math.max(px, u)); v = Math.min(1 - py, Math.max(py, v));
      P.set([(u - .5) * w, (.5 - v) * h, r * .035 + Math.random() * .03 + Math.abs(lum - .5) * .05, ang], k * 4);
      S.set([e * (2.1 + Math.random() * 1.3), e * .78], k * 2); C.set([d[o] + j, d[o + 1] + j, d[o + 2] + j].map(q => Math.max(0, Math.min(255, q))), k * 3);
    }
  });
  return { P, S, C };
}
export function alairas(img, w, n, szin) {
  const c = document.createElement('canvas'), cw = img.width, ch = img.height; c.width = cw; c.height = ch; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, cw, ch).data, T = []; for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (d[(y * cw + x) * 4 + 3] > 120) T.push([x, y]);
  const A = (x, y) => x < 0 || y < 0 || x >= cw || y >= ch ? 0 : d[((y | 0) * cw + (x | 0)) * 4 + 3], s = w / cw;
  const P = new Float32Array(n * 4), S = new Float32Array(n * 2), C = new Uint8Array(n * 3), sz = new THREE.Color(szin);
  for (let i = 0; i < n; i++) { const [x, y] = T[Math.random() * T.length | 0]; let b = 0, bs = -1; for (let a = 0; a < 8; a++) { const q = a / 8 * Math.PI; let v = 0; for (const t of [3, 6, 9]) v += A(x + Math.cos(q) * t, y - Math.sin(q) * t) + A(x - Math.cos(q) * t, y + Math.sin(q) * t); if (v > bs) { bs = v; b = q; } }
    const e = 0.021 * (.7 + Math.random() * .7), f = .82 + Math.random() * .18, sg = [sz.r, sz.g, sz.b].map(v => 255 * Math.pow(v, 1 / 2.2) * f);
    P.set([(x - cw / 2) * s, (ch / 2 - y) * s, Math.random() * .08, b], i * 4); S.set([e * 2.1, e], i * 2); C.set(sg, i * 3); }
  return { P, S, C };
}
export function vonasok(n) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n;
  const at = (nev, k, T = Float32Array, norm = false) => { const a = new THREE.InstancedBufferAttribute(new T(n * k), k, norm); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(nev, a); };
  for (const q of ['0', '1']) { at('p' + q, 4); at('s' + q, 2); at('c' + q, 3, Uint8Array, true); }
  at('rn', 4); g.attributes.rn.array.forEach((_, i, a) => a[i] = Math.random());
  const U = { mixT: { value: 0 }, szor: { value: 1 }, valo: { value: 0 }, ido: { value: 0 }, eg: { value: new THREE.Vector3(99, 99, 0) }, L: { value: new THREE.Vector3(-.5, .6, .8) }, ero: { value: 1 }, laza: { value: 0 }, zona: { value: new THREE.Vector4(-1, 1, -1, 1) } };
  const m = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `
    attribute vec4 p0,p1,rn; attribute vec2 s0,s1; attribute vec3 c0,c1;
    uniform float laza,mixT,szor,valo,ido,ero; uniform vec3 eg; uniform vec4 zona; varying vec2 q; varying vec3 c; varying float id; varying vec2 dr;
    void main(){ q=position.xy; id=rn.x*91.+rn.y*17.;
      float d=rn.x*.28+clamp((p0.x+p0.y)*.05+.17,0.,.34), e=smoothstep(d,d+.38,mixT), l=sin(3.14159*e);
      vec4 p=mix(p0,p1,e); vec2 s=mix(s0,s1,e); c=mix(c0,c1,smoothstep(.25,.75,e));
      vec3 o=p.xyz;
      float f=l*ero; vec3 w=vec3(sin(o.y*1.5+rn.y*5.+ido*.5),cos(o.x*1.3+rn.z*5.-ido*.4),sin(o.x+o.y+rn.w*6.));
      o+=f*(w*vec3(1.25,1.,.9)+vec3(0.,0.,(rn.z-.3)*2.9)); 
      float sz=smoothstep(rn.w*.5,rn.w*.5+.5,szor); vec3 ir=normalize(vec3(o.xy*.5+(rn.xy-.5)*3.,(rn.z-.35)*3.)); o+=sz*(ir*(3.+rn.y*7.)+w*.7);
      float lz=laza*step(.982,rn.w); vec3 kf=vec3(cos(rn.x*6.283)*(1.75+rn.y*1.0),sin(rn.x*6.283)*(2.35+rn.y*1.3),(rn.z-.45)*3.6); o=mix(o,kf+w*.16,lz);
      vec2 dv=o.xy-eg.xy; float dd=length(dv), ny=eg.z*exp(-dd*dd/.34);
      o.xy+=dv/(dd+.05)*ny*.38*rn.y; o.z+=ny*(.15+rn.z*1.15);
      float a=p.w+f*(rn.w-.5)*5.+sz*(rn.x-.5)*6.+ny*(rn.x-.5)*2.4;
      float lat=max(1.-valo,smoothstep(.1,.42,ny)*step(.35,rn.w)); vec4 cp=projectionMatrix*modelViewMatrix*vec4(o,1.); vec2 nd=cp.xy/cp.w; float bent=smoothstep(zona.x,zona.x+.08,nd.x)*smoothstep(zona.y,zona.y-.08,nd.x)*smoothstep(zona.z,zona.z+.08,nd.y)*smoothstep(zona.w,zona.w-.08,nd.y); lat=max(mix(lat,0.,step(.5,lz)),lz*1.25*mix(1.,bent,1.-szor));
      float bil=(f*2.4+sz*3.+ny*1.3+lz*1.6)*(rn.y-.5)*2.;
      vec2 k=position.xy*s*lat*(1.+.3*(f+sz)); vec3 v=vec3(k.x*cos(a)-k.y*sin(a),k.x*sin(a)+k.y*cos(a),k.x*sin(bil));
      dr=vec2(cos(a),sin(a));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(o+v,1.); }`, fragmentShader: `
    uniform vec3 L; varying vec2 q; varying vec3 c; varying float id; varying vec2 dr;
    float h(float x){return fract(sin(x*127.1)*43758.5);} float n(float x){float i=floor(x);return mix(h(i),h(i+1.),smoothstep(0.,1.,fract(x)));}
    void main(){ float sor=q.y*7.+id*13., sz=n(sor); float e1=.8+.2*n(sor*1.3+7.), e2=.55+.45*n(sor*1.7+31.);
      float sz2=1.-.16*n(q.x*2.5+id); if(q.x<-e1||q.x>e2||abs(q.y)>sz2) discard;
      float m=(n(sor+.35)-n(sor-.35)); vec2 nor=vec2(-dr.y,dr.x)*m+vec2(-dr.y,dr.x)*q.y*.35;
      float f=1.+dot(nor,normalize(L).xy)*.42; gl_FragColor=vec4(pow(c,vec3(2.2))*f*(.94+.12*sz),1.);
      #include <colorspace_fragment>
    }` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.U = U;
  mesh.tolt = (q, d) => { for (const [k, v] of [['p', d.P], ['s', d.S], ['c', d.C]]) { const a = g.attributes[k + q]; a.array.set(v); a.needsUpdate = true; } };
  return mesh;
}
