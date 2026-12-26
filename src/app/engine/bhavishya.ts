import { houseFrom, norm360, rashiOf, siderealPositions } from './astro';
import { antardashas, periodAt, type Chart, type Period } from './chart';
import { FRIENDSHIP, PLANETS, RASHI_LORD, type Planet } from './tables';

export const LIFE_AREAS = [
  'career', 'business', 'finance', 'marriage', 'family', 'health', 'mind', 'education', 'foreign', 'property',
] as const;
export type LifeArea = (typeof LIFE_AREAS)[number];
export type Strength = 'strong' | 'steady' | 'careful';
export interface AreaReading { area: LifeArea; score: number; strength: Strength; house: number; lord: Planet }

export type SadeSatiPhase = 'rising' | 'peak' | 'setting' | null;

export interface Bhavishya {
  chart: Chart;
  houses: Record<Planet, number>;
  maha?: Period;
  antar?: Period;
  mahaProgress: number;
  areas: AreaReading[];
  kaalSarp: boolean;
  sadeSati: SadeSatiPhase;
  pitru: boolean;
  dayLord: Planet;
  dayIsFriendly: boolean;
  now: Date;
}

const BENEFICS: Planet[] = ['Guru', 'Shukra', 'Chandra', 'Budha'];
const WEEKDAY_LORD: Planet[] = ['Surya', 'Chandra', 'Mangal', 'Budha', 'Guru', 'Shukra', 'Shani'];

/** Sade Sati runs while transiting Saturn is in the 12th, 1st or 2nd sign from the natal Moon. */
export function sadeSatiPhase(moonRashi: number, saturnNow: number): SadeSatiPhase {
  const d = (saturnNow - moonRashi + 12) % 12;
  return d === 11 ? 'rising' : d === 0 ? 'peak' : d === 1 ? 'setting' : null;
}

/** All seven planets on one side of the Rahu–Ketu axis. */
export function hasKaalSarp(p: Chart['positions']): boolean {
  const seven = PLANETS.slice(0, 7).map((k) => norm360(p[k] - p.Rahu) < 180);
  return seven.every(Boolean) || !seven.some(Boolean);
}

function lifeAreas(chart: Chart, h: Record<Planet, number>, maha?: Planet, antar?: Planet): AreaReading[] {
  const lagnaRashi = rashiOf(chart.lagna);
  const lordOf = (house: number) => RASHI_LORD[(lagnaRashi + house - 1) % 12];
  const benefic = (p?: Planet) => !!p && BENEFICS.includes(p);
  const fav = benefic(maha) && benefic(antar);
  const bad = !benefic(maha) && !benefic(antar);
  const by = (house: number, m: number, a = 0) => (maha === lordOf(house) ? m : 0) + (antar === lordOf(house) ? a : 0);

  // These weights are the website's own (getLifeAreas in script.js), not a classical rule. Keep the two in step.
  const raw: Record<LifeArea, [house: number, score: number]> = {
    career: [10, (h.Surya === 10 ? 75 : h.Shani === 10 ? 65 : h.Guru === 10 ? 80 : 55) + by(10, 15, 10) + (fav ? 8 : -5)],
    business: [7, (maha === 'Budha' || maha === 'Shukra' ? 72 : h.Guru === 10 || h.Guru === 7 ? 70 : 55) + (fav ? 8 : bad ? -8 : 0)],
    finance: [2, (h.Guru === 2 || h.Guru === 11 ? 78 : h.Shukra === 2 ? 72 : 48) + by(2, 12) + (fav ? 8 : bad ? -10 : 0)],
    marriage: [7, (h.Shukra === 7 ? 78 : h.Guru === 7 ? 72 : h.Shani === 7 ? 45 : 60) + by(7, 15, 10)],
    family: [4, h.Chandra === 4 || h.Guru === 4 ? 72 : 62],
    health: [1, (h.Mangal === 6 || h.Mangal === 8 ? 52 : h.Guru === 1 ? 78 : 65) + (maha === 'Shani' && h.Shani === 6 ? -10 : 0) + (fav ? 5 : 0)],
    mind: [4, (h.Chandra === 1 || h.Chandra === 4 ? 72 : 50) + (maha === 'Chandra' ? 10 : bad ? -10 : 0)],
    education: [5, (h.Guru === 5 || h.Guru === 9 ? 82 : 72) + (maha === 'Budha' ? 12 : maha === 'Guru' ? 10 : 0)],
    foreign: [12, (h.Rahu === 9 || h.Rahu === 12 ? 70 : h.Shukra === 12 ? 65 : 45) + (maha === 'Rahu' ? 18 : 0)],
    property: [4, (h.Shukra === 4 || h.Guru === 4 ? 72 : 55) + by(2, 10)],
  };
  return LIFE_AREAS.map((area) => {
    const [house, value] = raw[area];
    const score = Math.max(10, Math.min(95, value));
    return { area, score, house, lord: lordOf(house), strength: score >= 70 ? 'strong' : score >= 50 ? 'steady' : 'careful' };
  });
}

export function readBhavishya(chart: Chart, now: Date): Bhavishya {
  const p = chart.positions;
  const houses = Object.fromEntries(PLANETS.map((k) => [k, houseFrom(p[k], chart.lagna)])) as Record<Planet, number>;
  const maha = periodAt(chart.dashas, now);
  const antar = maha && periodAt(antardashas(maha), now);
  const dayLord = WEEKDAY_LORD[now.getDay()];
  const friendRow = maha && FRIENDSHIP[maha.lord as keyof typeof FRIENDSHIP];
  return {
    chart,
    houses,
    maha,
    antar,
    mahaProgress: maha ? (now.getTime() - maha.start.getTime()) / (maha.end.getTime() - maha.start.getTime()) : 0,
    areas: lifeAreas(chart, houses, maha?.lord, antar?.lord),
    kaalSarp: hasKaalSarp(p),
    sadeSati: sadeSatiPhase(chart.rashi, rashiOf(siderealPositions(now).Shani)),
    pitru: houses.Surya === 9 && (houses.Rahu === 9 || houses.Shani === 9),
    dayLord,
    dayIsFriendly: !!friendRow && friendRow[dayLord as keyof typeof FRIENDSHIP] === 2,
    now,
  };
}
