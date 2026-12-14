/** Lista de datos clave: facts = [[icono, etiqueta, valor]]; omite los que no tienen valor. */
export default function FactList({ facts }) {
  return (
    <dl className="facts">
      {facts.filter(([, , v]) => v).map(([icon, label, value]) => (
        <div key={label}><span className="facts__ico"><i className={`bi ${icon}`} aria-hidden="true" /></span><div><dt>{label}</dt><dd>{value}</dd></div></div>
      ))}
    </dl>
  );
}
