import { Link } from 'react-router-dom';
import { EVENT_STATUS } from '../../constants/categories';
import { formatDate, formatTime } from '../../utils/format';
import EventCover from './EventCover';

/** Tarjeta de evento del panel (catálogo del participante y gestión del administrador). */
export default function EventTile({ event, href, admin = false, onDelete }) {
  const left = Math.max(0, event.capacity - event.registered);
  const pct = Math.min(100, Math.round((event.registered / event.capacity) * 100));
  const status = EVENT_STATUS[event.status];

  return (
    <article className="ev-card">
      <Link to={href} className="ev-card__media" aria-label={`Abrir ${event.title}`}>
        <EventCover event={event} />
        <span className="chip chip--glass left">{event.category}</span>
        <span className={`chip chip--glass right status-${status.tone}`}><span className="dot" aria-hidden="true" />{status.label}</span>
      </Link>
      <div className="ev-card__body">
        <time className="ev-card__date" dateTime={event.start_at}>{formatDate(event.start_at)} — {formatTime(event.start_at)}</time>
        <h3><Link to={href}>{event.title}</Link></h3>
        <p className="meta-list mb-0"><span><i className="bi bi-geo-alt" aria-hidden="true" />{event.location}</span></p>
        <div className="occupancy">
          <div className="progress" role="progressbar" aria-label={`Ocupación de ${event.title}`} aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100"><div className="progress-bar" style={{ width: `${pct}%` }} /></div>
          <span>{pct}%</span>
          <strong className="ev-card__left">{left} libres</strong>
        </div>
        {admin && (
          <div className="ev-card__actions">
            <Link to={`/admin/eventos/${event.id}/inscritos`} className="icon-circle" aria-label={`Ver inscritos de ${event.title}`}><i className="bi bi-people" aria-hidden="true" /></Link>
            <Link to={`/admin/eventos/${event.id}/editar`} className="icon-circle" aria-label={`Editar ${event.title}`}><i className="bi bi-pencil" aria-hidden="true" /></Link>
            <button type="button" className="icon-circle" aria-label={`Eliminar ${event.title}`} onClick={() => onDelete(event)}><i className="bi bi-trash" aria-hidden="true" /></button>
          </div>
        )}
      </div>
    </article>
  );
}
