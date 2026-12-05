// One row of the table. On a phone the CSS turns the row into a card (FR9).
import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge.jsx";
import { formatDateTime } from "../format.js";

export default function TransactionRow({ row, onDelete }) {
  const canEdit = row.status !== "RELEASED"; // released transactions are read-only
  const canDelete = row.status === "PENDING"; // PAID and RELEASED keep their audit history

  return (
    <tr>
      <td data-label="Reference"><strong>{row.transaction_reference}</strong></td>
      <td data-label="Student">
        {row.student_name}
        <span className="sub">{row.school_id} · {row.program_code} {row.section}</span>
      </td>
      <td data-label="Purpose">
        {row.purpose_name}
        <span className="sub">{row.semester} {row.school_year}</span>
      </td>
      <td data-label="Date">{formatDateTime(row.transaction_date)}</td>
      <td data-label="Status"><StatusBadge status={row.status} /></td>
      <td className="actions-cell">
        <div className="actions">
          <Link className="btn btn-secondary btn-sm" to={`/transactions/${row.transaction_id}`}>View</Link>
          {canEdit && (
            <Link className="btn btn-secondary btn-sm" to={`/transactions/${row.transaction_id}/edit`}>Edit</Link>
          )}
          {canDelete && (
            <button type="button" className="btn-danger btn-sm" onClick={() => onDelete(row)}>Delete</button>
          )}
        </div>
      </td>
    </tr>
  );
}
