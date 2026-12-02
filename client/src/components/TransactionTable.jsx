// The table of transactions (FR1). Click a heading to sort (optional extra).
import TransactionRow from "./TransactionRow.jsx";

const COLUMNS = [
  { key: "transaction_reference", label: "Reference" },
  { key: "student_name", label: "Student" },
  { key: "purpose_name", label: "Purpose" },
  { key: "transaction_date", label: "Date" },
  { key: "status", label: "Status" },
];

export default function TransactionTable({ rows, sort, onSort, onDelete }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {COLUMNS.map((col) => {
              const active = sort.key === col.key;
              const ariaSort = active ? (sort.dir === "asc" ? "ascending" : "descending") : "none";
              return (
                <th key={col.key} scope="col" aria-sort={ariaSort}>
                  <button type="button" className="sort-btn" aria-label={`Sort by ${col.label}`} onClick={() => onSort(col.key)}>
                    {col.label}
                    <span aria-hidden="true">{active ? (sort.dir === "asc" ? "▲" : "▼") : "↕"}</span>
                  </button>
                </th>
              );
            })}
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <TransactionRow key={row.transaction_id} row={row} onDelete={onDelete} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
