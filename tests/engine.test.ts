import { MakeTime } from 'astronomy-engine';
import { describe, expect, it } from 'vitest';
import { ascendant, siderealPositions } from '../src/app/engine/astro';
import { toInstant } from '../src/app/engine/birth';
import { KOOTAS, KOOTA_MAX, scoreKootas } from '../src/app/engine/milan';
import { GANA, NADI, RASHI_LORD, VARNA, YONI, vashyaOf } from '../src/app/engine/tables';
import { findPlace, placeLabel, searchPlaces } from '../src/app/data/places';
import { kundaliMilan } from '../src/app/content/milan';
import { bhavishya } from '../src/app/content/bhavishya';
import reference from './reference-positions.json';

const gap = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
const NOW = new Date('2026-12-26T06:00:00Z');
const factors = (lon: number) => {
  const rashi = Math.floor(lon / 30);
  const nakshatra = Math.floor(lon / (360 / 27));
  return {
    rashi, nakshatra, rashiLord: RASHI_LORD[rashi], varna: VARNA[rashi], vashya: vashyaOf(lon),
    yoni: YONI[nakshatra], gana: GANA[nakshatra], nadi: NADI[nakshatra],
  };
};
const pada = (nakshatra: number, n: number) => ((nakshatra * 4 + n - 0.5) * 360) / 108;
const total = (groom: number, bride: number) => Object.values(scoreKootas(factors(groom), factors(bride))).reduce((a, b) => a + b);

describe('engine', () => {
  it('matches Swiss Ephemeris positions and lagna within 0.01 degrees', () => {
    const names = { sun: 'Surya', moon: 'Chandra', mer: 'Budha', ven: 'Shukra', mars: 'Mangal', jup: 'Guru', sat: 'Shani', rahu: 'Rahu' } as const;
    for (const c of reference) {
      const date = new Date((c.jd - 2440587.5) * 86400000);
      const p = siderealPositions(date);
      for (const [k, name] of Object.entries(names)) expect(gap(p[name], c.p[k as keyof typeof names]), `${k} ${MakeTime(date)}`).toBeLessThan(0.01);
      expect(gap(ascendant(date, c.lat, c.lon), c.asc)).toBeLessThan(0.01);
    }
  });

  it('gives the totals that AstroSage publishes', () => {
    expect(total(pada(4, 3), pada(5, 1))).toBe(34);
    expect(total(pada(12, 2), pada(8, 2))).toBe(20);
  });

  it('never exceeds a koota maximum', () => {
    for (let g = 0; g < 108; g++) for (let b = 0; b < 108; b++) {
      const k = scoreKootas(factors(g * (10 / 3) + 1), factors(b * (10 / 3) + 1));
      for (const key of KOOTAS) if (!(k[key] >= 0 && k[key] <= KOOTA_MAX[key])) throw new Error(`${key} ${g} ${b}`);
    }
  });

  it('applies the time zone rules of the birth place and date', () => {
    expect(toInstant('1995-04-16', '04:30', 'Asia/Kolkata')).toEqual({ instant: new Date('1995-04-15T23:00:00Z'), offset: 5.5 });
    expect(toInstant('1995-07-01', '12:00', 'Europe/London').offset).toBe(1);
    expect(toInstant('1995-01-01', '12:00', 'America/New_York').offset).toBe(-5);
  });
});

describe('places', () => {
  it('needs the full name, and accepts a state, an older name or Devanagari', () => {
    for (const [typed, label] of [
      ['pune', 'Pune, Maharashtra, India'], ['Aurangabad, Bihar', 'Aurangabad, Bihar, India'], ['Bombay', 'Mumbai, Maharashtra, India'],
      ['पुणे', 'Pune, Maharashtra, India'], ['Misato, Saitama, Japan', 'Misato, Saitama, Japan'],
    ]) expect(placeLabel(findPlace(typed)!)).toBe(label);
    expect(['', 'Punx', 'Maharashtra', 'xyzzy'].map(findPlace)).toEqual([null, null, null, null]);
  });
  it('finds every suggestion again from its full name', () => {
    for (const q of ['a', 'na', 'sa', 'ko', 'mi', 'har']) for (const p of searchPlaces(q, 12)) expect(findPlace(placeLabel(p)), placeLabel(p)).not.toBeNull();
  });
});

describe('page results', () => {
  const pune = findPlace('Pune');
  const couple = {
    boyName: 'A', girlName: 'B', boyDOB: '1990-01-01', girlDOB: '1993-07-15', boyTOB: '12:00', girlTOB: '08:20',
    boyCity: pune, girlCity: findPlace('Delhi'),
  };
  it('adds the rows up to the total and lists what the page shows', () => {
    const r = kundaliMilan(couple, NOW);
    expect(r.kootaRows.reduce((s, k) => s + k.score, 0)).toBe(r.total);
    expect(r.kootaRows.reduce((s, k) => s + k.max, 0)).toBe(36);
    expect(r.boy.dashas.filter((d) => d.isCurrent)).toHaveLength(1);
    expect(JSON.stringify(r)).not.toMatch(/undefined|NaN/);
  });
  it('fills every part of a Bhavishya reading, for births in every month', () => {
    for (let i = 0; i < 48; i++) {
      const r = bhavishya({ name: 'A', gender: 'male', dob: `${1950 + i}-${String((i % 12) + 1).padStart(2, '0')}-14`, tob: `${String(i % 24).padStart(2, '0')}:10`, city: pune }, NOW);
      expect(r.lifeAreas).toHaveLength(10);
      expect(r.bhavaData.bhavaCells.flatMap((c) => c!.planets)).toHaveLength(9);
      expect(JSON.stringify(r)).not.toMatch(/undefined|NaN|<strong>/);
    }
  });
  it('explains missing cities and future or very old dates', () => {
    expect(() => kundaliMilan({ ...couple, girlCity: null }, NOW)).toThrow('City not found');
    expect(() => kundaliMilan({ ...couple, boyDOB: '2030-01-01' }, NOW)).toThrow('future');
    expect(() => kundaliMilan({ ...couple, boyDOB: '0190-01-01' }, NOW)).toThrow('1900');
  });
});
