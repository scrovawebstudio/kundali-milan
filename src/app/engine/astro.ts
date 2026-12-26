import {
  AstroTime, Body, GeoVector, MakeTime, RotateVector, Rotation_EQJ_ECT, SiderealTime, e_tilt,
} from 'astronomy-engine';
import type { Planet } from './tables';

const DEG = Math.PI / 180;
export const norm360 = (d: number) => ((d % 360) + 360) % 360;
export const rashiOf = (lon: number) => Math.floor(norm360(lon) / 30);
export const nakshatraOf = (lon: number) => Math.floor(norm360(lon) / (360 / 27));
export const padaOf = (lon: number) => Math.floor((norm360(lon) % (360 / 27)) / (360 / 108)) + 1;
/** Whole-sign house (1 to 12) counted from a reference longitude. */
export const houseFrom = (lon: number, ref: number) => ((rashiOf(lon) - rashiOf(ref) + 12) % 12) + 1;

const centuries = (t: AstroTime) => t.tt / 36525;

/** Lahiri (Chitrapaksha) ayanamsha, mean equinox of date, in degrees. */
export function lahiri(t: AstroTime): number {
  const T = centuries(t);
  return 23.857092 + (5028.796195 * T + 1.1054348 * T * T) / 3600;
}

/** Longitudes below are measured from the true equinox, so nutation is removed with the ayanamsha. */
const toSidereal = (tropicalTrue: number, t: AstroTime) => norm360(tropicalTrue - e_tilt(t).dpsi / 3600 - lahiri(t));

function geocentric(body: Body, t: AstroTime): number {
  const v = RotateVector(Rotation_EQJ_ECT(t), GeoVector(body, t, true));
  return toSidereal(Math.atan2(v.y, v.x) / DEG, t);
}

/** Mean lunar node. */
function rahu(t: AstroTime): number {
  const T = centuries(t);
  return norm360(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T - lahiri(t));
}

export type Positions = Record<Planet, number>;

export function siderealPositions(date: Date): Positions {
  const t = MakeTime(date);
  const node = rahu(t);
  return {
    Surya: geocentric(Body.Sun, t),
    Chandra: geocentric(Body.Moon, t),
    Mangal: geocentric(Body.Mars, t),
    Budha: geocentric(Body.Mercury, t),
    Guru: geocentric(Body.Jupiter, t),
    Shukra: geocentric(Body.Venus, t),
    Shani: geocentric(Body.Saturn, t),
    Rahu: node,
    Ketu: norm360(node + 180),
  };
}

/** Sidereal longitude of the ascendant (Lagna) at a place on Earth. */
export function ascendant(date: Date, latitude: number, longitude: number): number {
  const t = MakeTime(date);
  const ramc = norm360(SiderealTime(t) * 15 + longitude) * DEG;
  const obliquity = e_tilt(t).tobl * DEG;
  const lat = Math.max(-66, Math.min(66, latitude)) * DEG;
  const asc = Math.atan2(
    Math.cos(ramc),
    -(Math.sin(ramc) * Math.cos(obliquity) + Math.tan(lat) * Math.sin(obliquity)),
  );
  return toSidereal(asc / DEG, t);
}
