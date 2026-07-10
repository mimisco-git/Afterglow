/**
 * Higgsfield platform adapter.
 *
 * Every AI stage of the pipeline flows through this module. With
 * HIGGSFIELD_API_KEY set, wire each function to the corresponding
 * Higgsfield endpoint (image enhance/grade, image-to-video motion,
 * text-to-video dream shots, audio score). Without a key, each function
 * throws MockMode and the pipeline gracefully falls back to originals,
 * so the whole app remains runnable by anyone who clones the repo.
 *
 * Docs: https://higgsfield.ai (platform / MCP). Endpoint paths below are
 * placeholders to be confirmed against the current API reference.
 */
export class MockMode extends Error {}

const KEY = process.env.HIGGSFIELD_API_KEY;
const BASE = "https://platform.higgsfield.ai/v1";

async function call(pathname, body) {
  if (!KEY) throw new MockMode("HIGGSFIELD_API_KEY not set — mock mode");
  const res = await fetch(`${BASE}${pathname}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${KEY}`,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Higgsfield ${pathname} → ${res.status}`);
  return res.json();
}

/** Color-grade + enhance a photo to the event vibe. Returns a URL. */
export async function gradePhoto(imageUrl, vibePrompt) {
  const out = await call("/images/edit", {
    image_url: imageUrl,
    prompt: `Cinematic color grade: ${vibePrompt}. Preserve subjects and faces. Subtle film grain.`,
  });
  return out.url;
}

/** Animate a still photo into a short motion clip. Returns a URL. */
export async function photoToMotion(imageUrl, vibePrompt) {
  const out = await call("/videos/image-to-video", {
    image_url: imageUrl,
    prompt: `Gentle cinematic motion, slow push-in with soft parallax. ${vibePrompt}. No face distortion.`,
    duration_seconds: 4,
  });
  return out.url;
}

/** Generate an AI establishing / transition shot for the film. */
export async function dreamShot(prompt) {
  const out = await call("/videos/generate", {
    prompt,
    duration_seconds: 4,
    aspect_ratio: "16:9",
  });
  return out.url;
}

/** Generate an original soundtrack matched to the vibe. */
export async function scoreTrack(vibePrompt, seconds = 75) {
  const out = await call("/audio/generate", {
    prompt: `Original emotional event-recap score, ${vibePrompt}. Warm, building, no vocals.`,
    duration_seconds: seconds,
  });
  return out.url;
}

/** Generate a warm spoken opening line for the film. */
export async function voiceover(text) {
  const out = await call("/audio/speech", {
    text,
    voice: "warm_narrator",
  });
  return out.url;
}

/**
 * Safety check before a photo reaches the public wall.
 * Mock mode allows everything (local demo); production must moderate.
 */
export async function moderateImage(imageUrl) {
  if (!KEY) return { ok: true, mock: true };
  const out = await call("/images/moderate", { image_url: imageUrl });
  return { ok: !out.flagged };
}
