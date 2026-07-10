/**
 * Records a fast cut of the film to a downloadable video entirely in the
 * browser: canvas Ken Burns + crossfades captured via MediaRecorder.
 * The full-length 1080p MP4 (16:9 + 9:16) is produced server-side on the
 * Higgsfield deployment; this gives every host an instant take-home.
 */
const W = 1280, H = 720;
const SLIDE_MS = 1600, FADE_MS = 450, TITLE_MS = 1800, CREDITS_MS = 2200;

function load(src) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });
}

function cover(ctx, img, scale = 1, dx = 0, dy = 0) {
  const s = Math.max(W / img.width, H / img.height) * scale;
  const w = img.width * s, h = img.height * s;
  ctx.drawImage(img, (W - w) / 2 + dx, (H - h) / 2 + dy, w, h);
}

export async function recordFilm(film, onProgress = () => {}) {
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");

  const stream = canvas.captureStream(30);
  const mime = ["video/mp4;codecs=avc1", "video/webm;codecs=vp9", "video/webm"]
    .find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
  if (!mime) throw new Error("Video export isn't supported in this browser.");
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8_000_000 });
  const chunks = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const stopped = new Promise((res) => (rec.onstop = res));

  const imgs = await Promise.all(film.slides.map((s) => load(s.src).catch(() => null)));
  const slides = imgs.filter(Boolean);
  const total = TITLE_MS + slides.length * SLIDE_MS + CREDITS_MS;

  rec.start(200);
  const t0 = performance.now();

  await new Promise((done) => {
    function frame(now) {
      const t = now - t0;
      onProgress(Math.min(1, t / total));
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, W, H);

      if (t < TITLE_MS) {
        drawTitle(ctx, film, Math.min(1, t / 600));
      } else if (t < TITLE_MS + slides.length * SLIDE_MS) {
        const st = t - TITLE_MS;
        const i = Math.floor(st / SLIDE_MS);
        const local = st - i * SLIDE_MS;
        const prog = local / SLIDE_MS;
        const zoomIn = i % 2 === 0;
        const scale = zoomIn ? 1.06 + prog * 0.08 : 1.14 - prog * 0.08;
        cover(ctx, slides[i], scale, (prog - 0.5) * 18 * (zoomIn ? 1 : -1), (prog - 0.5) * -10);
        vignette(ctx);
        if (local < FADE_MS && i > 0) {
          ctx.globalAlpha = 1 - local / FADE_MS;
          cover(ctx, slides[i - 1], 1.14);
          ctx.globalAlpha = 1;
        }
      } else {
        drawCredits(ctx, film, (t - TITLE_MS - slides.length * SLIDE_MS) / CREDITS_MS);
      }

      if (t < total) requestAnimationFrame(frame);
      else done();
    }
    requestAnimationFrame(frame);
  });

  rec.stop();
  await stopped;
  return { blob: new Blob(chunks, { type: mime }), ext: mime.includes("mp4") ? "mp4" : "webm" };
}

function drawTitle(ctx, film, a) {
  ctx.globalAlpha = a;
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255,255,255,.45)";
  ctx.font = "600 18px -apple-system, sans-serif";
  ctx.fillText("A F T E R G L O W   P R E S E N T S", W / 2, H / 2 - 60);
  const g = ctx.createLinearGradient(W / 2 - 300, 0, W / 2 + 300, 0);
  g.addColorStop(0, "#ffffff"); g.addColorStop(0.5, "#ffd9ae"); g.addColorStop(1, "#b9a4ff");
  ctx.fillStyle = g;
  ctx.font = "700 58px -apple-system, sans-serif";
  ctx.fillText(film.title, W / 2, H / 2 + 8);
  ctx.fillStyle = "rgba(255,255,255,.6)";
  ctx.font = "400 20px -apple-system, sans-serif";
  ctx.fillText("filmed by everyone", W / 2, H / 2 + 52);
  ctx.globalAlpha = 1;
}

function drawCredits(ctx, film, p) {
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255,255,255,.45)";
  ctx.font = "600 16px -apple-system, sans-serif";
  ctx.fillText("F I L M E D   B Y", W / 2, 140 - p * 40);
  ctx.fillStyle = "#fff";
  ctx.font = "700 30px -apple-system, sans-serif";
  ctx.fillText(`${film.credits.length} beautiful people`, W / 2, 190 - p * 40);
  ctx.fillStyle = "rgba(255,255,255,.62)";
  ctx.font = "500 19px -apple-system, sans-serif";
  film.credits.slice(0, 12).forEach((n, i) => ctx.fillText(n, W / 2, 245 + i * 34 - p * 40));
}

function vignette(ctx) {
  const vg = ctx.createRadialGradient(W / 2, H / 2, H / 3, W / 2, H / 2, H);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.4)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
}
