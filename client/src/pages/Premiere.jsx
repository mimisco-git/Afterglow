import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import PremierePlayer from "../components/PremierePlayer.jsx";
import { api, whatsappShare } from "../lib/api.js";
import { recordFilm } from "../lib/filmRecorder.js";
import { useToast } from "../hooks/useToast.jsx";
import { useEventTheme } from "../hooks/useEventTheme.js";

export default function Premiere() {
  const { code } = useParams();
  const toast = useToast();
  const [film, setFilm] = useState(null);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(0); // 0 idle, 0..1 progress
  const { style } = useEventTheme(film?.slides || []);

  useEffect(() => {
    api.getFilm(code).then(({ film }) => setFilm(film)).catch((e) => setError(e.message));
  }, [code]);

  const url = `${window.location.origin}/f/${code}`;
  const share = () =>
    navigator.clipboard?.writeText(url).then(() => toast("Film link copied ✦")).catch(() => toast(url));

  async function download() {
    if (exporting) return;
    try {
      setExporting(0.01);
      const { blob, ext } = await recordFilm(film, setExporting);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${film.title.replace(/[^\w ]/g, "").trim() || "afterglow"}.${ext}`;
      a.click();
      URL.revokeObjectURL(a.href);
      toast("Film saved ✦");
    } catch (e) {
      toast(e.message);
    } finally {
      setExporting(0);
    }
  }

  async function exportHQ(aspect) {
    try {
      toast(aspect === "9x16" ? "Cutting the vertical…" : "Exporting 1080p…");
      const { url: fileUrl } = await api.exportFilm(code, aspect);
      window.open(fileUrl, "_blank");
    } catch (e) {
      toast(e.message);
    }
  }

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
    <section className="premiere" style={style}>
      <PremierePlayer film={film} />
      <div className="premiere-actions" style={{ marginTop: 14 }}>
        <a className="btn btn-primary small" href={whatsappShare(`${film.title} ✦ watch our film —`, url)} target="_blank" rel="noreferrer">
          Share on WhatsApp
        </a>
        <button className="btn btn-glass small" onClick={share}>Copy link</button>
        <button className="btn btn-glass small" onClick={download} disabled={!!exporting}>
          {exporting ? `Recording ${Math.round(exporting * 100)}%` : "⬇ Download"}
        </button>
        <button className="btn btn-ghost small" onClick={() => exportHQ("16x9")}>1080p MP4</button>
        <button className="btn btn-ghost small" onClick={() => exportHQ("9x16")}>9:16 for stories</button>
        <Link className="btn btn-ghost small" to={`/h/${code}`}>Back to event</Link>
      </div>
    </section>
  );
}
