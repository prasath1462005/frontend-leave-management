import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AppIcon } from "../../../components/icons/AppIcon";
import { authService } from "../services/authService";

function ForgotPasswordRequestForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email ?? "");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("idle");

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Email is required.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Enter a valid email address.");
      return;
    }

    setStatus("loading");
    setError("");

    try {
      await authService.forgotPassword({ email: trimmedEmail });
      navigate(`/reset-password?email=${encodeURIComponent(trimmedEmail)}`, {
        replace: true,
      });
    } catch (requestError) {
      setStatus("failed");
      setError(requestError.response?.data?.message ?? "Unable to send OTP.");
    }
  };

  return (
    <form className="reset-form" noValidate onSubmit={handleSubmit}>
      <div className="tool-desc-title">
        <AppIcon name="mail" size={14} className="inline-icon" />
        Forgot Password
      </div>
      <p className="forgot-panel-text">
        Enter your email address. We will send a 6 digit OTP.
      </p>

      <div className="input-group-field">
        <label htmlFor="forgotPasswordEmail"><span className="label-with-mark">Email Address <span className="required-mark">*</span></span></label>
        <div className="input-wrapper">
          <AppIcon name="mail" size={12} className="input-icon-left" />
          <input
            id="forgotPasswordEmail"
            type="email"
            placeholder="your.email@company.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setError("");
            }}
          />
        </div>
      </div>

      {error ? <span className="error-message">{error}</span> : null}

      <button type="submit" className="submit-btn" disabled={status === "loading"}>
        {status === "loading" ? "Sending OTP..." : "Send OTP"}
      </button>

      <Link to="/login" className="reset-link-back">
        Back to sign in
      </Link>
    </form>
  );
}

export default ForgotPasswordRequestForm;
