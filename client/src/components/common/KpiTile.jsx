export default function KpiTile({ label, icon, value, hint }) {
  return (
    <div className="card-x kpi">
      <div className="kpi__top"><span>{label}</span><i className={`bi ${icon}`} aria-hidden="true" /></div>
      <div className="kpi__main"><strong>{value}</strong><span className="kpi__hint">{hint}</span></div>
    </div>
  );
}
