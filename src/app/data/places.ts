import data from './cities.json';

export interface Place { name: string; region: string; latitude: number; longitude: number; zone: string }
/** otherName is the older or local spelling that matched the search, for example "Bombay". */
export interface PlaceMatch extends Place { otherName?: string }

type Row = [name: string, region: number, lat: number, lon: number, zone: number, otherNames?: string];

const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').trim().toLowerCase();

function load() {
  // The names in the data have no accents already, so lower case is enough.
  return (data.cities as unknown as Row[]).map(([name, region, latitude, longitude, zone, others]) => ({
    place: { name, region: data.regions[region], latitude, longitude, zone: data.tz[zone] } as PlaceMatch,
    key: name.toLowerCase(),
    region: data.regions[region].toLowerCase(),
    others: others ? others.split('|') : [],
    otherKeys: others ? others.toLowerCase().split('|') : [],
  }));
}
let places: ReturnType<typeof load> | undefined;

/** Accepts current, older and Hindi or Marathi names, and a state or country after a comma. Bigger places come first. */
export function searchPlaces(query: string, limit = 40): PlaceMatch[] {
  places ??= load();
  const [q = '', ...area] = query.split(',').map(plain);
  const exact: PlaceMatch[] = [];
  const starts: PlaceMatch[] = [];
  const contains: PlaceMatch[] = [];
  for (const p of places) {
    if (!area.every((a) => p.region.includes(a))) continue;
    const withOther = (i: number) => ({ ...p.place, otherName: p.others[i] });
    const same = p.otherKeys.indexOf(q);
    if (p.key === q) exact.push(p.place);
    else if (same >= 0) exact.push(withOther(same));
    else if (p.key.startsWith(q)) starts.push(p.place);
    else {
      const i = p.otherKeys.findIndex((o) => o.startsWith(q));
      if (i >= 0) starts.push(withOther(i));
      else if (p.key.includes(q)) contains.push(p.place);
    }
    if (!q && starts.length >= limit) break;
  }
  return [...exact, ...starts, ...contains].slice(0, limit);
}

export const placeLabel = (p: Place) => `${p.name}, ${p.region}`;

/** The place whose full name was typed, with or without its state or country, or null. */
export function findPlace(text: string): Place | null {
  const typed = plain(text);
  if (!typed) return null;
  const name = plain(text.split(',')[0]);
  const isMatch = (p: PlaceMatch) =>
    plain(p.name) === name || (!!p.otherName && plain(p.otherName) === name) || plain(placeLabel(p)) === typed;
  const [best] = searchPlaces(text, 1);
  if (best && isMatch(best)) return best;
  // Some names contain a comma themselves.
  return searchPlaces(name).find((p) => plain(placeLabel(p)) === typed) ?? null;
}
