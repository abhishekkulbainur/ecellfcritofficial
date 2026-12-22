import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmDialog({
  open,
  title = 'Confirm action',
  message,
  confirmLabel = 'Delete',
  busy = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div className="adm-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && !busy && onCancel()}>
      <div className="adm-modal adm-modal--sm" role="dialog" aria-modal="true" aria-label={title}>
        <div className="adm-modal__head">
          <h3 className="adm-confirm__title">
            <AlertTriangle size={18} aria-hidden="true" />
            <span>{title}</span>
          </h3>
          <button type="button" className="icon-btn" onClick={onCancel} disabled={busy} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="adm-modal__body">
          <p className="adm-muted">{message}</p>
        </div>
        <div className="adm-modal__foot">
          <button type="button" className="btn btn--ghost btn--sm" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="adm-btn adm-btn--danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Working...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
