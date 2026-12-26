export interface BirthTime { instant: Date; /** Hours ahead of UTC at that place and date. */ offset: number }

/** Milliseconds the zone is ahead of UTC at an instant. */
function offsetAt(format: Intl.DateTimeFormat, ms: number): number {
  const p: Record<string, number> = {};
  for (const { type, value } of format.formatToParts(ms)) p[type] = Number(value);
  const local = Date.UTC(p['year'], p['month'] - 1, p['day'], p['hour'], p['minute'], p['second']);
  return local - Math.floor(ms / 1000) * 1000;
}

/** Turns a local birth date and time into an instant, using the time zone rules in force at that place and date. */
export function toInstant(dob: string, tob: string, zone: string): BirthTime {
  const [y, mo, d] = dob.split('-').map(Number);
  const [h, mi] = tob.split(':').map(Number);
  const local = Date.UTC(y, mo - 1, d, h, mi);
  const format = new Intl.DateTimeFormat('en-US', {
    timeZone: zone, hourCycle: 'h23',
    year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
  });
  const offset = offsetAt(format, local - offsetAt(format, local));
  return { instant: new Date(local - offset), offset: offset / 3600000 };
}
