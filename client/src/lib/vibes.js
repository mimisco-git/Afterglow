export const VIBES = {
  cinematic: { name: "Cinematic", desc: "Warm amber, deep shadow", colors: ["#2a1430", "#c2542a", "#e8a15c", "#7c3b63", "#1b2340"] },
  golden: { name: "Golden Hour", desc: "Sun-soaked and soft", colors: ["#5c2e14", "#e8863c", "#f7c873", "#d95f4a", "#8a4a2a"] },
  neon: { name: "Neon Nights", desc: "Electric city color", colors: ["#160a2e", "#7c5cff", "#ff5fa2", "#38c7ff", "#2a1450"] },
  vintage: { name: "Vintage Film", desc: "Faded, timeless grain", colors: ["#3a2f22", "#a8845c", "#d9c39a", "#6b7a5a", "#8a6a4a"] },
};

export const DEMO_NAMES = ["Ada", "Tunde", "Chiamaka", "Femi", "Zainab", "Emeka", "Bisi", "Kunle", "Ngozi", "Sara", "David", "Amara", "Seyi", "Lola", "Ify", "Dami"];

export function vibeGradient(key) {
  const p = (VIBES[key] || VIBES.cinematic).colors;
  return `linear-gradient(120deg, ${p[1]}, ${p[2]} 45%, ${p[3]})`;
}

export function fmtDate(d) {
  try {
    return new Date(d + "T12:00:00").toLocaleDateString(undefined, {
      weekday: "long", month: "long", day: "numeric", year: "numeric",
    });
  } catch {
    return d;
  }
}
