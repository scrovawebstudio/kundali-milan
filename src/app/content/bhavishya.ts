import { rashiOf } from '../engine/astro';
import { readBhavishya, type AreaReading, type Bhavishya, type LifeArea } from '../engine/bhavishya';
import { FRIENDSHIP, PLANETS, type Planet } from '../engine/tables';
import type {
  BhavishyaDosha, BhavishyaInput, BhavishyaResult, LifeArea as LifeAreaCard, PersonalRemedies, Recommendation,
} from '../models/models';
import {
  ANTAR_TEXT, CLOTHES, COLORS, DASHA_REMEDIES, DAYS, DIRECTIONS, FASTS, GEMS, MAHA_TEXT, MANTRAS,
} from './dasha';
import { castFor, dashaRows, NADIS, NAKSHATRAS, RASHIS, RASHI_FULL, RASHI_SYMBOLS, yearMonth } from './names';

const KEYS: Record<Planet, string> = {
  Surya: 'sun', Chandra: 'moon', Mangal: 'mars', Budha: 'mer', Guru: 'jup', Shukra: 'ven', Shani: 'sat', Rahu: 'rahu', Ketu: 'ketu',
};
const SYMBOLS: Record<Planet, string> = {
  Surya: '☉', Chandra: '☽', Mangal: '♂', Budha: '☿', Guru: '♃', Shukra: '♀', Shani: '♄', Rahu: '☊', Ketu: '☋',
};
const STRENGTH = { strong: 'strong', steady: 'caution', careful: 'weak' } as const;

const ordinal = (n: number) => n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');

const AREA_TITLES: Record<LifeArea, [icon: string, title: string]> = {
  career: ['💼', 'Career & Job'], business: ['📈', 'Business & Enterprise'], finance: ['💰', 'Finance & Wealth'],
  marriage: ['💑', 'Marriage & Relationships'], family: ['👨‍👩‍👧', 'Family & Domestic Life'], health: ['🏥', 'Health & Vitality'],
  mind: ['🧘', 'Mental Peace & Wellbeing'], education: ['🎓', 'Education & Intellect'],
  foreign: ['✈️', 'Foreign Travel & Abroad'], property: ['🏠', 'Property & Vehicles'],
};

function areaText({ area, score, lord }: AreaReading, h: Record<Planet, number>, maha: Planet): string {
  switch (area) {
    case 'career': return `10th house lord is ${lord}. `
      + (maha === 'Shani' ? 'Shani Mahadasha rewards disciplined, consistent work — promotions come through patience and service.'
        : maha === 'Guru' ? 'Guru Mahadasha brings knowledge-based career growth and expansion opportunities.'
        : maha === 'Mangal' ? 'Mangal period energizes career with drive — manage aggression in professional dealings.'
        : 'Current dasha influences your career trajectory.')
      + (score >= 70 ? ' Current period supports career advancement and recognition.' : ' Avoid major career risks; build foundations steadily.');
    case 'business': return `Business success aligns with ${maha} Dasha. `
      + (score >= 65 ? 'This period favors entrepreneurship, leadership, and professional independence.' : 'Consolidate existing business before expanding; partnerships need careful vetting.');
    case 'finance': return `2nd house lord ${lord} influences financial stability. `
      + (h.Guru === 2 ? 'Jupiter in the 2nd greatly strengthens financial accumulation. ' : h.Shukra === 2 ? 'Venus indicates wealth through arts or relationships. ' : '')
      + (score >= 70 ? 'Financial gains likely — investments and savings rewarding.' : 'Exercise caution with large expenditures.');
    case 'marriage': return `7th house lord ${lord} governs partnerships. `
      + (h.Shukra === 7 ? 'Venus in the 7th is highly favorable for romantic fulfillment. ' : h.Shani === 7 ? 'Saturn demands patience — late but stable marriage. ' : '')
      + (score >= 70 ? 'Current dasha supports marriage or deepening relationships.' : 'Relationship patience advised; resolve misunderstandings with care.');
    case 'family': return `4th house lord ${lord} shapes domestic happiness. `
      + (score >= 65 ? 'Family relationships are harmonious; home environment brings comfort.' : 'Some family tension possible; patience and communication will help.');
    case 'health': return `Lagna lord ${lord} and 6th house conditions determine vitality. `
      + (h.Guru === 1 ? 'Jupiter rising gives robust constitution. ' : '')
      + (score >= 70 ? 'Health remains generally good; maintain regular routine.' : 'Be attentive to wellbeing; avoid overexertion.');
    case 'mind': return `Moon in the ${ordinal(h.Chandra)} house ${h.Chandra <= 4 ? 'supports emotional stability' : 'may create some mental restlessness'}. `
      + (score >= 65 ? 'Inner peace and mental clarity characterize this phase.' : 'Practice meditation and pranayama to maintain emotional equilibrium.');
    case 'education': return `5th lord ${lord} and Jupiter's placement shape intellectual growth. `
      + (h.Guru === 5 ? 'Jupiter in the 5th bestows exceptional academic capacity. ' : '')
      + (score >= 70 ? 'Excellent period for higher education or professional certifications.' : 'Focus on completing existing studies before new academic pursuits.');
    case 'foreign': return 'Rahu and the 9th and 12th houses indicate foreign potential. '
      + (maha === 'Rahu' ? 'Rahu Mahadasha strongly activates foreign residence or overseas travel. ' : '')
      + (score >= 65 ? 'Foreign opportunities indicated — consider international projects.' : 'Foreign travel possible but may involve delays.');
    case 'property': return `4th house lord ${lord} governs property and vehicles. `
      + (h.Shukra === 4 ? 'Venus in the 4th brings beautiful homes and luxury vehicles. ' : '')
      + (score >= 65 ? 'Favorable period for property acquisition.' : 'Wait for more auspicious timing for major real estate decisions.');
  }
}

