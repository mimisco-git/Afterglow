/**
 * Lightweight file-backed data store with a repository-style interface.
 * Zero native dependencies so the repo runs anywhere with `npm install`.
 * Swap this module for Postgres/SQLite in production without touching
 * any route or service code.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "..", "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

const empty = () => ({ events: [], media: [] });

let db = empty();
let writeTimer = null;

export function init() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (fs.existsSync(DB_FILE)) {
    try { db = JSON.parse(fs.readFileSync(DB_FILE, "utf8")); }
    catch { db = empty(); }
  }
}

function persist() {
  clearTimeout(writeTimer);
  writeTimer = setTimeout(() => {
    const tmp = DB_FILE + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
    fs.renameSync(tmp, DB_FILE);
  }, 60);
}

export const events = {
  create(event) { db.events.push(event); persist(); return event; },
  byCode(code) { return db.events.find((e) => e.code === code) || null; },
  update(code, patch) {
    const e = this.byCode(code);
    if (!e) return null;
    Object.assign(e, patch); persist(); return e;
  },
  latestPremiered(limit = 6) {
    return db.events.filter((e) => e.status === "premiered" && e.film).slice(-limit).reverse();
  },
};

export const media = {
  add(item) { db.media.push(item); persist(); return item; },
  byId(id) { return db.media.find((m) => m.id === id) || null; },
  forEvent(code) { return db.media.filter((m) => m.eventCode === code && !m.flagged); },
  heart(id) {
    const m = this.byId(id);
    if (!m) return null;
    m.hearts = (m.hearts || 0) + 1; persist(); return m;
  },
  flag(id) {
    const m = this.byId(id);
    if (!m) return null;
    m.flagged = true; persist(); return m;
  },
};
