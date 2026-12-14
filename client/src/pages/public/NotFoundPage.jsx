import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="container section state-box">
      <i className="bi bi-compass" aria-hidden="true" />
      <h1 className="h3">Esta página no existe</h1>
      <p>Revisa la dirección o vuelve al inicio para seguir explorando.</p>
      <Link to="/" className="btn btn-primary">Ir al inicio</Link>
    </div>
  );
}
