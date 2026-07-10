import { useEffect, useMemo, useRef, useState } from "react";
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

/**
 * The tilted phone trio: the whole product in one glance.
 * Guest upload → live wall → premiere, drifting with the cursor.
 */
function PhoneTrio() {
  const shots = useMemo(() => ({
    wall: Array.from({ length: 6 }, (_, i) => demoPhoto(i + 31, "cinematic")),
    premiere: demoPhoto(44, "golden"),
    mine: [demoPhoto(51, "neon"), demoPhoto(52, "neon")],
  }), []);

  return (
    <div className="hero-phones" aria-hidden="true">
      <div className="pp pp-a"><div className="pf">
        <div className="phone" style={{ transform: "rotate(-8deg)" }}>
          <span className="p-badge">guest · no app</span>
          <div className="screen">
            <div className="mini-head">
              <span className="mini-ev">Ada &amp; Tunde</span>
              <span className="mini-cap">add your photos ✦</span>
            </div>
            <div className="mini-field" />
            <div className="mini-drop">✦</div>
            <div className="mini-grid">
              {shots.mine.map((s, i) => <img key={i} src={s} alt="" />)}
            </div>
          </div>
        </div>
      </div></div>

      <div className="pp pp-b"><div className="pf">
        <div className="phone big" style={{ transform: "rotate(3deg)" }}>
          <span className="p-badge live">● LIVE</span>
          <div className="screen">
            <div className="mini-head">
              <span className="mini-ev">Memory wall</span>
              <span className="mini-cap">14 guests sharing</span>
            </div>
            <div className="mini-wall">
              {shots.wall.map((s, i) => <img key={i} src={s} alt="" style={{ animationDelay: `${i * 0.35}s` }} />)}
            </div>
          </div>
        </div>
      </div></div>

      <div className="pp pp-c"><div className="pf">
        <div className="phone" style={{ transform: "rotate(10deg)" }}>
          <span className="p-badge rec">▶ PREMIERE</span>
          <div className="screen">
            <img className="mini-bg" src={shots.premiere} alt="" />
            <div className="mini-veil" />
            <div className="mini-premiere">
              <span className="mini-cap">AfterGlow presents</span>
              <strong>Ada &amp; Tunde</strong>
              <span className="mini-play">▶</span>
            </div>
            <div className="mini-progress"><i /></div>
          </div>
        </div>
      </div></div>
    </div>
  );
}

export default function Landing() {
  const nav = useNavigate();
  const heroRef = useRef(null);
  const [wall, setWall] = useState([]);
  const [gallery, setGallery] = useState([]);

  /* cursor parallax for the phone trio */
  useEffect(() => {
    const el = heroRef.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    const onMove = (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        el.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
    };
    el.addEventListener("pointermove", onMove, { passive: true });
    return () => { el.removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); };
  }, []);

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
    <section className="view hero" ref={heroRef}>
      <HeroFilm />

      <div className="wrap hero-grid">
        <div className="hero-copy">
          <Reveal as="span" className="eyebrow">The event memory film app</Reveal>
          <Reveal delay={110}>
            <h1 className="display" style={{ marginTop: 18 }}>
              Every guest.<br />One <em className="accent-serif">film.</em>
            </h1>
          </Reveal>
          <Reveal delay={220}>
            <p className="sub">Guests scan a code and share their photos as the night happens. AfterGlow turns them into a cinematic recap film: graded, scored, premiered.</p>
          </Reveal>
          <Reveal delay={300} className="hook">
            <span>every phone</span>
            <span className="pill">→ one film</span>
          </Reveal>
          <Reveal delay={360}>
            <p className="cats">weddings · birthdays · graduations · everywhere memories happen</p>
          </Reveal>
          <Reveal delay={430} className="hero-ctas">
            <button className="btn btn-primary" onClick={() => nav("/create")}>Create your event</button>
            <button className="btn btn-glass" onClick={() => nav("/sample")}>▶&nbsp; Watch a sample premiere</button>
          </Reveal>
        </div>

        <Reveal delay={260} className="hero-visual">
          <PhoneTrio />
        </Reveal>
      </div>

      <div className="wrap center">
        <Reveal delay={100} className="wall-preview glass">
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
