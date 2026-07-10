import { BrowserRouter, Routes, Route } from "react-router-dom";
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

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuroraBackground />
        <Nav />
        <main>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/create" element={<CreateEvent />} />
            <Route path="/h/:code" element={<HostDashboard />} />
            <Route path="/e/:code" element={<GuestUpload />} />
            <Route path="/render/:code" element={<RenderStatus />} />
            <Route path="/f/:code" element={<Premiere />} />
            <Route path="/sample" element={<SamplePremiere />} />
          </Routes>
        </main>
      </ToastProvider>
    </BrowserRouter>
  );
}
