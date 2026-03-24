import React from "react";

function ConfirmModal({
  show,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
}) {
  if (!show) {
    return null;
  }

  return (
    <div className="confirm-modal-backdrop">
      <div className="confirm-modal card shadow">
        <div className="card-body p-4">
          <h5 className="mb-2">{title}</h5>
          <p className="text-muted mb-4">{message}</p>

          <div className="d-flex justify-content-end gap-2">
            <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>
              {cancelLabel}
            </button>
            <button type="button" className="btn btn-danger" onClick={onConfirm}>
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
