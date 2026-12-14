const fmt = (date, options) => new Intl.DateTimeFormat('es-PE', options).format(new Date(date));

export const formatDate = (d) => fmt(d, { day: 'numeric', month: 'long', year: 'numeric' });
export const formatTime = (d) => fmt(d, { hour: '2-digit', minute: '2-digit' });
export const dayParts = (d) => ({ day: new Date(d).getDate(), month: fmt(d, { month: 'short' }).replace('.', '') });
export const toInputValue = (d) => {
  const date = new Date(d);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
};
export const initials = (name = '') => name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();

export const monthShort = (d) => new Intl.DateTimeFormat('es-PE', { month: 'short' }).format(new Date(d)).replace('.', '');
/** Variación % entre los dos últimos meses completos de una serie (el último elemento es el mes en curso). */
export const fullMonthDelta = (series) => {
  if (series.length < 3) return null;
  const last = series.at(-2), prev = series.at(-3);
  return prev === 0 ? null : ((last - prev) / prev) * 100;
};
/** Lista de n meses (Date) empezando `start` meses desde hoy (negativo = hacia atrás). */
export const monthList = (start, n) => Array.from({ length: n }, (_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + start + i); return d; });
export const countByMonth = (items, key, months) => months.map((m) => items.filter((r) => { const d = new Date(r[key]); return d.getFullYear() === m.getFullYear() && d.getMonth() === m.getMonth(); }).length);