function doshaCards(b: Bhavishya): BhavishyaDosha[] {
  const { chart, houses: h } = b;
  const mangal = chart.mangal.status;
  const sign = (p: Planet) => RASHIS[rashiOf(chart.positions[p])];
  const strongAxis = h.Rahu === 1 || h.Rahu === 7;
  const homeAxis = h.Rahu === 4 || h.Rahu === 10;
  return [
    {
      name: 'Mangal Dosha (Kuja Dosha)', ico: '♂', present: mangal === 'present', partial: mangal === 'mild',
      desc: `Mars is in the ${ordinal(chart.mangal.houseFromLagna)} house from Lagna and the ${ordinal(chart.mangal.houseFromMoon)} from the Moon. `
        + (mangal === 'present' ? 'This creates Mangal Dosha affecting marriage. Match with another Mangalik partner or perform Kuja Dosha Parihar puja.'
          : mangal === 'mild' ? 'This is a mild Mangal Dosha, because it shows only from the Moon or Mars is in its own or exalted sign. Consult a Jyotishi before marriage.'
          : 'Mangal Dosha is not present. No Kuja-related marriage obstacles.'),
    },
    {
      name: 'Kaal Sarp Dosha', ico: '🐍', present: b.kaalSarp, partial: false,
      desc: b.kaalSarp
        ? `All seven planets are hemmed between Rahu (${sign('Rahu')}) and Ketu (${sign('Ketu')}). This creates karmic challenges that transform into strength. Perform Kaal Sarp Dosha Nivarana puja at Trimbakeshwar or Srikalahasti.`
        : 'Planets distributed across both sides of the Rahu-Ketu axis. Kaal Sarp Dosha is not present.',
    },
    {
      name: 'Shani Sade Sati', ico: '♄', present: b.sadeSati !== null, partial: false,
      desc: b.sadeSati
        ? `Saturn currently transits near your Moon sign (${RASHIS[chart.rashi]}). This is Sade Sati — 7½ years of tests, delays, and transformation. Recite Shani Chalisa every Saturday and donate black sesame and mustard oil.`
        : "Saturn's current transit does not afflict your Moon sign. You are outside the Sade Sati phase — Saturn supports disciplined efforts.",
    },
    {
      name: 'Rahu-Ketu Axis Impact', ico: '☊', present: strongAxis, partial: homeAxis,
      desc: strongAxis
        ? `Rahu in the ${ordinal(h.Rahu)} creates a strong nodal axis. Amplifies ambition and karmic lessons. Mantra: "Om Ram Rahave Namah" 108 times on Saturdays.`
        : `Rahu in the ${ordinal(h.Rahu)} house — nodal influences ${homeAxis ? 'moderately significant for home/career' : 'not acutely afflicting key houses'}.`,
    },
    {
      name: 'Nadi (Constitution)', ico: '🌊', present: false, partial: false,
      desc: `Your Nadi is ${NADIS[chart.nadi]} (${NAKSHATRAS[chart.nakshatra]} Nakshatra). This indicates `
        + ['Vata constitution — light, mobile, creative energy', 'Pitta constitution — dynamic, leadership energy', 'Kapha constitution — stable, nurturing, enduring energy'][chart.nadi] + '.',
    },
    {
      name: 'Pitru Dosha', ico: '🙏', present: b.pitru, partial: !b.pitru && (h.Surya === 9 || h.Rahu === 9),
      desc: b.pitru ? `Sun and ${h.Rahu === 9 ? 'Rahu' : 'Saturn'} in the 9th indicates Pitru Dosha. Perform Shraddha and Tarpan for ancestors on Amavasya. Donate food in the name of ancestors during Pitru Paksha.`
        : h.Surya === 9 ? 'Sun in the 9th: offer daily Arghya (water) to the Sun and honor the father figure.'
        : h.Rahu === 9 ? 'Rahu in 9th can disrupt dharma — strengthen faith and pray at your Kula Devata temple.'
        : 'No major Pitru Dosha. Maintain ancestral respect and family traditions.',
    },
  ];
}

