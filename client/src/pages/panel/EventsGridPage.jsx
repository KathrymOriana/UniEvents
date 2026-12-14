import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EventTile from '../../components/common/EventTile';
import StateView from '../../components/common/StateView';
import { CATEGORIES } from '../../constants/categories';
import { useFetch } from '../../hooks/useFetch';
import { eventService } from '../../services/eventService';

const MONTHS = Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat('es-PE', { month: 'long' }).format(new Date(2026, i, 1)));

/** Catálogo de eventos del panel: lo usa el participante (solo lectura) y el administrador (con acciones). */
export default function EventsGridPage({ admin = false }) {
  const base = admin ? '/admin/eventos' : '/app/eventos';
  const { data, loading, error, reload } = useFetch(() => eventService.list(admin ? { all: 1 } : {}), [admin]);
  const [params] = useSearchParams();
  const [f, setF] = useState({ tab: 'active', q: params.get('q') ?? '', cat: params.get('category') ?? '', month: '', view: 'grid', size: 8, page: 1 });
  const [toDelete, setToDelete] = useState(null);
  const set = (patch) => setF((s) => ({ ...s, page: 1, ...patch }));
  useEffect(() => { setF((s) => ({ ...s, page: 1, q: params.get('q') ?? '', cat: params.get('category') ?? '' })); }, [params]);

  const now = Date.now();
  const TABS = [
    { key: 'active', label: 'Activos', test: (e) => e.status === 'PUBLISHED' && new Date(e.start_at) > now },
    ...(admin ? [{ key: 'draft', label: 'Borradores', test: (e) => e.status === 'DRAFT' }] : []),
    { key: 'past', label: 'Pasados', test: (e) => ['FINISHED', 'CANCELLED'].includes(e.status) || (e.status === 'PUBLISHED' && new Date(e.start_at) <= now) },
  ];
  const all = data ?? [];
  const filtered = all.filter(TABS.find((t) => t.key === f.tab).test).filter((e) =>
    (!f.cat || e.category_slug === f.cat) && (f.month === '' || new Date(e.start_at).getMonth() === Number(f.month)) &&
    (!f.q || `${e.title} ${e.location}`.toLowerCase().includes(f.q.toLowerCase())));
  const pages = Math.max(1, Math.ceil(filtered.length / f.size));
  const page = Math.min(f.page, pages);
  const visible = filtered.slice((page - 1) * f.size, page * f.size);
  const pageNumbers = pages <= 5 ? Array.from({ length: pages }, (_, i) => i + 1) : [1, 2, 3, '…', pages];

  const confirmDelete = async () => {
    try { await eventService.remove(toDelete.id); toast.success('Evento eliminado'); reload(); }
    catch (err) { toast.error(err.message); }
    finally { setToDelete(null); }
  };

  return (
    <>
    <PageHeader title={admin ? 'Gestión de eventos' : 'Explorar eventos'} subtitle={admin ? 'Crea, edita y publica las actividades de la universidad.' : 'Encuentra una actividad e inscríbete en segundos.'}
      actions={admin && <Link to="/admin/eventos/nuevo" className="lx-btn lx-btn--pink"><i className="bi bi-plus-lg" aria-hidden="true" />Nuevo evento</Link>} />
    <div className="card-x">
      <div className="toolbar">
        <div className="tabs-pill" role="tablist">
          {TABS.map((t) => (
            <button key={t.key} type="button" role="tab" aria-selected={f.tab === t.key} className={`tab-pill ${f.tab === t.key ? 'is-active' : ''}`} onClick={() => set({ tab: t.key })}>
              {t.label}<small>({all.filter(t.test).length})</small>
            </button>
          ))}
        </div>
        <div className="tools">
          <div className="search-pill">
            <label htmlFor="ev-search" className="visually-hidden">Buscar evento o lugar</label>
            <input id="ev-search" className="form-control" placeholder="Buscar evento, lugar…" value={f.q} onChange={(e) => set({ q: e.target.value })} />
            <i className="bi bi-search" aria-hidden="true" />
          </div>
          <select className="form-select select-pill" aria-label="Categoría" value={f.cat} onChange={(e) => set({ cat: e.target.value })}>
            <option value="">Todas las categorías</option>
            {Object.entries(CATEGORIES).map(([slug, c]) => <option key={slug} value={slug}>{c.label}</option>)}
          </select>
          <select className="form-select select-pill" aria-label="Mes" value={f.month} onChange={(e) => set({ month: e.target.value })}>
            <option value="">Todos los meses</option>
            {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
          </select>
          <button type="button" className={`icon-circle ${f.view === 'grid' ? 'is-active' : ''}`} aria-label="Vista en cuadrícula" aria-pressed={f.view === 'grid'} onClick={() => set({ view: 'grid' })}><i className="bi bi-grid" aria-hidden="true" /></button>
          <button type="button" className={`icon-circle ${f.view === 'list' ? 'is-active' : ''}`} aria-label="Vista en lista" aria-pressed={f.view === 'list'} onClick={() => set({ view: 'list' })}><i className="bi bi-list" aria-hidden="true" /></button>
        </div>
      </div>

      <StateView loading={loading} error={error} onRetry={reload} isEmpty={!filtered.length} emptyIcon="bi-search" emptyTitle="No hay eventos para mostrar" emptyText="Prueba con otra pestaña o cambia los filtros.">
        <div className={`ev-grid ${f.view === 'list' ? 'ev-grid--list' : ''}`}>
          {visible.map((e) => <EventTile key={e.id} event={e} admin={admin} href={admin ? `${base}/${e.id}/editar` : `${base}/${e.id}`} onDelete={setToDelete} />)}
        </div>
        <div className="toolbar mt-4 mb-0">
          <label className="d-flex align-items-center gap-2 text-muted">Mostrando
            <select className="form-select select-pill" value={f.size} onChange={(e) => set({ size: Number(e.target.value) })}>{[4, 8, 12, 16].map((n) => <option key={n}>{n}</option>)}</select>
            de {filtered.length}
          </label>
          <nav className="pager" aria-label="Paginación">
            <button type="button" className="pg" aria-label="Página anterior" disabled={page === 1} onClick={() => set({ page: page - 1 })}><i className="bi bi-chevron-left" aria-hidden="true" /></button>
            {pageNumbers.map((n, i) => (n === '…' ? <span key={i}>…</span> : <button key={n} type="button" className={`pg ${n === page ? 'is-active' : ''}`} aria-current={n === page} onClick={() => set({ page: n })}>{n}</button>))}
            <button type="button" className="pg" aria-label="Página siguiente" disabled={page === pages} onClick={() => set({ page: page + 1 })}><i className="bi bi-chevron-right" aria-hidden="true" /></button>
          </nav>
        </div>
      </StateView>
      <ConfirmDialog open={!!toDelete} title="¿Eliminar este evento?" confirmLabel="Eliminar"
        message={`Se eliminará "${toDelete?.title}". Si ya tiene inscripciones, cámbialo a Cancelado para conservar el historial.`}
        onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </div>
    </>
  );
}
