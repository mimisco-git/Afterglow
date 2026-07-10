import { useEffect, useRef, useState } from "react";
import { createScore } from "../lib/score.js";
import { fmtDate } from "../lib/vibes.js";

const TITLE_HOLD = 3200;
const PER_SLIDE = 3400;
const CROSSFADE = 1700;

/**
 * The theater. Title card → crossfading Ken Burns slides (or real motion
 * clips when the manifest has them) → scrolling credits, with an original
 * score. This is the moment the whole product builds toward.
 */
export default function PremierePlayer({ film }) {
  const [phase, setPhase] = useState("idle"); // idle | title | slides | credits
  const [layers, setLayers] = useState([]);   // {key, slide, on}
  const [pct, setPct] = useState(0);
  const [muted, setMuted] = useState(false);

  const timers = useRef([]);
  const keyRef = useRef(0);
  const score = useRef(null);
  const audioRef = useRef(null);

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

  useEffect(() => () => { clearTimers(); score.current?.stop(false); }, []);

  function startAudio() {
    if (muted) return;
    if (film.soundtrack && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    } else {
      score.current = score.current || createScore();
      score.current.start();
    }
  }
  function stopAudio(fade) {
    audioRef.current?.pause();
    score.current?.stop(fade);
  }

  function showSlide(slide) {
    const key = ++keyRef.current;
    setLayers((prev) => [...prev.map((l) => ({ ...l, on: false })), { key, slide, on: false }]);
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        setLayers((prev) => prev.map((l) => (l.key === key ? { ...l, on: true } : l)))
      )
    );
    later(() => setLayers((prev) => prev.filter((l) => l.on)), CROSSFADE);
  }

  function play() {
    clearTimers();
    setLayers([]);
    setPct(0);
    setPhase("title");
    startAudio();

    const slides = film.slides.slice(0, 18);
    const total = TITLE_HOLD + slides.length * PER_SLIDE + 16500;
    let elapsed = 0;
    const prog = setInterval(() => {
      elapsed += 400;
      setPct(Math.min(100, (elapsed / total) * 100));
      if (elapsed >= total) clearInterval(prog);
    }, 400);
    timers.current.push(prog);

    let t = TITLE_HOLD;
    slides.forEach((slide) => {
      later(() => { setPhase("slides"); showSlide(slide); }, t);
      t += PER_SLIDE;
    });
    later(() => { setLayers((p) => p.map((l) => ({ ...l, on: false }))); setPhase("credits"); }, t + 400);
    later(() => stopAudio(true), t + 16500);
  }

  function toggleMute() {
    const next = !muted;
    setMuted(next);
    if (score.current) score.current.setMuted(next);
    if (audioRef.current) audioRef.current.muted = next;
    if (!next && phase !== "idle" && phase !== "credits") startAudio();
  }

  return (
    <>
      <div className="theater">
        <div className={`titlecard ${phase === "title" || phase === "idle" ? "on" : ""}`}>
          <span className="caption">AfterGlow presents</span>
          <h2 className="grad-text">{film.title}</h2>
          <div className="date">{fmtDate(film.date)} · filmed by everyone</div>
        </div>

        {layers.map((l) => (
          <div key={l.key} className={`slide ${l.slide.motion || "kb-a"} ${l.on ? "on" : ""}`}>
            {l.slide.video ? (
              <video src={l.slide.video} autoPlay muted playsInline />
            ) : (
              <img src={l.slide.src} alt="" />
            )}
            <div className="veil" />
          </div>
        ))}

        <div className={`credits ${phase === "credits" ? "on" : ""}`}>
          {phase === "credits" && (
            <div className="credits-scroll">
              <div className="caption">Filmed by</div>
              <h3 className="grad-text">{film.credits.length} beautiful people</h3>
              {film.credits.map((n) => <div className="credit-name" key={n}>{n}</div>)}
              <div className="credits-end">Made with AfterGlow · {film.title}</div>
            </div>
          )}
        </div>

        <div className="progressbar" style={{ width: `${pct}%` }} />

        {phase === "idle" && (
          <button className="play-hint" onClick={play} aria-label="Play the film">
            <span className="pbtn">▶</span>
          </button>
        )}

        {film.soundtrack && <audio ref={audioRef} src={film.soundtrack} preload="auto" />}
      </div>

      <div className="premiere-meta">
        <div className="left">
          <h3>{film.title} — The Film</h3>
          <p>{film.slides.length} memories · {film.credits.length} contributors</p>
        </div>
        <div className="premiere-actions">
          <button className="btn btn-glass small" onClick={toggleMute}>
            {muted ? "♪ Sound off" : "♪ Sound on"}
          </button>
          <button className="btn btn-glass small" onClick={play}>↺ Replay</button>
        </div>
      </div>
    </>
  );
}
