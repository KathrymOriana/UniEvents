import { useState } from 'react';
import { CATEGORIES } from '../../constants/categories';

/** Portada del evento: foto subida o de /images; si no carga, el degradado de su categoría. */
export default function EventCover({ event, className = '' }) {
  const cat = CATEGORIES[event.category_slug];
  const [failed, setFailed] = useState(false);
  return (
    <div className={`cover ${className}`} style={{ '--cover-a': cat.a, '--cover-b': cat.b }}>
      {event.image_url && !failed
        ? <img src={event.image_url} alt="" loading="lazy" onError={() => setFailed(true)} />
        : <i className={`bi ${cat.icon}`} aria-hidden="true" />}
    </div>
  );
}
