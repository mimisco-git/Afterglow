import { useEffect, useState } from "react";
import { extractPalette } from "../lib/palette.js";

/** Derives accent CSS variables from an event's own photos. */
export function useEventTheme(media) {
  const [theme, setTheme] = useState(null);
  const urls = media.slice(0, 4).map((m) => m.url || m.src).join("|");

  useEffect(() => {
    if (!urls) return;
    let alive = true;
    extractPalette(urls.split("|")).then((p) => alive && p && setTheme(p));
    return () => { alive = false; };
  }, [urls]);

  return {
    style: theme ? { "--amber": theme.amber, "--rose": theme.rose, "--violet": theme.violet } : undefined,
    shaderColors: theme?.shader,
  };
}
