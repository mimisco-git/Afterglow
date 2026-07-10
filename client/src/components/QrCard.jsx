import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { useToast } from "../hooks/useToast.jsx";

export default function QrCard({ code }) {
  const [qr, setQr] = useState("");
  const toast = useToast();
  const url = `${window.location.origin}/e/${code}`;

  useEffect(() => {
    QRCode.toDataURL(url, { width: 340, margin: 1, color: { dark: "#0a0a12", light: "#ffffff" } })
      .then(setQr)
      .catch(() => setQr(""));
  }, [url]);

  const copy = () =>
    navigator.clipboard?.writeText(url).then(() => toast("Link copied ✦")).catch(() => toast(url));

  return (
    <div className="qr-card glass-strong">
      <span className="eyebrow" style={{ justifyContent: "center" }}>Guests scan to join</span>
      <div className="qr-frame">
        {qr ? <img src={qr} alt={`QR code for ${url}`} width="168" height="168" />
            : <div className="qr-fallback">{code}</div>}
      </div>
      <div className="event-link">
        <code>{url.replace(/^https?:\/\//, "")}</code>
        <button className="btn btn-ghost small" style={{ padding: "6px 12px" }} onClick={copy}>Copy</button>
      </div>
      <p className="caption" style={{ marginTop: 16 }}>Print it. Table cards, screens, anywhere.</p>
    </div>
  );
}
