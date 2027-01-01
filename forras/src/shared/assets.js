import k1 from '../../assets/paintings/festmeny-01.jpg';
import k2 from '../../assets/paintings/festmeny-02.jpg';
import k3 from '../../assets/paintings/festmeny-03.jpg';
import k4 from '../../assets/paintings/festmeny-04.jpg';
import k5 from '../../assets/paintings/festmeny-05.jpg';
import k6 from '../../assets/paintings/festmeny-06.jpg';
import k7 from '../../assets/paintings/festmeny-07.jpg';
import k8 from '../../assets/paintings/festmeny-08.jpg';
import k9 from '../../assets/paintings/festmeny-09.jpg';
import logo from '../../assets/logo.png';
import portre from '../../assets/portrait.jpg';
import munka from '../../assets/hanna-festes-kozben.jpg';
import { FESTMENYEK, MUVESZ } from '../data.js';
const K = { '01': k1, '02': k2, '03': k3, '04': k4, '05': k5, '06': k6, '07': k7, '08': k8, '09': k9 };
export const MUVEK = FESTMENYEK.map(f => ({ ...f, src: K[f.kep.match(/(\d\d)\.jpg/)[1]], elkelt: f.statusz === 'elkelt', vaszon: /vászon/i.test(f.technika) }));
export { logo, portre, munka, MUVESZ };

export const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
export const fontsReady = () => Promise.all([
  '500 40px "Ibarra Real Nova"', 'italic 500 40px "Ibarra Real Nova"', '600 40px Caveat', '400 20px "Work Sans"', '500 20px "Work Sans"',
].map(f => document.fonts.load(f, 'AaőűŐ'))).catch(() => {});
export const csokkentett = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** képkocka-független csillapítás */
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
