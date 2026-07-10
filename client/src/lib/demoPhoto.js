/**
 * Generates atmospheric demo "photos" on canvas: gradient dusk, bokeh
 * glow, crowd silhouettes, vignette. Used by the landing wall, the
 * guest simulator, and the sample premiere so the product always
 * demos beautifully with zero assets.
 */
import { VIBES } from "./vibes.js";

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function demoPhoto(seed, vibeKey = "cinematic") {
  const pal = (VIBES[vibeKey] || VIBES.cinematic).colors;
  const r = mulberry32(seed * 7919 + 13);
  const c = document.createElement("canvas");
  c.width = 880; c.height = 660;
  const x = c.getContext("2d");

  const a = pal[Math.floor(r() * pal.length)];
  const b = pal[Math.floor(r() * pal.length)];
  const g = x.createLinearGradient(0, 0, 880 * (0.4 + r() * 0.6), 660);
  g.addColorStop(0, a); g.addColorStop(1, b);
  x.fillStyle = g; x.fillRect(0, 0, 880, 660);

  const n = 4 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) {
    const cx = r() * 880, cy = r() * 660, rad = 60 + r() * 220;
    const col = pal[Math.floor(r() * pal.length)];
    const rg = x.createRadialGradient(cx, cy, 0, cx, cy, rad);
    rg.addColorStop(0, col + "cc"); rg.addColorStop(1, col + "00");
    x.fillStyle = rg; x.beginPath(); x.arc(cx, cy, rad, 0, 7); x.fill();
  }

  const hg = x.createLinearGradient(0, 660 * 0.35, 0, 660);
  hg.addColorStop(0, "rgba(255,235,200,0.22)"); hg.addColorStop(0.5, "rgba(255,235,200,0)");
  x.fillStyle = hg; x.fillRect(0, 0, 880, 660);

  x.fillStyle = "rgba(8,6,12,0.55)";
  const baseY = 660 * (0.72 + r() * 0.15);
  x.beginPath(); x.moveTo(0, 660); x.lineTo(0, baseY);
  for (let px = 0; px <= 880; px += 40) x.lineTo(px, baseY - r() * 70);
  x.lineTo(880, 660); x.closePath(); x.fill();

  const vg = x.createRadialGradient(440, 330, 200, 440, 330, 620);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.42)");
  x.fillStyle = vg; x.fillRect(0, 0, 880, 660);

  return c.toDataURL("image/jpeg", 0.85);
}

export function demoPhotoBlob(seed, vibeKey) {
  return fetch(demoPhoto(seed, vibeKey)).then((r) => r.blob());
}
