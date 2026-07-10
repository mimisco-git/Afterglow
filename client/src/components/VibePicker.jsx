import { VIBES, vibeGradient } from "../lib/vibes.js";

export default function VibePicker({ value, onChange }) {
  return (
    <div className="vibe-pick" role="radiogroup" aria-label="Film vibe">
      {Object.entries(VIBES).map(([key, v]) => (
        <button
          type="button"
          key={key}
          role="radio"
          aria-checked={value === key}
          className={`vibe-opt ${value === key ? "sel" : ""}`}
          onClick={() => onChange(key)}
        >
          <div className="vibe-swatch" style={{ background: vibeGradient(key) }} />
          <h4>{v.name}</h4>
          <p>{v.desc}</p>
        </button>
      ))}
    </div>
  );
}
