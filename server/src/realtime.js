/**
 * Server-Sent Events hub. One channel per event code.
 * The memory wall and the render screen both subscribe here,
 * so uploads and pipeline progress appear live with no polling.
 */
const channels = new Map(); // code -> Set<res>

export function subscribe(code, res) {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  });
  res.write(`event: hello\ndata: {}\n\n`);

  if (!channels.has(code)) channels.set(code, new Set());
  channels.get(code).add(res);

  const ping = setInterval(() => res.write(`: ping\n\n`), 25000);
  res.on("close", () => {
    clearInterval(ping);
    channels.get(code)?.delete(res);
  });
}

export function broadcast(code, type, payload) {
  const subs = channels.get(code);
  if (!subs) return;
  const frame = `event: ${type}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of subs) res.write(frame);
}
