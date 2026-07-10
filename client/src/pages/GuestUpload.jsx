import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import DropZone from "../components/DropZone.jsx";
import MemoryWall from "../components/MemoryWall.jsx";
import { api } from "../lib/api.js";
import { compressImage } from "../lib/compressImage.js";
import { tick } from "../lib/sounds.js";
import { useToast } from "../hooks/useToast.jsx";
import { useEventStream } from "../hooks/useEventStream.js";
import { fmtDate } from "../lib/vibes.js";

export default function GuestUpload() {
  const { code } = useParams();
  const toast = useToast();
  const [event, setEvent] = useState(null);
  const [media, setMedia] = useState([]);
  const [error, setError] = useState("");
  const [name, setName] = useState(localStorage.getItem("ag_guest_name") || "");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.getEvent(code)
      .then(({ event, media }) => { setEvent(event); setMedia(media); })
      .catch((e) => setError(e.message));
  }, [code]);

  useEventStream(code, {
    media: (m) => setMedia((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m])),
    media_removed: ({ id }) => setMedia((prev) => prev.filter((m) => m.id !== id)),
    heart: ({ id, hearts }) => setMedia((prev) => prev.map((m) => (m.id === id ? { ...m, hearts } : m))),
  });

  async function onFiles(files) {
    const who = name.trim() || "Guest";
    localStorage.setItem("ag_guest_name", who);
    setBusy(true);
    try {
      const blobs = await Promise.all(files.map((f) => compressImage(f)));
      await api.uploadPhotos(code, who, blobs);
      tick();
      toast(`Added to ${event.name} ✦`);
    } catch (e) {
      toast(e.message);
    } finally {
      setBusy(false);
    }
  }

  const heart = (m) => api.heart(code, m.id).catch(() => {});

  if (error) {
    return (
      <section className="panel-page">
        <div className="panel glass-strong" style={{ textAlign: "center" }}>
          <h2 className="title">Hm.</h2>
          <p className="sub" style={{ fontSize: 16, marginTop: 10 }}>{error}</p>
        </div>
      </section>
    );
  }
  if (!event) return <section className="panel-page"><p className="caption">Finding your event…</p></section>;

  return (
    <section className="phone-stage">
      <div className="guest-card glass-strong">
        <div className="guest-head">
          <span className="eyebrow" style={{ justifyContent: "center" }}>You're invited to share</span>
          <div className="ev-name">{event.name}</div>
          <p className="caption">{fmtDate(event.date)} · your photos join the film</p>
        </div>

        <div className="field">
          <label htmlFor="g-name">Your name</label>
          <input id="g-name" placeholder="So the credits know you" maxLength={24}
            value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        <DropZone onFiles={onFiles} disabled={busy || event.status !== "live"} />
        {event.status !== "live" && (
          <p className="caption" style={{ textAlign: "center", marginTop: 14 }}>
            The film is already in the works. <Link to={`/f/${code}`} className="link">Watch the premiere →</Link>
          </p>
        )}

        {media.length > 0 && (
          <>
            <div className="caption head" style={{ marginTop: 24 }}>
              <span className="live-dot">The wall so far</span>
              <span>♥ your favourite — it closes the film</span>
            </div>
            <MemoryWall media={media} columns={3} onHeart={event.status === "live" ? heart : undefined} />
          </>
        )}
      </div>
    </section>
  );
}
