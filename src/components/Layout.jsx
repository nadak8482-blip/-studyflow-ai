
import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { Bell, Search, LogOut, Sparkles } from "lucide-react";
import { supabase } from "../supabase";
import Sidebar from "./Sidebar";
import "./Pages.css";

export default function Layout() {
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);

    const { error } = await supabase.auth.signOut();

    setLoggingOut(false);

    if (error) {
      alert("Logout failed: " + error.message);
      return;
    }

    navigate("/login", { replace: true });
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <header className="top-header">
          <div className="header-search">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search anything..."
              aria-label="Search"
            />
          </div>

          <div className="header-actions">
            <button
              className="notification-btn"
              aria-label="Notifications"
              type="button"
            >
              <Bell size={20} />
              <span className="notification-dot" />
            </button>

            <div className="header-profile">
              <div className="profile-avatar">N</div>
              <div className="profile-info">
                <strong>Nody</strong>
                <span>Student</span>
              </div>
            </div>

            <button
              className="header-logout"
              onClick={handleLogout}
              disabled={loggingOut}
              type="button"
              title="Log out"
            >
              <LogOut size={17} />
              <span>{loggingOut ? "Logging out..." : "Log out"}</span>
            </button>
          </div>
        </header>

        <section className="page-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
