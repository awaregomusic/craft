import type { CalendarInviteParams } from '../types/booking';

export interface CalendarInviteConfig {
  timezone: string;
  durationMinutes: number;
  eventSummary: string;
  location?: string;
  organizer?: { name: string; email: string };
  productId?: string;
  filenamePrefix?: string;
  buildDescription?: (params: CalendarInviteParams) => string;
}

const escapeIcsText = (value: string): string =>
  value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');

const pad = (n: number): string => n.toString().padStart(2, '0');

const formatLocalDateTime = (fecha: string, hora: string): string => {
  const [year, month, day] = fecha.split('-').map(Number);
  const [hour, minute] = hora.split(':').map(Number);
  return `${year}${pad(month)}${pad(day)}T${pad(hour)}${pad(minute)}00`;
};

const addMinutes = (fecha: string, hora: string, minutes: number): string => {
  const [year, month, day] = fecha.split('-').map(Number);
  const [hour, minute] = hora.split(':').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day, hour, minute, 0));
  date.setUTCMinutes(date.getUTCMinutes() + minutes);
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}00`;
};

export function createCalendarInviteBuilder(config: CalendarInviteConfig) {
  return (params: CalendarInviteParams): { ics: string; filename: string } => {
    const { nombre, email, fecha, hora, comentarios, cancelToken } = params;
    const {
      timezone,
      durationMinutes,
      eventSummary,
      location,
      organizer,
      productId = '-//booking-widget//Booking//EN',
      filenamePrefix = 'reserva',
      buildDescription,
    } = config;

    const start = formatLocalDateTime(fecha, hora);
    const end = addMinutes(fecha, hora, durationMinutes);
    const stamp = new Date()
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}Z$/, 'Z');

    const description =
      buildDescription?.(params) ??
      [
        `Nombre: ${nombre}`,
        `Correo: ${email}`,
        `Fecha: ${fecha}`,
        `Hora: ${hora}`,
        `Token: ${cancelToken}`,
        comentarios ? `Comentarios: ${comentarios}` : null,
      ]
        .filter((l): l is string => Boolean(l))
        .join('\n');

    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      `PRODID:${productId}`,
      'CALSCALE:GREGORIAN',
      'METHOD:REQUEST',
      'BEGIN:VEVENT',
      `UID:${cancelToken}@booking`,
      `DTSTAMP:${stamp}`,
      `DTSTART;TZID=${timezone}:${start}`,
      `DTEND;TZID=${timezone}:${end}`,
      'STATUS:CONFIRMED',
      'SEQUENCE:0',
      'TRANSP:OPAQUE',
      `SUMMARY:${escapeIcsText(eventSummary)}`,
      `DESCRIPTION:${escapeIcsText(description)}`,
    ];

    if (location) lines.push(`LOCATION:${escapeIcsText(location)}`);
    if (organizer) {
      lines.push(`ORGANIZER;CN=${escapeIcsText(organizer.name)}:mailto:${organizer.email}`);
    }
    lines.push(
      `ATTENDEE;CN=${escapeIcsText(nombre)};ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION;RSVP=TRUE:mailto:${email}`,
      `X-WR-TIMEZONE:${timezone}`,
      'END:VEVENT',
      'END:VCALENDAR',
    );

    return {
      ics: lines.join('\r\n'),
      filename: `${filenamePrefix}-${fecha}.ics`,
    };
  };
}
