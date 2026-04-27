import { AppIcon } from "../../../components/icons/AppIcon";
import loginSideImage from "../../../assets/istockphoto-846288120-612x612.jpg";
import LoginForm from "../components/LoginForm";

function ClockIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      width="28"
      height="28"
      style={{ color: "#c8d4d6" }}
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function LoginPage() {
  return (
    <div className="login-screen">
      <div className="animated-bg">
        <div className="circle circle-1" />
        <div className="circle circle-2" />
        <div className="circle circle-3" />
      </div>

      <div className="page-header">
        <div className="logo-badge">
          <ClockIcon />
        </div>
        <h1>TimeAway</h1>
        <h2>Leave Management System</h2>
      </div>

      <div className="login-box">
        <div className="login-wrapper">
          <div className="left-panel">
            <img src={loginSideImage} alt="Office team workspace" className="building-img" />
            <div className="features-overlay">
              <h3>Welcome Back!</h3>
              <p>Your smart leave management solution</p>
              <div className="feature-tags">
                <span className="tag">
                  <AppIcon name="bolt" size={14} className="tag-icon" />
                  Fast &amp; Easy
                </span>
                <span className="tag">
                  <AppIcon name="shield" size={14} className="tag-icon" />
                  Secure
                </span>
                <span className="tag">
                  <AppIcon name="analytics" size={14} className="tag-icon" />
                  Analytics
                </span>
              </div>
            </div>
          </div>

          <div className="right-panel">
            <div className="top-right">
              <div className="language-wrapper">
                <AppIcon name="globe" size={14} className="inline-icon" />
                <span>Language</span>
                <select className="language-select" defaultValue="en">
                  <option value="en">EN</option>
                  <option value="ta">Tamil</option>
                  <option value="hi">Hindi</option>
                </select>
              </div>
            </div>

            <div className="form-container">
              <LoginForm />

              <div className="tool-description">
                <div className="tool-desc-title">
                  <AppIcon name="info" size={14} className="inline-icon" />
                  About TimeAway
                </div>
                <p className="tool-desc-text">
                  TimeAway is a comprehensive <strong>Leave Management System</strong> designed
                  to simplify how your organisation tracks, manages, and approves employee leave
                  all from one smart dashboard.
                </p>
                <div className="tool-features">
                  <div className="tool-feature-item">
                    <AppIcon name="check-circle" size={14} className="tool-feature-icon" />
                    <span>Apply and approve leave requests in real-time</span>
                  </div>
                  <div className="tool-feature-item">
                    <AppIcon name="check-circle" size={14} className="tool-feature-icon" />
                    <span>Track balances across all leave types</span>
                  </div>
                  <div className="tool-feature-item">
                    <AppIcon name="check-circle" size={14} className="tool-feature-icon" />
                    <span>Manage team schedules and avoid conflicts</span>
                  </div>
                  <div className="tool-feature-item">
                    <AppIcon name="check-circle" size={14} className="tool-feature-icon" />
                    <span>Policy rules for accruals, carry-forward and encashment</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
