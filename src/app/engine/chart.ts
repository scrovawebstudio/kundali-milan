import { ascendant, houseFrom, nakshatraOf, padaOf, rashiOf, siderealPositions, type Positions } from './astro';
import {
  DASHA_ORDER, DASHA_YEARS, GANA, NADI, RASHI_LORD, VARNA, YONI, vashyaOf, type Planet,
} from './tables';

export interface Birth {
  /** The exact moment of birth. */
  instant: Date;
  latitude: number;
  longitude: number;
}

export interface Period {
  lord: Planet;
  start: Date;
  end: Date;
  years: number;
}

export type MangalStatus = 'none' | 'mild' | 'present';

export interface Chart {
  positions: Positions;
  lagna: number;
  rashi: number;
  nakshatra: number;
  pada: number;
  rashiLord: Planet;
  nakshatraLord: Planet;
  varna: number;
  vashya: number;
  yoni: number;
  gana: number;
  nadi: number;
  dashas: Period[];
  mangal: { status: MangalStatus; houseFromLagna: number; houseFromMoon: number };
}

const YEAR_MS = 365.25 * 24 * 3600 * 1000;
const addYears = (d: Date, years: number) => new Date(d.getTime() + years * YEAR_MS);

function mahadashas(moonLon: number, birth: Date): Period[] {
  const span = 360 / 27;
  const first = nakshatraOf(moonLon) % 9;
  const elapsed = ((moonLon % span) / span) * DASHA_YEARS[DASHA_ORDER[first]];
  let start = addYears(birth, -elapsed);
  return DASHA_ORDER.map((_, i) => {
    const lord = DASHA_ORDER[(first + i) % 9];
    const years = DASHA_YEARS[lord];
    const period = { lord, start, end: addYears(start, years), years };
    start = period.end;
    return period;
  });
}

export function antardashas(maha: Period): Period[] {
  const first = DASHA_ORDER.indexOf(maha.lord);
  let start = maha.start;
  return DASHA_ORDER.map((_, i) => {
    const lord = DASHA_ORDER[(first + i) % 9];
    const years = (maha.years * DASHA_YEARS[lord]) / 120;
    const period = { lord, start, end: addYears(start, years), years };
    start = period.end;
    return period;
  });
}

export const periodAt = (periods: Period[], when: Date): Period | undefined =>
  periods.find((p) => p.start <= when && when < p.end);

const MANGAL_HOUSES = [1, 2, 4, 7, 8, 12];
/** Mars in its own signs or exalted: traditionally softens the dosha. */
const MARS_STRONG_RASHIS = [0, 7, 9];

/** Mars is judged from the Lagna; a placement counted only from the Moon, or softened by a strong Mars, is "mild". */
function mangalDosha(p: Positions, lagna: number): Chart['mangal'] {
  const houseFromLagna = houseFrom(p.Mangal, lagna);
  const houseFromMoon = houseFrom(p.Mangal, p.Chandra);
  const byLagna = MANGAL_HOUSES.includes(houseFromLagna);
  const byMoon = MANGAL_HOUSES.includes(houseFromMoon);
  let status: MangalStatus = 'none';
  if (byLagna) status = MARS_STRONG_RASHIS.includes(rashiOf(p.Mangal)) ? 'mild' : 'present';
  else if (byMoon) status = 'mild';
  return { status, houseFromLagna, houseFromMoon };
}

export function castChart(birth: Birth): Chart {
  const positions = siderealPositions(birth.instant);
  const lagna = ascendant(birth.instant, birth.latitude, birth.longitude);
  const moon = positions.Chandra;
  const rashi = rashiOf(moon);
  const nakshatra = nakshatraOf(moon);
  return {
    positions,
    lagna,
    rashi,
    nakshatra,
    pada: padaOf(moon),
    rashiLord: RASHI_LORD[rashi],
    nakshatraLord: DASHA_ORDER[nakshatra % 9],
    varna: VARNA[rashi],
    vashya: vashyaOf(moon),
    yoni: YONI[nakshatra],
    gana: GANA[nakshatra],
    nadi: NADI[nakshatra],
    dashas: mahadashas(moon, birth.instant),
    mangal: mangalDosha(positions, lagna),
  };
}
