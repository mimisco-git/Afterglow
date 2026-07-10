import { useEffect } from "react";
import { streamEvent } from "../lib/api.js";

/** Subscribe to an event's SSE channel for the lifetime of a component. */
export function useEventStream(code, handlers) {
  useEffect(() => {
    if (!code) return;
    return streamEvent(code, handlers);
    // handlers is intentionally captured once per code; callers pass stable fns
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);
}
