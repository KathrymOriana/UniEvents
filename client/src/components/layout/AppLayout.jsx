import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useFetch } from '../../hooks/useFetch';
import { useTheme } from '../../hooks/useTheme';
import { adminService } from '../../services/adminService';
import { registrationService } from '../../services/registrationService';
import { initials } from '../../utils/format';

const NAV = {
  ADMIN: [
    ['Principal', [{ to: '/admin', icon: 'bi-grid', label: 'Dashboard', end: true }]],
    ['Eventos', [{ icon: 'bi-calendar-event', label: 'Eventos', badge: 'drafts', children: [{ to: '/admin/eventos', label: 'Todos los eventos', end: true }, { to: '/admin/eventos/nuevo', label: 'Nuevo evento' }] }]],
    ['Personas', [{ to: '/admin/participantes', icon: 'bi-people', label: 'Participantes' }]],
    ['Sitio', [{ to: '/', icon: 'bi-globe2', label: 'Ver sitio público' }]],
  ],
  PARTICIPANT: [
    ['Principal', [{ to: '/app', icon: 'bi-grid', label: 'Mi panel', end: true }]],
    ['Eventos', [{ to: '/app/eventos', icon: 'bi-search', label: 'Explorar eventos' }, { to: '/app/inscripciones', icon: 'bi-ticket-perforated', label: 'Mis inscripciones', badge: 'mine' }]],
    ['Sitio', [{ to: '/', icon: 'bi-globe2', label: 'Ver sitio público' }]],
  ],
};
const ROLES = { ADMIN: 'Administradora', STUDENT: 'Estudiante', TEACHER: 'Docente' };

