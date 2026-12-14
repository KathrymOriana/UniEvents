import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import EventCard from '../../components/common/EventCard';
import EventCover from '../../components/common/EventCover';
import StateView from '../../components/common/StateView';
import StatusBadge from '../../components/common/StatusBadge';
import Agenda from '../../components/public/Agenda';
import FactList from '../../components/public/FactList';
import SpeakerCard from '../../components/public/SpeakerCard';
import { EVENT_STATUS, MODALITIES } from '../../constants/categories';
import { REGISTRATION_TERMS } from '../../constants/terms';
import { useAuth } from '../../context/AuthContext';
import { useFetch } from '../../hooks/useFetch';
import { eventService } from '../../services/eventService';
import { registrationService } from '../../services/registrationService';
import { downloadIcs } from '../../utils/calendar';
import { formatDate, formatTime } from '../../utils/format';

export default function EventDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const { data: event, loading, error, reload } = useFetch(() => eventService.get(id), [id]);
  const related = useFetch(() => (event ? eventService.list({ category: event.category_slug }) : Promise.resolve([])), [event?.category_slug]);

  const handleRegister = async () => {
    if (!user) { navigate('/login', { state: { from: location } }); return; }
    setBusy(true);
    try { await registrationService.create(event.id); toast.success('¡Inscripción confirmada!'); reload(); }
    catch (err) { toast.error(err.message); }
    finally { setBusy(false); }
  };
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(window.location.href); toast.success('Enlace copiado'); } catch { toast.error('No se pudo copiar el enlace'); }
  };

  return (
    <StateView loading={loading} error={error} onRetry={reload} isEmpty={!event} emptyTitle="Evento no encontrado" emptyText="Puede que haya sido retirado.">
      {event && (() => {
        const left = Math.max(0, event.capacity - event.registered);
        const pct = Math.min(100, Math.round((event.registered / event.capacity) * 100));
        const open = event.status === 'PUBLISHED' && new Date(event.start_at) > new Date() && left > 0;
        const status = EVENT_STATUS[event.status];
        const others = (related.data ?? []).filter((e) => e.id !== event.id).slice(0, 3);
        const facts = [
          ['bi-calendar-event', 'Fecha', formatDate(event.start_at)], ['bi-clock', 'Hora', formatTime(event.start_at)],
          ['bi-hourglass-split', 'Duración', event.duration_minutes && `${Math.floor(event.duration_minutes / 60) ? `${Math.floor(event.duration_minutes / 60)} h ` : ''}${event.duration_minutes % 60 ? `${event.duration_minutes % 60} min` : ''}`.trim()],
          ['bi-geo-alt', 'Lugar', event.location], ['bi-broadcast', 'Modalidad', MODALITIES[event.modality]],
          ['bi-building', 'Organiza', event.organizer], ['bi-people', 'Dirigido a', event.audience],
        ];
        return (
          <>
            <section className="pg-hero pg-hero--event" style={{ '--cover': event.image_url ? `url(${event.image_url})` : 'none' }}>
              <div className="container">
                <nav aria-label="Ruta de navegación"><ol className="crumbs-pub"><li><Link to="/">Inicio</Link></li><li><Link to="/eventos">Eventos</Link></li><li aria-current="page">{event.category}</li></ol></nav>
                <div className="d-flex flex-wrap gap-2 mb-3"><span className="chip">{event.category}</span><span className="chip">{MODALITIES[event.modality]}</span><StatusBadge config={status} /></div>
                <h1>{event.title}</h1>
                <ul className="pg-hero__meta">
                  <li><i className="bi bi-calendar-event" aria-hidden="true" />{formatDate(event.start_at)} · {formatTime(event.start_at)}</li>
                  <li><i className="bi bi-geo-alt" aria-hidden="true" />{event.location}</li>
                  <li><i className="bi bi-ticket-perforated" aria-hidden="true" />{left > 0 ? `${left} vacantes` : 'Sin vacantes'}</li>
                </ul>
              </div>
            </section>

            <div className="pb pb-page">
              <div className="container">
                <div className="row g-4">
                  <div className="col-lg-8 d-grid gap-4 align-content-start">
                    <article className="pb-card"><h2>Acerca del evento</h2><p className="mb-0">{event.description}</p></article>
                    {event.agenda?.length > 0 && <section className="pb-card" aria-labelledby="prog-t"><h2 id="prog-t">Programa</h2><Agenda items={event.agenda} start={event.start_at} /></section>}
                    {event.speakers?.length > 0 && <section className="pb-card" aria-labelledby="spk-t"><h2 id="spk-t">Ponentes e invitados</h2><ul className="speakers">{event.speakers.map((s) => <SpeakerCard key={s.name} {...s} />)}</ul></section>}
                    <section className="pb-card" aria-labelledby="terms-t">
                      <h2 id="terms-t">Condiciones de inscripción</h2>
                      {REGISTRATION_TERMS.map(([title, items], i) => (
                        <details key={title} className="pb-details" open={i === 0}><summary>{title}</summary><ul>{items.map((t) => <li key={t}>{t}</li>)}</ul></details>
                      ))}
                    </section>
                  </div>

                  <aside className="col-lg-4" aria-label="Inscripción y datos del evento">
                    <div className="pb-side">
                      <section className="pb-card" aria-labelledby="reg-t">
                        <h2 id="reg-t">Inscripción</h2>
                        <div className="d-flex justify-content-between mb-1"><span className="text-muted">Ocupación</span><strong>{pct}%</strong></div>
                        <div className="progress mb-2" role="progressbar" aria-label="Ocupación del evento" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100"><div className="progress-bar" style={{ width: `${pct}%` }} /></div>
                        <p className="text-muted small">{event.registered} inscritos de {event.capacity} · {left > 0 ? `${left} vacantes` : 'sin vacantes'}</p>
                        {user?.role === 'ADMIN'
                          ? <Link to={`/admin/eventos/${event.id}/editar`} className="btn-grad w-100 justify-content-center">Editar evento</Link>
                          : <button type="button" className="btn-grad w-100 justify-content-center" disabled={!open || busy} onClick={handleRegister}>{busy ? 'Inscribiendo…' : open ? 'Inscribirme' : 'Inscripciones cerradas'}</button>}
                        {!user && open && <p className="small text-muted text-center mt-2 mb-0">Te pediremos iniciar sesión para inscribirte.</p>}
                      </section>
                      <section className="pb-card" aria-labelledby="facts-t"><h2 id="facts-t">Datos del evento</h2><FactList facts={facts} /></section>
                      <section className="pb-card" aria-labelledby="share-t">
                        <h2 id="share-t">Compartir y recordar</h2>
                        <div className="d-grid gap-2">
                          <button type="button" className="pb-btn" onClick={() => downloadIcs(event)}><i className="bi bi-calendar-plus" aria-hidden="true" />Agregar al calendario</button>
                          <button type="button" className="pb-btn" onClick={copyLink}><i className="bi bi-link-45deg" aria-hidden="true" />Copiar enlace</button>
                        </div>
                      </section>
                    </div>
                  </aside>
                </div>

                {others.length > 0 && (
                  <section className="pb-section pb-last" aria-labelledby="rel-t">
                    <h2 id="rel-t" className="pb-title mb-4">Más eventos de <em>{event.category}</em></h2>
                    <div className="pb-grid">{others.map((e) => <EventCard key={e.id} event={e} />)}</div>
                  </section>
                )}
              </div>
            </div>
          </>
        );
      })()}
    </StateView>
  );
}
