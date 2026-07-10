import { Link, useNavigate } from "react-router-dom";

export default function Nav() {
  const nav = useNavigate();
  return (
    <nav className="glass">
      <Link to="/" className="logo" aria-label="AfterGlow home">
        <div className="logo-mark" />
        <span>AfterGlow</span>
      </Link>
      <div className="nav-links">
        <button className="nav-link hide-m" onClick={() => nav("/sample")}>Sample premiere</button>
        <button className="btn btn-primary small" onClick={() => nav("/create")}>Create an event</button>
      </div>
    </nav>
  );
}
