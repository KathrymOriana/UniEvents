import { smoothPath } from './smoothPath';

export default function Sparkline({ data }) {
  const W = 200, H = 46, max = Math.max(...data, 1), min = Math.min(...data, 0);
  const pts = data.map((v, i) => [(i * W) / Math.max(data.length - 1, 1), H - 4 - ((v - min) / (max - min || 1)) * (H - 10)]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="lx-spark" aria-hidden="true">
      <path d={smoothPath(pts)} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
