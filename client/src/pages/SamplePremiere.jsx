import { useEffect, useMemo, useState } from "react";
import RenderSequence from "../components/RenderSequence.jsx";
import PremierePlayer from "../components/PremierePlayer.jsx";
import { demoPhoto } from "../lib/demoPhoto.js";
import { DEMO_NAMES } from "../lib/vibes.js";

const LINES = [
  "Gathering every memory…",
  "Choosing the moments that matter…",
  "Grading each frame to your vibe…",
  "Adding motion to still photographs…",
  "Dreaming the establishing shots…",
  "Scoring the soundtrack…",
  "Rolling the credits…",
];

/** A zero-backend tour of the product: judges feel it in 20 seconds. */
export default function SamplePremiere() {
  const [step, setStep] = useState(0);
  const [swapping, setSwapping] = useState(false);
  const [done, setDone] = useState(false);

  const film = useMemo(() => ({
    title: "Ada & Tunde's Wedding",
    date: "2026-07-04",
    vibe: "cinematic",
    soundtrack: null,
    slides: Array.from({ length: 16 }, (_, i) => ({
      src: demoPhoto(i + 21, "cinematic"),
      who: DEMO_NAMES[i % DEMO_NAMES.length],
      motion: i % 2 ? "kb-b" : "kb-a",
    })),
    credits: [...new Set(Array.from({ length: 16 }, (_, i) => DEMO_NAMES[i % DEMO_NAMES.length]))],
  }), []);

  useEffect(() => {
    if (done) return;
    const hold = setTimeout(() => {
      setSwapping(true);
      const swap = setTimeout(() => {
        setSwapping(false);
        if (step + 1 >= LINES.length) setDone(true);
        else setStep((s) => s + 1);
      }, 420);
      return () => clearTimeout(swap);
    }, 1500);
    return () => clearTimeout(hold);
  }, [step, done]);

  if (!done) {
    return (
      <RenderSequence
        line={LINES[step]}
        pct={Math.round(((step + 1) / LINES.length) * 100)}
        swapping={swapping}
      />
    );
  }

  return (
    <section className="premiere">
      <PremierePlayer film={film} />
    </section>
  );
}
