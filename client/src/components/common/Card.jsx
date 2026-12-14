export default function Card({ title, subtitle, aside, className = '', children, ...rest }) {
  return (
    <section className={`card-x ${className}`} {...rest}>
      {(title || aside) && (
        <header className="card-x__head">
          <div><h2 className="card-x__title">{title}</h2>{subtitle && <p className="card-x__sub">{subtitle}</p>}</div>
          {aside}
        </header>
      )}
      {children}
    </section>
  );
}
