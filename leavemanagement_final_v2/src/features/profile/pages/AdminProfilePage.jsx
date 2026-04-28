import { useEffect, useMemo, useState } from "react";
import PasswordField from "../../../components/common/PasswordField";
import { useAppDispatch, useAppSelector } from "../../../hooks/redux";
import { formatDate } from "../../../utils/formatters";
import { changeProfilePassword, clearProfileFeedback, saveProfile } from "../slices/profileSlice";

const toInitialValues = (profile) => ({
  fullName: profile?.fullName || "",
  email: profile?.email || "",
  phone: profile?.phone || "",
  location: profile?.location || "",
});

function AdminProfilePage() {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.auth.profile);
  const profileState = useAppSelector((state) => state.profile);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState(() => toInitialValues(profile));
  const [message, setMessage] = useState(null);
  const [pwd, setPwd] = useState({ current: "", next: "", confirm: "" });
  const isSaving = profileState.saveStatus === "loading";
  const isChangingPassword = profileState.passwordStatus === "loading";

  useEffect(() => {
    if (!isEditing) {
      setForm(toInitialValues(profile));
    }
  }, [isEditing, profile]);

  useEffect(() => {
    if (profileState.saveError) {
      setMessage({ type: "error", text: profileState.saveError });
    } else if (profileState.passwordError) {
      setMessage({ type: "error", text: profileState.passwordError });
    } else if (profileState.message) {
      setMessage({ type: "success", text: profileState.message });
    }
  }, [profileState.message, profileState.passwordError, profileState.saveError]);

  const initials = useMemo(() => {
    return (form.fullName || "Admin User")
      .split(" ")
      .map((part) => part[0] || "")
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }, [form.fullName]);

  const handleSave = async () => {
    if (!form.fullName.trim() || !form.email.trim()) {
      setMessage({ type: "error", text: "Name and email are required." });
      return;
    }

    try {
      dispatch(clearProfileFeedback());
      await dispatch(saveProfile(form)).unwrap();
      setIsEditing(false);
      setMessage({
        type: "success",
        text: "Profile saved successfully.",
      });
    } catch (error) {
      setMessage({ type: "error", text: error ?? "Unable to save profile." });
    }
  };

  const handleChangePassword = async () => {
    if (!pwd.current || !pwd.next || !pwd.confirm) {
      setMessage({ type: "error", text: "Fill all password fields." });
      return;
    }
    if (pwd.next.length < 8) {
      setMessage({ type: "error", text: "New password must be at least 8 characters." });
      return;
    }
    if (pwd.next !== pwd.confirm) {
      setMessage({ type: "error", text: "New password and confirm password must match." });
      return;
    }
    try {
      dispatch(clearProfileFeedback());
      const response = await dispatch(changeProfilePassword(pwd)).unwrap();
      setPwd({ current: "", next: "", confirm: "" });
      setMessage({ type: "success", text: response?.message ?? "Password updated successfully." });
    } catch (error) {
      setMessage({ type: "error", text: error ?? "Unable to update password." });
    }
  };

  return (
    <div id="profileSection">
      <div className="profile-topbar">
        <div>
          <h1>My Profile</h1>
          <p>Manage your account information and security settings</p>
        </div>
      </div>

      {message ? <div className={`profile-inline-alert ${message.type}`}>{message.text}</div> : null}

      <div className="profile-card">
        <div className="profile-hero" />
        <div className="profile-identity">
          <div className="profile-avatar-lg">
            <span>{initials}</span>
          </div>
          <div className="profile-meta">
            <h1>{form.fullName || "Admin User"}</h1>
            <span className="meta-role">Administrator</span>
            <div className="meta-tags">
              <span className="meta-tag">{profile?.department || "No department"}</span>
              <span className="meta-tag">{form.location || "No location"}</span>
              <span className="meta-tag">Joined {formatDate(profile?.joinDate)}</span>
            </div>
          </div>
          <div className="profile-actions">
            {!isEditing ? (
              <button className="btn-edit-profile" type="button" onClick={() => setIsEditing(true)}>
                Edit Profile
              </button>
            ) : (
              <>
                <button className="btn-edit-profile save" type="button" onClick={handleSave} disabled={isSaving}>
                  Save Changes
                </button>
                <button
                  className="btn-cancel-profile"
                  type="button"
                  onClick={() => {
                    setForm(toInitialValues(profile));
                    setIsEditing(false);
                  }}
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="profile-body">
        <div className="profile-col">
          <div className="profile-section">
            <div className="section-hdr">
              <h2>Personal Information</h2>
            </div>
            {[
              ["Full Name", "fullName", "text"],
              ["Email", "email", "email"],
              ["Phone", "phone", "tel"],
              ["Location", "location", "text"],
            ].map(([label, key, type]) => (
              <div key={key} className="info-row">
                <span className="info-lbl">
                  {label}
                  {key === "fullName" || key === "email" ? <span className="required-mark"> *</span> : null}
                </span>
                <input
                  className="info-val editable"
                  type={type}
                  value={form[key]}
                  readOnly={!isEditing}
                  onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))}
                />
              </div>
            ))}
          </div>

          <div className="profile-section">
            <div className="section-hdr">
              <h2>Work Details</h2>
            </div>
            {[
              ["Employee ID", profile?.employeeCode || profile?.empId || "N/A"],
              ["Department", profile?.department || "N/A"],
              ["Project", profile?.projectName || "N/A"],
              ["Manager", profile?.managerName || "N/A"],
              ["Emp. Type", profile?.employmentType || "N/A"],
              ["Join Date", formatDate(profile?.joinDate)],
            ].map(([label, value]) => (
              <div key={label} className="info-row">
                <span className="info-lbl">{label}</span>
                <input className="info-val" readOnly value={value} />
              </div>
            ))}
          </div>
        </div>

        <div className="profile-col">
          <div className="profile-section">
            <div className="section-hdr">
              <h2>Change Password</h2>
            </div>
            <div className="pwd-input-wrap">
              <label>Current Password <span className="required-mark">*</span></label>
              <PasswordField
                id="adminCurrentPassword"
                value={pwd.current}
                onChange={(event) => setPwd((current) => ({ ...current, current: event.target.value }))}
                placeholder="Enter current password"
                autoComplete="current-password"
              />
            </div>
            <div className="pwd-input-wrap">
              <label>New Password <span className="required-mark">*</span></label>
              <PasswordField
                id="adminNewPassword"
                value={pwd.next}
                onChange={(event) => setPwd((current) => ({ ...current, next: event.target.value }))}
                placeholder="Enter new password"
                autoComplete="new-password"
              />
            </div>
            <div className="pwd-input-wrap">
              <label>Confirm New Password <span className="required-mark">*</span></label>
              <PasswordField
                id="adminConfirmPassword"
                value={pwd.confirm}
                onChange={(event) => setPwd((current) => ({ ...current, confirm: event.target.value }))}
                placeholder="Confirm new password"
                autoComplete="new-password"
              />
            </div>
            <button className="btn-change-pwd" type="button" onClick={handleChangePassword} disabled={isChangingPassword}>
              {isChangingPassword ? "Updating..." : "Update Password"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminProfilePage;
