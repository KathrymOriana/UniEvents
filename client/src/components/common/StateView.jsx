/** Resuelve los 4 estados de una petición: cargando, error, vacío y contenido. */
export default function StateView({ loading, error, isEmpty, onRetry, emptyIcon = 'bi-calendar-x', emptyTitle, emptyText, children }) {
  if (loading) {
    return (
      <div className="state-box" role="status">
        <div className="spinner-border text-primary" aria-hidden="true" />
        <p className="mt-3 mb-0">Cargando información…</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="state-box" role="alert">
        <i className="bi bi-wifi-off" aria-hidden="true" />
        <h3>No pudimos cargar los datos</h3>
        <p>{error.message}</p>
        {onRetry && <button type="button" className="btn btn-primary btn-sm" onClick={onRetry}>Volver a intentar</button>}
      </div>
    );
  }
  if (isEmpty) {
    return (
      <div className="state-box">
        <i className={`bi ${emptyIcon}`} aria-hidden="true" />
        <h3>{emptyTitle}</h3>
        <p>{emptyText}</p>
      </div>
    );
  }
  return children;
}
