import type { Planet } from '../engine/tables';

/** Wording for each dasha lord. */
type ByPlanet<T> = Record<Planet, T>;

export const MAHA_TEXT: ByPlanet<string> = {
  Surya:'Sun Mahadasha (6 yrs) activates authority, government, health, and clarity of purpose.',
  Chandra:'Moon Mahadasha (10 yrs) heightens emotions, intuition, and relationship with mother. Favor creative and nurturing pursuits.',
  Mangal:'Mars Mahadasha (7 yrs) brings energy, courage, and sometimes conflict. Favorable for property and assertive action.',
  Rahu:'Rahu Mahadasha (18 yrs) brings rapid worldly change, foreign connections, and karmic lessons. Ambition surges.',
  Guru:'Jupiter Mahadasha (16 yrs) is generally auspicious — expansion, wisdom, children, and wealth. Highly favorable.',
  Shani:'Saturn Mahadasha (19 yrs) demands discipline and patience. Slow but lasting results; challenges lead to wisdom.',
  Budha:'Mercury Mahadasha (17 yrs) activates intellect, communication, and analytical ability. Favorable for education.',
  Ketu:'Ketu Mahadasha (7 yrs) promotes spirituality and past-karma resolution. Inner growth is emphasized.',
  Shukra:'Venus Mahadasha (20 yrs) brings luxury, love, arts, and relationships. Highly favorable for marriage and creativity.'
};
export const ANTAR_TEXT: ByPlanet<string> = {
  Surya:'Sun sub-period: Government matters, health, and father come into focus.',
  Chandra:'Moon sub-period: Emotional fluctuations, travel, and feminine influences.',
  Mangal:'Mars sub-period: Energy, property dealings, and courageous actions.',
  Rahu:'Rahu sub-period: Sudden changes, foreign opportunities, and unconventional gains.',
  Guru:'Jupiter sub-period: Blessings, expansion, and auspicious events.',
  Shani:'Saturn sub-period: Demands patience; avoid shortcuts; long-term gains ahead.',
  Budha:'Mercury sub-period: Good for education, writing, and communication.',
  Ketu:'Ketu sub-period: Spiritual insights, health vigilance, past-karma resolutions.',
  Shukra:'Venus sub-period: Romance, creativity, luxury, and harmonious relationships.'
};

export const COLORS: ByPlanet<string[]> = {
  Mangal: ['Red','Coral','Saffron'],
  Shukra: ['White','Cream','Light Pink'],
  Budha: ['Green','Emerald','Light Yellow'],
  Chandra: ['White','Silver','Pearl'],
  Surya: ['Orange','Copper','Golden'],
  Guru: ['Yellow','Golden','Light Orange'],
  Shani: ['Dark Blue','Black','Violet'],
  Rahu: ['Indigo','Dark Brown'],
  Ketu: ['Grey','Mixed Colors'],
};

export const GEMS: ByPlanet<string> = {
  Mangal: 'Red Coral (Moonga)',
  Shukra: 'Diamond or White Sapphire',
  Budha: 'Emerald (Panna)',
  Chandra: 'Pearl (Moti)',
  Surya: 'Ruby (Manik)',
  Guru: 'Yellow Sapphire (Pukhraj)',
  Shani: 'Blue Sapphire (Neelam)',
  Rahu: 'Hessonite (Gomed)',
  Ketu: "Cat's Eye (Lehsunia)",
};

export const DIRECTIONS: ByPlanet<string> = {
  Mangal: 'South',
  Shukra: 'East / Southeast',
  Budha: 'North',
  Chandra: 'Northwest',
  Surya: 'East',
  Guru: 'Northeast',
  Shani: 'West',
  Rahu: 'Southwest',
  Ketu: 'South',
};

export const DAYS: ByPlanet<string> = {
  Mangal: 'Tuesday',
  Shukra: 'Friday',
  Budha: 'Wednesday',
  Chandra: 'Monday',
  Surya: 'Sunday',
  Guru: 'Thursday',
  Shani: 'Saturday',
  Rahu: 'Saturday',
  Ketu: 'Tuesday',
};

export const CLOTHES: ByPlanet<string> = {
  Mangal: 'Red, coral on Tuesdays',
  Shukra: 'White, pastel on Fridays',
  Budha: 'Green on Wednesdays',
  Chandra: 'White on Mondays',
  Surya: 'Saffron, orange on Sundays',
  Guru: 'Yellow, golden on Thursdays',
  Shani: 'Dark blue on Saturdays',
  Rahu: 'Dark indigo',
  Ketu: 'Grey, mixed',
};

export const MANTRAS: ByPlanet<string> = {
  Surya: 'Om Hraam Hreem Hraum Sah Suryaya Namah (108x at sunrise)',
  Chandra: 'Om Shraam Shreem Shraum Sah Chandraya Namah (108x Monday)',
  Mangal: 'Om Kraam Kreem Kraum Sah Bhaumaya Namah (108x Tuesday)',
  Budha: 'Om Braam Breem Braum Sah Budhaya Namah (108x Wednesday)',
  Guru: 'Om Graam Greem Graum Sah Guruve Namah (108x Thursday)',
  Shukra: 'Om Draam Dreem Draum Sah Shukraya Namah (108x Friday)',
  Shani: 'Om Praam Preem Praum Sah Shanaischaraya Namah (108x Saturday)',
  Rahu: 'Om Bhram Bhreem Bhraum Sah Rahave Namah (108x Saturday)',
  Ketu: 'Om Sraam Sreem Sraum Sah Ketave Namah (108x Tuesday)',
};

