import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import ThemeToggle from '../public/ThemeToggle';
import { CATEGORIES, ROLE_HOME } from '../../constants/categories';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../hooks/useTheme';

export function Brand({ to = '/', light = false }) {
  return (
    <Link to={to} className={`brand ${light ? 'brand--light' : ''}`} aria-label="UniEvents, ir al inicio">
      <img src="/images/logo-mark.svg" alt="" width="36" height="36" />
      <span>Uni<b>Events</b></span>
    </Link>
  );
}

export const PUBLIC_LINKS = [{ to: '/', label: 'Inicio', end: true }, { to: '/eventos', label: 'Eventos' }, { to: '/#categorias', label: 'Categorías', hash: true }, { to: '/#comunidad', label: 'Comunidad', hash: true }, { to: '/#contacto', label: 'Contacto', hash: true }];

function NavItems({ onNavigate }) {
  return PUBLIC_LINKS.map(({ to, label, end, hash }) => (hash
    ? <Link key={to} to={to} onClick={onNavigate}>{label}</Link>
    : <NavLink key={to} to={to} end={end} onClick={onNavigate}>{label}</NavLink>));
}

export default function PublicLayout() {
  const { user } = useAuth();
  const [theme, toggleTheme] = useTheme('dark');
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [open]);

  const cta = user
    ? <Link to={ROLE_HOME[user.role]} className="btn-grad"><i className="bi bi-grid" aria-hidden="true" />Mi panel</Link>
    : <Link to="/login" className="btn-grad"><i className="bi bi-star" aria-hidden="true" />Iniciar sesión</Link>;

  return (
    <div className="pub" data-theme={theme} data-bs-theme={theme}>
      <header className={`pub-nav ${!isHome || scrolled ? 'is-solid' : ''}`}>
        <div className="container pub-nav__in">
          <Brand light />
          <nav className="pub-nav__links" aria-label="Principal"><NavItems /></nav>
          <div className="pub-nav__actions">
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
            <span className="pub-nav__cta">{cta}</span>
            <button type="button" className="pub-icon pub-burger" aria-label="Abrir menú" aria-expanded={open} aria-controls="pub-drawer" onClick={() => setOpen(true)}><i className="bi bi-list" aria-hidden="true" /></button>
          </div>
        </div>
      </header>

      <div className={`pub-backdrop ${open ? 'is-open' : ''}`} onClick={() => setOpen(false)} aria-hidden="true" />
      <aside id="pub-drawer" className={`pub-drawer ${open ? 'is-open' : ''}`} aria-label="Menú de navegación" aria-hidden={!open}>
        <div className="d-flex justify-content-between align-items-center"><Brand /><button type="button" className="pub-icon" aria-label="Cerrar menú" onClick={() => setOpen(false)}><i className="bi bi-x-lg" aria-hidden="true" /></button></div>
        <nav className="pub-drawer__nav" aria-label="Menú móvil"><NavItems onNavigate={() => setOpen(false)} /></nav>
        <div className="pub-drawer__foot"><ThemeToggle theme={theme} onToggle={toggleTheme} />{cta}</div>
      </aside>

      <main><Outlet /></main>

      <footer className="pub-footer" id="contacto">
        <div className="container">
          <div className="row g-4 pb-4">
            <div className="col-lg-4">
              <Brand light />
              <p className="mt-3">La agenda académica, cultural y deportiva de tu universidad, en un solo lugar.</p>
              <div className="d-flex gap-2">{['instagram', 'facebook', 'youtube', 'linkedin'].map((n) => <a key={n} href="#top" className="social" aria-label={n}><i className={`bi bi-${n}`} aria-hidden="true" /></a>)}</div>
            </div>
            <nav className="col-6 col-lg-2" aria-label="Explorar"><h2 className="footer-title">Explorar</h2>
              <ul className="footer-links"><li><Link to="/">Inicio</Link></li><li><Link to="/eventos">Todos los eventos</Link></li><li><Link to="/login">Iniciar sesión</Link></li></ul></nav>
            <nav className="col-6 col-lg-2" aria-label="Categorías"><h2 className="footer-title">Categorías</h2>
              <ul className="footer-links">{Object.entries(CATEGORIES).slice(0, 5).map(([slug, c]) => <li key={slug}><Link to={`/eventos?category=${slug}`}>{c.label}</Link></li>)}</ul></nav>
            <div className="col-lg-4"><h2 className="footer-title">Contacto</h2>
              <ul className="footer-links">
                <li><i className="bi bi-geo-alt" aria-hidden="true" /> Av. Universitaria S/N, Arequipa, Perú</li>
                <li><i className="bi bi-envelope" aria-hidden="true" /> <a href="mailto:unievents@universidad.edu.pe">unievents@universidad.edu.pe</a></li>
                <li><i className="bi bi-telephone" aria-hidden="true" /> (054) 123 456</li>
                <li><i className="bi bi-clock" aria-hidden="true" /> Lunes a viernes, 8:00 a 18:00</li>
              </ul></div>
          </div>
          <div className="footer-bottom"><small>© 2026 UniEvents. Todos los derechos reservados.</small><small>Términos y condiciones · Política de privacidad</small></div>
        </div>
      </footer>
    </div>
  );
}
