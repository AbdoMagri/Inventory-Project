import { NavLink } from "react-router-dom";
import { Auth } from "../context/AuthContext";
import { navSections } from "./navItems";

export default function Sidebar({ open }) {
  const { user, signOut } = Auth();

  const can = (item) => {
  if (!item.permission) return true;
  return [].concat(item.permission).some((p) => user.permissions?.includes(p));
};

  const initials = (user.fullName || user.username || "?")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <aside className={open ? "sidebar open" : "sidebar"}>
      <div className="sidebar-brand">
        <span className="brand-logo">▣</span>
        <span className="brand-name">Inventory</span>
      </div>

      <div className="workspace">
        <span className="workspace-icon">⌂</span>
        <div>
          <div className="workspace-name">{user.udto.accountName}</div>
          <div className="workspace-sub">{user.role}</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navSections.map((section) => {
          const items = section.items.filter(can);
          if (items.length === 0) return null;
          return (
            <div key={section.label} className="nav-section">
              <div className="eyebrow nav-label">{section.label}</div>
              {items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    isActive ? "nav-item active" : "nav-item"
                  }
                >
                  <span className="nav-icon">{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </div>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        {user.permissions?.includes("EditAccount") && (<NavLink
          to="/settings"
          className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}
        >
          <span className="nav-icon">⚙</span>
          Settings
        </NavLink>)}

        <div className="user-block">
          <span className="avatar">{initials}</span>
          <div className="user-info">
            <div className="user-name">{user.fullName}</div>
            <div className="user-role">{user.role}</div>
          </div>
          <button className="logout-btn" onClick={signOut} title="Logout">
            ⏻
          </button>
        </div>
      </div>
    </aside>
  );
}