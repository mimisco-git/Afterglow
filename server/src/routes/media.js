import { Router } from "express";
import multer from "multer";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { customAlphabet } from "nanoid";
import { events, media } from "../store.js";
import { broadcast } from "../realtime.js";
import { planFor } from "../services/billing.js";
import * as hf from "../services/higgsfield.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOAD_DIR = path.join(__dirname, "..", "..", "uploads");
const fileId = customAlphabet("abcdefghijklmnopqrstuvwxyz0123456789", 16);

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, file, cb) => {
      const ext = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" }[file.mimetype] || ".jpg";
      cb(null, fileId() + ext);
    },
  }),
  limits: { fileSize: 15 * 1024 * 1024, files: 12 },
  fileFilter: (_req, file, cb) => cb(null, file.mimetype.startsWith("image/")),
});

export const mediaRouter = Router({ mergeParams: true });

/** Guest upload: multipart photos + contributor name. */
mediaRouter.post("/", upload.array("photos", 12), (req, res) => {
  const event = events.byCode(req.params.code.toUpperCase());
  if (!event) return res.status(404).json({ error: "Unknown event." });
  if (event.status !== "live")
    return res.status(409).json({ error: "This event's film is already in the works." });

  const plan = planFor(event);
  const current = media.forEvent(event.code).length;
  if (current + (req.files?.length || 0) > plan.photoLimit)
    return res.status(402).json({
      error: `This event reached the free limit of ${plan.photoLimit} photos. The host can upgrade to Pro for unlimited memories.`,
    });

  const who = (req.body.who || "Guest").trim().slice(0, 32) || "Guest";
  const added = (req.files || []).map((f) =>
    media.add({
      id: crypto.randomUUID(),
      eventCode: event.code,
      who,
      url: `/uploads/${f.filename}`,
      hearts: 0,
      createdAt: Date.now(),
    })
  );
  if (!added.length) return res.status(400).json({ error: "No photos received." });

  for (const m of added) {
    broadcast(event.code, "media", m);
    // Safety gate: moderate async; pull from the wall if flagged.
    hf.moderateImage(publicUrl(m.url))
      .then((verdict) => {
        if (!verdict.ok) {
          media.flag(m.id);
          broadcast(event.code, "media_removed", { id: m.id });
        }
      })
      .catch(() => {}); // mock mode / transient errors never block the party
  }
  res.status(201).json({ added });
});

/** Guests love a moment; the finale is chosen by the crowd. */
mediaRouter.post("/:mediaId/heart", (req, res) => {
  const event = events.byCode(req.params.code.toUpperCase());
  if (!event) return res.status(404).json({ error: "Unknown event." });
  const m = media.heart(req.params.mediaId);
  if (!m) return res.status(404).json({ error: "Unknown photo." });
  broadcast(event.code, "heart", { id: m.id, hearts: m.hearts });
  res.json({ id: m.id, hearts: m.hearts });
});

function publicUrl(rel) {
  const base = process.env.PUBLIC_BASE_URL || `http://localhost:${process.env.PORT || 4000}`;
  return base + rel;
}
