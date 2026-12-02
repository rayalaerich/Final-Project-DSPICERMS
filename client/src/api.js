// api.js: every request to the Express API goes through this one file.
// Online: VITE_API_URL is the Vercel API address. Locally it falls back to your laptop's Express.
const API = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/+$/, "") + "/api";

export class ApiError extends Error {
  constructor(status, message, { errors = [], fields = {} } = {}) {
    super(message);
    this.status = status;
    this.errors = errors;
    this.fields = fields;
  }
}

async function request(path, options = {}) {
  const headers = options.body ? { "Content-Type": "application/json" } : {};
  let response;
  try {
    response = await fetch(API + path, { ...options, headers });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new ApiError(0, "Cannot reach the server. Check your connection and try again.");
  }

  if (response.status === 204) return null; // DELETE succeeded, no body

  let body = null;
  try {
    body = await response.json();
  } catch {
    // the response had no JSON body
  }
  if (!response.ok) {
    throw new ApiError(response.status, body?.error || "Something went wrong. Please try again.", {
      errors: body?.errors,
      fields: body?.fields,
    });
  }
  return body;
}

// ---------- transactions (the major table) ----------
export function getTransactions({ q, status, termId } = {}, signal) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (status) params.set("status", status);
  if (termId) params.set("term_id", termId);
  const query = params.toString();
  return request(`/transactions${query ? `?${query}` : ""}`, { signal });
}

export const getTransaction = (id, signal) => request(`/transactions/${encodeURIComponent(id)}`, { signal });

export const createTransaction = (data) =>
  request("/transactions", { method: "POST", body: JSON.stringify(data) });

export const updateTransaction = (id, data) =>
  request(`/transactions/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(data) });

export const deleteTransaction = (id) =>
  request(`/transactions/${encodeURIComponent(id)}`, { method: "DELETE" });

// ---------- lookups (dropdown options, read only) ----------
export const getTerms = (signal) => request("/terms", { signal });

export async function getFormOptions(signal) {
  const [students, terms, purposes, cashiers, counters] = await Promise.all([
    request("/students", { signal }),
    request("/terms", { signal }),
    request("/purposes", { signal }),
    request("/cashiers", { signal }),
    request("/counters", { signal }),
  ]);
  return { students, terms, purposes, cashiers, counters };
}
