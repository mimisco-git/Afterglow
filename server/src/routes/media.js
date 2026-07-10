import { Router } from "express";
import multer from "multer";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { customAlphabet } from "nanoid";
import { events, media } from "../store.js";
import { broadcast } from "../realtime.js";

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

  const who = (req.body.who || "Guest").trim().slice(0, 32) || "Guest";
  const added = (req.files || []).map((f) =>
    media.add({
      id: crypto.randomUUID(),
      eventCode: event.code,
      who,
      url: `/uploads/${f.filename}`,
      createdAt: Date.now(),
    })
  );
  if (!added.length) return res.status(400).json({ error: "No photos received." });

  for (const m of added) broadcast(event.code, "media", m);
  res.status(201).json({ added });
});
