export default function ConfirmDialog({ open, title, message, confirmLabel = 'Confirmar', onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <>
      <div className="modal d-block" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content" style={{ borderRadius: 'var(--radius-lg)' }}>
            <div className="modal-body p-4">
              <h2 id="confirm-title" className="h5">{title}</h2>
              <p className="text-muted">{message}</p>
              <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-outline-primary" onClick={onCancel}>Volver</button>
                <button type="button" className="btn btn-primary" onClick={onConfirm}>{confirmLabel}</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop show" />
    </>
  );
}
