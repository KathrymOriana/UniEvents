import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import Card from '../../components/common/Card';
import EventCover from '../../components/common/EventCover';
import StateView from '../../components/common/StateView';
import { EVENT_STATUS, MODALITIES } from '../../constants/categories';
import { REGISTRATION_TERMS } from '../../constants/terms';
import { useFetch } from '../../hooks/useFetch';
import { eventService } from '../../services/eventService';
import { registrationService } from '../../services/registrationService';
import { formatDate, formatTime } from '../../utils/format';

export default function EventDetailPanel() {
  const { id } = useParams();
  const [busy, setBusy] = useState(false);
  const { data: event, loading, error, reload } = useFetch(() => eventService.get(id), [id]);

  const register = async () => {
    setBusy(true);
    try { await registrationService.create(event.id); toast.success('¡Inscripción confirmada!'); reload(); }
    catch (err) { toast.error(err.message); }
    finally { setBusy(false); }
  };

  return (
    <StateView loading={loading} error={error} onRetry={reload} isEmpty={!event} emptyTitle="Evento no encontrado" emptyText="Puede que haya sido retirado.">
      {event && (() => {
        const left = Math.max(0, event.capacity - event.registered);
        const pct = Math.min(100, Math.round((event.registered / event.capacity) * 100));
        const open = event.status === 'PUBLISHED' && new Date(event.start_at) > new Date() && left > 0;
        const rows = [['Fecha', formatDate(event.start_at)], ['Hora', formatTime(event.start_at)], ['Lugar', event.location], ['Modalidad', MODALITIES[event.modality]], ['Vacantes', `${left} de ${event.capacity}`], ['Estado', EVENT_STATUS[event.status].label], ['Organiza', event.organizer], ['Dirigido a', event.audience], ['Duración', event.duration_minutes && `${event.duration_minutes} min`]].filter(([, v]) => v);
        return (
          <div className="row g-3">
            <div className="col-xl-7 d-grid gap-3 align-content-start">
              <article className="card-x">
                <Link to="/app/eventos" className="fw-bold d-inline-block mb-3"><i className="bi bi-arrow-left me-1" aria-hidden="true" />Volver a eventos</Link>
                <div className="detail-cover"><EventCover event={event} /><span className="chip chip--glass left">{event.category}</span><span className={`chip chip--glass right status-${EVENT_STATUS[event.status].tone}`}><span className="dot" aria-hidden="true" />{EVENT_STATUS[event.status].label}</span></div>
                <div className="d-flex flex-wrap justify-content-between gap-3 mt-3">
                  <div>
                    <h1 className="h4 mb-2">{event.title}</h1>
                    <ul className="meta-list"><li><i className="bi bi-calendar-event" aria-hidden="true" />{formatDate(event.start_at)} — {formatTime(event.start_at)}</li><li><i className="bi bi-geo-alt" aria-hidden="true" />{event.location}</li></ul>
                  </div>
                  <div className="d-flex gap-4 text-end">
                    <div><small className="text-muted d-block">Inscritos</small><strong className="fs-4">{event.registered}</strong><small className="text-muted">/{event.capacity}</small></div>
                    <div><small className="text-muted d-block">Vacantes</small><strong className="fs-4 text-primary">{left}</strong></div>
                  </div>
                </div>
                <h3 className="h6 mt-4">Acerca del evento</h3>
                <p className="mb-0" style={{ maxWidth: '100ch', fontSize: 11 }}>{event.description}</p>
              </article>
              <Card title="Condiciones de inscripción">
                <div className="terms">
                  <ol>{REGISTRATION_TERMS.map(([t, items]) => <li key={t} className="mb-2"><strong>{t}</strong><ul>{items.map((i) => <li key={i}>{i}</li>)}</ul></li>)}</ol>
                </div>
              </Card>
            </div>
            <div className="col-xl-5 d-grid gap-3 align-content-start">
              <Card title="Inscripción" subtitle="Ocupación actual del evento">
                <div className="d-flex align-items-center gap-4">
                  <svg viewBox="0 0 120 120" className="ring" role="img" aria-label={`${pct}% de ocupación`}>
                    <circle cx="60" cy="60" r="52" className="ring__bg" />
                    <circle cx="60" cy="60" r="52" className="ring__fg" strokeDasharray={`${pct * 3.267} 327`} transform="rotate(-90 60 60)" />
                    <text x="60" y="66" textAnchor="middle" className="ring__txt">{pct}%</text>
                  </svg>
                  <ul className="legend flex-grow-1"><li><span className="dot" style={{ background: 'var(--c-primary)' }} />Inscritos<b>{event.registered}</b></li><li><span className="dot" style={{ background: 'var(--c-primary-100)' }} />Vacantes<b>{left}</b></li></ul>
                </div>
                <button type="button" className="btn btn-primary w-100 mt-4" disabled={!open || busy} onClick={register}>{busy ? 'Inscribiendo…' : open ? 'Inscribirme' : 'Inscripciones cerradas'}</button>
              </Card>
              <Card title="Detalles">
                <div className="d-grid gap-2">{rows.map(([k, v]) => <div className="detail-row" key={k}><span className="fw-bold">{k}</span><b>{v}</b></div>)}</div>
              </Card>
            </div>
          </div>
        );
      })()}
    </StateView>
  );
}
