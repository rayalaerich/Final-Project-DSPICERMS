// format.js: small helpers that turn API values into text for the screen.

const DATE_PARTS = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/;

// "2026-11-25 08:20:00" -> "Nov 25, 2026, 8:20 AM" (no time zone shifting)
export function formatDateTime(text) {
  if (!text) return "—";
  const m = DATE_PARTS.exec(text);
  if (!m) return text;
  const [, y, mo, d, h = "0", mi = "0"] = m;
  const date = new Date(Date.UTC(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi)));
  return date.toLocaleString("en-PH", {
    timeZone: "UTC", year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
  });
}

export function formatPeso(amount) {
  return Number(amount).toLocaleString("en-PH", { style: "currency", currency: "PHP" });
}

// Only the Student Sticker is paid (one payment of PHP 10.00). The Certificate of Enrollment (COE)
// is not paid separately: it is released together with the sticker.
export const PAYABLE_PURPOSE_NAME = "Student Sticker";

// Purposes offered by the form. Older records keep the purpose they were saved with,
// so that one is always included. If the sticker purpose is missing, every purpose is offered.
export function purposesForForm(purposes, currentPurposeId) {
  const offered = purposes.filter(
    (p) => p.purpose_name === PAYABLE_PURPOSE_NAME || String(p.purpose_id) === String(currentPurposeId)
  );
  return offered.some((p) => p.purpose_name === PAYABLE_PURPOSE_NAME) ? offered : purposes;
}

// The purpose that is selected when a new payment is registered
export function defaultPurposeId(purposes) {
  const sticker = purposes.find((p) => p.purpose_name === PAYABLE_PURPOSE_NAME);
  return sticker ? String(sticker.purpose_id) : "";
}

export const orDash = (value) => (value === null || value === undefined || value === "" ? "—" : value);

const pad = (n) => String(n).padStart(2, "0");

// Value for <input type="datetime-local">: "2026-11-25T08:20"
export function nowInputValue() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const toInputValue = (text) => (text ? text.slice(0, 16).replace(" ", "T") : "");

// Turns a record from the API into the values the edit form starts with
export function recordToFormValues(record) {
  return {
    student_id: String(record.student_id),
    term_id: String(record.term_id),
    purpose_id: String(record.purpose_id),
    status: record.status,
    cashier_id: record.cashier_id ? String(record.cashier_id) : "",
    counter_id: record.counter_id ? String(record.counter_id) : "",
    transaction_date: toInputValue(record.transaction_date),
  };
}