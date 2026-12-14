import { useSearchParams } from 'react-router-dom';
import EventCard from '../../components/common/EventCard';
import StateView from '../../components/common/StateView';
import PageHero from '../../components/public/PageHero';
import { CATEGORIES } from '../../constants/categories';
import { useFetch } from '../../hooks/useFetch';
import { eventService } from '../../services/eventService';

export default function EventsPage() {
  const [params, setParams] = useSearchParams();
  const search = params.get('search') ?? '';
  const category = params.get('category') ?? '';
  const { data, loading, error, reload } = useFetch(() => eventService.list({ search, category }), [search, category]);

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    setParams(next);
  };

  return (
    <>
      <PageHero title="Explora los" accent="eventos" text="Encuentra la actividad ideal, revisa el programa y reserva tu lugar.">
        <form className="pg-search" role="search" onSubmit={(e) => { e.preventDefault(); update('search', new FormData(e.target).get('q').trim()); }}>
          <label htmlFor="q" className="visually-hidden">Buscar eventos</label>
          <i className="bi bi-search" aria-hidden="true" />
          <input id="q" name="q" key={search} defaultValue={search} placeholder="Buscar por nombre o tema…" />
          <button className="btn-grad" type="submit">Buscar</button>
        </form>
        <nav className="pg-chips" aria-label="Filtrar por categoría">
          <button type="button" className={`pg-chip ${!category ? 'is-active' : ''}`} onClick={() => update('category', '')}>Todos</button>
          {Object.entries(CATEGORIES).map(([slug, c]) => (
            <button key={slug} type="button" className={`pg-chip ${category === slug ? 'is-active' : ''}`} onClick={() => update('category', slug)}><i className={`bi ${c.icon}`} aria-hidden="true" />{c.label}</button>
          ))}
        </nav>
      </PageHero>

      <section className="pb pb-page" aria-label="Resultados">
        <div className="container">
          {!loading && !error && <p className="pb-count" role="status">{data.length} {data.length === 1 ? 'evento encontrado' : 'eventos encontrados'}</p>}
          <StateView loading={loading} error={error} onRetry={reload} isEmpty={!data?.length} emptyIcon="bi-search" emptyTitle="No encontramos eventos" emptyText="Prueba con otra palabra o quita los filtros.">
            <div className="pb-grid pb-grid--fill">{data?.map((e) => <EventCard key={e.id} event={e} />)}</div>
          </StateView>
        </div>
      </section>
    </>
  );
}
