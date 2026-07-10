import { useEffect, useRef } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import AuroraBackground from "./components/AuroraBackground.jsx";
import Nav from "./components/Nav.jsx";
import { ToastProvider } from "./hooks/useToast.jsx";
import Landing from "./pages/Landing.jsx";
import CreateEvent from "./pages/CreateEvent.jsx";
import HostDashboard from "./pages/HostDashboard.jsx";
import GuestUpload from "./pages/GuestUpload.jsx";
import RenderStatus from "./pages/RenderStatus.jsx";
import Premiere from "./pages/Premiere.jsx";
import SamplePremiere from "./pages/SamplePremiere.jsx";
import PartyMode from "./pages/PartyMode.jsx";
import Teaser from "./pages/Teaser.jsx";

/** Desktop-only micro-interaction layer: cursor glow + magnetic CTAs. */
function PointerLayer() {
  const glowRef = useRef(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    let raf = 0;
    const onMove = (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (glowRef.current) {
          glowRef.current.style.transform = `translate(${e.clientX - 150}px, ${e.clientY - 150}px)`;
        }
        document.querySelectorAll(".btn-primary").forEach((b) => {
          const r = b.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          const d = Math.hypot(dx, dy);
          b.style.translate = d < 130 ? `${dx * 0.12}px ${dy * 0.12}px` : "";
        });
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => { window.removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); };
  }, []);

  return <div className="cursor-glow" ref={glowRef} aria-hidden="true" />;
}

function Chrome() {
  const { pathname } = useLocation();
  const party = pathname.startsWith("/party/");
  return (
    <>
      <AuroraBackground />
      {!party && <Nav />}
      <PointerLayer />
      <main>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/create" element={<CreateEvent />} />
          <Route path="/h/:code" element={<HostDashboard />} />
          <Route path="/e/:code" element={<GuestUpload />} />
          <Route path="/render/:code" element={<RenderStatus />} />
          <Route path="/f/:code" element={<Premiere />} />
          <Route path="/t/:code" element={<Teaser />} />
          <Route path="/party/:code" element={<PartyMode />} />
          <Route path="/sample" element={<SamplePremiere />} />
        </Routes>
      </main>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Chrome />
      </ToastProvider>
    </BrowserRouter>
  );
}
