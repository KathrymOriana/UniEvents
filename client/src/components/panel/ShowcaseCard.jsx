import { Link } from 'react-router-dom';
import { CATEGORIES, CATEGORY_PHOTO } from '../../constants/categories';

export default function ShowcaseCard({ slug, tone, badge, meta, value, pct, to }) {
  const c = CATEGORIES[slug];
  return (
    <Link to={to} className={`lx-show lx-tone-${tone}`}>
      <div className="lx-show__img" style={{ backgroundImage: `url(/images/events/${CATEGORY_PHOTO[slug]}.jpg), linear-gradient(135deg, ${c.a}, ${c.b})` }}>
        <span className="lx-show__badge">{badge}</span>
      </div>
      <div className="lx-show__body">
        <strong>{c.label}</strong>
        <div className="d-flex justify-content-between"><small>{meta}</small><b>{value}</b></div>
        <div className="lx-bar"><i style={{ width: `${Math.max(pct, 4)}%` }} /></div>
      </div>
    </Link>
  );
}
