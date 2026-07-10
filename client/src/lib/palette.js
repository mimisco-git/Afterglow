/**
 * Per-event ambient theming. Samples the event's own photos and derives
 * an accent palette, so every event lives in its own color world.
 */
function loadImg(src) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });
}

export async function extractPalette(urls, sample = 4) {
  const bins = new Array(12).fill(0);
  const c = document.createElement("canvas");
  c.width = 48; c.height = 36;
  const x = c.getContext("2d", { willReadFrequently: true });

  for (const url of urls.slice(0, sample)) {
    try {
      const img = await loadImg(url);
      x.drawImage(img, 0, 0, 48, 36);
      const { data } = x.getImageData(0, 0, 48, 36);
      for (let i = 0; i < data.length; i += 16) {
        const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        const v = max, s = max ? (max - min) / max : 0;
        if (s < 0.25 || v < 0.25) continue;
        let h;
        if (max === r) h = ((g - b) / (max - min)) % 6;
        else if (max === g) h = (b - r) / (max - min) + 2;
        else h = (r - g) / (max - min) + 4;
        h = ((h * 60) + 360) % 360;
        bins[Math.floor(h / 30)] += s * v;
      }
    } catch { /* skip unreadable */ }
  }

  const top = bins.indexOf(Math.max(...bins));
  if (bins[top] === 0) return null;
  const h = top * 30 + 15;
  return {
    amber: `hsl(${h}, 85%, 70%)`,
    rose: `hsl(${(h + 45) % 360}, 80%, 68%)`,
    violet: `hsl(${(h + 300) % 360}, 75%, 66%)`,
    shader: [hslToHex(h, 60, 33), hslToHex((h + 60) % 360, 55, 30), hslToHex((h + 300) % 360, 55, 32)],
  };
}

function hslToHex(h, s, l) {
  s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const to = (v) => Math.round(v * 255).toString(16).padStart(2, "0");
  return `#${to(f(0))}${to(f(8))}${to(f(4))}`;
}
