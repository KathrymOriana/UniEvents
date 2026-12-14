/** Gráfico de línea SVG sin dependencias: data = [{ label, value }]. */
export default function LineChart({ data, suffix = '', label }) {
  const W = 600, H = 190, pad = { l: 38, r: 16, t: 20, b: 26 };
  const top = Math.max(4, Math.ceil(Math.max(...data.map((d) => d.value), 1) / 4) * 4);
  const x = (i) => pad.l + (data.length === 1 ? (W - pad.l - pad.r) / 2 : (i * (W - pad.l - pad.r)) / (data.length - 1));
  const y = (v) => pad.t + (1 - v / top) * (H - pad.t - pad.b);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(top * t));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label={label}>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} className="chart__grid" />
          <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" className="chart__tick">{t}{suffix}</text>
        </g>
      ))}
      <polyline points={data.map((d, i) => `${x(i)},${y(d.value)}`).join(' ')} className="chart__line" fill="none" />
      {data.map((d, i) => (
        <g key={d.label + i}>
          <circle cx={x(i)} cy={y(d.value)} r="3.5" className="chart__dot" />
          <text x={x(i)} y={y(d.value) - 9} textAnchor="middle" className="chart__val">{d.value}{suffix}</text>
          <text x={x(i)} y={H - 6} textAnchor="middle" className="chart__tick">{d.label}</text>
        </g>
      ))}
    </svg>
  );
}
