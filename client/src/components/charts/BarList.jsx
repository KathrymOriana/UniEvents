export default function BarList({ items }) {
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <div className="bars">
      {items.map((i) => (
        <div className="bars__row" key={i.label}>
          <span>{i.label}</span>
          <div className="bars__track"><div className="bars__fill" style={{ width: `${(i.value / max) * 100}%` }} /></div>
          <strong>{i.value}</strong>
        </div>
      ))}
    </div>
  );
}
