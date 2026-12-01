import { DateBookingPayload } from '../types/park';

function escapeICSValue(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function formatICSDateUTC(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getUTCFullYear()}` +
    `${pad(date.getUTCMonth() + 1)}` +
    `${pad(date.getUTCDate())}T` +
    `${pad(date.getUTCHours())}` +
    `${pad(date.getUTCMinutes())}` +
    `${pad(date.getUTCSeconds())}Z`
  );
}

function parseLocalDateTime(dateStr: string, timeStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hours, minutes] = timeStr.split(':').map(Number);
  if (!year || !month || !day) {
    return new Date();
  }
  return new Date(year, month - 1, day, hours || 16, minutes || 0, 0, 0);
}

/**
 * Generates an RFC 5545 compliant .ics calendar invite for "Date with Mani".
 * Includes LOCATION if the visitor entered one, otherwise leaves it blank/omitted.
 */
export function buildDateICSContent(payload: DateBookingPayload): string {
  const start = parseLocalDateTime(payload.date, payload.time);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000); // 2-hour block

  const trimmedLocation = payload.location.trim();

  const descriptionLines = [
    `Date Activity: ${payload.activity}`,
    `Outfit Theme: ${payload.outfitTheme || 'Anything cozy'}`,
    `Flowers for Mani: ${payload.flower || 'A warm smile'}`,
    `Booked by: ${payload.visitorName} (${payload.visitorContact})`,
  ];

  if (trimmedLocation) {
    descriptionLines.splice(1, 0, `Location: ${trimmedLocation}`);
  }

  if (payload.note.trim()) {
    descriptionLines.push(`Note: ${payload.note.trim()}`);
  }

  const uid = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}@datewithmani`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Date with Mani//Sunny Meadow Park//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatICSDateUTC(new Date())}`,
    `DTSTART:${formatICSDateUTC(start)}`,
    `DTEND:${formatICSDateUTC(end)}`,
    'SUMMARY:Date with Mani',
    ...(trimmedLocation ? [`LOCATION:${escapeICSValue(trimmedLocation)}`] : []),
    `DESCRIPTION:${escapeICSValue(descriptionLines.join('\n'))}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return lines.join('\r\n');
}

export function downloadDateICS(payload: DateBookingPayload): void {
  const icsContent = buildDateICSContent(payload);
  const blob = new Blob([icsContent], {
    type: 'text/calendar;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'date-with-mani.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