export const FASTS: ByPlanet<string> = {
  Surya: 'Sunday fast (no salt, one meal)',
  Chandra: 'Monday fast (milk-based diet)',
  Mangal: 'Tuesday fast (offer red flowers to Hanuman)',
  Budha: 'Wednesday fast (offer green items to Ganesha)',
  Guru: 'Thursday fast (bananas to Vishnu)',
  Shukra: 'Friday fast (white sweets to Lakshmi)',
  Shani: 'Saturday fast (sesame oil lamp for Shani)',
  Rahu: 'Saturday partial fast',
  Ketu: 'Tuesday or Saturday fast',
};

export interface RemedySet { mantras: string[]; donations: string[]; temples: string[]; spiritual: string[]; behavioral: string[] }
export const DASHA_REMEDIES: ByPlanet<RemedySet> = {
  Shani:{mantras:['Recite Shani Chalisa every Saturday morning','Chant "Om Shanaishcharaya Namah" 108 times at sunset on Saturdays'],donations:['Donate mustard oil, black sesame, iron, and black cloth on Saturdays','Offer sesame oil to Shani at a Navgraha temple'],temples:['Visit Shani Shingnapur (Maharashtra) or Thirunallar (Tamil Nadu) on Saturdays'],spiritual:['Light a sesame oil lamp for Shani every Saturday evening','Read Shani Mahatmya weekly'],behavioral:['Be truthful and just in all dealings','Serve elderly people and those less fortunate']},
  Guru:{mantras:['Chant "Om Brihaspaye Namah" 108 times on Thursdays','Recite Guru Kavacham weekly'],donations:['Donate yellow items — turmeric, gram dal, yellow clothes on Thursdays','Offer bananas to Vishnu temples'],temples:['Visit Brihaspati or Vishnu temples on Thursdays'],spiritual:['Begin new studies on Thursdays','Respect teachers, elders, and learned people'],behavioral:['Be generous; avoid ego and pride','Teach or mentor someone']},
  Rahu:{mantras:['Chant "Om Rahave Namah" 108 times at dusk on Saturdays','Recite Durga Saptashati on Saturdays'],donations:['Donate dark blue items, sesame, and coconut on Saturdays','Feed black dogs on Saturdays'],temples:['Visit Thirunageswaram (Tamil Nadu) or Srikalahasti'],spiritual:['Meditate regularly to control illusion','Avoid intoxicants and deception'],behavioral:['Be honest in all transactions','Avoid speculation and shortcuts']},
  Shukra:{mantras:['Chant "Om Shukraya Namah" 108 times on Fridays','Recite Shree Sukta on Fridays'],donations:['Donate white sweets, white flowers, rice on Fridays','Offer white lotus to Lakshmi'],temples:['Visit Lakshmi temples on Fridays'],spiritual:['Practice art or music to strengthen Venus','Maintain cleanliness and aesthetic surroundings'],behavioral:['Be respectful to women in your life','Avoid excessive sensory indulgences']},
  Chandra:{mantras:['Chant "Om Chandraya Namah" 108 times on Mondays','Recite Chandra Kavacham'],donations:['Donate white items — milk, rice, sugar on Mondays','Offer milk to Shiva on Mondays'],temples:['Visit Shiva temples on Mondays'],spiritual:['Meditate near water on full moon evenings'],behavioral:['Maintain emotional stability','Spend time near water bodies']},
  Mangal:{mantras:['Chant "Om Mangalaya Namah" 108 times on Tuesdays'],donations:['Donate red lentils and red cloth on Tuesdays'],temples:['Visit Hanuman temple every Tuesday'],spiritual:['Practice physical exercise and yoga to channel Mars energy'],behavioral:['Control aggression; practice patience']},
  Surya:{mantras:['Offer Arghya (water) to Sun at sunrise daily','Chant Aditya Hridayam or Gayatri Mantra'],donations:['Donate wheat, jaggery, and copper items on Sundays'],temples:['Visit Sun temples on Sundays'],spiritual:['Practice Surya Namaskar at sunrise'],behavioral:['Be confident and assertive; honor your father']},
  Budha:{mantras:['Chant "Om Budhaya Namah" 108 times on Wednesdays'],donations:['Donate green items, moong dal, books on Wednesdays'],temples:['Visit Vishnu or Budha temples on Wednesdays'],spiritual:['Engage in reading, writing, and learning'],behavioral:['Communicate clearly and honestly']},
  Ketu:{mantras:['Chant "Om Ketave Namah" 108 times on Tuesdays','Recite Ketu Stotram'],donations:['Donate grey, mixed color items and sesame'],temples:['Visit Ganesha temple to neutralize Ketu effects'],spiritual:['Practice meditation and spiritual study'],behavioral:['Cultivate detachment from material outcomes']}
};
