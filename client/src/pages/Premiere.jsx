import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import PremierePlayer from "../components/PremierePlayer.jsx";
import { api } from "../lib/api.js";
import { useToast } from "../hooks/useToast.jsx";

export default function Premiere() {
  const { code } = useParams();
  const toast = useToast();
  const [film, setFilm] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getFilm(code).then(({ film }) => setFilm(film)).catch((e) => setError(e.message));
  }, [code]);

  const share = () => {
    const url = `${window.location.origin}/f/${code}`;
    navigator.clipboard?.writeText(url).then(() => toast("Film link copied ✦")).catch(() => toast(url));
  };

  if (error) {
    return (
      <section className="panel-page">
        <div className="panel glass-strong" style={{ textAlign: "center" }}>
          <h2 className="title">Not yet.</h2>
          <p className="sub" style={{ fontSize: 16, margin: "10px 0 22px" }}>{error}</p>
          <Link className="btn btn-primary" to={`/h/${code}`}>Back to the event</Link>
        </div>
      </section>
    );
  }
  if (!film) return <section className="panel-page"><p className="caption">Dimming the lights…</p></section>;

  return (
    <section className="premiere">
      <PremierePlayer film={film} />
      <div className="premiere-actions" style={{ marginTop: 14 }}>
        <button className="btn btn-primary small" onClick={share}>Share the film</button>
        <Link className="btn btn-ghost small" to={`/h/${code}`}>Back to event</Link>
      </div>
    </section>
  );
}
