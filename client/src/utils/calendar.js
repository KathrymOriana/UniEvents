const pad = (n) => String(n).padStart(2, '0');
const stamp = (d) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
const esc = (s) => String(s ?? '').replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');

/** Contenido .ics (iCalendar) de un evento, para agregarlo a Google Calendar, Outlook, etc. */
export function buildIcs(event) {
  const start = new Date(event.start_at);
  const end = new Date(start.getTime() + (event.duration_minutes || 120) * 60000);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//UniEvents//ES', 'BEGIN:VEVENT', `UID:event-${event.id}@unievents`, `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`, `SUMMARY:${esc(event.title)}`, `LOCATION:${esc(event.location)}`, `DESCRIPTION:${esc(event.description)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}

export function downloadIcs(event) {
  const url = URL.createObjectURL(new Blob([buildIcs(event)], { type: 'text/calendar' }));
  Object.assign(document.createElement('a'), { href: url, download: `evento-${event.id}.ics` }).click();
  URL.revokeObjectURL(url);
}
