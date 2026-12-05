// validation.js: the browser-side rules. They match server/validation.js,
// so the browser and the API agree (FR7). The API still checks everything again.
export const FORM_STATUSES = ["PENDING", "PAID"];

// Returns an object like { student_id: "Student is required" }. Empty object = valid.
export function validateTransactionForm(values) {
  const errors = {};

  if (!values.student_id) errors.student_id = "Student is required";
  if (!values.term_id) errors.term_id = "Academic term is required";
  if (!values.purpose_id) errors.purpose_id = "Payment purpose is required";

  if (!values.status) {
    errors.status = "Status is required";
  } else if (!FORM_STATUSES.includes(values.status)) {
    errors.status = "Status must be PENDING or PAID";
  }

  if (values.status === "PAID") {
    if (!values.cashier_id) errors.cashier_id = "Cashier is required for a PAID transaction";
    if (!values.counter_id) errors.counter_id = "Counter is required for a PAID transaction";
  }

  if (!values.transaction_date) {
    errors.transaction_date = "Transaction date is required";
  } else {
    const date = new Date(values.transaction_date);
    if (Number.isNaN(date.getTime()) || date.getFullYear() < 2000) {
      errors.transaction_date = "Transaction date is not a valid date";
    } else if (date.getTime() > Date.now() + 60 * 1000) {
      errors.transaction_date = "Transaction date cannot be in the future";
    }
  }

  return errors;
}

// Turns the form values into what the API expects
export function toPayload(values) {
  const paid = values.status === "PAID";
  return {
    student_id: Number(values.student_id),
    term_id: Number(values.term_id),
    purpose_id: Number(values.purpose_id),
    status: values.status,
    cashier_id: paid ? Number(values.cashier_id) : null,
    counter_id: paid ? Number(values.counter_id) : null,
    transaction_date: values.transaction_date,
  };
}
