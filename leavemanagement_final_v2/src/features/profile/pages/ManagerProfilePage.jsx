import { useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../../hooks/redux";
import { formatDate } from "../../../utils/formatters";
import { fetchLeavePolicies } from "../../admin/slices/adminSlice";
import { fetchManagerDashboard } from "../../dashboard/slices/dashboardSlice";
import { changeProfilePassword, clearProfileFeedback, saveProfile } from "../slices/profileSlice";

const toInitialValues = (profile) => ({
  fullName: profile?.fullName || "",
  email: profile?.email || "",
  phone: profile?.phone || "",
  location: profile?.location || "",
  bio: profile?.bio || "",
});

function ManagerProfilePage() {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.auth.profile);
  const authEmpId = useAppSelector((state) => state.auth.empId);
  const managerEmpId = profile?.empId || authEmpId;
  const managerDashboard = useAppSelector((state) => state.dashboard.manager.data);
  const policies = useAppSelector((state) => state.admin.leavePolicies.items);
  const profileState = useAppSelector((state) => state.profile);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState(() => toInitialValues(profile));
  const [message, setMessage] = useState(null);
  const [pwd, setPwd] = useState({ current: "", next: "", confirm: "" });
  const isSaving = profileState.saveStatus === "loading";
  const isChangingPassword = profileState.passwordStatus === "loading";
  const [stats, setStats] = useState({
    team: 0,
    onLeave: 0,
    pending: 0,
    policies: 0,
  });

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

  useEffect(() => {
    if (!managerEmpId) {
      return;
    }
    dispatch(fetchManagerDashboard({ empId: managerEmpId }));
    dispatch(fetchLeavePolicies());
  }, [dispatch, managerEmpId]);

  useEffect(() => {
    const requests = managerDashboard?.leaveRequests ?? [];
    setStats({
      team: Number(managerDashboard?.teamSize ?? 0),
      onLeave: requests.filter((item) => String(item.status).toLowerCase() === "approved").length,
      pending: Number(managerDashboard?.pendingLeaves ?? 0),
      policies: Array.isArray(policies) ? policies.length : 0,
    });
  }, [managerDashboard, policies]);

  const initials = useMemo(() => {
    return (form.fullName || "Manager")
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
        text: "Profile saved successfully. Bio is still stored only in the UI because the backend does not support it yet.",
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
    <div id="mgrProfileSection">
      <div className="mgr-page-banner">
        <h1 className="mgr-banner-title">Profile</h1>
        <p className="mgr-banner-sub">Manage your account information and your team</p>
      </div>

      {message ? <div className={`profile-inline-alert ${message.type}`}>{message.text}</div> : null}

      <div className="mp-hero-card">
        <div className="mp-hero-band" />
        <div className="mp-hero-body">
          <div className="mp-avatar-wrap">
            <div className="mp-avatar">
              <span>{initials}</span>
            </div>
          </div>
          <div className="mp-meta">
            <div className="mp-name">{form.fullName || "Manager"}</div>
            <div className="mp-role-badge">Team Manager</div>
            <div className="mp-tags">
              <span className="mp-tag">{profile?.department || "No department"}</span>
              <span className="mp-tag">{form.location || "No location"}</span>
              <span className="mp-tag">Joined {formatDate(profile?.joinDate)}</span>
            </div>
          </div>
          <div className="mp-actions">
            {!isEditing ? (
              <button className="mp-btn-edit" type="button" onClick={() => setIsEditing(true)}>
                Edit Profile
              </button>
            ) : (
              <>
                <button className="mp-btn-save" type="button" onClick={handleSave} disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save"}
                </button>
                <button
                  className="mp-btn-cancel"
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

        <div className="mp-stats-row">
          <div className="mp-stat">
            <div className="mp-stat-val accent">{stats.team}</div>
            <div className="mp-stat-lbl">My Team Size</div>
          </div>
          <div className="mp-stat">
            <div className="mp-stat-val">{stats.onLeave}</div>
            <div className="mp-stat-lbl">On Leave Today</div>
          </div>
          <div className="mp-stat">
            <div className="mp-stat-val">{stats.pending}</div>
            <div className="mp-stat-lbl">Pending Approvals</div>
          </div>
          <div className="mp-stat">
            <div className="mp-stat-val">{stats.policies}</div>
            <div className="mp-stat-lbl">Leave Policies</div>
          </div>
        </div>
      </div>

      <div className="mp-body">
        <div className="mp-col">
          <div className="mp-section">
            <div className="mp-section-hdr">
              <h2>Personal Information</h2>
            </div>
            {[
              ["Full Name", "fullName", "text"],
              ["Email", "email", "email"],
              ["Phone", "phone", "tel"],
              ["Location", "location", "text"],
            ].map(([label, key, type]) => (
              <div key={key} className="mp-info-row">
                <span className="mp-info-lbl">{label}</span>
                <input
                  className="mp-info-val"
                  type={type}
                  value={form[key]}
                  readOnly={!isEditing}
                  onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))}
                />
              </div>
            ))}
            <div className="mp-info-row">
              <span className="mp-info-lbl">Bio</span>
              <textarea
                className="mp-info-val"
                value={form.bio}
                readOnly={!isEditing}
                onChange={(event) => setForm((current) => ({ ...current, bio: event.target.value }))}
              />
            </div>
          </div>

          <div className="mp-section">
            <div className="mp-section-hdr">
              <h2>Work Details</h2>
            </div>
            {[
              ["Employee ID", profile?.employeeCode || profile?.empId || "N/A"],
              ["Department", profile?.department || "N/A"],
              ["Emp. Type", profile?.employmentType || "N/A"],
              ["Join Date", formatDate(profile?.joinDate)],
            ].map(([label, value]) => (
              <div key={label} className="mp-info-row">
                <span className="mp-info-lbl">{label}</span>
                <input className="mp-info-val mp-info-readonly" readOnly value={value} />
              </div>
            ))}
          </div>
        </div>

        <div className="mp-col">
          <div className="mp-section">
            <div className="mp-section-hdr">
              <h2>Change Password</h2>
            </div>
            {[
              ["Current Password", "current"],
              ["New Password", "next"],
              ["Confirm New Password", "confirm"],
            ].map(([label, key]) => (
              <div key={key} className="mp-pwd-wrap">
                <label>{label}</label>
                <div className="mp-pwd-inner">
                  <input
                    type="password"
                    value={pwd[key]}
                    onChange={(event) => setPwd((current) => ({ ...current, [key]: event.target.value }))}
                    placeholder={label}
                  />
                </div>
              </div>
            ))}
            <button className="mp-btn-pwd" type="button" onClick={handleChangePassword} disabled={isChangingPassword}>
              {isChangingPassword ? "Updating..." : "Update Password"}
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}

export default ManagerProfilePage;
