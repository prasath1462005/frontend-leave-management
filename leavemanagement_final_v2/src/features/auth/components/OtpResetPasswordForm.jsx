import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AppIcon } from "../../../components/icons/AppIcon";
import { authService } from "../services/authService";

function OtpResetPasswordForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const presetEmail = useMemo(() => searchParams.get("email")?.trim() ?? "", [searchParams]);

  const [email, setEmail] = useState(presetEmail);
  const [otp, setOtp] = useState("");
  const [passwords, setPasswords] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("idle");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleOtpChange = (event) => {
    const nextValue = event.target.value.replace(/\D/g, "").slice(0, 6);
    setOtp(nextValue);
    setError("");
    setMessage("");
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;
    setPasswords((current) => ({
      ...current,
      [name]: value,
    }));
    setError("");
    setMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedEmail = email.trim();
    const otpValue = otp.trim();

    if (!trimmedEmail) {
      setError("Email is required.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Enter a valid email address.");
      return;
    }

    if (otpValue.length !== 6) {
      setError("Enter the 6-digit OTP.");
      return;
    }

    if (!passwords.newPassword.trim()) {
      setError("New password is required.");
      return;
    }

    if (passwords.newPassword.trim().length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setError("New password and confirm password must match.");
      return;
    }

    setStatus("loading");
    setError("");

    try {
      const response = await authService.resetPassword({
        email: trimmedEmail,
        otp: otpValue,
        newPassword: passwords.newPassword.trim(),
      });
      setStatus("succeeded");
      setMessage(response.message);
      window.setTimeout(() => navigate("/login", { replace: true }), 1200);
    } catch (resetError) {
      setStatus("failed");
      setError(resetError.response?.data?.message ?? "Unable to reset password.");
    }
  };

  return (
    <form className="reset-form" noValidate onSubmit={handleSubmit}>
      <div className="tool-desc-title">
        <AppIcon name="lock" size={14} className="inline-icon" />
        Reset Password
      </div>
      <p className="forgot-panel-text">
        Enter the OTP from your email and set a new password.
      </p>

      <div className="input-group-field">
        <label htmlFor="resetEmail"><span className="label-with-mark">Email Address <span className="required-mark">*</span></span></label>
        <div className="input-wrapper">
          <AppIcon name="mail" size={12} className="input-icon-left" />
          <input
            id="resetEmail"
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

      <div className="input-group-field">
        <label htmlFor="otpInput"><span className="label-with-mark">One-Time Password <span className="required-mark">*</span></span></label>
        <div className="input-wrapper">
          <AppIcon name="shield" size={12} className="input-icon-left" />
          <input
            id="otpInput"
            className="otp-simple-input"
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="Enter 6 digit OTP"
            value={otp}
            onChange={handleOtpChange}
          />
        </div>
      </div>

      <div className="input-group-field">
        <label htmlFor="newPassword"><span className="label-with-mark">New Password <span className="required-mark">*</span></span></label>
        <div className="input-wrapper">
          <AppIcon name="diamond" size={12} className="input-icon-left" />
          <input
            id="newPassword"
            name="newPassword"
            type={showNewPassword ? "text" : "password"}
            placeholder="Enter new password"
            value={passwords.newPassword}
            onChange={handlePasswordChange}
          />
          <button
            type="button"
            className="toggle-password"
            onClick={() => setShowNewPassword((current) => !current)}
          >
            <AppIcon name={showNewPassword ? "eye-off" : "eye"} size={14} />
          </button>
        </div>
      </div>

      <div className="input-group-field">
        <label htmlFor="confirmPassword"><span className="label-with-mark">Confirm Password <span className="required-mark">*</span></span></label>
        <div className="input-wrapper">
          <AppIcon name="diamond" size={12} className="input-icon-left" />
          <input
            id="confirmPassword"
            name="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Confirm new password"
            value={passwords.confirmPassword}
            onChange={handlePasswordChange}
          />
          <button
            type="button"
            className="toggle-password"
            onClick={() => setShowConfirmPassword((current) => !current)}
          >
            <AppIcon name={showConfirmPassword ? "eye-off" : "eye"} size={14} />
          </button>
        </div>
      </div>

      {error ? <span className="error-message">{error}</span> : null}
      {message ? <span className="success-message">{message}</span> : null}

      <button type="submit" className="submit-btn" disabled={status === "loading"}>
        {status === "loading" ? "Resetting..." : "Reset Password"}
      </button>

      <Link to="/forgot-password" className="reset-link-back">
        Back
      </Link>
    </form>
  );
}

export default OtpResetPasswordForm;
