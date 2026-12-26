import { bhakootPattern, KOOTA_MAX, matchCharts, type Koota, type MilanResult } from '../engine/milan';
import { rashiOf } from '../engine/astro';
import type { Chart } from '../engine/chart';
import type { Dasha, Dosha, KootaRow, KundaliCard, KundaliMilanInput, KundaliMilanResult } from '../models/models';
import {
  castFor, dashaRows, GANAS, NADIS, NAKSHATRAS, RASHIS, RASHI_FULL, VARNAS, VASHYAS, YONIS, YONI_IS_MALE, type CastBirth,
} from './names';

const VERDICTS = { excellent: 'Excellent', good: 'Good', average: 'Average', low: 'Low' } as const;

/** Names the result page uses, in the order of the table. */
const ROWS: { koota: Koota; key: string; name: string; sub: string; value: (c: Chart) => string }[] = [
  { koota: 'varna', key: 'varna', name: 'Varna', sub: 'Spiritual Rank', value: (c) => VARNAS[c.varna] },
  { koota: 'vashya', key: 'vashya', name: 'Vashya', sub: 'Dominance & Attraction', value: (c) => VASHYAS[c.vashya] },
  { koota: 'tara', key: 'tara', name: 'Tara', sub: 'Birth Star Harmony', value: (c) => NAKSHATRAS[c.nakshatra] },
  { koota: 'yoni', key: 'yoni', name: 'Yoni', sub: 'Physical Compatibility', value: (c) => YONIS[c.yoni] },
  { koota: 'maitri', key: 'grahaMaitri', name: 'Graha Maitri', sub: 'Planetary Friendship', value: (c) => c.rashiLord },
  { koota: 'gana', key: 'gana', name: 'Gana', sub: 'Nature & Temperament', value: (c) => GANAS[c.gana] },
  { koota: 'bhakoot', key: 'bhakoot', name: 'Bhakoot', sub: 'Rashi Relationship', value: (c) => RASHIS[c.rashi] },
  { koota: 'nadi', key: 'nadi', name: 'Nadi', sub: 'Health & Progeny', value: (c) => NADIS[c.nadi] },
];

function card(birth: CastBirth, dashas: Dasha[]): KundaliCard {
  const { chart } = birth;
  return {
    rashi: RASHI_FULL[chart.rashi], rshort: RASHIS[chart.rashi], nak: NAKSHATRAS[chart.nakshatra], pada: chart.pada,
    nlord: chart.nakshatraLord, rlord: chart.rashiLord,
    sunR: RASHIS[rashiOf(chart.positions.Surya)], marR: RASHIS[rashiOf(chart.positions.Mangal)],
    varna: VARNAS[chart.varna], lagnaRashi: RASHI_FULL[rashiOf(chart.lagna)],
    gana: GANAS[chart.gana], nadi: NADIS[chart.nadi],
    yoni: YONIS[chart.yoni], ygen: YONI_IS_MALE[chart.nakshatra] ? 'M' : 'F',
    moonLon: chart.positions.Chandra, city: birth.city, tz: birth.offset, dashas,
  };
}

const PRESENT = { cls: 'dp', bdg: 'bp', lbl: 'Dosha Present' };
const ABSENT = { cls: 'da', bdg: 'ba', lbl: 'No Dosha' };
const CANCELLED = { cls: 'dc', bdg: 'bc2', lbl: 'Cancelled' };

function doshas(m: MilanResult): Dosha[] {
  const { groom, bride } = m;
  const pair = `${RASHIS[groom.rashi]}/${RASHIS[bride.rashi]}`;
  const pattern = bhakootPattern(groom, bride);
  const mars = (c: Chart) => `house ${c.mangal.houseFromLagna} from Lagna, house ${c.mangal.houseFromMoon} from Moon`;
  const both = `Boy: Mars in ${mars(groom)}. Girl: Mars in ${mars(bride)}.`;
  const who = (status: string) => (groom.mangal.status === status ? 'Boy' : 'Girl');

  const nadi = m.nadi === 'present'
    ? { ...PRESENT, desc: `Both have ${NADIS[groom.nadi]} Nadi — Nadi Dosha present. This is the weightiest dosha (8 pts lost). May affect health and progeny. Nadi Dosha Nivarana Puja at a Shiva temple is strongly advised.` }
    : { ...ABSENT, desc: `Boy: ${NADIS[groom.nadi]} · Girl: ${NADIS[bride.nadi]}. Different Nadis — no Nadi Dosha. Health and progeny prospects are auspicious.` };

  const bhakoot = m.bhakoot === 'present'
    ? { ...PRESENT, desc: `${pair} form a ${pattern} inauspicious pattern — Bhakoot Dosha exists. May affect progeny or finances. Bhakoot Shanti puja recommended.` }
    : m.bhakoot === 'cancelled'
      ? { ...CANCELLED, desc: `${pattern} Bhakoot pattern found (${pair}), but Dosha is cancelled — both share the same Rashi Lord (${groom.rashiLord}).` }
      : { ...ABSENT, desc: `Rashi combination ${pair} is compatible — no inauspicious Bhakoot pattern.` };

  const mangal = m.mangal === 'cancelled'
    ? { ...CANCELLED, lbl: 'Cancelled (Both)', desc: `Both have Mangal Dosha, so it cancels out. ${both}` }
    : m.mangal === 'present'
      ? { ...PRESENT, desc: `${who('present')} has Mangal Dosha. ${both} Kumbh Vivah or Mangal Shanti puja is recommended before the wedding.` }
      : m.mangal === 'mild'
        ? { ...CANCELLED, lbl: 'Mild', desc: `${who('mild')} has a mild Mangal Dosha: it shows only from the Moon, or Mars is in its own or exalted sign. ${both} Consult a Jyotishi before the wedding.` }
        : { ...ABSENT, desc: `No Mangal Dosha. ${both}` };

  return [
    { name: 'Nadi Dosha', ico: '🌊', ...nadi },
    { name: 'Bhakoot Dosha', ico: '🌙', ...bhakoot },
    { name: 'Mangal (Kuja) Dosha', ico: '♂', ...mangal },
  ];
}

