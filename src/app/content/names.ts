import { castChart, type Chart } from '../engine/chart';
import { toInstant } from '../engine/birth';
import { placeLabel, type Place } from '../data/places';
import type { Dasha } from '../models/models';

export const RASHIS = ['Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya', 'Tula', 'Vrischika', 'Dhanu', 'Makara', 'Kumbha', 'Meena'];
export const RASHI_FULL = ['Mesha (Aries)', 'Vrishabha (Taurus)', 'Mithuna (Gemini)', 'Karka (Cancer)', 'Simha (Leo)', 'Kanya (Virgo)', 'Tula (Libra)', 'Vrischika (Scorpio)', 'Dhanu (Sagittarius)', 'Makara (Capricorn)', 'Kumbha (Aquarius)', 'Meena (Pisces)'];
export const RASHI_SYMBOLS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
export const NAKSHATRAS = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishtha', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];

/* The lists below follow the numbering in engine/tables.ts. */
export const VARNAS = ['Brahmin', 'Kshatriya', 'Vaishya', 'Shudra'];
export const VASHYAS = ['Chatushpada', 'Manava', 'Jalachara', 'Vanachara', 'Keeta'];
export const YONIS = ['Horse', 'Elephant', 'Goat', 'Snake', 'Dog', 'Cat', 'Rat', 'Cow', 'Buffalo', 'Tiger', 'Deer', 'Monkey', 'Mongoose', 'Lion'];
/** By nakshatra. */
export const YONI_IS_MALE = [...'MMFMFFFMMMFMFFMMFMMMMFFFMFF'].map((g) => g === 'M');
export const GANAS = ['Deva', 'Manava', 'Rakshasa'];
export const NADIS = ['Aadi (Vata)', 'Madhya (Pitta)', 'Antya (Kapha)'];

/** A problem with what was typed; the message is shown on the form. */
export class InputError extends Error { override name = 'InputError'; }

export interface CastBirth { chart: Chart; city: string; offset: number }

export function castFor(dob: string, tob: string, place: Place | null, now: Date): CastBirth {
  if (!place) throw new InputError('City not found. Type the name and pick a suggestion, or choose the nearest larger city.');
  const { instant, offset } = toInstant(dob, tob, place.zone);
  if (!(Number(dob.split('-')[0]) >= 1900)) throw new InputError('Please enter a birth date from 1900 onwards.');
  if (instant > now) throw new InputError('The birth date and time are in the future.');
  const chart = castChart({ instant, latitude: place.latitude, longitude: place.longitude });
  return { chart, city: placeLabel(place), offset };
}

/** "2026-03", which also sorts by date. */
export const yearMonth = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

export const dashaRows = (chart: Chart, now: Date): Dasha[] =>
  chart.dashas.map((d) => ({
    pl: d.lord, yrs: d.years, start: yearMonth(d.start), end: yearMonth(d.end), isCurrent: d.start <= now && now < d.end,
  }));
