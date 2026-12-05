// hooks.js: small reusable React hooks.
import { useEffect, useState } from "react";
import { getFormOptions, getTransaction } from "./api.js";

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = `${title} · PSU – Goa Campus`;
  }, [title]);
}

// Returns `value` only after it has stopped changing for `delay` ms (used by the search box)
export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

// Loads the dropdown lists for the Add and Edit forms
export function useFormOptions() {
  const [state, setState] = useState({ options: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ options: null, error: null });
    getFormOptions(controller.signal)
      .then((options) => setState({ options, error: null }))
      .catch((error) => {
        if (error.name !== "AbortError") setState({ options: null, error });
      });
    return () => controller.abort();
  }, [attempt]);

  return { ...state, retry: () => setAttempt((n) => n + 1) };
}

// Loads one transaction by id (detail and edit pages)
export function useTransaction(id) {
  const [state, setState] = useState({ record: null, error: null, loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ record: null, error: null, loading: true });
    getTransaction(id, controller.signal)
      .then((record) => setState({ record, error: null, loading: false }))
      .catch((error) => {
        if (error.name !== "AbortError") setState({ record: null, error, loading: false });
      });
    return () => controller.abort();
  }, [id, attempt]);

  return { ...state, retry: () => setAttempt((n) => n + 1) };
}
