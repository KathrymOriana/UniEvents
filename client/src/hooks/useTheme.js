import { useCallback, useEffect, useState } from 'react';

const KEY = 'unievents-theme';

/** Tema claro/oscuro compartido por el sitio público y el panel; se recuerda en el navegador. */
export function useTheme(defaultTheme = 'light') {
  const [theme, setTheme] = useState(() => { try { return localStorage.getItem(KEY) || defaultTheme; } catch { return defaultTheme; } });
  useEffect(() => { try { localStorage.setItem(KEY, theme); } catch { /* sin almacenamiento */ } }, [theme]);
  const toggle = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), []);
  return [theme, toggle];
}