const recommendations = (maha: Planet, nakshatra: number): Recommendation[] => [
  { icon: '🎨', cat: 'Lucky Colors', val: COLORS[maha].join(', '), desc: `Colors aligned with your ${maha} Mahadasha` },
  { icon: '💎', cat: 'Gemstone', val: GEMS[maha], desc: 'Wear on right ring finger, set in silver or gold' },
  { icon: '📅', cat: 'Auspicious Day', val: DAYS[maha], desc: 'Best day for new beginnings and decisions' },
  { icon: '🧭', cat: 'Favorable Direction', val: DIRECTIONS[maha], desc: 'Face this direction during prayers and important work' },
  { icon: '👘', cat: 'Beneficial Clothing', val: CLOTHES[maha], desc: 'Wear these to attract positive planetary energy' },
  { icon: '🕉️', cat: 'Dasha Mantra', val: MANTRAS[maha], desc: `Chant daily during ${maha} Mahadasha` },
  { icon: '🌙', cat: 'Recommended Fast', val: FASTS[maha], desc: 'Regular fasting aligns energy with planetary rhythms' },
  { icon: '⭐', cat: 'Nakshatra', val: NAKSHATRAS[nakshatra], desc: 'Your birth star — pray to its deity for overall wellbeing' },
];

function personalRemedies(b: Bhavishya, maha: Planet): PersonalRemedies {
  const own = DASHA_REMEDIES[maha];
  const extra = (when: boolean, text: string) => (when ? [text] : []);
  return {
    mantras: [...own.mantras, ...extra(b.sadeSati !== null, 'Recite Hanuman Chalisa daily during Sade Sati for protection')],
    donations: [...own.donations, ...extra(b.pitru, 'Perform Pitru Tarpan (water offering) to ancestors on every Amavasya')],
    temples: [...own.temples, ...extra(b.chart.mangal.status === 'present', 'Visit Mangaladevi temple or Vaitheeswaran Koil for Kuja Dosha remedy')],
    spiritual: [...own.spiritual, ...extra(b.kaalSarp, 'Perform Kaal Sarp Dosha puja at Trimbakeshwar (Nashik) on a Nag Panchami')],
    behavioral: own.behavioral,
  };
}

