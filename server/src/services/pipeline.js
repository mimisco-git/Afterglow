/**
 * The film pipeline. Runs as a background job per event:
 *
 *   gather → curate → grade → motion → dream shots → score → assemble
 *
 * Progress streams to the render screen over SSE. Each AI stage attempts
 * the Higgsfield adapter and falls back to the original asset in mock
 * mode, so the premiere always ships. Output is a film manifest the
 * client premiere player renders; on the Higgsfield deployment the same
 * manifest drives a server-side 1080p MP4 export.
 */
import { events, media } from "../store.js";
import { broadcast } from "../realtime.js";
import { curate } from "./curation.js";
import * as hf from "./higgsfield.js";

const VIBE_PROMPTS = {
  cinematic: "warm amber highlights, teal-leaning shadows, deep contrast",
  golden: "sun-soaked golden hour warmth, soft bloom, honeyed tones",
  neon: "electric violet and cyan night palette, neon glow",
  vintage: "faded Kodak-style film stock, cream highlights, muted olive",
};

const STAGES = [
  { key: "gather", line: "Gathering every memory…", weight: 1 },
  { key: "curate", line: "Choosing the moments that matter…", weight: 1 },
  { key: "grade", line: "Grading each frame to your vibe…", weight: 3 },
  { key: "motion", line: "Adding motion to still photographs…", weight: 3 },
  { key: "dream", line: "Dreaming the establishing shots…", weight: 2 },
  { key: "score", line: "Scoring the soundtrack…", weight: 2 },
  { key: "assemble", line: "Rolling the credits…", weight: 1 },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const running = new Set();

export async function runPipeline(code) {
  if (running.has(code)) return;
  running.add(code);
  const event = events.byCode(code);
  if (!event) return void running.delete(code);

  const vibePrompt = VIBE_PROMPTS[event.vibe] || VIBE_PROMPTS.cinematic;
  const totalWeight = STAGES.reduce((s, x) => s + x.weight, 0);
  let done = 0;
  const progress = (stage, extra = 0) => {
    const pct = Math.min(99, Math.round(((done + extra) / totalWeight) * 100));
    broadcast(code, "progress", { stage: stage.key, line: stage.line, pct });
  };

  try {
    events.update(code, { status: "rendering" });
    broadcast(code, "status", { status: "rendering" });

    // 1. gather
    progress(STAGES[0]);
    const all = media.forEvent(code);
    await sleep(900);
    done += STAGES[0].weight;

    // 2. curate
    progress(STAGES[1]);
    const picked = curate(all);
    await sleep(900);
    done += STAGES[1].weight;

    // 3 + 4. grade & motion per photo (Higgsfield, mock-safe)
    const slides = [];
    for (let i = 0; i < picked.length; i++) {
      const m = picked[i];
      let src = m.url;
      let video = null;
      try {
        src = await hf.gradePhoto(absolute(m.url), vibePrompt);
      } catch (e) {
        if (!(e instanceof hf.MockMode)) console.error("grade:", e.message);
      }
      try {
        video = await hf.photoToMotion(absolute(src), vibePrompt);
      } catch (e) {
        if (!(e instanceof hf.MockMode)) console.error("motion:", e.message);
      }
      slides.push({
        src,
        video,
        who: m.who,
        duration: 3.4,
        motion: i % 2 ? "kb-b" : "kb-a",
      });
      progress(STAGES[2], ((i + 1) / picked.length) * (STAGES[2].weight + STAGES[3].weight));
      await sleep(hfEnabled() ? 0 : 260);
    }
    done += STAGES[2].weight + STAGES[3].weight;

    // 5. dream shots
    progress(STAGES[4]);
    let dreamShots = [];
    try {
      dreamShots = await Promise.all([
        hf.dreamShot(`Slow drifting bokeh lights, ${vibePrompt}, dreamlike opening shot`),
        hf.dreamShot(`Soft lens flare over a night sky, ${vibePrompt}, closing shot`),
      ]);
    } catch (e) {
      if (!(e instanceof hf.MockMode)) console.error("dream:", e.message);
    }
    await sleep(1100);
    done += STAGES[4].weight;

    // 6. score
    progress(STAGES[5]);
    let soundtrack = null;
    try {
      soundtrack = await hf.scoreTrack(vibePrompt);
    } catch (e) {
      if (!(e instanceof hf.MockMode)) console.error("score:", e.message);
    }
    await sleep(1100);
    done += STAGES[5].weight;

    // 7. assemble manifest (+ voiceover opening line)
    progress(STAGES[6]);
    const credits = [...new Set(picked.map((m) => m.who))];
    let voiceover = null;
    try {
      voiceover = await hf.voiceover(
        `${event.name}. Filmed by ${credits.length} people who were there.`
      );
    } catch (e) {
      if (!(e instanceof hf.MockMode)) console.error("voiceover:", e.message);
    }
    const film = {
      title: event.name,
      date: event.date,
      vibe: event.vibe,
      slides,
      dreamShots,
      soundtrack, // null → client plays its original WebAudio ambient score
      voiceover,
      credits,
      generatedAt: Date.now(),
    };
    await sleep(800);

    events.update(code, { status: "premiered", film });
    broadcast(code, "progress", { stage: "done", line: "Premiere ready.", pct: 100 });
    broadcast(code, "status", { status: "premiered" });
  } catch (err) {
    console.error("pipeline failed:", err);
    events.update(code, { status: "live" });
    broadcast(code, "status", { status: "live", error: "Render failed. Try again." });
  } finally {
    running.delete(code);
  }
}

function hfEnabled() {
  return Boolean(process.env.HIGGSFIELD_API_KEY);
}
function absolute(url) {
  if (/^https?:/.test(url)) return url;
  const base = process.env.PUBLIC_BASE_URL || `http://localhost:${process.env.PORT || 4000}`;
  return base + url;
}
