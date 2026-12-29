import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { useEffect, useState } from "react";
import "./layout.css";

export default function MainLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  return (
    <div className="app-shell">
      <Sidebar open={open}/>
      {open && <div className="sidebar-backdrop" onClick={() => setOpen(false)} />}
      <div className="app-main">
        <Topbar onMenu={() => setOpen(true)}/>
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}