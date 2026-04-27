import { NavLink } from "react-router-dom";

const logoMark = (
  <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" width="26" height="26">
    <circle cx="20" cy="20" r="17" stroke="#163C48" strokeWidth="2.5" fill="#fff" />
    <line x1="20" y1="20" x2="20" y2="9" stroke="#163C48" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="20" y1="20" x2="29" y2="23" stroke="#2ec4b0" strokeWidth="2" strokeLinecap="round" />
    <circle cx="20" cy="20" r="2" fill="#163C48" />
    <line x1="20" y1="4" x2="20" y2="7" stroke="#163C48" strokeWidth="1.5" />
    <line x1="20" y1="33" x2="20" y2="36" stroke="#163C48" strokeWidth="1.5" />
    <line x1="4" y1="20" x2="7" y2="20" stroke="#163C48" strokeWidth="1.5" />
    <line x1="33" y1="20" x2="36" y2="20" stroke="#163C48" strokeWidth="1.5" />
  </svg>
);

function AppHeader({ homePath, notificationCenter, onLogout }) {
  return (
    <header className="top-header">
      <NavLink className="logo-wrap" to={homePath}>
        <div className="logo-circle">{logoMark}</div>
        <div className="logo-text">
          <span className="brand">TimeAway</span>
          <span className="sub">Smart Leave Management</span>
        </div>
      </NavLink>

      <div className="header-right">
        {notificationCenter}

        <button className="btn-logout" onClick={onLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}

export default AppHeader;
