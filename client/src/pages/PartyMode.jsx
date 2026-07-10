import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import QRCode from "qrcode";
import { api } from "../lib/api.js";
import { useEventStream } from "../hooks/useEventStream.js";
import { useEventTheme } from "../hooks/useEventTheme.js";

/**
 * Fullscreen live view for the venue's projector or TV. New photos land
 * huge with the guest's name; the wall glows behind. The app becomes
 * visible entertainment, which drives more uploads.
 */
export default function PartyMode() {
  const { code } = useParams();
  const [event, setEvent] = useState(null);
  const [media, setMedia] = useState([]);
  const [featured, setFeatured] = useState(null);
  const [qr, setQr] = useState("");
  const { style } = useEventTheme(media);

  useEffect(() => {
    api.getEvent(code).then(({ event, media }) => {
      setEvent(event);
      setMedia(media);
      setFeatured(media[media.length - 1] || null);
    }).catch(() => {});
    QRCode.toDataURL(`${window.location.origin}/e/${code}`, {
      width: 220, margin: 1, color: { dark: "#0a0a12", light: "#ffffff" },
    }).then(setQr).catch(() => {});
  }, [code]);

  useEventStream(code, {
    media: (m) => {
      setMedia((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));
      setFeatured(m);
    },
    media_removed: ({ id }) => setMedia((prev) => prev.filter((m) => m.id !== id)),
    heart: ({ id, hearts }) =>
      setMedia((prev) => prev.map((m) => (m.id === id ? { ...m, hearts } : m))),
  });

  if (!event) return <section className="panel-page"><p className="caption">Lighting the room…</p></section>;

  const totalHearts = media.reduce((s, m) => s + (m.hearts || 0), 0);

  return (
    <section className="party" style={style}>
      <div className="party-wall" aria-hidden="true">
        {media.slice(-24).map((m) => (
          <div className="tile" key={m.id}><img src={m.url} alt="" /></div>
        ))}
      </div>

      <div className="party-stage">
        {featured ? (
          <figure className="party-featured glass-strong" key={featured.id}>
            <img src={featured.url} alt="" />
            <figcaption>shared by <strong>{featured.who}</strong></figcaption>
          </figure>
        ) : (
          <div className="party-empty">
            <h2 className="title grad-text">{event.name}</h2>
            <p className="sub">Scan to put your photos on this screen ✦</p>
          </div>
        )}
      </div>

      <header className="party-head glass">
        <div>
          <div className="party-title">{event.name}</div>
          <div className="caption">{media.length} memories · {totalHearts} ♥ · live</div>
        </div>
        {qr && (
          <div className="party-qr">
            <img src={qr} alt="Scan to join" />
            <span className="caption">scan to share</span>
          </div>
        )}
      </header>
    </section>
  );
}
