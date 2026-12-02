// Counts per status for the rows currently shown (optional extra: small dashboard)
export default function StatsBar({ rows }) {
  const count = (status) => rows.filter((r) => r.status === status).length;
  return (
    <section className="stats" aria-label="Summary of the list below">
      <div className="stat"><b>{rows.length}</b><span>Shown</span></div>
      <div className="stat"><b>{count("PENDING")}</b><span>Pending payment</span></div>
      <div className="stat"><b>{count("PAID")}</b><span>Paid, waiting for release</span></div>
      <div className="stat"><b>{count("RELEASED")}</b><span>Released</span></div>
    </section>
  );
}
