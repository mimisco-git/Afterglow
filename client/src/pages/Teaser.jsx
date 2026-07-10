import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import PremierePlayer from "../components/PremierePlayer.jsx";
import { api, whatsappShare } from "../lib/api.js";
import { useToast } from "../hooks/useToast.jsx";

/** A 15-second taste of the film, shareable while the night is still going. */
export default function Teaser() {
  const { code } = useParams();
  const toast = useToast();
  const [film, setFilm] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getEvent(code).then(({ event, media }) => {
      if (media.length < 4) return setError("Not enough memories yet for a teaser. Keep sharing ✦");
      setFilm({
        title: `${event.name} — so far`,
        date: event.date,
        vibe: event.vibe,
        soundtrack: null,
        slides: media.slice(-8).map((m, i) => ({
          src: m.url, who: m.who, motion: i % 2 ? "kb-b" : "kb-a",
        })),
        credits: [...new Set(media.map((m) => m.who))],
      });
    }).catch((e) => setError(e.message));
  }, [code]);

  const url = `${window.location.origin}/t/${code}`;
  const share = () =>
    navigator.clipboard?.writeText(url).then(() => toast("Teaser link copied ✦")).catch(() => toast(url));

  if (error) {
    return (
      <section className="panel-page">
        <div className="panel glass-strong" style={{ textAlign: "center" }}>
          <h2 className="title">Almost.</h2>
          <p className="sub" style={{ fontSize: 16, margin: "10px 0 22px" }}>{error}</p>
          <Link className="btn btn-primary" to={`/e/${code}`}>Add photos</Link>
        </div>
      </section>
    );
  }
  if (!film) return <section className="panel-page"><p className="caption">Cutting the teaser…</p></section>;

  return (
    <section className="premiere">
      <PremierePlayer film={film} />
      <div className="premiere-actions" style={{ marginTop: 14 }}>
        <a className="btn btn-primary small" href={whatsappShare(`${film.title} ✦ the film is coming —`, url)} target="_blank" rel="noreferrer">
          Share on WhatsApp
        </a>
        <button className="btn btn-glass small" onClick={share}>Copy link</button>
        <Link className="btn btn-ghost small" to={`/e/${code}`}>Add your photos</Link>
      </div>
    </section>
  );
}
