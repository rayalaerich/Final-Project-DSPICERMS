// The Add and Edit form (FR4, FR5, FR7). The same component is used for both.
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ApiError } from "../api.js";
import FieldError from "./FieldError.jsx";
import { formatPeso, nowInputValue } from "../format.js";
import { toPayload, validateTransactionForm } from "../validation.js";

const FIELD_ORDER = ["student_id", "term_id", "purpose_id", "status", "cashier_id", "counter_id", "transaction_date"];

// props:
//   initialValues  starting values of the fields
//   options        { students, terms, purposes, cashiers, counters } for the dropdowns
//   canGoBackToPending  false when the record is already PAID (it cannot return to PENDING)
//   submitLabel    text of the save button
//   cancelTo       where the Cancel link goes
//   onSubmit       async function that receives the clean payload; it may throw an ApiError
export default function TransactionForm({ initialValues, options, canGoBackToPending, submitLabel, cancelTo, onSubmit }) {
  const formRef = useRef(null);
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { students, terms, purposes, cashiers, counters } = options;
  const isPaid = values.status === "PAID";

  function setField(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" })); // hide the message once the user fixes the field
  }

  function changeStatus(status) {
    setValues((current) => ({
      ...current,
      status,
      ...(status === "PENDING" ? { cashier_id: "", counter_id: "" } : {}), // PENDING has no cashier or counter
    }));
    setErrors((current) => ({ ...current, status: "", cashier_id: "", counter_id: "" }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");

    const found = validateTransactionForm(values);
    setErrors(found);
    const firstInvalid = FIELD_ORDER.find((name) => found[name]);
    if (firstInvalid) {
      formRef.current.querySelector(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(toPayload(values));
    } catch (err) {
      if (err instanceof ApiError && err.status === 400 && Object.keys(err.fields || {}).length > 0) {
        setErrors(err.fields); // the API rejected a field: show its message next to it
      } else {
        setFormError(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  // props shared by every control: link the input to its error message for screen readers
  const a11y = (name) => ({
    "aria-invalid": errors[name] ? "true" : "false",
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  return (
    <form className="form" ref={formRef} onSubmit={handleSubmit} noValidate>
      {formError && (
        <p className="error form-error" role="alert">
          ⚠ {formError}
        </p>
      )}

      <label htmlFor="student_id">Student *</label>
      <select id="student_id" name="student_id" value={values.student_id} onChange={(e) => setField("student_id", e.target.value)} {...a11y("student_id")}>
        <option value="">Choose a student</option>
        {students.map((s) => (
          <option key={s.student_id} value={s.student_id}>
            {s.full_name} · {s.school_id} · {s.program_code} {s.section}
          </option>
        ))}
      </select>
      <FieldError id="student_id-error" message={errors.student_id} />

      <label htmlFor="term_id">Academic term *</label>
      <select id="term_id" name="term_id" value={values.term_id} onChange={(e) => setField("term_id", e.target.value)} {...a11y("term_id")}>
        <option value="">Choose one</option>
        {terms.map((t) => (
          <option key={t.term_id} value={t.term_id}>
            {t.semester} · {t.school_year}
          </option>
        ))}
      </select>
      <FieldError id="term_id-error" message={errors.term_id} />

      <fieldset className={errors.purpose_id ? "has-error" : ""} aria-describedby={errors.purpose_id ? "purpose_id-error" : undefined}>
        <legend>Payment purpose *</legend>
        {purposes.map((p) => (
          <label className="radio" key={p.purpose_id}>
            <input
              type="radio"
              name="purpose_id"
              value={p.purpose_id}
              checked={values.purpose_id === String(p.purpose_id)}
              onChange={(e) => setField("purpose_id", e.target.value)}
            />
            {p.purpose_name} · {formatPeso(p.amount)}
          </label>
        ))}
      </fieldset>
      <FieldError id="purpose_id-error" message={errors.purpose_id} />
      <p className="hint">
        Only the Student Sticker is paid (one payment of {formatPeso(10)}). The Certificate of Enrollment (COE) is not paid
        separately. It is released together with the sticker.
      </p>

      <fieldset className={errors.status ? "has-error" : ""} aria-describedby={errors.status ? "status-error" : undefined}>
        <legend>Status *</legend>
        <label className={`radio ${canGoBackToPending ? "" : "disabled"}`}>
          <input
            type="radio"
            name="status"
            value="PENDING"
            checked={values.status === "PENDING"}
            disabled={!canGoBackToPending}
            onChange={() => changeStatus("PENDING")}
          />
          <span className="radio-text">
            PENDING
            <small>{canGoBackToPending ? "Registered, cash not received yet" : "A PAID transaction cannot go back to PENDING"}</small>
          </span>
        </label>
        <label className="radio">
          <input type="radio" name="status" value="PAID" checked={values.status === "PAID"} onChange={() => changeStatus("PAID")} />
          <span className="radio-text">
            PAID
            <small>Cash received. A receipt is issued automatically.</small>
          </span>
        </label>
      </fieldset>
      <FieldError id="status-error" message={errors.status} />

      {isPaid && (
        <>
          <label htmlFor="cashier_id">Cashier *</label>
          <select id="cashier_id" name="cashier_id" value={values.cashier_id} onChange={(e) => setField("cashier_id", e.target.value)} {...a11y("cashier_id")}>
            <option value="">Choose a cashier</option>
            {cashiers.map((c) => (
              <option key={c.cashier_id} value={c.cashier_id}>
                {c.full_name}
              </option>
            ))}
          </select>
          <FieldError id="cashier_id-error" message={errors.cashier_id} />

          <label htmlFor="counter_id">Counter *</label>
          <select id="counter_id" name="counter_id" value={values.counter_id} onChange={(e) => setField("counter_id", e.target.value)} {...a11y("counter_id")}>
            <option value="">Choose a counter</option>
            {counters.map((c) => (
              <option
                key={c.counter_id}
                value={c.counter_id}
                disabled={c.status !== "ACTIVE" && String(c.counter_id) !== values.counter_id}
              >
                Counter {c.counter_number}
                {c.status !== "ACTIVE" ? " (inactive)" : ""}
              </option>
            ))}
          </select>
          <FieldError id="counter_id-error" message={errors.counter_id} />
        </>
      )}

      <label htmlFor="transaction_date">Transaction date and time *</label>
      <input
        id="transaction_date"
        name="transaction_date"
        type="datetime-local"
        value={values.transaction_date}
        max={nowInputValue()}
        onChange={(e) => setField("transaction_date", e.target.value)}
        {...a11y("transaction_date")}
      />
      <FieldError id="transaction_date-error" message={errors.transaction_date} />

      <p className="mut">The reference number (TXN-year-number) is assigned automatically.</p>

      <div className="form-actions">
        <Link to={cancelTo} className="btn btn-secondary">Cancel</Link>
        <button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}