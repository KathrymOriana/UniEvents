import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AreaChart from '../../components/charts/AreaChart';
import RingChart from '../../components/charts/RingChart';
import StateView from '../../components/common/StateView';
import KpiCard from '../../components/panel/KpiCard';
import RangeTabs from '../../components/panel/RangeTabs';
import ShowcaseCard from '../../components/panel/ShowcaseCard';
import { useFetch } from '../../hooks/useFetch';
import { adminService } from '../../services/adminService';
import { formatTime, fullMonthDelta, monthShort } from '../../utils/format';

const TONES = ['brand', 'coral', 'amber', 'green'];
const KPIS = [
  { key: 'events', icon: 'bi-calendar-event', tone: 'brand', field: 'events', label: 'Eventos creados' },
  { key: 'registrations', icon: 'bi-ticket-perforated', tone: 'coral', field: 'registrations', label: 'Inscripciones activas' },
  { key: 'users', icon: 'bi-people', tone: 'amber', field: 'participants', label: 'Participantes' },
  { key: 'cancellations', icon: 'bi-x-circle', tone: 'green', field: 'cancelled', label: 'Cancelaciones', invert: true },
];

function exportCsv(data) {
  const rows = [['Mes', 'Eventos creados', 'Inscripciones', 'Nuevos participantes', 'Cancelaciones'], ...data.monthly.map((m) => [monthShort(m.month), m.events, m.registrations, m.users, m.cancellations])];
  const url = URL.createObjectURL(new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' }));
  Object.assign(document.createElement('a'), { href: url, download: 'unievents-reporte.csv' }).click();
  URL.revokeObjectURL(url);
}

export default function AdminDashboard() {
  const { data, loading, error, reload } = useFetch(adminService.stats, []);
  const [range, setRange] = useState(12);
  const updated = useMemo(() => new Date(), [data]);
  const total = data?.byCategory.reduce((s, c) => s + c.value, 0) || 1;
  const max = Math.max(...(data?.byCategory.map((c) => c.value) ?? [1]), 1);

  return (
    <>
      <header className="lx-head">
        <div><h1>Analítica de UniEvents</h1><p className="lx-live">En vivo · Actualizado a las {formatTime(updated)}</p></div>
        <div className="d-flex gap-2 flex-wrap">
          <button type="button" className="lx-btn" onClick={() => data && exportCsv(data)} disabled={!data}><i className="bi bi-download" aria-hidden="true" />Exportar</button>
          <button type="button" className="lx-btn" onClick={reload}><i className="bi bi-arrow-repeat" aria-hidden="true" />Actualizar</button>
          <Link to="/admin/eventos/nuevo" className="lx-btn lx-btn--pink"><i className="bi bi-plus-lg" aria-hidden="true" />Nuevo evento</Link>
        </div>
      </header>
      <StateView loading={loading} error={error} onRetry={reload} isEmpty={!data}>
        {data && (
          <div className="d-grid gap-3">
            <div className="lx-grid-4">
              {KPIS.map((k) => {
                const series = data.monthly.map((m) => m[k.key]);
                const delta = fullMonthDelta(series);
                return <KpiCard key={k.key} icon={k.icon} tone={k.tone} value={data[k.field]} label={k.label} series={series.slice(-6)} delta={delta} invert={k.invert}
                  caption={delta == null ? 'Sin datos del mes previo' : `${delta >= 0 ? '+' : ''}${delta.toFixed(1)}% vs mes anterior`} />;
              })}
            </div>

            <section className="lx-card" aria-labelledby="cat-title">
              <div className="lx-card__head"><div><h2 id="cat-title">Eventos por categoría</h2><p>Inscripciones por área de interés</p></div><Link to="/admin/eventos" className="lx-link-pink">Gestionar <i className="bi bi-arrow-right" aria-hidden="true" /></Link></div>
              <div className="lx-showcase">
                {data.byCategory.slice(0, 4).map((c, i) => (
                  <ShowcaseCard key={c.slug} slug={c.slug} tone={TONES[i]} badge={`${Math.round((c.value / total) * 100)}% del total`} meta={`${c.events} eventos`} value={`${c.value} inscritos`} pct={(c.value / max) * 100} to={`/admin/eventos?category=${c.slug}`} />
                ))}
              </div>
            </section>

            <div className="row g-3">
              <div className="col-xl-8">
                <section className="lx-card h-100" aria-labelledby="trend-title">
                  <div className="lx-card__head"><div><h2 id="trend-title">Inscripciones por mes</h2><p>Inscripciones confirmadas</p></div>
                    <RangeTabs value={range} onChange={setRange} options={[[12, '12 meses'], [6, '6 meses'], [3, 'Trimestre']]} /></div>
                  <AreaChart label="Inscripciones por mes" data={data.monthly.slice(-range).map((m) => ({ label: monthShort(m.month), value: m.registrations }))} />
                </section>
              </div>
              <div className="col-xl-4">
                <section className="lx-card h-100" aria-labelledby="goals-title">
                  <div className="lx-card__head"><div><h2 id="goals-title">Indicadores clave</h2><p>Estado actual de la plataforma</p></div></div>
                  <RingChart label="Indicadores clave" rings={[{ value: data.avg_occupancy, color: '#7c4dff' }, { value: data.published_pct, color: '#ff7a59' }, { value: data.healthy_pct, color: '#10b981' }]} />
                  <ul className="lx-legend">
                    {[['Ocupación promedio', data.avg_occupancy, '#7c4dff'], ['Eventos publicados', data.published_pct, '#ff7a59'], ['Eventos con ≥ 50 % de ocupación', data.healthy_pct, '#10b981']].map(([l, v, c]) => (
                      <li key={l}><span className="dot" style={{ background: c }} /><span>{l}</span><span className="lx-bar"><i style={{ width: `${v}%`, background: c }} /></span><b>{v}%</b></li>
                    ))}
                  </ul>
                </section>
              </div>
            </div>
          </div>
        )}
      </StateView>
    </>
  );
}
