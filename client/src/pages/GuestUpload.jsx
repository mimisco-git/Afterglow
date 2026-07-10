import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import DropZone from "../components/DropZone.jsx";
import { api } from "../lib/api.js";
import { compressImage } from "../lib/compressImage.js";
import { useToast } from "../hooks/useToast.jsx";
import { fmtDate } from "../lib/vibes.js";

export default function GuestUpload() {
  const { code } = useParams();
  const toast = useToast();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState("");
  const [name, setName] = useState(localStorage.getItem("ag_guest_name") || "");
  const [mine, setMine] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.getEvent(code).then(({ event }) => setEvent(event)).catch((e) => setError(e.message));
  }, [code]);

  async function onFiles(files) {
    const who = name.trim() || "Guest";
    localStorage.setItem("ag_guest_name", who);
    setBusy(true);
    try {
      const blobs = await Promise.all(files.map((f) => compressImage(f)));
      const { added } = await api.uploadPhotos(code, who, blobs);
      setMine((m) => [...added, ...m]);
      toast(`Added to ${event.name} ✦`);
    } catch (e) {
      toast(e.message);
    } finally {
      setBusy(false);
    }
  }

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

        <div className="guest-uploads">
          {mine.map((m) => (
            <div className="tile pop" key={m.id}><img src={m.url} alt="" /></div>
          ))}
        </div>
      </div>
    </section>
  );
}
