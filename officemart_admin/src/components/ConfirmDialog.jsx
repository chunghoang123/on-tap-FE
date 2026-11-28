export default function ConfirmDialog({ message, busy, onCancel, onConfirm }) {
  return (
    <div className="overlay">
      <div
        className="dialog"
        data-testid="confirm-dialog"
        role="dialog"
        aria-modal="true"
      >
        <p>{message}</p>
        <div className="dialog-actions">
          <button
            type="button"
            className="btn"
            data-testid="confirm-no"
            onClick={onCancel}
            disabled={busy}
          >
            Huỷ
          </button>
          <button
            type="button"
            className="btn danger"
            data-testid="confirm-yes"
            onClick={onConfirm}
            disabled={busy}
          >
            Đồng ý
          </button>
        </div>
      </div>
    </div>
  );
}
