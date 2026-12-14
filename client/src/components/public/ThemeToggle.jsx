export default function ThemeToggle({ theme, onToggle }) {
  const dark = theme === 'dark';
  return (
    <button type="button" className="pub-icon" aria-label={dark ? 'Activar tema claro' : 'Activar tema oscuro'} onClick={onToggle}>
      <i className={`bi ${dark ? 'bi-sun' : 'bi-moon-stars'}`} aria-hidden="true" />
    </button>
  );
}
