export default function StatusBadge({ config }) {
  return <span className={`badge-soft badge-soft--${config.tone}`}>{config.label}</span>;
}
