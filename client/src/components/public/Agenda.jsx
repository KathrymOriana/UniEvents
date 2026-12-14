import { formatTime } from '../../utils/format';

/** Programa del evento: items = [{ offset (min desde el inicio), title }]. */
export default function Agenda({ items, start }) {
  const t0 = new Date(start).getTime();
  return (
    <ol className="timeline">
      {items.map((it) => <li key={it.offset + it.title}><time dateTime={new Date(t0 + it.offset * 60000).toISOString()}>{formatTime(new Date(t0 + it.offset * 60000))}</time><span>{it.title}</span></li>)}
    </ol>
  );
}
