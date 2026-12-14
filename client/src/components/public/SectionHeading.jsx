export default function SectionHeading({ id, title, accent, text, action }) {
  return (
    <header className="pb-head">
      <div>
        <h2 id={id} className="pb-title">{title} <em>{accent}</em></h2>
        {text && <p className="pb-lead">{text}</p>}
      </div>
      {action}
    </header>
  );
}
