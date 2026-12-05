// Loading, error and empty states (FR8)
import { Link } from "react-router-dom";

export function LoadingState({ message = "Loading…" }) {
  return (
    <div className="card state" role="status">
      <div className="spinner" aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="card state" role="alert">
      <h2>Something went wrong</h2>
      <p>{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ filtered, onClear }) {
  if (filtered) {
    return (
      <div className="empty">
        <p>No results found. Try a different search or clear the filters.</p>
        <button type="button" className="btn-secondary" onClick={onClear}>
          Clear filters
        </button>
      </div>
    );
  }
  return (
    <div className="empty">
      <p>No transactions yet. Register the first payment.</p>
      <Link className="btn" to="/transactions/new">
        + Register payment
      </Link>
    </div>
  );
}
