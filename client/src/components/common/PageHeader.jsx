export default function PageHeader({ title, subtitle, actions }) {
  return (
    <header className="lx-head">
      <div><h1>{title}</h1>{subtitle && <p className="lx-sub">{subtitle}</p>}</div>
      {actions && <div className="d-flex gap-2 flex-wrap">{actions}</div>}
    </header>
  );
}
