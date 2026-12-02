// "Are you sure?" dialog (FR6). Cancel is focused first, Esc closes it,
// and Tab stays inside the dialog.
import { useEffect, useRef } from "react";

export default function ConfirmDialog({ title, children, confirmLabel, busy, onConfirm, onCancel }) {
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);
  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;

  useEffect(() => {
    const previous = document.activeElement;
    cancelRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onCancelRef.current();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, []);

  function keepFocusInside(e) {
    if (e.key !== "Tab") return;
    const items = dialogRef.current.querySelectorAll("button:not([disabled])");
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  return (
    <div className="overlay">
      <div
        className="dlg"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        aria-describedby="dialog-body"
        ref={dialogRef}
        onKeyDown={keepFocusInside}
      >
        <div className="ic" aria-hidden="true">!</div>
        <h2 id="dialog-title">{title}</h2>
        <p id="dialog-body">{children}</p>
        <div className="btns">
          <button type="button" className="btn-secondary" ref={cancelRef} onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="btn-danger-solid" onClick={onConfirm} disabled={busy}>
            {busy ? "Deleting…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
