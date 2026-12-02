// Search box and filters above the list (FR2). The list updates as the user types or selects.
export default function SearchBar({ filters, terms, onChange, onClear }) {
  const hasFilters = filters.q || filters.status || filters.termId;

  return (
    <form className="card toolbar" role="search" onSubmit={(e) => e.preventDefault()}>
      <div className="field">
        <label htmlFor="q">Search name, reference or School ID</label>
        <input
          id="q"
          name="q"
          type="search"
          value={filters.q}
          placeholder="e.g. Juan, TXN-2026-0004 or 2024-0004"
          onChange={(e) => onChange({ q: e.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor="termId">Academic term</label>
        <select id="termId" name="termId" value={filters.termId} onChange={(e) => onChange({ termId: e.target.value })}>
          <option value="">All terms</option>
          {terms.map((t) => (
            <option key={t.term_id} value={t.term_id}>
              {t.semester} · {t.school_year}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="status">Status</label>
        <select id="status" name="status" value={filters.status} onChange={(e) => onChange({ status: e.target.value })}>
          <option value="">All statuses</option>
          <option value="PENDING">PENDING</option>
          <option value="PAID">PAID</option>
          <option value="RELEASED">RELEASED</option>
        </select>
      </div>
      {hasFilters && (
        <button type="button" className="btn-secondary" onClick={onClear}>
          Clear
        </button>
      )}
    </form>
  );
}
