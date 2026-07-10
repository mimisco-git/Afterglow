import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import Reveal from "../components/Reveal.jsx";
import QrCard from "../components/QrCard.jsx";
import MemoryWall from "../components/MemoryWall.jsx";
import { api, hostTokenKey } from "../lib/api.js";
import { useEventStream } from "../hooks/useEventStream.js";
import { useToast } from "../hooks/useToast.jsx";
import { VIBES, DEMO_NAMES, fmtDate } from "../lib/vibes.js";
import { demoPhotoBlob } from "../lib/demoPhoto.js";
import { useEventTheme } from "../hooks/useEventTheme.js";

export default function HostDashboard() {
  const { code } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const [event, setEvent] = useState(null);
  const [media, setMedia] = useState([]);
  const [error, setError] = useState("");
  const [simming, setSimming] = useState(false);
  const simRef = useRef(null);
  const hostToken = localStorage.getItem(hostTokenKey(code));
  const { style } = useEventTheme(media);

  useEffect(() => {
    api.getEvent(code)
      .then(({ event, media }) => {
        setEvent(event);
        setMedia(media);
        if (event.status === "rendering") nav(`/render/${code}`);
      })
      .catch((e) => setError(e.message));
  }, [code, nav]);

  useEventStream(code, {
    media: (m) => setMedia((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m])),
    media_removed: ({ id }) => setMedia((prev) => prev.filter((m) => m.id !== id)),
    heart: ({ id, hearts }) => setMedia((prev) => prev.map((m) => (m.id === id ? { ...m, hearts } : m))),
    status: ({ status }) => {
      setEvent((e) => (e ? { ...e, status } : e));
      if (status === "rendering") nav(`/render/${code}`);
    },
  });

  useEffect(() => () => clearInterval(simRef.current), []);

  const contributors = [...new Set(media.map((m) => m.who))];

  const toggleSim = useCallback(() => {
    if (simRef.current) {
      clearInterval(simRef.current);
      simRef.current = null;
      setSimming(false);
      return;
    }
    setSimming(true);
    let i = media.length;
    simRef.current = setInterval(async () => {
      if (i >= 22) return toggleSim();
      const n = i++;
      const blob = await demoPhotoBlob(n + 11, event?.vibe);
      api.uploadPhotos(code, DEMO_NAMES[n % DEMO_NAMES.length], [blob]).catch(() => {});
    }, 700);
  }, [code, event, media.length]);

  async function createFilm() {
    try {
      await api.startRender(code, hostToken);
      nav(`/render/${code}`);
    } catch (e) {
      toast(e.message);
    }
  }

  if (error) return <ErrorState message={error} />;
  if (!event) return <section className="panel-page"><p className="caption">Setting the stage…</p></section>;

  return (
    <section className="dash wrap" style={style}>
      <div className="dash-head">
        <div>
          <Reveal as="span" className="eyebrow">Host dashboard</Reveal>
          <Reveal delay={100}><h2 className="title" style={{ marginTop: 10 }}>{event.name}</h2></Reveal>
          <Reveal delay={180}><p className="caption" style={{ marginTop: 6 }}>
            {fmtDate(event.date)} · Hosted by {event.host} · {VIBES[event.vibe]?.name}
          </p></Reveal>
        </div>
        <Reveal delay={220} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link className="btn btn-glass small" to={`/party/${code}`}>▣ Party mode</Link>
          {event.status === "premiered"
            ? <Link className="btn btn-primary small" to={`/f/${code}`}>Watch the film ⌘</Link>
            : <Link className="btn btn-glass small" to={`/e/${code}`}>Open guest view ↗</Link>}
        </Reveal>
      </div>

      <div className="dash-grid">
        <Reveal delay={140}><QrCard code={code} /></Reveal>

        <div>
          <div className="stat-row">
            <Reveal className="stat glass"><div className="v">{media.length}</div><div className="l">Memories</div></Reveal>
            <Reveal delay={90} className="stat glass"><div className="v">{contributors.length}</div><div className="l">Contributors</div></Reveal>
            <Reveal delay={180} className="stat glass"><div className="v">{event.status === "live" ? "Live" : "Done"}</div><div className="l">Wall status</div></Reveal>
          </div>

          <Reveal delay={200} className="wall-card glass">
            <div className="caption head">
              <span className="live-dot">Memory wall</span><span>filling in real time</span>
            </div>
            <MemoryWall
              media={media}
              columns={5}
              emptyText={<>Quiet for now.<br />Share the code, or press "Simulate guests" to watch the wall come alive.</>}
            />
          </Reveal>

          <Reveal delay={260} className="dash-actions">
            <button className="btn btn-glass" onClick={toggleSim}>
              {simming ? "◼  Stop simulation" : "✦  Simulate guests"}
            </button>
            {media.length >= 8 && event.status === "live" && (
              <Link className="btn btn-glass" to={`/t/${code}`}>✂ Share a teaser</Link>
            )}
            {hostToken ? (
              <button className="btn btn-primary" onClick={createFilm} disabled={media.length < 4 || event.status !== "live"}>
                Create the film ⌘
              </button>
            ) : (
              <p className="caption">Viewing as a guest. Only the host's device can create the film.</p>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function ErrorState({ message }) {
  return (
    <section className="panel-page">
      <div className="panel glass-strong center" style={{ textAlign: "center" }}>
        <h2 className="title">Hm.</h2>
        <p className="sub" style={{ fontSize: 16, margin: "10px 0 22px" }}>{message}</p>
        <Link className="btn btn-primary" to="/create">Create a new event</Link>
      </div>
    </section>
  );
}
