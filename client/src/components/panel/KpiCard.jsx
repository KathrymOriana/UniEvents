import Sparkline from '../charts/Sparkline';

export default function KpiCard({ icon, tone, value, label, series, delta, invert = false, caption }) {
  const up = (delta ?? 0) >= 0;
  const good = invert ? !up : up;
  return (
    <div className={`lx-card lx-kpi lx-tone-${tone}`}>
      <div className="d-flex justify-content-between align-items-start">
        <span className="lx-ico"><i className={`bi ${icon}`} aria-hidden="true" /></span>
        {delta != null && <span className={`lx-delta ${good ? 'is-good' : 'is-bad'}`}><i className={`bi bi-arrow-${up ? 'up' : 'down'}`} aria-hidden="true" /> {Math.abs(delta).toFixed(1)}%</span>}
      </div>
      <strong>{value}</strong>
      <span className="lx-kpi__label">{label}</span>
      <Sparkline data={series} />
      <small>{caption}</small>
    </div>
  );
}
