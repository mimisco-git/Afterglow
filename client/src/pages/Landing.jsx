import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Reveal from "../components/Reveal.jsx";
import { VIBES, DEMO_NAMES, vibeGradient } from "../lib/vibes.js";
import { demoPhoto } from "../lib/demoPhoto.js";
import { api } from "../lib/api.js";

function HeroFilm() {
  const [gone, setGone] = useState(false);
  if (gone) return null;
  return (
    <div className="hero-film" aria-hidden="true">
      {/* Generate hero.mp4 with Higgsfield — see client/public/HERO_FILM_README.txt */}
      <video src="/hero.mp4" autoPlay muted loop playsInline onError={() => setGone(true)} />
      <div className="hero-film-veil" />
    </div>
  );
}

export default function Landing() {
  const nav = useNavigate();
  const [wall, setWall] = useState([]);
  const [gallery, setGallery] = useState([]);

  useEffect(() => {
    let i = 0, alive = true;
    const add = () => {
      if (!alive || i >= 12) return;
      const idx = i++;
      setWall((w) => [...w, { id: idx, src: demoPhoto(idx + 3, "cinematic"), who: DEMO_NAMES[idx % DEMO_NAMES.length] }]);
      setTimeout(add, 260 + Math.random() * 420);
    };
    const t = setTimeout(add, 700);
    api.getGallery().then((g) => alive && setGallery(g.films || [])).catch(() => {});
    return () => { alive = false; clearTimeout(t); };
  }, []);

  return (
    <section className="view hero center">
      <HeroFilm />
      <div className="wrap center">
        <Reveal as="span" className="eyebrow">The event memory film app</Reveal>
        <Reveal delay={110}><h1 className="display" style={{ marginTop: 18 }}>Every guest.<br /><span className="grad-text">One film.</span></h1></Reveal>
        <Reveal delay={220}><p className="sub">Guests scan a code and share their photos during your event. When the night ends, AfterGlow turns them into a cinematic recap film, scored, graded, and ready to share.</p></Reveal>
        <Reveal delay={330} className="hero-ctas">
          <button className="btn btn-primary" onClick={() => nav("/create")}>Create your event</button>
          <button className="btn btn-glass" onClick={() => nav("/sample")}>▶&nbsp; Watch a sample premiere</button>
        </Reveal>

        <Reveal delay={440} className="wall-preview glass">
          <div className="caption head">
            <span className="live-dot">Live memory wall</span>
            <span>Ada &amp; Tunde — Lagos</span>
          </div>
          <div className="wall-grid" style={{ gridTemplateColumns: "repeat(6, 1fr)" }}>
            {wall.map((m) => (
              <div className="tile pop" key={m.id}>
                <img src={m.src} alt="" /><span className="who">{m.who}</span>
              </div>
            ))}
          </div>
        </Reveal>

        <div className="steps wrap">
          {[
            ["01", "◱", "Scan", "Create your event and put the QR code on every table. Guests join in one tap. No app, no sign up."],
            ["02", "✦", "Share", "Photos and clips from every phone flow into one live wall, together, as the night happens."],
            ["03", "⌘", "Premiere", "AfterGlow selects the best moments, adds motion and music, and premieres your film. Everyone gets a copy."],
          ].map(([n, ic, h, p], i) => (
            <Reveal key={n} delay={i * 120} className="step glass">
              <span className="n">{n}</span><div className="ic">{ic}</div>
              <h3>{h}</h3><p>{p}</p>
            </Reveal>
          ))}
        </div>

        <Reveal className="wrap" style={{ width: "100%" }}>
          <h2 className="title" style={{ textAlign: "left" }}>
            Pick the mood.<br /><span className="grad-text">We grade every frame to match.</span>
          </h2>
          <div className="vibes-row">
            {Object.entries(VIBES).map(([k, v]) => (
              <div className="vibe-chip glass" key={k}>
                <div className="vibe-swatch" style={{ background: vibeGradient(k) }} />
                <h4>{v.name}</h4><p>{v.desc}</p>
              </div>
            ))}
          </div>
        </Reveal>

        {gallery.length > 0 && (
          <Reveal className="wrap gallery">
            <h2 className="title" style={{ textAlign: "left" }}>Recent premieres</h2>
            <div className="gallery-row">
              {gallery.map((e) => (
                <Link className="gallery-chip glass" key={e.code} to={`/f/${e.code}`}>
                  <span className="g-name">{e.name}</span>
                  <span className="caption">Watch the film →</span>
                </Link>
              ))}
            </div>
          </Reveal>
        )}

        <footer>AfterGlow — built on Higgsfield Supercomputer. Filmed by everyone.</footer>
      </div>
    </section>
  );
}
