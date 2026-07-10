/**
 * Selects the best moments for the film.
 *
 * Heuristics used here (upload order, contributor diversity, cap) keep the
 * mock pipeline honest. On the Higgsfield deployment, quality scoring is
 * delegated to vision models: sharpness, exposure, faces, near-duplicates.
 */
const MAX_SLIDES = 18;

export function curate(mediaList) {
  if (mediaList.length <= MAX_SLIDES) return [...mediaList];

  // Round-robin across contributors so the credits tell a communal story:
  // everyone who shared has a real chance of appearing in the film.
  const byWho = new Map();
  for (const m of mediaList) {
    if (!byWho.has(m.who)) byWho.set(m.who, []);
    byWho.get(m.who).push(m);
  }
  const queues = [...byWho.values()];
  const picked = [];
  let i = 0;
  while (picked.length < MAX_SLIDES && queues.some((q) => q.length)) {
    const q = queues[i % queues.length];
    if (q.length) picked.push(q.shift());
    i++;
  }
  // Restore chronological order for a natural arc through the night.
  picked.sort((a, b) => a.createdAt - b.createdAt);
  return picked;
}
