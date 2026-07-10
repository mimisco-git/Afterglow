/** Thin client for the AfterGlow API. */
async function json(res) {
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
  return body;
}

export const api = {
  createEvent: (data) =>
    fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(json),

  getEvent: (code) => fetch(`/api/events/${code}`).then(json),
  getFilm: (code) => fetch(`/api/events/${code}/film`).then(json),
  getGallery: () => fetch("/api/gallery").then(json),

  uploadPhotos: (code, who, blobs) => {
    const fd = new FormData();
    fd.append("who", who);
    blobs.forEach((b, i) => fd.append("photos", b, `photo-${i}.jpg`));
    return fetch(`/api/events/${code}/media`, { method: "POST", body: fd }).then(json);
  },

  heart: (code, mediaId) =>
    fetch(`/api/events/${code}/media/${mediaId}/heart`, { method: "POST" }).then(json),

  startRender: (code, hostToken) =>
    fetch(`/api/events/${code}/render`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hostToken }),
    }).then(json),

  exportFilm: (code, aspect = "16x9") =>
    fetch(`/api/events/${code}/export?aspect=${aspect}`, { method: "POST" }).then(json),
};

/** Subscribe to an event's live channel. Returns an unsubscribe fn. */
export function streamEvent(code, handlers) {
  const es = new EventSource(`/api/events/${code}/stream`);
  for (const [type, fn] of Object.entries(handlers)) {
    es.addEventListener(type, (e) => fn(JSON.parse(e.data)));
  }
  return () => es.close();
}

export const hostTokenKey = (code) => `ag_host_${code}`;

export function whatsappShare(text, url) {
  return `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`;
}
