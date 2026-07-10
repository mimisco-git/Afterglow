import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Field from "../components/Field.jsx";
import VibePicker from "../components/VibePicker.jsx";
import { api, hostTokenKey } from "../lib/api.js";
import { useToast } from "../hooks/useToast.jsx";

export default function CreateEvent() {
  const nav = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({ name: "", date: "", host: "", vibe: "cinematic" });
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!form.name.trim()) return toast("Give your event a name ✦");
    setBusy(true);
    try {
      const { event, hostToken } = await api.createEvent(form);
      localStorage.setItem(hostTokenKey(event.code), hostToken);
      toast("Event created. Share the code ✦");
      nav(`/h/${event.code}`);
    } catch (err) {
      toast(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel-page">
      <form className="panel glass-strong" onSubmit={submit}>
        <span className="eyebrow">New event</span>
        <h2 className="title" style={{ margin: "12px 0 6px" }}>Set the scene.</h2>
        <p className="sub" style={{ fontSize: 15.5, marginBottom: 30 }}>Thirty seconds now. One film forever.</p>
        <Field label="Event name" placeholder="Ada & Tunde's Wedding" maxLength={48}
          value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <Field label="Date" type="date"
          value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        <Field label="Hosted by" placeholder="Your name" maxLength={32}
          value={form.host} onChange={(e) => setForm({ ...form, host: e.target.value })} />
        <div className="field">
          <label>Film vibe</label>
          <VibePicker value={form.vibe} onChange={(vibe) => setForm({ ...form, vibe })} />
        </div>
        <button className="btn btn-primary" style={{ width: "100%", marginTop: 8 }} disabled={busy}>
          {busy ? "Creating…" : "Create event →"}
        </button>
      </form>
    </section>
  );
}
