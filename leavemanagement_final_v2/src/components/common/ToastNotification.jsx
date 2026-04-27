function ToastNotification({ toast }) {
  if (!toast) {
    return null;
  }

  return (
    <div className={`toast-notification show toast-${toast.type}`}>
      <span id="toastIcon">{toast.type === "error" ? "X" : "OK"}</span>
      <span>{toast.message}</span>
    </div>
  );
}

export default ToastNotification;
