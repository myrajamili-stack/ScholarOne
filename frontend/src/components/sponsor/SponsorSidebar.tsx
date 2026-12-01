import Icon from "../advisor/AdvisorIcon";
import { NavLink } from "react-router-dom";
import { getStoredUser } from "../../utils/authStorage";
import { getInitials } from "../../utils/userDisplay";

const sponsorNavItems = [
  { label: "Dashboard", path: "/sponsor/dashboard", icon: "home" },
  { label: "My Scholarships", path: "/sponsor/scholarships", icon: "layers" },
  { label: "Add Scholarship", path: "/sponsor/add-scholarship", icon: "quiz" },
  { label: "Applications", path: "/sponsor/applications", icon: "users" },
  { label: "Statistics", path: "/sponsor/statistics", icon: "chart" },
  { label: "Appeals", path: "/sponsor/appeals", icon: "shield" },
  { label: "Messages", path: "/sponsor/messages", icon: "message" },
  { label: "Settings", path: "/sponsor/settings", icon: "settings" },
] as const;

function SponsorSidebar() {
  const user = getStoredUser();
  const displayName = user?.full_name || "Sponsorship Provider";

  return (
    <aside className="sponsor-sidebar portal-sidebar">
      <div className="sponsor-brand">
        <NavLink to="/sponsor/dashboard" className="sponsor-logo portal-sidebar-logo">
          Scholar<span className="portal-sidebar-word-accent">One</span>
        </NavLink>
        <p>Your Pathway. Your Future.</p>
      </div>

      <p className="sponsor-role-label">Sponsorship Provider</p>

      <nav className="sponsor-nav portal-sidebar-nav" aria-label="Sponsorship provider navigation">
        {sponsorNavItems.map((item) => (
          <NavLink key={item.path} to={item.path} className={({ isActive }) => `sponsor-nav-link${isActive ? " active" : ""}`}>
            <span><Icon name={item.icon} /></span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sponsor-user-card portal-sidebar-footer">
        <div className="sponsor-avatar small">{getInitials(displayName)}</div>
        <div>
          <strong>{displayName}</strong>
          <span>Provider Account</span>
        </div>
      </div>
    </aside>
  );
}

export default SponsorSidebar;
