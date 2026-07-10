import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import RenderSequence from "../components/RenderSequence.jsx";
import { api } from "../lib/api.js";
import { useEventStream } from "../hooks/useEventStream.js";

export default function RenderStatus() {
  const { code } = useParams();
  const nav = useNavigate();
  const [line, setLine] = useState("Gathering every memory…");
  const [pct, setPct] = useState(4);
  const [swapping, setSwapping] = useState(false);

  useEffect(() => {
    api.getEvent(code)
      .then(({ event }) => { if (event.status === "premiered") nav(`/f/${code}`); })
      .catch(() => nav("/"));
  }, [code, nav]);

  useEventStream(code, {
    progress: ({ line: l, pct: p }) => {
      setSwapping(true);
      setTimeout(() => { setLine(l); setSwapping(false); }, 420);
      setPct(p);
    },
    status: ({ status }) => {
      if (status === "premiered") setTimeout(() => nav(`/f/${code}`), 900);
    },
  });

  return <RenderSequence line={line} pct={pct} swapping={swapping} />;
}
