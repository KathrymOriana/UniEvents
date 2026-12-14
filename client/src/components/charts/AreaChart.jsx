import { useId } from 'react';
import { smoothPath } from './smoothPath';

/** Gráfico de área con curva suave: data = [{ label, value }]. */
export default function AreaChart({ data, label }) {
  const id = useId().replace(/:/g, '');
  const W = 700, H = 250, pad = { l: 40, r: 14, t: 14, b: 28 };
  const top = Math.max(4, Math.ceil(Math.max(...data.map((d) => d.value), 1) / 4) * 4);
  const x = (i) => pad.l + (data.length === 1 ? (W - pad.l - pad.r) / 2 : (i * (W - pad.l - pad.r)) / (data.length - 1));
  const y = (v) => pad.t + (1 - v / top) * (H - pad.t - pad.b);
  const line = smoothPath(data.map((d, i) => [x(i), y(d.value)]));
  const area = `${line} L${x(data.length - 1)},${y(0)} L${x(0)},${y(0)} Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(top * t));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="ax" role="img" aria-label={label}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7c4dff" stopOpacity="0.3" /><stop offset="1" stopColor="#7c4dff" stopOpacity="0" /></linearGradient></defs>
      {ticks.map((t) => (
        <g key={t}><line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} className="ax-grid" /><text x={pad.l - 8} y={y(t) + 4} textAnchor="end" className="ax-tick">{t}</text></g>
      ))}
      <path d={area} fill={`url(#${id})`} />
      <path d={line} className="ax-line" />
      {data.map((d, i) => <text key={d.label + i} x={x(i)} y={H - 8} textAnchor="middle" className="ax-tick">{d.label}</text>)}
    </svg>
  );
}
