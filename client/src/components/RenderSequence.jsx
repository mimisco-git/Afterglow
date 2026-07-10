/** The orb, the poetic line, the bar. Driven by real pipeline progress. */
export default function RenderSequence({ line, pct, swapping }) {
  return (
    <section className="render-stage">
      <div className="orb" aria-hidden="true" />
      <div className={`render-line ${swapping ? "swap" : ""}`} aria-live="polite">{line}</div>
      <div className="render-bar"><i style={{ width: `${pct}%` }} /></div>
      <p className="caption">Powered by Higgsfield image, video &amp; audio models</p>
    </section>
  );
}