function remedies(m: MilanResult): string[] {
  const { kootas, total } = m;
  const list: string[] = [];
  if (m.nadi === 'present') list.push(
    'Nadi Dosha Nivarana: Arrange Maha Mrityunjaya Japa (1,25,000 repetitions) or Nadi Dosha Shanti Puja at a Shiva temple on a Monday or Maha Shivaratri. Go-daan (cow donation) and Suvarna-daan (gold) are traditional offerings.',
    'Wear a 5-mukhi Rudraksha mala and chant "ॐ नमः शिवाय" (Om Namah Shivaya) 108 times each day to gradually harmonise conflicting Nadi energies.');
  if (m.bhakoot === 'present') list.push(
    'Bhakoot Shanti: On Shukla Panchami or Navami, perform Bhakoot Dosha Puja at a Vishnu temple. Couple should offer Tulsi leaves and yellow flowers to Lord Vishnu together.',
    'Recite Vishnu Sahasranamam together on every Ekadashi. After marriage, donate rice and white cloth to a Brahmin to receive blessings for a harmonious life.');
  if (m.mangal === 'present') list.push(
    'Kuja Dosha Parihara: Perform Kumbh Vivah (symbolic marriage with a banana tree or silver idol) before the actual wedding. Visit Vaitheeswaran Koil Angaaraka Shrine (Tamil Nadu) or Mangaladevi Temple.',
    'The Mangal-afflicted partner should wear Red Coral (Moonga) set in gold on the ring finger on a Tuesday. Donate red lentils (masoor dal) and red cloth on Tuesdays.');
  if (kootas.gana === 0) list.push('Gana Dosha remedy: Perform Ganesha Atharvashirsha and Rudra Abhishekam at a Shiva temple. Gana Shanti homa on an auspicious date chosen by a Jyotishi is highly recommended.');
  if (kootas.yoni === 0) list.push('Yoni incompatibility: Worship Ardhanarishwara (Shiva-Parvati unified form) together. Recite Sri Lalita Sahasranama on Fridays for harmony.');
  if (kootas.varna === 0) list.push('Varna mismatch: Perform Varna Shanti puja. Engaging together in community service, temple activities, or charitable work aligns spiritual energies over time.');
  if (!list.length && total >= 25) list.push(
    'Excellent compatibility! Begin the relationship with prayers to your Kula Devata (family deity) and seek blessings of elders. Perform Narayanastra Homam on the wedding day.',
    'Recite Mangala Ashtakam at the wedding. Donate to a Goshala (cow shelter) and visit a Navgraha temple together before the ceremony for auspicious planetary blessings.');
  else if (!list.length && total >= 18) list.push(
    'Proceed with a muhurta (auspicious time) selected by a qualified Jyotishi. Perform Navagraha Puja and seek blessings at a Navgraha temple.',
    'Recite Shree Sukta on Fridays and perform Lakshmi Puja together for abundance and harmony in married life.');
  if (total < 18) list.push(
    'Low Gun Milan score — strongly recommend consulting a qualified Vedic astrologer for a complete kundali analysis. A Jyotishi may identify dosha nivarana (cancellation) factors not visible in Gun Milan alone.',
    'If marriage is decided, choose a highly auspicious muhurta and remedy all identified doshas with Shanti pujas before the wedding.');
  return list;
}

export function kundaliMilan(input: KundaliMilanInput, now: Date): KundaliMilanResult {
  const boy = castFor(input.boyDOB, input.boyTOB, input.boyCity, now);
  const girl = castFor(input.girlDOB, input.girlTOB, input.girlCity, now);
  const m = matchCharts(boy.chart, girl.chart);
  const kootaRows: KootaRow[] = ROWS.map(({ koota, key, name, sub, value }) => ({
    key, name, sub, max: KOOTA_MAX[koota], boyVal: value(boy.chart), girlVal: value(girl.chart), score: m.kootas[koota],
  }));
  return {
    boyName: input.boyName, girlName: input.girlName,
    boy: card(boy, dashaRows(boy.chart, now)), girl: card(girl, dashaRows(girl.chart, now)),
    kootas: Object.fromEntries(kootaRows.map((r) => [r.key, r.score])), kootaRows,
    total: m.total, verdict: VERDICTS[m.verdict], verdictClass: '',
    doshas: doshas(m), remedies: remedies(m), boyBG: input.boyBG, girlBG: input.girlBG,
  };
}
