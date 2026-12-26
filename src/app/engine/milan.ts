import type { Chart } from './chart';
import { FRIENDSHIP, GANA_SCORE, VASHYA_SCORE, YONI_SCORE } from './tables';

export const KOOTAS = ['varna', 'vashya', 'tara', 'yoni', 'maitri', 'gana', 'bhakoot', 'nadi'] as const;
export type Koota = (typeof KOOTAS)[number];
export const KOOTA_MAX: Record<Koota, number> = {
  varna: 1, vashya: 2, tara: 3, yoni: 4, maitri: 5, gana: 6, bhakoot: 7, nadi: 8,
};

type MoonFactors = Pick<Chart, 'rashi' | 'nakshatra' | 'rashiLord' | 'varna' | 'vashya' | 'yoni' | 'gana' | 'nadi'>;

/** Tara is judged both ways; the 3rd, 5th and 7th stars are unfavourable. */
function tara(groom: MoonFactors, bride: MoonFactors): number {
  const good = (from: number, to: number) => {
    const count = ((to - from + 27) % 27) + 1;
    return ![3, 5, 7].includes(count % 9);
  };
  return (good(bride.nakshatra, groom.nakshatra) ? 1.5 : 0) + (good(groom.nakshatra, bride.nakshatra) ? 1.5 : 0);
}

function maitri(groom: MoonFactors, bride: MoonFactors): number {
  if (groom.rashiLord === bride.rashiLord) return 5;
  const a = FRIENDSHIP[groom.rashiLord as keyof typeof FRIENDSHIP][bride.rashiLord as keyof typeof FRIENDSHIP];
  const b = FRIENDSHIP[bride.rashiLord as keyof typeof FRIENDSHIP][groom.rashiLord as keyof typeof FRIENDSHIP];
  const [low, high] = a < b ? [a, b] : [b, a];
  if (low === 2) return 5;
  if (low === 1) return high === 2 ? 4 : 3;
  return high === 2 ? 1 : high === 1 ? 0.5 : 0;
}

/** Sign distance pair such as "6-8", or null when the pair is not inauspicious. */
export function bhakootPattern(groom: MoonFactors, bride: MoonFactors): '2-12' | '5-9' | '6-8' | null {
  const d = (bride.rashi - groom.rashi + 12) % 12;
  if (d === 1 || d === 11) return '2-12';
  if (d === 4 || d === 8) return '5-9';
  if (d === 5 || d === 7) return '6-8';
  return null;
}

export function scoreKootas(groom: MoonFactors, bride: MoonFactors): Record<Koota, number> {
  return {
    varna: groom.varna <= bride.varna ? 1 : 0,
    vashya: VASHYA_SCORE[groom.vashya][bride.vashya],
    tara: tara(groom, bride),
    yoni: YONI_SCORE[groom.yoni][bride.yoni],
    maitri: maitri(groom, bride),
    gana: GANA_SCORE[groom.gana][bride.gana],
    bhakoot: bhakootPattern(groom, bride) ? 0 : 7,
    nadi: groom.nadi === bride.nadi ? 0 : 8,
  };
}

export type DoshaStatus = 'present' | 'cancelled' | 'mild' | 'absent';
export type Verdict = 'excellent' | 'good' | 'average' | 'low';

export interface MilanResult {
  groom: Chart;
  bride: Chart;
  kootas: Record<Koota, number>;
  total: number;
  verdict: Verdict;
  nadi: DoshaStatus;
  bhakoot: DoshaStatus;
  bhakootPattern: ReturnType<typeof bhakootPattern>;
  mangal: DoshaStatus;
}

export const verdictFor = (total: number): Verdict =>
  total >= 33 ? 'excellent' : total >= 25 ? 'good' : total >= 18 ? 'average' : 'low';

export function matchCharts(groom: Chart, bride: Chart): MilanResult {
  const kootas = scoreKootas(groom, bride);
  const total = KOOTAS.reduce((sum, k) => sum + kootas[k], 0);
  const pattern = bhakootPattern(groom, bride);
  const a = groom.mangal.status;
  const b = bride.mangal.status;
  let mangal: DoshaStatus = 'absent';
  if (a !== 'none' && b !== 'none') mangal = 'cancelled';
  else if (a === 'present' || b === 'present') mangal = 'present';
  else if (a === 'mild' || b === 'mild') mangal = 'mild';
  return {
    groom,
    bride,
    kootas,
    total,
    verdict: verdictFor(total),
    nadi: groom.nadi === bride.nadi ? 'present' : 'absent',
    bhakoot: !pattern ? 'absent' : groom.rashiLord === bride.rashiLord ? 'cancelled' : 'present',
    bhakootPattern: pattern,
    mangal,
  };
}
