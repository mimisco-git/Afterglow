/**
 * Selects the best moments for the film.
 *
 * 1. Guarantee: every contributor gets at least one photo in.
 * 2. Hearts: the crowd's favourites fill remaining slots.
 * 3. Chronology: restore upload order for a natural arc.
 * 4. Finale: the single most-loved moment closes the film.
 *
 * On the Higgsfield deployment, vision models add sharpness, exposure,
 * face-quality, and near-duplicate scoring on top of this.
 */
const MAX_SLIDES = 18;

export function curate(mediaList) {
  if (mediaList.length === 0) return [];

  const hearts = (m) => m.hearts || 0;
  const picked = new Map();

  // 1. one per contributor (their most-loved shot)
  const byWho = new Map();
  for (const m of mediaList) {
    if (!byWho.has(m.who)) byWho.set(m.who, []);
    byWho.get(m.who).push(m);
  }
  for (const list of byWho.values()) {
    const best = [...list].sort((a, b) => hearts(b) - hearts(a))[0];
    if (picked.size < MAX_SLIDES) picked.set(best.id, best);
  }

  // 2. fill remaining seats by hearts, then recency
  const rest = mediaList
    .filter((m) => !picked.has(m.id))
    .sort((a, b) => hearts(b) - hearts(a) || b.createdAt - a.createdAt);
  for (const m of rest) {
    if (picked.size >= MAX_SLIDES) break;
    picked.set(m.id, m);
  }

  // 3. chronology, 4. finale
  const ordered = [...picked.values()].sort((a, b) => a.createdAt - b.createdAt);
  const finale = [...ordered].sort((a, b) => hearts(b) - hearts(a))[0];
  if (finale && hearts(finale) > 0) {
    const i = ordered.indexOf(finale);
    ordered.splice(i, 1);
    ordered.push(finale);
  }
  return ordered;
}
