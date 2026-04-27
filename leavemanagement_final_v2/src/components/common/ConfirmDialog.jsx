function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  isSubmitting = false,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="phase-modal-backdrop" onClick={isSubmitting ? undefined : onCancel}>
      <div className="phase-modal-card" onClick={(event) => event.stopPropagation()}>
        <div className="modal-hdr phase-modal-header">
          <h5>{title}</h5>
          <button type="button" className="phase-modal-close" onClick={onCancel} disabled={isSubmitting}>
            x
          </button>
        </div>

        <div className="phase-form-grid">
          <p className="phase-form-full" style={{ margin: 0, color: "var(--text, #163c48)", lineHeight: 1.6 }}>
            {message}
          </p>

          <div className="phase-modal-footer phase-form-full">
            <button className="btn-reset" type="button" onClick={onCancel} disabled={isSubmitting}>
              {cancelLabel}
            </button>
            <button className="btn-delete-sm" type="button" onClick={onConfirm} disabled={isSubmitting}>
              {isSubmitting ? "Deleting..." : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
