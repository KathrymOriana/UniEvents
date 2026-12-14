import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import EventSection from '../../components/public/EventSection';
import SectionHeading from '../../components/public/SectionHeading';
import { CATEGORIES, CATEGORY_PHOTO } from '../../constants/categories';
import { useFetch } from '../../hooks/useFetch';
import { eventService } from '../../services/eventService';
import { formatDate } from '../../utils/format';

const STRIP = ['Conferencias', 'Talleres', 'Seminarios', 'Cultura', 'Deporte', 'Voluntariado', 'Inscripción gratuita', 'Cupos en tiempo real'];
const AVATARS = ['MQ', 'JM', 'VR'];
const STEPS = [
  ['bi-search', 'Explora', 'Busca por tema o filtra por categoría y encuentra lo que va contigo.'],
  ['bi-ticket-perforated', 'Inscríbete', 'Reserva tu vacante con tu correo institucional en pocos segundos.'],
  ['bi-stars', 'Participa', 'Asiste, aprende y haz comunidad. Tu agenda queda guardada en tu panel.'],
];

export default function HomePage() {
  const { hash } = useLocation();
  const { data, loading, error, reload } = useFetch(() => eventService.list(), []);
  const upcoming = (data ?? []).filter((e) => new Date(e.start_at) > new Date());
  const next = upcoming[0];

  const featured = upcoming.slice(0, 4);
  const used = new Set(featured.map((e) => e.id));
  const pick = (slugs) => { const list = upcoming.filter((e) => slugs.includes(e.category_slug) && !used.has(e.id)).slice(0, 3); list.forEach((e) => used.add(e.id)); return list; };
  const learn = pick(['academico', 'tecnologico']);
  const culture = pick(['cultural', 'deportivo', 'social', 'voluntariado']);
  const countBy = (slug) => upcoming.filter((e) => e.category_slug === slug).length;
  const shared = { loading, error, onRetry: reload };

  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }); }, [hash]);

  return (
    <>
      {/* ===== Banner ===== */}
      <section className="sx-hero">
        <div className="sx-hero__bg" aria-hidden="true">
          <img src="/images/photos/hero.jpg" alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
          <span className="sx-beam" /><span className="sx-bokeh" />
        </div>
        <div className="container sx-hero__grid">
          <div className="sx-hero__text">
            <span className="sx-pill"><i className="bi bi-mortarboard" aria-hidden="true" />Eventos universitarios</span>
            <span className="sx-pill sx-pill--float"><i className="bi bi-stars" aria-hidden="true" />Aprende y conecta</span>
            <h1><span>Vive la</span>{' '}<span>universidad</span>{' '}<em>Cada momento cuenta</em></h1>
            <p>Únete a miles de estudiantes y docentes en conferencias, talleres, festivales y torneos de tu universidad.</p>
            <div className="sx-cta">
              <Link to="/eventos" className="btn-grad btn-grad--lg"><i className="bi bi-ticket-perforated" aria-hidden="true" />Ver eventos</Link>
              <a href="#destacados" className="sx-play"><span><i className="bi bi-play-fill" aria-hidden="true" /></span>Ver destacados</a>
            </div>
          </div>
          <aside className="sx-hero__cards" aria-label="Datos destacados">
            <div className="glass-card">
              <div className="avs">{AVATARS.map((a) => <span key={a}>{a}</span>)}<span className="plus"><i className="bi bi-plus" aria-hidden="true" /></span></div>
              <strong>8 500+</strong><p className="mb-0">Estudiantes inscritos</p><small>Último año</small>
            </div>
            {next && (
              <Link to={`/eventos/${next.id}`} className="ticket-card">
                <div className="ticket"><span>UniEvents · {next.category}</span><b>{next.title.length > 44 ? `${next.title.slice(0, 44)}…` : next.title}</b><small>{formatDate(next.start_at)} · Entrada libre</small></div>
                <small>Próximo evento</small>
                <div className="d-flex justify-content-between align-items-end gap-2"><strong>Inscripción gratuita</strong><span className="round-arrow"><i className="bi bi-arrow-right" aria-hidden="true" /></span></div>
              </Link>
            )}
          </aside>
          <span className="sx-pill sx-pill--b"><i className="bi bi-lightning-charge" aria-hidden="true" />Inolvidable</span>
        </div>
      </section>

      <div className="pb">
        <div className="ad-strip" aria-hidden="true"><div className="ad-strip__track">{[...STRIP, ...STRIP, ...STRIP].map((t, i) => <span key={i}>{t}<i className="bi bi-brightness-high" /></span>)}</div></div>

        <section className="container pb-section" id="categorias" aria-labelledby="cats-t">
          <SectionHeading id="cats-t" title="Encuentra lo que" accent="va contigo" text="Seis áreas para vivir la universidad más allá del aula." />
          <div className="pb-bento">
            {Object.entries(CATEGORIES).map(([slug, c], i) => (
              <Link key={slug} to={`/eventos?category=${slug}`} className={`pb-tile ${i === 0 ? 'is-big' : ''}`} style={{ backgroundImage: `url(/images/events/${CATEGORY_PHOTO[slug]}.jpg), linear-gradient(135deg, ${c.a}, ${c.b})` }}>
                <span className="pb-tile__go"><i className="bi bi-arrow-up-right" aria-hidden="true" /></span>
                <strong>{c.label}</strong><span>{countBy(slug)} {countBy(slug) === 1 ? 'evento próximo' : 'eventos próximos'}</span>
              </Link>
            ))}
          </div>
        </section>

        <EventSection id="destacados" title="Próximos" accent="eventos" text="No te pierdas estas experiencias universitarias." events={featured} primary {...shared} />

        <section className="container pb-section" id="como-funciona" aria-labelledby="how-t">
          <SectionHeading id="how-t" title="Así de" accent="simple" text="Tres pasos entre tú y tu próximo evento." />
          <ol className="pb-steps">
            {STEPS.map(([icon, title, text], i) => (
              <li className="pb-step" key={title}><span className="pb-step__num" aria-hidden="true">0{i + 1}</span><span className="pb-step__ico"><i className={`bi ${icon}`} aria-hidden="true" /></span><h3>{title}</h3><p className="mb-0">{text}</p></li>
            ))}
          </ol>
        </section>

        <EventSection id="conferencias" title="Conferencias y" accent="talleres" text="Aprende con especialistas y practica con casos reales." events={learn} {...shared} />
        <EventSection id="cultura" title="Cultura y" accent="deporte" text="Música, cine, torneos y actividades de la comunidad." events={culture} {...shared} />

        <section className="container pb-section pb-last" id="comunidad" aria-labelledby="cta-t">
          <div className="pb-cta">
            <h2 id="cta-t" className="pb-title">Únete a la <em>comunidad UniEvents</em></h2>
            <p>Con tu correo institucional puedes inscribirte, cancelar y seguir tu agenda desde tu panel.</p>
            <Link to="/login" className="btn-grad btn-grad--lg">Ingresar con mi cuenta <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
          </div>
        </section>
      </div>
    </>
  );
}
