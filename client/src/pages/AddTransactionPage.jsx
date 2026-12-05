// Add form page (FR4)
import { useNavigate } from "react-router-dom";
import { createTransaction } from "../api.js";
import { ErrorState, LoadingState } from "../components/States.jsx";
import { useToast } from "../components/Toast.jsx";
import TransactionForm from "../components/TransactionForm.jsx";
import { defaultPurposeId, nowInputValue, purposesForForm } from "../format.js";
import { useDocumentTitle, useFormOptions } from "../hooks.js";

export default function AddTransactionPage() {
  useDocumentTitle("Register payment");
  const navigate = useNavigate();
  const toast = useToast();
  const { options, error, retry } = useFormOptions();

  async function handleSubmit(payload) {
    const created = await createTransaction(payload);
    toast(`Payment ${created.transaction_reference} registered successfully.`);
    navigate("/");
  }

  return (
    <>
      <p className="crumbs">Home › Transactions › Register payment</p>
      {error ? (
        <ErrorState message={error.message} onRetry={retry} />
      ) : !options ? (
        <LoadingState message="Loading the form…" />
      ) : (
        <section className="card form-card">
          <h1>Register a payment</h1>
          <TransactionForm
            initialValues={{
              student_id: "",
              term_id: options.terms[0] ? String(options.terms[0].term_id) : "", // most recent term
              purpose_id: defaultPurposeId(options.purposes),
              status: "PENDING",
              cashier_id: "",
              counter_id: "",
              transaction_date: nowInputValue(),
            }}
            options={{ ...options, purposes: purposesForForm(options.purposes, "") }}
            canGoBackToPending
            submitLabel="Register payment"
            cancelTo="/"
            onSubmit={handleSubmit}
          />
        </section>
      )}
    </>
  );
}