function NavGroup({ item, badge, pathname }) {
  const inside = item.children.some((c) => pathname.startsWith(c.to));
  const [open, setOpen] = useState(inside);
  return (
    <div>
      <button type="button" className={`lx-link ${inside ? 'is-parent' : ''}`} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <i className={`bi ${item.icon}`} aria-hidden="true" />{item.label}
        {badge > 0 && <span className="lx-badge">{badge}</span>}
        <i className={`bi bi-chevron-${open ? 'down' : 'right'} lx-chev`} aria-hidden="true" />
      </button>
      {open && <div className="lx-sub">{item.children.map((c) => <NavLink key={c.to} to={c.to} end={c.end} className="lx-sublink">{c.label}</NavLink>)}</div>}
    </div>
  );
}

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [theme, toggleTheme] = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [menu, setMenu] = useState(null);
  const [term, setTerm] = useState('');
  const searchRef = useRef(null);
  const isAdmin = user.role === 'ADMIN';
  const base = isAdmin ? '/admin/eventos' : '/app/eventos';
  const { data } = useFetch(() => (isAdmin ? adminService.stats() : registrationService.mine()), [isAdmin]);
  const badges = { drafts: isAdmin ? data?.drafts ?? 0 : 0, mine: !isAdmin && data ? data.filter((r) => r.status === 'CONFIRMED' && new Date(r.start_at) > new Date()).length : 0 };

  useEffect(() => { setMobileOpen(false); setMenu(null); }, [pathname]);
  useEffect(() => {
    const onKey = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); searchRef.current?.focus(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const toggleSidebar = () => (window.innerWidth < 992 ? setMobileOpen((o) => !o) : setCollapsed((c) => !c));
  const search = (e) => { e.preventDefault(); navigate(`${base}${term.trim() ? `?q=${encodeURIComponent(term.trim())}` : ''}`); };
  const handleLogout = async () => { await logout(); navigate('/'); };

  return (
    <div className={`panel-root ${collapsed ? 'lx-collapsed' : ''}`} data-theme={theme} data-bs-theme={theme}>
      {mobileOpen && <div className="lx-backdrop d-lg-none" onClick={() => setMobileOpen(false)} aria-hidden="true" />}
      <aside className={`lx-side ${mobileOpen ? 'is-open' : ''}`} aria-label="Menú lateral">
        <div className="lx-side__head">
          <Link to={isAdmin ? '/admin' : '/app'} className="lx-brand" aria-label="UniEvents, ir al panel"><img src="/images/logo-mark.svg" alt="" width="32" height="32" /><span>UNI<b>EVENTS</b></span></Link>
          <button type="button" className="lx-iconbtn d-lg-none" aria-label="Cerrar menú" onClick={() => setMobileOpen(false)}><i className="bi bi-x-lg" aria-hidden="true" /></button>
        </div>
        <div className="lx-scroll">
          {NAV[isAdmin ? 'ADMIN' : 'PARTICIPANT'].map(([title, items]) => (
            <nav key={title} aria-label={title}>
              <p className="lx-group">{title}</p>
              {items.map((it) => it.children
                ? <NavGroup key={it.label} item={it} badge={badges[it.badge]} pathname={pathname} />
                : <NavLink key={it.to} to={it.to} end={it.end} className="lx-link"><i className={`bi ${it.icon}`} aria-hidden="true" />{it.label}{badges[it.badge] > 0 && <span className="lx-badge">{badges[it.badge]}</span>}</NavLink>)}
            </nav>
          ))}
        </div>
        <div className="lx-user">
          <span className="lx-avatar" aria-hidden="true">{initials(user.name)}</span>
          <span className="lh-sm flex-grow-1 text-truncate"><strong className="d-block text-truncate">{user.name}</strong><small className="text-muted">{ROLES[user.role]}</small></span>
          <button type="button" className="lx-iconbtn" aria-label="Cerrar sesión" onClick={handleLogout}><i className="bi bi-box-arrow-right" aria-hidden="true" /></button>
        </div>
      </aside>

      <div className="lx-main">
        <header className="lx-top">
          <button type="button" className="lx-iconbtn" aria-label="Mostrar u ocultar el menú" onClick={toggleSidebar}><i className="bi bi-list" aria-hidden="true" /></button>
          <form className="lx-search" role="search" onSubmit={search}>
            <label htmlFor="global-search" className="visually-hidden">Buscar eventos</label>
            <i className="bi bi-search" aria-hidden="true" />
            <input id="global-search" ref={searchRef} value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Buscar eventos, lugares…" />
            <kbd>Ctrl K</kbd>
          </form>
          <div className="lx-top__right">
            <span className="lx-lang d-none d-md-inline-flex"><i className="bi bi-globe2" aria-hidden="true" />ES</span>
            <button type="button" className="lx-iconbtn" aria-label={theme === 'dark' ? 'Activar tema claro' : 'Activar tema oscuro'} onClick={toggleTheme}><i className={`bi ${theme === 'dark' ? 'bi-sun' : 'bi-moon'}`} aria-hidden="true" /></button>
            <div className="lx-pop">
              <button type="button" className="lx-iconbtn" aria-label="Notificaciones" aria-expanded={menu === 'bell'} onClick={() => setMenu(menu === 'bell' ? null : 'bell')}><i className="bi bi-bell" aria-hidden="true" /></button>
              {menu === 'bell' && <div className="lx-pop__card"><strong>Notificaciones</strong><p className="text-muted mb-0">No tienes notificaciones nuevas.</p></div>}
            </div>
            <div className="lx-pop">
              <button type="button" className="lx-userbtn" aria-expanded={menu === 'user'} onClick={() => setMenu(menu === 'user' ? null : 'user')}>
                <span className="lx-avatar" aria-hidden="true">{initials(user.name)}</span>
                <span className="lh-sm text-start d-none d-sm-block"><strong className="d-block">{user.name.split(' ').slice(0, 2).join(' ')}</strong><small className="text-muted">{ROLES[user.role]}</small></span>
                <i className="bi bi-chevron-down small" aria-hidden="true" />
              </button>
              {menu === 'user' && <div className="lx-pop__card"><Link to="/" className="lx-pop__item"><i className="bi bi-globe2" aria-hidden="true" />Ver sitio público</Link><button type="button" className="lx-pop__item" onClick={handleLogout}><i className="bi bi-box-arrow-right" aria-hidden="true" />Cerrar sesión</button></div>}
            </div>
          </div>
        </header>
        <main className="lx-content"><Outlet /></main>
      </div>
    </div>
  );
}
