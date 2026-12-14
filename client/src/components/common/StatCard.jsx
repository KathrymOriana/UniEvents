export default function StatCard({ icon, value, label }) {
  return (
    <div className="panel stat-card">
      <span className="icon-tile"><i className={`bi ${icon}`} aria-hidden="true" /></span>
      <div>
        <strong>{value}</strong>
        <span className="text-muted">{label}</span>
      </div>
    </div>
  );
}