function guidance(b: Bhavishya, maha: Planet): BhavishyaResult['guidance'] {
  const good = b.dayIsFriendly;
  const day = b.dayLord as keyof typeof FRIENDSHIP;
  const tense = maha in FRIENDSHIP && FRIENDSHIP[maha as keyof typeof FRIENDSHIP][day] === 0;
  return {
    daily: [
      { ico: '🌅', text: `${good ? 'Auspicious day' : 'Proceed mindfully'} — today ruled by ${day}. ${good ? 'Start important tasks early.' : 'Avoid initiating major decisions today.'}` },
      { ico: '🧘', text: 'Begin with 10 minutes of pranayama (Anulom-Vilom) to center your mind before work.' },
      { ico: '🙏', text: `Chant your Dasha mantra (${maha}) 21 times in the morning for focused energy.` },
      { ico: '✅', text: good ? 'Good time for meetings, signing agreements, and financial discussions.' : 'Keep communications simple; important negotiations better on a more favorable day.' },
      { ico: '⚠️', text: tense ? `Avoid impulsive decisions today — ${day} and your Dasha lord ${maha} are in tension.` : 'Avoid excessive screen time; preserve mental energy for important tasks.' },
      { ico: '🌙', text: "Close the day by listing 3 things you are grateful for — gratitude aligns Jupiter's blessings." },
    ],
    weekly: [
      { ico: '📋', text: "Set your week's intentions on Sunday evening under the new lunar cycle's blessing." },
      { ico: '💼', text: maha === 'Mangal' || maha === 'Surya' ? 'This week favors assertive professional moves — pursue leadership.' : 'Focus on collaboration and relationship-building rather than solo achievements.' },
      { ico: '💰', text: "Thursday is the best day this week for financial planning and investment decisions (Jupiter's day)." },
      { ico: '🤝', text: 'Friday is ideal for strengthening personal and professional relationships (Venus governs harmony).' },
      { ico: '🚫', text: `Avoid ${['Shani', 'Rahu', 'Ketu'].includes(maha) ? 'Saturday' : 'Tuesday'} for new ventures or contracts this week.` },
      { ico: '🌿', text: 'Spend at least 30 minutes in nature mid-week to recharge your pranic energy.' },
      { ico: '📿', text: 'Practice your dasha mantra at least 3 times this week, ideally on the day of your Dasha lord.' },
    ],
    monthly: [
      { ico: '🌑', text: 'New Moon (Amavasya): Begin new projects, set intentions, and offer water to ancestors.' },
      { ico: '🌕', text: 'Full Moon (Purnima): Meditate, fast until moonrise, and pray for fulfillment of ongoing endeavors.' },
      { ico: '⭐', text: ['Guru', 'Shukra', 'Budha'].includes(maha) ? 'This month is favorable for career growth and financial decisions — act on opportunities.' : 'Focus on consolidation; avoid major changes until the next lunar cycle.' },
      { ico: '🏛️', text: 'Visit a Navgraha temple at least once this month and offer prayers to all nine planets.' },
      { ico: '📈', text: 'Between Shukla Ashtami and Purnima (waxing moon): Best window for financial and career actions.' },
      { ico: '🚫', text: 'Avoid Amavasya, Krishna Chaturdashi for starting major new endeavors.' },
      { ico: '🌺', text: 'Perform a home puja on the day of your Nakshatra lord this month for planetary alignment.' },
    ],
  };
}

export function bhavishya(input: BhavishyaInput, now: Date): BhavishyaResult {
  const birth = castFor(input.dob, input.tob, input.city, now);
  const { chart } = birth;
  const b = readBhavishya(chart, now);
  // The nine dashas last 120 years, so someone older than that cycle keeps its last period.
  const maha = (b.maha ?? chart.dashas[8]).lord;
  const antar = b.antar?.lord;
  const lagna = rashiOf(chart.lagna);
  const lifeAreas: LifeAreaCard[] = b.areas.map((a) => ({
    icon: AREA_TITLES[a.area][0], key: a.area, title: AREA_TITLES[a.area][1],
    score: a.score, str: STRENGTH[a.strength], text: areaText(a, b.houses, maha),
  }));
  const planets = PLANETS.map((name) => {
    const lon = chart.positions[name];
    const r = rashiOf(lon);
    return {
      key: KEYS[name], name, symbol: SYMBOLS[name], lon,
      rashi: RASHIS[r], rashiFull: RASHI_FULL[r], rashiSym: RASHI_SYMBOLS[r], degree: lon % 30, house: b.houses[name],
    };
  });
  return {
    name: input.name, gender: input.gender, dob: input.dob, city: birth.city,
    moonRashi: RASHI_FULL[chart.rashi], moonRashiShort: RASHIS[chart.rashi],
    lagnaRashi: RASHI_FULL[lagna], lagnaRashiShort: RASHIS[lagna],
    nakshatra: NAKSHATRAS[chart.nakshatra], maha, antar: antar ?? '',
    dashas: dashaRows(chart, now),
    dashaProgress: b.maha ? {
      pct: b.mahaProgress * 100,
      mahaLabel: maha, mahaStart: yearMonth(b.maha.start), mahaEnd: yearMonth(b.maha.end), mahaYrs: b.maha.years,
      antarLabel: antar ?? null,
      antarStart: b.antar ? yearMonth(b.antar.start) : null, antarEnd: b.antar ? yearMonth(b.antar.end) : null,
      antarYrs: b.antar ? b.antar.years.toFixed(2) : null,
    } : null,
    dashaEffect: { mahaDesc: MAHA_TEXT[maha], antarDesc: antar ? ANTAR_TEXT[antar] : '' },
    lifeAreas, doshas: doshaCards(b), recs: recommendations(maha, chart.nakshatra),
    remedies: personalRemedies(b, maha), guidance: guidance(b, maha),
    bhavaData: {
      planetGrid: planets,
      bhavaCells: Array.from({ length: 12 }, (_, i) => ({
        house: i + 1, rashi: RASHIS[(lagna + i) % 12], planets: planets.filter((p) => p.house === i + 1).map((p) => p.symbol),
      })),
      lagnaRashi: RASHIS[lagna], personName: input.name,
    },
    zodiacStrip: planets,
  };
}
