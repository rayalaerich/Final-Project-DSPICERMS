// Edit form page (FR5): the form starts with the current values
import { Link, useNavigate, useParams } from "react-router-dom";
import { updateTransaction } from "../api.js";
import { ErrorState, LoadingState } from "../components/States.jsx";
import { useToast } from "../components/Toast.jsx";
import TransactionForm from "../components/TransactionForm.jsx";
import { purposesForForm, recordToFormValues } from "../format.js";
import { useDocumentTitle, useFormOptions, useTransaction } from "../hooks.js";

export default function EditTransactionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const transaction = useTransaction(id);
  const form = useFormOptions();
  useDocumentTitle("Edit payment");

  async function handleSubmit(payload) {
    await updateTransaction(id, payload);
    toast("Changes saved.");
    navigate("/");
  }

  if (transaction.error?.status === 404) {
    return (
      <section className="card state">
        <h1>Transaction not found</h1>
        <p>We could not find a transaction with that ID. It may have been deleted.</p>
        <Link className="btn" to="/">Back to transactions</Link>
      </section>
    );
  }
  const error = transaction.error || form.error;
  if (error) {
    return <ErrorState message={error.message} onRetry={() => { transaction.retry(); form.retry(); }} />;
  }
  if (transaction.loading || !form.options) return <LoadingState message="Loading the form…" />;

  const record = transaction.record;

const currentTerm = form.options.terms.find(
  (term) =>
    term.semester === "1st Semester" &&
    term.school_year === "2026-2027"
);

const availableTerms = form.options.terms.filter(
  (term) =>
    String(term.term_id) === String(record.term_id) ||
    String(term.term_id) === String(currentTerm?.term_id)
);
  if (record.status === "RELEASED") {
    return (
      <section className="card state">
        <h1>This transaction can no longer be edited</h1>
        <p>{record.transaction_reference} has been released, so it is read-only.</p>
        <Link className="btn" to={`/transactions/${record.transaction_id}`}>View transaction</Link>
      </section>
    );
  }

  return (
    <>
      <p className="crumbs">
        Home › <Link to="/">Transactions</Link> › Edit {record.transaction_reference}
      </p>
      <section className="card form-card">
        <h1>Edit payment {record.transaction_reference}</h1>
        <TransactionForm
          initialValues={recordToFormValues(record)}
          options={{
  ...form.options,
  terms: availableTerms,
  purposes: purposesForForm(form.options.purposes, record.purpose_id),
}}
          canGoBackToPending={record.status === "PENDING"}
          submitLabel="Save changes"
          cancelTo={`/transactions/${record.transaction_id}`}
          onSubmit={handleSubmit}
        />
      </section>
    </>
  );
}