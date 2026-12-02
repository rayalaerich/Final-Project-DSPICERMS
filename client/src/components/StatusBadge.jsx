// The colored PENDING / PAID / RELEASED label (colors come from the style guide)
export default function StatusBadge({ status }) {
  return <span className={`badge ${status}`}>{status}</span>;
}
