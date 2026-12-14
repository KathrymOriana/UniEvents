import { initials } from '../../utils/format';

export default function SpeakerCard({ name, role }) {
  return (
    <li className="speaker">
      <span className="speaker__avatar" aria-hidden="true">{initials(name.replace(/^(Mg\.|Dr\.|Dra\.|Ing\.|Ps\.)\s+/, ''))}</span>
      <div><strong>{name}</strong><small className="d-block text-muted">{role}</small></div>
    </li>
  );
}
