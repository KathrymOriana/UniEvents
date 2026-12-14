import { Link, useLocation } from 'react-router-dom';
import { formatDate, formatTime } from '../../utils/format';
import EventCover from './EventCover';

export default function EventCard({ event }) {
  const { pathname } = useLocation();
  const base = pathname.startsWith('/app') ? '/app/eventos' : '/eventos';
  const left = event.capacity - event.registered;
  const pct = Math.min(100, Math.round((event.registered / event.capacity) * 100));
  const href = `${base}/${event.id}`;

  return (
    <article className="event-card">
      <Link to={href} className="event-card__media" aria-label={`Ver ${event.title}`}>
        <EventCover event={event} />
        <span className="chip chip--glass left">{event.category}</span>
        <span className={`chip chip--glass right ${left <= 0 ? 'chip--out' : 'chip--ok'}`}>{left <= 0 ? 'Agotado' : 'Disponible'}</span>
      </Link>
      <div className="event-card__body">
        <time className="event-card__date" dateTime={event.start_at}>{formatDate(event.start_at)} · {formatTime(event.start_at)}</time>
        <h3>{event.title}</h3>
        <p className="meta-list mb-0"><span><i className="bi bi-geo-alt" aria-hidden="true" />{event.location}</span></p>
        <div className="occupancy" aria-label={`${pct}% de ocupación`}>
          <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100"><div className="progress-bar" style={{ width: `${pct}%` }} /></div>
          <span>{pct}%</span>
        </div>
        <div className="event-card__foot">
          <span className={`seats ${left <= 0 ? 'seats--out' : left <= 5 ? 'seats--low' : ''}`}>{left <= 0 ? 'Sin vacantes' : `${left} vacantes`}</span>
          <Link to={href} className="btn btn-outline-primary btn-sm">Ver detalles</Link>
        </div>
      </div>
    </article>
  );
}
