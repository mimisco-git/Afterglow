import { Router } from "express";
import { customAlphabet } from "nanoid";
import { events, media } from "../store.js";
import { subscribe } from "../realtime.js";
import { runPipeline } from "../services/pipeline.js";
import { exportFilm, ffmpegAvailable } from "../services/exporter.js";
import { planFor } from "../services/billing.js";

const code6 = customAlphabet("ABCDEFGHJKMNPQRSTUVWXYZ23456789", 6);
const token = customAlphabet("abcdefghijklmnopqrstuvwxyz0123456789", 24);

export const eventsRouter = Router();

/** Create an event. Returns the public event and the private hostToken. */
eventsRouter.post("/", (req, res) => {
  const { name, date, host, vibe } = req.body || {};
  if (!name?.trim()) return res.status(400).json({ error: "Give your event a name." });

  const event = events.create({
    id: crypto.randomUUID(),
    code: code6(),
    hostToken: token(),
    name: name.trim().slice(0, 64),
    date: date || new Date().toISOString().slice(0, 10),
    host: (host || "The host").trim().slice(0, 40),
    vibe: ["cinematic", "golden", "neon", "vintage"].includes(vibe) ? vibe : "cinematic",
    status: "live",
    film: null,
    createdAt: Date.now(),
  });
  res.status(201).json({ event: publicEvent(event), hostToken: event.hostToken });
});

/** Public event info + memory wall. */
eventsRouter.get("/:code", (req, res) => {
  const event = events.byCode(req.params.code.toUpperCase());
  if (!event) return res.status(404).json({ error: "That event code doesn't exist." });
  res.json({ event: publicEvent(event), media: media.forEvent(event.code) });
});

/** Live updates: uploads + render progress + status. */
eventsRouter.get("/:code/stream", (req, res) => {
  const event = events.byCode(req.params.code.toUpperCase());
  if (!event) return res.status(404).end();
  subscribe(event.code, res);
});

/** Host-only: start the film pipeline. */
eventsRouter.post("/:code/render", (req, res) => {
  const event = events.byCode(req.params.code.toUpperCase());
  if (!event) return res.status(404).json({ error: "Unknown event." });
  if (event.hostToken !== req.body?.hostToken)
    return res.status(403).json({ error: "Only the host can create the film." });
  if (media.forEvent(event.code).length < 4)
    return res.status(400).json({ error: "The film needs at least 4 memories." });

  runPipeline(event.code); // fire and forget; progress streams over SSE
  res.status(202).json({ ok: true });
});

/** Host-grade MP4 export: 16:9 or 9:16. Requires ffmpeg on the server. */
eventsRouter.post("/:code/export", async (req, res) => {
  const event = events.byCode(req.params.code.toUpperCase());
  if (!event) return res.status(404).json({ error: "Unknown event." });
  if (!ffmpegAvailable())
    return res.status(501).json({
      error: "MP4 export needs ffmpeg on the server (apt install ffmpeg). The in-browser download works everywhere meanwhile.",
    });
  try {
    const { url } = await exportFilm(event.code, req.query.aspect === "9x16" ? "9x16" : "16x9");
    res.json({ url });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

/** The finished film manifest. */
eventsRouter.get("/:code/film", (req, res) => {
  const event = events.byCode(req.params.code.toUpperCase());
  if (!event) return res.status(404).json({ error: "Unknown event." });
  if (!event.film) return res.status(404).json({ error: "The film hasn't premiered yet." });
  res.json({ event: publicEvent(event), film: event.film });
});

export function publicEvent(e) {
  const { hostToken, ...pub } = e;
  return pub;
}
