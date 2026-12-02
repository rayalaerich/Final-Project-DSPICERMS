// validation.js: server-side rules for a payment transaction (FR7, SR3, SR6).
// The React form uses the same rules, so the browser and the API agree.

// RELEASED is set only when the Registrar releases the documents,
// so it cannot be chosen in this form.
export const FORM_STATUSES = ["PENDING", "PAID"];
export const ALL_STATUSES = ["PENDING", "PAID", "RELEASED"];

const ID_MAX = 2147483647; // largest value of a PostgreSQL INT

// Returns a positive whole number, or null if the value is not one (SR6).
export function toPositiveInt(value) {
  const text = typeof value === "number" ? String(value) : typeof value === "string" ? value.trim() : "";
  if (!/^\d{1,10}$/.test(text)) return null;
  const n = Number(text);
  return n > 0 && n <= ID_MAX ? n : null;
}

const isEmpty = (v) => v === undefined || v === null || (typeof v === "string" && v.trim() === "");
const pad = (n) => String(n).padStart(2, "0");

// Accepts "2026-11-28", "2026-11-28T09:30" or "2026-11-28 09:30:15".
// Returns null for anything that is not a real calendar date.
export function parseDateTime(value) {
  if (typeof value !== "string") return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(value.trim());
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const [h, mi, s] = [Number(m[4] ?? 0), Number(m[5] ?? 0), Number(m[6] ?? 0)];
  if (y < 2000 || h > 23 || mi > 59 || s > 59) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d, h, mi, s));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null; // e.g. Feb 30
  return {
    year: y,
    ms: dt.getTime(), // the typed clock time, treated as if it were UTC
    text: `${m[1]}-${m[2]}-${m[3]} ${pad(h)}:${pad(mi)}:${pad(s)}`,
  };
}

// Dates are typed in Philippine time (UTC+8) but the server may run in UTC,
// so "now" is shifted by 8 hours before checking that the date is not in the future.
function nowInPhilippines() {
  return Date.now() + 8 * 60 * 60 * 1000;
}

// Returns { errors: [..], fields: { field: message }, data } where data is clean and typed.
export function validateTransaction(body) {
  const b = body && typeof body === "object" && !Array.isArray(body) ? body : {};
  const errors = [];
  const fields = {};
  const fail = (field, message) => {
    errors.push(message);
    if (!fields[field]) fields[field] = message;
  };

  const student_id = toPositiveInt(b.student_id);
  if (!student_id) fail("student_id", "Student is required");

  const term_id = toPositiveInt(b.term_id);
  if (!term_id) fail("term_id", "Academic term is required");

  const purpose_id = toPositiveInt(b.purpose_id);
  if (!purpose_id) fail("purpose_id", "Payment purpose is required");

  const status = typeof b.status === "string" ? b.status.trim().toUpperCase() : "";
  if (!status) {
    fail("status", "Status is required");
  } else if (status === "RELEASED") {
    fail("status", "RELEASED is set by the Registrar when documents are released");
  } else if (!FORM_STATUSES.includes(status)) {
    fail("status", "Status must be PENDING or PAID");
  }

  let cashier_id = null;
  let counter_id = null;
  if (status === "PAID") {
    cashier_id = toPositiveInt(b.cashier_id);
    if (!cashier_id) fail("cashier_id", "Cashier is required for a PAID transaction");
    counter_id = toPositiveInt(b.counter_id);
    if (!counter_id) fail("counter_id", "Counter is required for a PAID transaction");
  } else if (status === "PENDING") {
    if (!isEmpty(b.cashier_id)) fail("cashier_id", "A PENDING transaction cannot have a cashier");
    if (!isEmpty(b.counter_id)) fail("counter_id", "A PENDING transaction cannot have a counter");
  }

  let transaction_date = null;
  let year = null;
  if (isEmpty(b.transaction_date)) {
    fail("transaction_date", "Transaction date is required");
  } else {
    const parsed = parseDateTime(b.transaction_date);
    if (!parsed) {
      fail("transaction_date", "Transaction date is not a valid date");
    } else if (parsed.ms > nowInPhilippines() + 60 * 1000) {
      fail("transaction_date", "Transaction date cannot be in the future");
    } else {
      transaction_date = parsed.text;
      year = parsed.year;
    }
  }

  return {
    errors,
    fields,
    data: { student_id, term_id, purpose_id, cashier_id, counter_id, transaction_date, status, year },
  };
}
