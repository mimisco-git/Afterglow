/**
 * Server-side film export: 16:9 and 9:16 MP4s assembled with ffmpeg.
 * Requires ffmpeg on PATH (apt install ffmpeg / brew install ffmpeg);
 * without it the API answers with a clear instruction instead of failing
 * silently. On the Higgsfield deployment, motion clips from the manifest
 * replace stills here for the full cinematic export.
 */
import { spawnSync, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { events, media } from "../store.js";
import { curate } from "./curation.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS = path.join(__dirname, "..", "..", "uploads");
const FILMS = path.join(UPLOADS, "films");

export function ffmpegAvailable() {
  try { return spawnSync("ffmpeg", ["-version"]).status === 0; }
  catch { return false; }
}

const SIZES = { "16x9": [1920, 1080], "9x16": [1080, 1920] };

export function exportFilm(code, aspect = "16x9") {
  return new Promise((resolve, reject) => {
    const event = events.byCode(code);
    if (!event) return reject(new Error("Unknown event."));
    const [w, h] = SIZES[aspect] || SIZES["16x9"];
    const picked = curate(media.forEvent(code));
    if (picked.length < 4) return reject(new Error("The film needs at least 4 memories."));

    fs.mkdirSync(FILMS, { recursive: true });
    const listFile = path.join(FILMS, `${code}-${aspect}.txt`);
    const outFile = path.join(FILMS, `${code}-${aspect}.mp4`);

    const lines = picked.flatMap((m) => {
      const f = path.join(UPLOADS, path.basename(m.url));
      return fs.existsSync(f) ? [`file '${f.replace(/'/g, "'\\''")}'`, "duration 2.4"] : [];
    });
    if (!lines.length) return reject(new Error("No exportable photos found."));
    lines.push(lines[lines.length - 2]); // concat demuxer needs the last file repeated
    fs.writeFileSync(listFile, lines.join("\n"));

    const vf = `scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h},format=yuv420p,fade=t=in:d=0.8`;
    const args = ["-y", "-f", "concat", "-safe", "0", "-i", listFile,
      "-vf", vf, "-r", "30", "-c:v", "libx264", "-preset", "medium", "-crf", "19", outFile];

    const p = spawn("ffmpeg", args);
    let err = "";
    p.stderr.on("data", (d) => (err += d));
    p.on("close", (codeNum) => {
      fs.rmSync(listFile, { force: true });
      if (codeNum === 0) resolve({ url: `/uploads/films/${path.basename(outFile)}` });
      else reject(new Error("Export failed: " + err.slice(-300)));
    });
    p.on("error", reject);
  });
}
