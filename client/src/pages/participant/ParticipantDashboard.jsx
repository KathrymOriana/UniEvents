import { useState } from 'react';
import { Link } from 'react-router-dom';
import AreaChart from '../../components/charts/AreaChart';
import RingChart from '../../components/charts/RingChart';
import StateView from '../../components/common/StateView';
import StatusBadge from '../../components/common/StatusBadge';
import KpiCard from '../../components/panel/KpiCard';
import RangeTabs from '../../components/panel/RangeTabs';
import ShowcaseCard from '../../components/panel/ShowcaseCard';
import { CATEGORIES, REGISTRATION_STATUS } from '../../constants/categories';
import { useAuth } from '../../context/AuthContext';
import { useFetch } from '../../hooks/useFetch';
import { eventService } from '../../services/eventService';
import { registrationService } from '../../services/registrationService';
import { countByMonth, formatDate, fullMonthDelta, monthList, monthShort } from '../../utils/format';

const TONES = ['brand', 'coral', 'amber', 'green'];
const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'; };
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

export default function ParticipantDashboard() {
  const { user } = useAuth();
  const mine = useFetch(registrationService.mine, []);
  const events = useFetch(() => eventService.list(), []);
  const [range, setRange] = useState(12);
  const now = new Date();
  const all = mine.data ?? [];
  const active = all.filter((r) => r.status === 'CONFIRMED');
  const cancelled = all.filter((r) => r.status === 'CANCELLED');
  const upcoming = active.filter((r) => new Date(r.start_at) > now);
  const attended = active.filter((r) => new Date(r.start_at) <= now);
  const back = monthList(-11, 12);
  const created = countByMonth(active, 'created_at', back);
  const attendedSeries = countByMonth(attended, 'start_at', back);
  const cancelSeries = countByMonth(cancelled, 'created_at', back);
  const upcomingSeries = countByMonth(upcoming, 'start_at', monthList(0, 6));
  const mk = (s) => { const d = fullMonthDelta(s); return [d, d == null ? 'Sin datos del mes previo' : `${d >= 0 ? '+' : ''}${d.toFixed(1)}% vs mes anterior`]; };
  const kpis = [
    ['bi-ticket-perforated', 'brand', active.length, 'Inscripciones activas', created, ...mk(created)],
    ['bi-calendar-check', 'coral', upcoming.length, 'Próximos eventos', upcomingSeries, null, 'Eventos por mes · próximos 6 meses'],
    ['bi-check2-circle', 'amber', attended.length, 'Eventos asistidos', attendedSeries, ...mk(attendedSeries)],
    ['bi-x-circle', 'green', cancelled.length, 'Canceladas', cancelSeries, ...mk(cancelSeries)],
  ];
  const catCount = (events.data ?? []).filter((e) => new Date(e.start_at) > now).reduce((a, e) => ({ ...a, [e.category_slug]: (a[e.category_slug] ?? 0) + 1 }), {});
  const topCats = Object.entries(catCount).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const maxCat = Math.max(...topCats.map(([, n]) => n), 1);
  const mineBy = (slug) => active.filter((r) => r.category_slug === slug).length;

  return (
    <>
      <header className="lx-head">
        <div><h1>{greeting()}, {user.name.split(' ')[0]}</h1><p className="lx-live">Tu actividad al día · {formatDate(now)}</p></div>
        <Link to="/app/eventos" className="lx-btn lx-btn--pink"><i className="bi bi-search" aria-hidden="true" />Explorar eventos</Link>
      </header>
      <StateView loading={mine.loading} error={mine.error} onRetry={mine.reload}>
        <div className="d-grid gap-3">
          <div className="lx-grid-4">{kpis.map(([icon, tone, value, label, series, delta, caption], i) => <KpiCard key={label} icon={icon} tone={tone} value={value} label={label} series={series.slice(-6)} delta={delta} invert={i === 3} caption={caption} />)}</div>

          {topCats.length > 0 && (
            <section className="lx-card" aria-labelledby="cat-title">
              <div className="lx-card__head"><div><h2 id="cat-title">Explora por categoría</h2><p>Eventos disponibles por área de interés</p></div><Link to="/app/eventos" className="lx-link-pink">Ver todos <i className="bi bi-arrow-right" aria-hidden="true" /></Link></div>
              <div className="lx-showcase">{topCats.map(([slug, n], i) => <ShowcaseCard key={slug} slug={slug} tone={TONES[i]} badge={`${n} eventos`} meta={`${mineBy(slug)} inscripciones tuyas`} value={CATEGORIES[slug].label} pct={(n / maxCat) * 100} to={`/app/eventos?category=${slug}`} />)}</div>
            </section>
          )}

          <div className="row g-3">
            <div className="col-xl-8"><section className="lx-card h-100" aria-labelledby="trend-title">
              <div className="lx-card__head"><div><h2 id="trend-title">Mi actividad por mes</h2><p>Inscripciones que realizaste</p></div><RangeTabs value={range} onChange={setRange} options={[[12, '12 meses'], [6, '6 meses'], [3, 'Trimestre']]} /></div>
              <AreaChart label="Mi actividad por mes" data={back.slice(-range).map((m, i) => ({ label: monthShort(m), value: created.slice(-range)[i] }))} />
            </section></div>
            <div className="col-xl-4"><section className="lx-card h-100" aria-labelledby="prog-title">
              <div className="lx-card__head"><div><h2 id="prog-title">Mi progreso</h2><p>Distribución de tus inscripciones</p></div></div>
              <RingChart label="Mi progreso" rings={[{ value: pct(attended.length, active.length), color: '#7c4dff' }, { value: pct(upcoming.length, active.length), color: '#ff7a59' }, { value: pct(cancelled.length, all.length), color: '#10b981' }]} />
              <ul className="lx-legend">{[['Asistidos', pct(attended.length, active.length), '#7c4dff'], ['Por asistir', pct(upcoming.length, active.length), '#ff7a59'], ['Canceladas', pct(cancelled.length, all.length), '#10b981']].map(([l, v, c]) => <li key={l}><span className="dot" style={{ background: c }} /><span>{l}</span><span className="lx-bar"><i style={{ width: `${v}%`, background: c }} /></span><b>{v}%</b></li>)}</ul>
            </section></div>
          </div>

          <section className="lx-card" aria-labelledby="up-title">
            <div className="lx-card__head"><div><h2 id="up-title">Mis próximos eventos</h2><p>{upcoming.length ? `${upcoming.length} confirmados` : 'Aún no tienes eventos'}</p></div><Link to="/app/inscripciones" className="lx-link-pink">Ver todas <i className="bi bi-arrow-right" aria-hidden="true" /></Link></div>
            {upcoming.length ? upcoming.slice(0, 4).map((r) => (
              <div className="task" key={r.id}>
                <span className="task__check"><i className="bi bi-check" aria-hidden="true" /></span>
                <div className="task__body"><Link to={`/app/eventos/${r.event_id}`} className="fw-bold">{r.title}</Link><small className="d-block">{r.category} · {formatDate(r.start_at)} · {r.location}</small></div>
                <StatusBadge config={REGISTRATION_STATUS[r.status]} />
              </div>
            )) : <p className="text-muted mb-0">Explora el catálogo e inscríbete en tu primera actividad.</p>}
          </section>
        </div>
      </StateView>
    </>
  );
}
