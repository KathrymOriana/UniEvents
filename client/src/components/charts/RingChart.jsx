/** Anillos concéntricos: rings = [{ value (0-100), color }], del más interno al más externo. */
export default function RingChart({ rings, label }) {
  return (
    <svg viewBox="0 0 170 170" className="lx-ring" role="img" aria-label={label}>
      {rings.map((g, i) => {
        const r = 26 + i * 18, c = 2 * Math.PI * r;
        return (
          <g key={g.color}>
            <circle cx="85" cy="85" r={r} fill="none" stroke="var(--hover)" strokeWidth="12" />
            <circle cx="85" cy="85" r={r} fill="none" stroke={g.color} strokeWidth="12" strokeLinecap="round" strokeDasharray={`${(c * Math.min(g.value, 100)) / 100} ${c}`} transform="rotate(-90 85 85)" />
          </g>
        );
      })}
    </svg>
  );
}
