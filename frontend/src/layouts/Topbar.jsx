import { useLocation } from "react-router-dom";
import { Auth } from "../context/AuthContext";

export default function Topbar() {
  const { pathname } = useLocation();
  const { user } = Auth();

  const page = pathname.split("/")[1] || "dashboard";
  const title = page.charAt(0).toUpperCase() + page.slice(1);

  const initials = (user.fullName || user.username || "?")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="topbar">
      <div className="breadcrumb">
        <span className="muted">Workspace</span>
        <span className="muted"> / </span>
        <strong>{title}</strong>
      </div>
      <span className="avatar">{initials}</span>
    </header>
  );
}