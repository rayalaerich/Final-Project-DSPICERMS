// The list page (FR1, FR2, FR6, FR8): search, filters, sorting, and delete with confirmation.
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { deleteTransaction, getTerms, getTransactions } from "../api.js";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import SearchBar from "../components/SearchBar.jsx";
import StatsBar from "../components/StatsBar.jsx";
import { EmptyState, ErrorState, LoadingState } from "../components/States.jsx";
import { useToast } from "../components/Toast.jsx";
import TransactionTable from "../components/TransactionTable.jsx";
import { useDebounce, useDocumentTitle } from "../hooks.js";

const NO_FILTERS = { q: "", status: "", termId: "" };
const NO_SORT = { key: null, dir: "asc" };

// Sorts a copy of the rows. With no sort chosen, the API order (newest first) is kept.
function sortRows(rows, sort) {
  if (!sort.key) return rows;
  const direction = sort.dir === "asc" ? 1 : -1;
  return [...rows].sort(
    (a, b) => String(a[sort.key] ?? "").localeCompare(String(b[sort.key] ?? ""), undefined, { numeric: true }) * direction
  );
}

export default function TransactionsPage() {
  useDocumentTitle("Transactions");
  const toast = useToast();

  const [filters, setFilters] = useState(NO_FILTERS);
  const [sort, setSort] = useState(NO_SORT);
  const [terms, setTerms] = useState([]);
  const [rows, setRows] = useState(null); // null until the first load finishes
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedQuery = useDebounce(filters.q.trim(), 300); // wait until typing pauses

  // Term dropdown (a failure here is not fatal, the list still works)
  useEffect(() => {
    const controller = new AbortController();
    getTerms(controller.signal)
      .then(setTerms)
      .catch(() => {});
    return () => controller.abort();
  }, []);

  // Load the list whenever the search, a filter, or reloadKey changes
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    getTransactions({ q: debouncedQuery, status: filters.status, termId: filters.termId }, controller.signal)
      .then((data) => {
        setRows(data);
        setError(null);
      })
      .catch((err) => {
        if (err.name !== "AbortError") setError(err);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [debouncedQuery, filters.status, filters.termId, reloadKey]);

  const visibleRows = useMemo(() => (rows ? sortRows(rows, sort) : []), [rows, sort]);
  const hasFilters = Boolean(filters.q || filters.status || filters.termId);

  function changeFilters(patch) {
    setFilters((current) => ({ ...current, ...patch }));
  }

  function changeSort(key) {
    setSort((current) => {
      if (current.key !== key) return { key, dir: "asc" };
      if (current.dir === "asc") return { key, dir: "desc" };
      return NO_SORT; // third click goes back to newest first
    });
  }

  async function confirmDelete() {
    setDeleting(true);
    try {
      await deleteTransaction(toDelete.transaction_id);
      toast(`Transaction ${toDelete.transaction_reference} deleted.`);
      setToDelete(null);
      setReloadKey((n) => n + 1);
    } catch (err) {
      toast(err.message, "error");
      setToDelete(null);
      setReloadKey((n) => n + 1);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <p className="crumbs">Home › Transactions</p>
          <h1>Payment transactions</h1>
        </div>
        <Link className="btn" to="/transactions/new">+ Register payment</Link>
      </div>

      <SearchBar filters={filters} terms={terms} onChange={changeFilters} onClear={() => setFilters(NO_FILTERS)} />

      {error ? (
        <ErrorState message={error.message} onRetry={() => { setError(null); setReloadKey((n) => n + 1); }} />
      ) : rows === null ? (
        <LoadingState message="Loading transactions…" />
      ) : (
        <>
          <StatsBar rows={rows} />
          <section className="card" aria-label="Transactions list" aria-busy={loading}>
            {visibleRows.length === 0 ? (
              <EmptyState filtered={hasFilters} onClear={() => setFilters(NO_FILTERS)} />
            ) : (
              <TransactionTable rows={visibleRows} sort={sort} onSort={changeSort} onDelete={setToDelete} />
            )}
          </section>
          <p className="mut" role="status">
            {loading ? "Updating…" : `${rows.length} ${rows.length === 1 ? "transaction" : "transactions"} shown.`}{" "}
            Edit is available for PENDING and PAID transactions. Delete is only for PENDING ones. Released transactions are read-only.
          </p>
        </>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete this transaction?"
          confirmLabel="Yes, delete"
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        >
          {toDelete.transaction_reference} for {toDelete.student_name} will be permanently deleted. This cannot be undone.
        </ConfirmDialog>
      )}
    </>
  );
}
