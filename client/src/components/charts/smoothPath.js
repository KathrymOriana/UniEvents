/** Curva suave (bezier) que pasa por todos los puntos [x, y]. */
export const smoothPath = (pts) =>
  pts.reduce((d, [x, y], i, a) => (i === 0 ? `M${x},${y}` : `${d} C${(a[i - 1][0] + x) / 2},${a[i - 1][1]} ${(a[i - 1][0] + x) / 2},${y} ${x},${y}`), '');
