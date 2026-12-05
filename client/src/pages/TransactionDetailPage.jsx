// Detail page (FR3): one record with all its columns, its receipt and its release
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { deleteTransaction } from "../api.js";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { ErrorState, LoadingState } from "../components/States.jsx";
import { useToast } from "../components/Toast.jsx";
import { formatDateTime, formatPeso, orDash } from "../format.js";
import { useDocumentTitle, useTransaction } from "../hooks.js";

function Detail({ label, value }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export default function TransactionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { record, error, loading, retry } = useTransaction(id);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  useDocumentTitle(record ? record.transaction_reference : "Transaction");

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteTransaction(record.transaction_id);
      toast(`Transaction ${record.transaction_reference} deleted.`);
      navigate("/");
    } catch (err) {
      toast(err.message, "error");
      setConfirming(false);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <LoadingState message="Loading transaction…" />;

  if (error?.status === 404) {
    return (
      <section className="card state">
        <h1>Transaction not found</h1>
        <p>We could not find a transaction with that ID. It may have been deleted.</p>
        <Link className="btn" to="/">Back to transactions</Link>
      </section>
    );
  }
  if (error) return <ErrorState message={error.message} onRetry={retry} />;

  const canEdit = record.status !== "RELEASED";
  const canDelete = record.status === "PENDING";

  return (
    <>
      <p className="crumbs">
        Home › <Link to="/">Transactions</Link> › {record.transaction_reference}
      </p>

      <section className="card">
        <div className="card-title-row">
          <h1>{record.transaction_reference}</h1>
          <StatusBadge status={record.status} />
        </div>
        <dl className="detail-list">
          <Detail label="Student" value={record.student_name} />
          <Detail label="School ID" value={record.school_id} />
          <Detail label="Program and section" value={`${record.program_code} · ${record.section}`} />
          <Detail label="Academic term" value={`${record.semester} · ${record.school_year}`} />
          <Detail label="Payment purpose" value={record.purpose_name} />
          <Detail label="Amount" value={formatPeso(record.amount)} />
          <Detail label="Payment covers" value="Student sticker and Certificate of Enrollment (COE), released together" />
          <Detail label="Transaction date" value={formatDateTime(record.transaction_date)} />
          <Detail label="Cashier" value={orDash(record.cashier_name)} />
          <Detail label="Counter" value={record.counter_number ? `Counter ${record.counter_number}` : "—"} />
        </dl>
      </section>

      {record.receipt_number ? (
        <section className="card receipt-card">
          <h2>Receipt</h2>
          <dl className="detail-list">
            <Detail label="Receipt number" value={record.receipt_number} />
            <Detail label="Issued" value={formatDateTime(record.issued_at)} />
          </dl>
        </section>
      ) : (
        <p className="mut">No receipt yet. It is issued automatically when the payment is marked PAID.</p>
      )}

      {record.release_date && (
        <section className="card">
          <h2>Document release</h2>
          <dl className="detail-list">
            <Detail label="Released" value={formatDateTime(record.release_date)} />
            <Detail label="Documents released" value="Student sticker and Certificate of Enrollment (COE)" />
            <Detail label="Registrar" value={orDash(record.registrar_name)} />
            <Detail label="Registrar window" value={record.window_number ? `Window ${record.window_number}` : "—"} />
            <Detail label="School ID verified" value={orDash(record.school_id_verified)} />
          </dl>
        </section>
      )}

      <div className="page-actions">
        <Link className="btn btn-secondary" to="/">Back to list</Link>
        {canEdit && <Link className="btn" to={`/transactions/${record.transaction_id}/edit`}>Edit</Link>}
        {canDelete && (
          <button type="button" className="btn-danger" onClick={() => setConfirming(true)}>
            Delete
          </button>
        )}
      </div>
      {!canEdit && <p className="mut">Released transactions are read-only.</p>}

      {confirming && (
        <ConfirmDialog
          title="Delete this transaction?"
          confirmLabel="Yes, delete"
          busy={deleting}
          onConfirm={handleDelete}
          onCancel={() => setConfirming(false)}
        >
          {record.transaction_reference} for {record.student_name} will be permanently deleted. This cannot be undone.
        </ConfirmDialog>
      )}
    </>
  );
}