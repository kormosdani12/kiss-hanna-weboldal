import { clamp, damp } from './assets.js';
/** Egységes egér/érintés kezelés: húzás, koppintás, csippentés. */
export function gestures(el, h) {
  const P = new Map(); let moved = 0, pinch = 0, t0 = 0;
  el.addEventListener('pointerdown', e => {
    if (e.button) return;
    P.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; t0 = performance.now();
    try { el.setPointerCapture(e.pointerId); } catch {}
    if (P.size === 2) { const [a, b] = [...P.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); moved = 99; }
    h.start?.(e);
  });
  el.addEventListener('pointermove', e => {
    h.hover?.(e);
    const p = P.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    if (P.size === 2) { const [a, b] = [...P.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) h.pinch?.(d / pinch); pinch = d; }
    else h.move?.(dx, dy, e);
  });
  const up = (tap) => e => {
    if (!P.delete(e.pointerId)) return;
    if (!P.size) { h.end?.(e); if (tap && moved < 7 && performance.now() - t0 < 500) h.tap?.(e); }
  };
  el.addEventListener('pointerup', up(true)); el.addEventListener('pointercancel', up(false));
  el.addEventListener('pointerleave', e => h.leave?.(e));
}
/** Forgatható tárgy állapota: lendület, nagyítás, eltolás. */
export class Spin {
  constructor() { this.reset(true); }
  reset(hard) {
    Object.assign(this, { ty: 0, tx: 0, tz: 1, px: 0, py: 0, vy: 0, held: false });
    if (hard) Object.assign(this, { ry: 0, rx: 0, zoom: 1, ox: 0, oy: 0 });
    else this.ry = ((this.ry + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
  }
  start() { this.held = true; this.vy = 0; }
  end() { this.held = false; }
  move(dx, dy) {
    if (this.tz > 1.25) { this.px += dx / this.tz; this.py -= dy / this.tz; return; }
    this.ty += dx * .0085; this.vy = dx * .0085; this.tx = clamp(this.tx + dy * .006, -.85, .85);
  }
  zoomBy(f) { this.tz = clamp(this.tz * f, .8, 4); if (this.tz < 1.25) this.px = this.py = 0; }
  flip() { this.ty = (Math.round(this.ty / Math.PI) + 1) * Math.PI; this.tx = 0; this.vy = 0; this.tz = Math.min(this.tz, 1); this.px = this.py = 0; }
  update(dt) {
    if (!this.held) { this.ty += this.vy; this.vy *= Math.exp(-3.2 * dt); this.tx = damp(this.tx, 0, .7, dt); }
    this.ry = damp(this.ry, this.ty, 11, dt); this.rx = damp(this.rx, this.tx, 11, dt); this.zoom = damp(this.zoom, this.tz, 9, dt);
    this.ox = damp(this.ox, this.px, 11, dt); this.oy = damp(this.oy, this.py, 11, dt);
  }
}
