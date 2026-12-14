/** Banda superior de las páginas públicas internas (mismo lenguaje visual que el banner del inicio). */
export default function PageHero({ title, accent, text, children }) {
  return (
    <section className="pg-hero">
      <div className="container">
        <h1>{title} <em>{accent}</em></h1>
        {text && <p>{text}</p>}
        {children}
      </div>
    </section>
  );
}
