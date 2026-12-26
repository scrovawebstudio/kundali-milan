/**
 * Ashta Koota lookup tables. Index 0 of every nakshatra table is Ashwini and
 * index 0 of every rashi table is Mesha. Sources are listed in mobile/README.md.
 */
export const PLANETS = ['Surya', 'Chandra', 'Mangal', 'Budha', 'Guru', 'Shukra', 'Shani', 'Rahu', 'Ketu'] as const;
export type Planet = (typeof PLANETS)[number];

/** Vimshottari order; also the repeating sequence of nakshatra lords. */
export const DASHA_ORDER: Planet[] = ['Ketu', 'Shukra', 'Surya', 'Chandra', 'Mangal', 'Rahu', 'Guru', 'Shani', 'Budha'];
export const DASHA_YEARS: Record<Planet, number> = {
  Ketu: 7, Shukra: 20, Surya: 6, Chandra: 10, Mangal: 7, Rahu: 18, Guru: 16, Shani: 19, Budha: 17,
};
export const RASHI_LORD: Planet[] = [
  'Mangal', 'Shukra', 'Budha', 'Chandra', 'Surya', 'Budha', 'Shukra', 'Mangal', 'Guru', 'Shani', 'Shani', 'Guru',
];

/** Natural friendship: 2 friend, 1 neutral, 0 enemy. Rows are "how this planet sees the other". */
type SevenPlanet = Exclude<Planet, 'Rahu' | 'Ketu'>;
export const FRIENDSHIP: Record<SevenPlanet, Record<SevenPlanet, 0 | 1 | 2>> = {
  Surya: { Surya: 2, Chandra: 2, Mangal: 2, Budha: 1, Guru: 2, Shukra: 0, Shani: 0 },
  Chandra: { Surya: 2, Chandra: 2, Mangal: 1, Budha: 2, Guru: 1, Shukra: 1, Shani: 1 },
  Mangal: { Surya: 2, Chandra: 2, Mangal: 2, Budha: 0, Guru: 2, Shukra: 1, Shani: 1 },
  Budha: { Surya: 2, Chandra: 0, Mangal: 1, Budha: 2, Guru: 1, Shukra: 2, Shani: 1 },
  Guru: { Surya: 2, Chandra: 2, Mangal: 2, Budha: 0, Guru: 2, Shukra: 0, Shani: 1 },
  Shukra: { Surya: 0, Chandra: 0, Mangal: 1, Budha: 2, Guru: 1, Shukra: 2, Shani: 2 },
  Shani: { Surya: 0, Chandra: 0, Mangal: 0, Budha: 2, Guru: 1, Shukra: 2, Shani: 2 },
};

/** 0 Brahmin, 1 Kshatriya, 2 Vaishya, 3 Shudra; by rashi. */
export const VARNA = [1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3, 0];

/** 0 Chatushpada, 1 Manava, 2 Jalachara, 3 Vanachara, 4 Keeta. */
export function vashyaOf(moonLon: number): number {
  const rashi = Math.floor(moonLon / 30);
  const secondHalf = moonLon % 30 >= 15;
  if (rashi === 8) return secondHalf ? 0 : 1;
  if (rashi === 9) return secondHalf ? 2 : 0;
  return [0, 0, 1, 2, 3, 1, 1, 4, -1, -1, 1, 2][rashi];
}
export const VASHYA_SCORE = [
  [2, 1, 1, 0, 1],
  [1, 2, 0.5, 0, 0],
  [1, 0.5, 2, 1, 1],
  [0, 0, 1, 2, 0],
  [1, 1, 1, 0, 2],
];

/** 0 Horse, 1 Elephant, 2 Sheep, 3 Serpent, 4 Dog, 5 Cat, 6 Rat, 7 Cow, 8 Buffalo, 9 Tiger, 10 Deer, 11 Monkey, 12 Mongoose, 13 Lion. */
export const YONI = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1];
export const YONI_SCORE = [
  [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 3, 3, 2, 1],
  [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0],
  [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1],
  [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2],
  [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1],
  [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1],
  [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2],
  [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1],
  [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1],
  [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1],
  [3, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1],
  [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2],
  [2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2],
  [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4],
];

/** 0 Deva, 1 Manushya, 2 Rakshasa. */
export const GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0];
/** Rows: groom. Columns: bride. */
export const GANA_SCORE = [
  [6, 6, 0],
  [5, 6, 0],
  [1, 0, 6],
];

/** 0 Aadi, 1 Madhya, 2 Antya. */
export const NADI = [0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2];
