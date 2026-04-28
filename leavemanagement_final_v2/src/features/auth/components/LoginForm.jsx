import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AppIcon } from "../../../components/icons/AppIcon";
import { useAppDispatch, useAppSelector } from "../../../hooks/redux";
import { login } from "../slices/authSlice";
import { getDashboardPath } from "../utils/getDashboardPath";

const initialValues = {
  email: "",
  password: "",
  keepLogged: false,
};

function LoginForm() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { status, error, token, roleName } = useAppSelector((state) => state.auth);

  const [values, setValues] = useState(() => ({
    ...initialValues,
    email: localStorage.getItem("userEmail") || "",
    keepLogged: localStorage.getItem("keepLoggedIn") === "true",
  }));
  const [fieldErrors, setFieldErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [toast, setToast] = useState(null);

  const emailValid = useMemo(
    () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()),
    [values.email]
  );

  useEffect(() => {
    if (!token) {
      return;
    }

    const destination = location.state?.from?.pathname ?? getDashboardPath(roleName);

    if (location.pathname !== destination) {
      navigate(destination, { replace: true });
    }
  }, [token, roleName, location.pathname, location.state?.from?.pathname, navigate]);

  useEffect(() => {
    if (!toast) {
      return undefined;
    }

    const timeout = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const validate = () => {
    const nextErrors = {};

    if (!values.email.trim()) {
      nextErrors.email = "Email is required";
    } else if (!emailValid) {
      nextErrors.email = "Invalid email format";
    }

    if (!values.password) {
      nextErrors.password = "Password is required";
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setValues((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));

    setFieldErrors((current) => ({
      ...current,
      [name]: "",
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    const action = await dispatch(
      login({
        email: values.email.trim(),
        password: values.password,
        rememberSession: values.keepLogged,
      })
    );

    if (login.fulfilled.match(action)) {
      const dashboardPath = getDashboardPath(action.payload.roleName);

      if (values.keepLogged) {
        localStorage.setItem("keepLoggedIn", "true");
        localStorage.setItem("userEmail", values.email.trim());
      } else {
        localStorage.removeItem("keepLoggedIn");
        localStorage.removeItem("userEmail");
      }

      setToast({ type: "success", message: "Login successful! Redirecting..." });

      if (dashboardPath !== "/login") {
        window.setTimeout(() => navigate(dashboardPath, { replace: true }), 800);
      }
      return;
    }

    setToast({
      type: "error",
      message: action.payload || "Login failed. Please try again.",
    });
  };

  return (
    <>
      <form id="loginForm" noValidate onSubmit={handleSubmit}>
        <div className="input-group-field">
          <label htmlFor="emailId">
            <AppIcon name="mail" size={14} className="label-icon" />
            <span className="label-with-mark">Email Address <span className="required-mark">*</span></span>
          </label>
          <div className="input-wrapper">
            <AppIcon name="circle" size={12} className="input-icon-left" />
            <input
              id="emailId"
              name="email"
              type="email"
              placeholder="your.email@company.com"
              autoComplete="email"
              value={values.email}
              onChange={handleChange}
              onBlur={validate}
            />
            <AppIcon
              name="success"
              size={14}
              className={`success-icon ${emailValid ? "visible" : ""}`}
            />
          </div>
          <span id="emailError" className="error-message">
            {fieldErrors.email || ""}
          </span>
        </div>

        <div className="input-group-field">
          <label htmlFor="password">
            <AppIcon name="lock" size={14} className="label-icon" />
            <span className="label-with-mark">Password <span className="required-mark">*</span></span>
          </label>
          <div className="input-wrapper">
            <AppIcon name="diamond" size={12} className="input-icon-left" />
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              autoComplete="current-password"
              value={values.password}
              onChange={handleChange}
              onBlur={validate}
            />
            <button
              type="button"
              className="toggle-password"
              id="togglePassword"
              onClick={() => setShowPassword((current) => !current)}
            >
              <AppIcon name={showPassword ? "eye-off" : "eye"} size={14} />
            </button>
          </div>
          <span id="passwordError" className="error-message">
            {fieldErrors.password || ""}
          </span>
        </div>

        <div className="checkbox-row">
          <label className="checkbox-label">
            <input
              type="checkbox"
              id="keepLogged"
              name="keepLogged"
              checked={values.keepLogged}
              onChange={handleChange}
            />
            <span className="checkmark" />
            Keep me logged in
          </label>
          <Link
            className="forgot-password"
            to="/forgot-password"
            state={{ email: values.email.trim() }}
          >
            Forgot password?
          </Link>
        </div>

        {error ? <span className="error-message">{error}</span> : null}
        {token && roleName && getDashboardPath(roleName) === "/login" ? (
          <span className="error-message">This account does not have a dashboard route yet.</span>
        ) : null}

        <button type="submit" id="loginBtn" className="submit-btn" disabled={status === "loading"}>
          <span className="btn-text" style={{ display: status === "loading" ? "none" : "inline" }}>
            SIGN IN
          </span>
          <span className="btn-spinner" style={{ display: status === "loading" ? "inline-block" : "none" }}>
            Signing in...
          </span>
        </button>
      </form>

      <div className={`toast-notification ${toast ? "show" : ""}`} id="toast">
        <AppIcon id="toastIcon" name={toast?.type === "error" ? "error" : "check-circle"} size={16} />
        <span id="toastMsg">{toast?.message || ""}</span>
      </div>
    </>
  );
}

export default LoginForm;
