export default function RangeTabs({ value, onChange, options }) {
  return (
    <div className="lx-tabs" role="tablist" aria-label="Rango del gráfico">
      {options.map(([v, label]) => <button key={v} type="button" role="tab" aria-selected={value === v} className={value === v ? 'is-active' : ''} onClick={() => onChange(v)}>{label}</button>)}
    </div>
  );
}
