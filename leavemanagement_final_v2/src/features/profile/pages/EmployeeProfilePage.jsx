import { useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../../hooks/redux";
import { formatDate } from "../../../utils/formatters";
import { changeProfilePassword, clearProfileFeedback, saveProfile } from "../slices/profileSlice";

const toInitialValues = (profile) => ({
  fullName: profile?.fullName || "",
  email: profile?.email || "",
  phone: profile?.phone || "",
  location: profile?.location || "",
  dob: profile?.dob || "",
  bio: profile?.bio || "",
  emergencyName: profile?.emergencyName || "",
  emergencyRelation: profile?.emergencyRelation || "",
  emergencyPhone: profile?.emergencyPhone || "",
});

function EmployeeProfilePage() {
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
    return (form.fullName || "Employee")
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
        text: "Profile saved successfully. Date of birth, bio, and emergency contact are still only stored in the UI because the backend does not support them yet.",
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
      setMessage({ type: "error", text: "Passwords do not match." });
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
    <div id="empProfileSection">
      <div className="ep-topbar">
        <h1>My Profile</h1>
        <p>View and manage your personal information and security settings</p>
      </div>

      {message ? <div className={`profile-inline-alert ${message.type}`}>{message.text}</div> : null}

      <div className="ep-hero">
        <div className="ep-hero-banner" />
        <div className="ep-hero-body">
          <div className="ep-avatar-wrap">
            <div className="ep-avatar">
              <span>{initials}</span>
            </div>
          </div>
          <div className="ep-hero-meta">
            <div className="ep-hero-name">{form.fullName || "Employee"}</div>
            <div className="ep-hero-role">{profile?.roleName || "Employee"}</div>
            <div className="ep-hero-tags">
              <span className="ep-tag">{profile?.department || "No department"}</span>
              <span className="ep-tag">{form.location || "No location"}</span>
              <span className="ep-tag">Joined {formatDate(profile?.joinDate)}</span>
              <span className="ep-tag">{profile?.employmentType || "N/A"}</span>
            </div>
          </div>
          <div className="ep-hero-actions">
            {!isEditing ? (
              <button className="ep-btn-edit" type="button" onClick={() => setIsEditing(true)}>
                Edit Profile
              </button>
            ) : (
              <>
                <button className="ep-btn-cancel" type="button" onClick={() => setIsEditing(false)}>
                  Cancel
                </button>
                <button className="ep-btn-save" type="button" onClick={handleSave} disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="ep-body">
        <div className="ep-col">
          <div className="ep-section">
            <div className="ep-section-title">Personal Information</div>
            {[
              ["Full Name", "fullName", "text"],
              ["Email", "email", "email"],
              ["Phone", "phone", "tel"],
              ["Location", "location", "text"],
              ["Date of Birth", "dob", "date"],
            ].map(([label, key, type]) => (
              <div key={key} className="ep-row">
                <span className="ep-label">{label}</span>
                <div className="ep-field-wrap">
                  <input
                    className="ep-field"
                    type={type}
                    value={form[key]}
                    readOnly={!isEditing}
                    onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))}
                  />
                </div>
              </div>
            ))}
            <div className="ep-row">
              <span className="ep-label">Bio</span>
              <div className="ep-field-wrap">
                <textarea
                  className="ep-field ep-textarea"
                  value={form.bio}
                  readOnly={!isEditing}
                  onChange={(event) => setForm((current) => ({ ...current, bio: event.target.value }))}
                />
              </div>
            </div>
          </div>

          <div className="ep-section">
            <div className="ep-section-title">Emergency Contact</div>
            {[
              ["Name", "emergencyName"],
              ["Relation", "emergencyRelation"],
              ["Phone", "emergencyPhone"],
            ].map(([label, key]) => (
              <div key={key} className="ep-row">
                <span className="ep-label">{label}</span>
                <div className="ep-field-wrap">
                  <input
                    className="ep-field"
                    value={form[key]}
                    readOnly={!isEditing}
                    onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="ep-col">
          <div className="ep-section">
            <div className="ep-section-title">Work Details</div>
            <div className="ep-id-badge">
              <div>
                <div className="ep-id-lbl">Employee ID</div>
                <div className="ep-id-num">{profile?.employeeCode || profile?.empId || "N/A"}</div>
              </div>
            </div>
            {[
              ["Department", profile?.department || "N/A"],
              ["Designation", profile?.designation || profile?.roleName || "N/A"],
              ["Project", profile?.projectName || "N/A"],
              ["Manager", profile?.managerName || "N/A"],
              ["Emp. Type", profile?.employmentType || "N/A"],
              ["Join Date", formatDate(profile?.joinDate)],
              ["Work Email", profile?.email || "N/A"],
            ].map(([label, value]) => (
              <div key={label} className="ep-row">
                <span className="ep-label">{label}</span>
                <input className="ep-field" readOnly value={value} />
              </div>
            ))}
          </div>

          <div className="ep-section">
            <div className="ep-section-title">Change Password</div>
            {[
              ["Current Password", "current"],
              ["New Password", "next"],
              ["Confirm Password", "confirm"],
            ].map(([label, key]) => (
              <div key={key} className="ep-pwd-wrap">
                <label>{label}</label>
                <input
                  type="password"
                  className="ep-pwd-input"
                  value={pwd[key]}
                  onChange={(event) => setPwd((current) => ({ ...current, [key]: event.target.value }))}
                  placeholder={label}
                />
              </div>
            ))}
            <button className="ep-btn-pwd" type="button" onClick={handleChangePassword} disabled={isChangingPassword}>
              {isChangingPassword ? "Updating..." : "Update Password"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EmployeeProfilePage;
