import { Link } from 'react-router-dom';
import EventCard from '../common/EventCard';
import StateView from '../common/StateView';
import SectionHeading from './SectionHeading';

/** Bloque del inicio con título y tarjetas de eventos. Los bloques secundarios se ocultan si no tienen eventos. */
export default function EventSection({ id, title, accent, text, events, loading, error, onRetry, primary = false }) {
  if (!primary && !loading && !error && !events.length) return null;
  return (
    <section className="container pb-section" id={id} aria-labelledby={`${id}-t`}>
      <SectionHeading id={`${id}-t`} title={title} accent={accent} text={text} action={<Link to="/eventos" className="pb-all">Ver todos <i className="bi bi-arrow-right" aria-hidden="true" /></Link>} />
      <StateView loading={loading} error={error} onRetry={onRetry} isEmpty={!events.length} emptyTitle="Aún no hay eventos programados" emptyText="Vuelve pronto: estamos preparando nuevas actividades.">
        <div className="pb-grid">{events.map((e) => <EventCard key={e.id} event={e} />)}</div>
      </StateView>
    </section>
  );
}
