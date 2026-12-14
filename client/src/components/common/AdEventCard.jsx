import { Link } from 'react-router-dom';
import { MODALITIES } from '../../constants/categories';
import { formatDate, formatTime } from '../../utils/format';
import EventCover from './EventCover';

/** Tarjeta oscura del inicio público. */
export default function AdEventCard({ event }) {
  const left = Math.max(0, event.capacity - event.registered);
  const href = `/eventos/${event.id}`;
  return (
    <article className="ad-card">
      <Link to={href} className="ad-card__img" aria-label={`Ver ${event.title}`}><EventCover event={event} /><span className="ad-card__tag">{event.category}</span></Link>
      <div className="ad-card__body">
        <h3><Link to={href}>{event.title}</Link></h3>
        <p className="ad-card__sub">{MODALITIES[event.modality]} · {left > 0 ? `${left} vacantes` : 'Sin vacantes'}</p>
        <ul className="ad-card__meta">
          <li><i className="bi bi-calendar-event" aria-hidden="true" />{formatDate(event.start_at)} · {formatTime(event.start_at)}</li>
          <li><i className="bi bi-geo-alt" aria-hidden="true" />{event.location}</li>
        </ul>
        <div className="ad-card__foot"><span><small>Inscripción</small><strong>Entrada libre</strong></span><Link to={href} className="ad-card__btn"><i className="bi bi-ticket-perforated" aria-hidden="true" />Inscribirme</Link></div>
      </div>
    </article>
  );
}
