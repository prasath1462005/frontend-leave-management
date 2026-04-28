import { useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../../hooks/redux";
import ConfirmDialog from "../../../components/common/ConfirmDialog";
import { formatNumber } from "../../../utils/formatters";
import {
  clearAdminFeedback,
  createLeavePolicy,
  deleteLeavePolicy,
  fetchLeavePolicies,
  updateLeavePolicy,
} from "../slices/adminSlice";

const initialPolicyForm = {
  policyName: "",
  annualDays: "",
  accrualRule: "",
  carryForwardLimit: "",
  encashmentAllowed: false,
  probationAllowed: false,
  isActive: true,
};

const validatePolicyForm = (form) => {
  const errors = {};

  if (!form.policyName.trim()) {
    errors.policyName = "Leave type is required.";
  } else if (form.policyName.trim().length < 3) {
    errors.policyName = "Leave type must be at least 3 characters.";
  }

  if (!String(form.annualDays).trim()) {
    errors.annualDays = "Annual days is required.";
  } else if (Number(form.annualDays) <= 0) {
    errors.annualDays = "Annual days must be greater than 0.";
  }

  if (!form.accrualRule.trim()) {
    errors.accrualRule = "Accrual rule is required.";
  } else if (form.accrualRule.trim().length < 3) {
    errors.accrualRule = "Accrual rule must be at least 3 characters.";
  }

  if (!String(form.carryForwardLimit).trim()) {
    errors.carryForwardLimit = "Carry forward limit is required.";
  } else if (Number(form.carryForwardLimit) < 0) {
    errors.carryForwardLimit = "Carry forward limit cannot be negative.";
  } else if (Number(form.carryForwardLimit) > Number(form.annualDays || 0)) {
    errors.carryForwardLimit = "Carry forward limit cannot exceed annual days.";
  }

  return errors;
};

function LeavePoliciesPage() {
  const dispatch = useAppDispatch();
  const { items: policies, status, error, feedback, submitStatus, submitError, deleteStatus } =
    useAppSelector((state) => state.admin.leavePolicies);
  const [showEditor, setShowEditor] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState(null);
  const [form, setForm] = useState(initialPolicyForm);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [policyToDelete, setPolicyToDelete] = useState(null);

  useEffect(() => {
    dispatch(fetchLeavePolicies());
  }, [dispatch]);

  useEffect(() => {
    if (submitError) {
      setFormError(submitError);
    }
  }, [submitError]);

  const isLoading = status === "loading";
  const isSubmitting = submitStatus === "loading";
  const isDeleting = deleteStatus === "loading";

  const stats = useMemo(() => {
    const allowedCount = policies.filter((policy) => policy.encashmentAllowed).length;
    const accruals = new Set(policies.map((policy) => policy.accrualRule).filter(Boolean)).size;

    return [
      { icon: "POL", value: formatNumber(policies.length), label: "Total Policies" },
      { icon: "ENC", value: formatNumber(allowedCount), label: "Encashment Allowed" },
      { icon: "ACR", value: formatNumber(accruals), label: "Accrual Types" },
    ];
  }, [policies]);

  const openCreate = () => {
    setEditingPolicy(null);
    setForm(initialPolicyForm);
    setFormError("");
    setFieldErrors({});
    dispatch(clearAdminFeedback("leavePolicies"));
    setShowEditor(true);
  };

  const openEdit = (policy) => {
    setEditingPolicy(policy);
    setForm({
      policyName: policy.policyName ?? "",
      annualDays: policy.annualDays ?? "",
      accrualRule: policy.accrualRule ?? "",
      carryForwardLimit: policy.carryForwardLimit ?? "",
      encashmentAllowed: Boolean(policy.encashmentAllowed),
      probationAllowed: Boolean(policy.probationAllowed),
      isActive: Boolean(policy.isActive),
    });
    setFormError("");
    setFieldErrors({});
    setShowEditor(true);
  };

  const closeEditor = () => {
    setShowEditor(false);
    setEditingPolicy(null);
    setForm(initialPolicyForm);
    setFormError("");
    setFieldErrors({});
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    const nextValue = type === "checkbox" ? checked : value;

    setForm((current) => {
      const nextForm = {
        ...current,
        [name]: nextValue,
      };

      setFieldErrors((prev) => {
        const nextErrors = validatePolicyForm(nextForm);
        return {
          ...prev,
          [name]: nextErrors[name] ?? "",
          ...(name === "annualDays" && prev.carryForwardLimit !== undefined
            ? { carryForwardLimit: nextErrors.carryForwardLimit ?? "" }
            : {}),
        };
      });

      return nextForm;
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextFieldErrors = validatePolicyForm(form);

    if (Object.keys(nextFieldErrors).length) {
      setFieldErrors(nextFieldErrors);
      setFormError("Please fix the highlighted fields.");
      return;
    }

    setFormError("");
    setFieldErrors({});

    const payload = {
      policyName: form.policyName.trim(),
      annualDays: Number(form.annualDays),
      accrualRule: form.accrualRule.trim(),
      carryForwardLimit: Number(form.carryForwardLimit),
      encashmentAllowed: Boolean(form.encashmentAllowed),
      probationAllowed: Boolean(form.probationAllowed),
      isActive: Boolean(form.isActive),
    };

    try {
      if (editingPolicy) {
        await dispatch(updateLeavePolicy({ policyId: editingPolicy.policyId, payload })).unwrap();
      } else {
        await dispatch(createLeavePolicy(payload)).unwrap();
      }

      closeEditor();
      await dispatch(fetchLeavePolicies()).unwrap();
    } catch (submitError) {
      setFormError(submitError ?? "Unable to save leave policy.");
    }
  };

  const handleDelete = async () => {
    if (!policyToDelete) {
      return;
    }

    try {
      await dispatch(deleteLeavePolicy(policyToDelete.policyId)).unwrap();
      await dispatch(fetchLeavePolicies()).unwrap();
      setPolicyToDelete(null);
    } catch (deleteError) {
      setFormError(deleteError ?? "Unable to delete leave policy.");
    }
  };

  return (
    <div id="policySection">
      <div className="top-bar">
        <div>
          <h2 className="page-title">Leave Policy Dashboard</h2>
          <p className="page-subtitle">Manage leave types and policies</p>
        </div>
        <button className="btn-primary-action" type="button" onClick={openCreate}>
          Add New Policy
        </button>
      </div>

      <div className="emp-stats-row" id="policyStatsRow">
        {stats.map((item) => (
          <div key={item.label} className="stat-card-sm">
            <span className="sc-icon">{item.icon}</span>
            <div>
              <div className="sc-val">{item.value}</div>
              <div className="sc-lbl">{item.label}</div>
            </div>
          </div>
        ))}
      </div>

      {feedback ? <div className="result-info show">{feedback}</div> : null}
      {error ? <div className="admin-inline-error">{error}</div> : null}

      <div className="table-card policy-table-wrap">
        <div className="table-scroll">
          <table id="policyTable">
            <thead>
              <tr>
                <th>Leave Type</th>
                <th>Annual Days</th>
                <th>Accrual Rule</th>
                <th>Carry Forward</th>
                <th>Encashment</th>
                <th>Probation</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="policyTableBody">
              {isLoading ? (
                <tr className="state-row">
                  <td colSpan="7">Loading...</td>
                </tr>
              ) : policies.length ? (
                policies.map((policy) => (
                  <tr key={policy.policyId}>
                    <td><strong>{policy.policyName}</strong></td>
                    <td style={{ fontFamily: '"Space Mono", monospace' }}>{policy.annualDays}</td>
                    <td>{policy.accrualRule}</td>
                    <td style={{ fontFamily: '"Space Mono", monospace' }}>{policy.carryForwardLimit}</td>
                    <td>
                      <span className={`policy-badge ${policy.encashmentAllowed ? "badge-allowed" : "badge-not"}`}>
                        {policy.encashmentAllowed ? "Allowed" : "Not Allowed"}
                      </span>
                    </td>
                    <td>
                      <span className={`policy-badge ${policy.probationAllowed ? "badge-allowed" : "badge-not"}`}>
                        {policy.probationAllowed ? "Allowed" : "Not Allowed"}
                      </span>
                    </td>
                    <td>
                      <button className="btn-edit-sm" type="button" onClick={() => openEdit(policy)}>Edit</button>
                      <button className="btn-delete-sm" type="button" onClick={() => setPolicyToDelete(policy)}>Delete</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr className="state-row">
                  <td colSpan="7">No policies found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div id="policyCardsContainer" className="policy-cards-mobile">
        {policies.map((policy) => (
          <div key={policy.policyId} className="policy-card">
            <div className="policy-card-header">
              <h5>{policy.policyName}</h5>
              <div className="policy-card-actions-top">
                <button className="btn-edit-sm" type="button" onClick={() => openEdit(policy)}>Edit</button>
                <button className="btn-delete-sm" type="button" onClick={() => setPolicyToDelete(policy)}>Delete</button>
              </div>
            </div>
            <div className="policy-card-body">
              <div className="policy-row"><span className="policy-label">Annual</span><span className="policy-value">{policy.annualDays} days</span></div>
              <div className="policy-row"><span className="policy-label">Accrual Rule</span><span className="policy-value">{policy.accrualRule}</span></div>
              <div className="policy-row"><span className="policy-label">Carry Forward</span><span className="policy-value">{policy.carryForwardLimit}</span></div>
              <div className="policy-row"><span className="policy-label">Encashment</span><span className="policy-value">{policy.encashmentAllowed ? "Allowed" : "Not Allowed"}</span></div>
              <div className="policy-row"><span className="policy-label">Probation</span><span className="policy-value">{policy.probationAllowed ? "Allowed" : "Not Allowed"}</span></div>
            </div>
          </div>
        ))}
      </div>

      <div className="total-count-policy">Total Policies: <span id="totalPolicyCount">{policies.length}</span></div>

      {showEditor ? (
        <div className="phase-modal-backdrop" onClick={closeEditor}>
          <div className="phase-modal-card" onClick={(event) => event.stopPropagation()}>
            <div className="modal-hdr phase-modal-header">
              <h5>{editingPolicy ? "Edit Policy" : "Add New Policy"}</h5>
              <button type="button" className="phase-modal-close" onClick={closeEditor}>x</button>
            </div>
            <form className="phase-form-grid" onSubmit={handleSubmit}>
              <label>
                <span className="label-with-mark">Leave Type <span className="required-mark">*</span></span>
                <input name="policyName" value={form.policyName} onChange={handleChange} />
                {fieldErrors.policyName ? <span className="phase-field-error">{fieldErrors.policyName}</span> : null}
              </label>
              <label>
                <span className="label-with-mark">Annual Days <span className="required-mark">*</span></span>
                <input name="annualDays" type="number" value={form.annualDays} onChange={handleChange} />
                {fieldErrors.annualDays ? <span className="phase-field-error">{fieldErrors.annualDays}</span> : null}
              </label>
              <label>
                <span className="label-with-mark">Accrual Rule <span className="required-mark">*</span></span>
                <input name="accrualRule" value={form.accrualRule} onChange={handleChange} />
                {fieldErrors.accrualRule ? <span className="phase-field-error">{fieldErrors.accrualRule}</span> : null}
              </label>
              <label>
                <span className="label-with-mark">Carry Forward <span className="required-mark">*</span></span>
                <input name="carryForwardLimit" type="number" value={form.carryForwardLimit} onChange={handleChange} />
                {fieldErrors.carryForwardLimit ? (
                  <span className="phase-field-error">{fieldErrors.carryForwardLimit}</span>
                ) : null}
              </label>
              <label className="phase-check"><input name="encashmentAllowed" type="checkbox" checked={form.encashmentAllowed} onChange={handleChange} /><span>Encashment Allowed</span></label>
              <label className="phase-check"><input name="probationAllowed" type="checkbox" checked={form.probationAllowed} onChange={handleChange} /><span>Probation Allowed</span></label>
              <label className="phase-check phase-form-full"><input name="isActive" type="checkbox" checked={form.isActive} onChange={handleChange} /><span>Policy Active</span></label>
              {formError ? <div className="admin-inline-error phase-form-full">{formError}</div> : null}
              <div className="phase-modal-footer phase-form-full">
                <button className="btn-reset" type="button" onClick={closeEditor}>Cancel</button>
                <button className="btn-primary-action" type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving..." : "Save Policy"}</button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        isOpen={Boolean(policyToDelete)}
        title="Delete Leave Policy"
        message={`Are you sure you want to delete ${policyToDelete?.policyName || "this policy"}?`}
        confirmLabel="Delete Policy"
        isSubmitting={isDeleting}
        onCancel={() => setPolicyToDelete(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

export default LeavePoliciesPage;
