import express from "express";
import cors from "cors";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { init as initStore, events } from "./store.js";
import { eventsRouter, publicEvent } from "./routes/events.js";
import { mediaRouter } from "./routes/media.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 4000;

initStore();

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.use("/uploads", express.static(path.join(__dirname, "..", "uploads"), { maxAge: "7d" }));

app.get("/api/health", (_req, res) => res.json({ ok: true, app: "afterglow" }));
app.get("/api/gallery", (_req, res) =>
  res.json({ films: events.latestPremiered().map((e) => ({ ...publicEvent(e) })) })
);
app.use("/api/events", eventsRouter);
app.use("/api/events/:code/media", mediaRouter);

// Serve the built client in production (single-service deploys)
const dist = path.join(__dirname, "..", "..", "client", "dist");
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));
}

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on our side. Try again." });
});

app.listen(PORT, () => console.log(`✦ AfterGlow API listening on http://localhost:${PORT}`));
