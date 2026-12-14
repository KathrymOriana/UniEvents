import { Link } from 'react-router-dom';
import { REGISTRATION_STATUS } from '../../constants/categories';
import { dayParts, formatDate, formatTime } from '../../utils/format';
import StatusBadge from './StatusBadge';

export default function RegistrationItem({ registration: r, onCancel }) {
  const { day, month } = dayParts(r.start_at);
  const canCancel = r.status === 'CONFIRMED' && new Date(r.start_at) > new Date() && onCancel;
  return (
    <article className="reg-item">
      <time className="date-badge" dateTime={r.start_at}><strong>{day}</strong><span>{month}</span></time>
      <div>
        <h3 className="h6 mb-1">{r.title}</h3>
        <ul className="meta-list">
          <li><i className="bi bi-clock" aria-hidden="true" />{formatDate(r.start_at)} · {formatTime(r.start_at)}</li>
          <li><i className="bi bi-geo-alt" aria-hidden="true" />{r.location}</li>
        </ul>
      </div>
      <div className="reg-item__actions">
        <StatusBadge config={REGISTRATION_STATUS[r.status]} />
        <div className="d-flex gap-2">
          {canCancel && <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => onCancel(r)}>Cancelar inscripción</button>}
          <Link to={`/app/eventos/${r.event_id}`} className="btn btn-primary btn-sm">Ver evento</Link>
        </div>
      </div>
    </article>
  );
}
