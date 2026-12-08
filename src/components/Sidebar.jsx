
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  CheckSquare,
  Timer,
  ChartNoAxesCombined,
  Gift,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "My Subjects", path: "/subjects", icon: BookOpen },
  { name: "My Tasks", path: "/tasks", icon: CheckSquare },
  { name: "Study Timer", path: "/timer", icon: Timer },
  { name: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
  { name: "My Rewards", path: "/rewards", icon: Gift },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Sparkles size={24} strokeWidth={2.2} />
        </div>

        <div className="sidebar-brand">
          <h2>StudyFlow</h2>
          <span>AI STUDY PLANNER</span>
        </div>
      </div>

      <div className="sidebar-navigation">
        <p className="menu-label">MENU</p>

        <nav className="sidebar-menu">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
              >
                <span className="sidebar-link-icon">
                  <Icon size={19} strokeWidth={2} />
                </span>

                <span className="sidebar-link-text">{item.name}</span>

                <ArrowUpRight
                  className="sidebar-link-arrow"
                  size={15}
                />
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-quote">
        <div className="quote-icon">
          <Sparkles size={19} />
        </div>

        <h3>Keep going!</h3>
        <p>Small steps every day lead to big achievements.</p>

        <div className="quote-decoration">
          <Sparkles size={15} />
        </div>
      </div>

      <div className="sidebar-footer">
        <span className="sidebar-status-dot" />
        Your learning journey starts here
      </div>
    </aside>
  );
}
