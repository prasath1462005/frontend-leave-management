import { NavLink } from "react-router-dom";
import { AppIcon } from "../icons/AppIcon";

function AppSidebar({ profilePath, initials, displayName, roleLabel, navItems }) {
  return (
    <aside className="sidebar">
      <div className="profile-block">
        <NavLink className="avatar-ring-link" to={profilePath}>
          <div className="avatar-ring">
            <div className="avatar-inner">
              <span className="avatar-initials">{initials}</span>
            </div>
          </div>
        </NavLink>
        <div className="profile-name">{displayName}</div>
        <div className="profile-role">{roleLabel}</div>
        <div className="online-pill">
          <span className="dot" />
          <span>Online</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            <span className="nav-icon">
              <AppIcon name={item.icon} size={22} />
            </span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <p>TimeAway v2.0</p>
      </div>
    </aside>
  );
}

export default AppSidebar;
