import { MatrimonyProfile } from '../types/matrimony';

export const HERO_COUPLE_IMAGE = '/src/assets/images/hero_niku_couple_1797763011517.jpg';

export const PORTRAIT_ASSET_MAP: Record<string, string> = {
  ananya: '/src/assets/images/profile_ananya_1797763013353.jpg',
  rohan: '/src/assets/images/profile_rohan_1797763013081.jpg',
  meera: '/src/assets/images/profile_meera_1797763012139.jpg',
  kabir: '/src/assets/images/profile_kabir_1797763011669.jpg',
  divya: '/src/assets/images/profile_divya_1797763014012.jpg',
};

export const CURATED_PROFILES: MatrimonyProfile[] = [
  {
    id: 'curated_ananya_nair',
    ownerId: 'curated_ananya',
    displayName: 'Ananya Nair',
    gender: 'Bride',
    age: 28,
    height: '5\'6" (168 cm)',
    city: 'Bengaluru',
    motherTongue: 'Malayalam',
    religion: 'Hindu · Nair',
    maritalStatus: 'Never Married',
    education: 'M.Des, National Institute of Design',
    occupation: 'Principal Product Architect',
    companyOrPractice: 'Studio Kora Design',
    diet: 'Vegetarian',
    about:
      'I lead design systems for healthcare products in Bengaluru and spend weekends restoring heirloom teak furniture, tending a terrace herb garden, and visiting family in Kochi. I value quiet intellectual curiosity, warmth toward elders, and unhurried Sunday mornings.',
    familyBackground:
      'Father is a retired marine engineer; mother teaches classical Carnatic vocal in Kochi. One younger brother pursuing architecture in Chennai. Close-knit, progressive household.',
    partnerExpectations:
      'Seeking an emotionally grounded, empathetic partner who values family traditions alongside independent creative or professional pursuits.',
    photoKey: 'ananya',
    visibility: 'published',
    isCurated: true,
  },
  {
    id: 'curated_rohan_deshmukh',
    ownerId: 'curated_rohan',
    displayName: 'Rohan Deshmukh',
    gender: 'Groom',
    age: 31,
    height: '5\'11" (180 cm)',
    city: 'Mumbai',
    motherTongue: 'Marathi',
    religion: 'Hindu · Deshastha',
    maritalStatus: 'Never Married',
    education: 'MBA, Indian Institute of Management Ahmedabad',
    occupation: 'Vice President, Renewable Finance',
    companyOrPractice: 'Sahyadri Clean Capital',
    diet: 'Vegetarian',
    about:
      'I work in solar infrastructure financing in South Mumbai and grew up between Pune and Nagpur. Outside work, I enjoy trail running in the Western Ghats, reading Marathi and world history, and hosting simple home-cooked dinners for close friends.',
    familyBackground:
      'Father is an orthopedic surgeon in Pune; mother is a botanist and university lecturer. Elder sister is married and settled in Singapore.',
    partnerExpectations:
      'Looking for a thoughtful, communicative companion who enjoys meaningful conversation, mutual respect, and building a warm, balanced home.',
    photoKey: 'rohan',
    visibility: 'published',
    isCurated: true,
  },
  {
    id: 'curated_meera_krishnan',
    ownerId: 'curated_meera',
    displayName: 'Meera Krishnan',
    gender: 'Bride',
    age: 27,
    height: '5\'5" (165 cm)',
    city: 'Chennai',
    motherTongue: 'Tamil',
    religion: 'Hindu · Iyer',
    maritalStatus: 'Never Married',
    education: 'MD, Madras Medical College',
    occupation: 'Pediatric Resident Physician',
    companyOrPractice: 'Apollo Children\'s Hospital',
    diet: 'Vegetarian',
    about:
      'Medicine keeps my weekdays purposeful, while Bharatanatyam practice and December music season concerts anchor my weekends. I am deeply attached to family gatherings, filter coffee rituals, and coastal road trips down East Coast Road.',
    familyBackground:
      'Father serves as Chief Structural Consultant in Chennai; mother is a chartered accountant. Only child raised in a warm Mylapore joint-family neighborhood.',
    partnerExpectations:
      'Hoping to meet a kind, patient, family-oriented gentleman—whether in medicine, research, or industry—who appreciates cultural roots and calm humor.',
    photoKey: 'meera',
    visibility: 'published',
    isCurated: true,
  },
  {
    id: 'curated_kabir_malhotra',
    ownerId: 'curated_kabir',
    displayName: 'Kabir Malhotra',
    gender: 'Groom',
    age: 32,
    height: '6\'0" (183 cm)',
    city: 'Delhi NCR',
    motherTongue: 'Hindi / Punjabi',
    religion: 'Hindu · Khatri',
    maritalStatus: 'Never Married',
    education: 'LL.M, University of Oxford',
    occupation: 'Senior Counsel, Constitutional & Trade Law',
    companyOrPractice: 'Malhotra & Associates',
    diet: 'Eggetarian',
    about:
      'Practicing counsel at the Delhi High Court with a quiet fondness for rare bookshops, jazz vinyl, and baking sourdough on slow Saturdays. I value sincerity, directness, and partners who treat extended family with grace.',
    familyBackground:
      'Father is a senior advocate; mother curates textile exhibitions for craft cooperatives in Jaipur and New Delhi. One younger sister working in London.',
    partnerExpectations:
      'Seeking a well-read, self-assured partner with a warm heart, strong personal values, and openness to shared family life in Delhi NCR.',
    photoKey: 'kabir',
    visibility: 'published',
    isCurated: true,
  },
  {
    id: 'curated_divya_singhania',
    ownerId: 'curated_divya',
    displayName: 'Divya Singhania',
    gender: 'Bride',
    age: 29,
    height: '5\'7" (170 cm)',
    city: 'Hyderabad',
    motherTongue: 'Marwari / Hindi',
    religion: 'Jain · Agarwal',
    maritalStatus: 'Never Married',
    education: 'M.Sc. Sustainable Architecture, ETH Zurich',
    occupation: 'Heritage Conservation Architect',
    companyOrPractice: 'Deccan Vernacular Studio',
    diet: 'Jain',
    about:
      'After completing my master\'s in Zurich, I returned to India to restore stepwells and courtyard residences across Rajasthan and Telangana. I cherish quiet mornings, classical handloom textiles, and compassionate living.',
    familyBackground:
      'Father manages a family-owned precision textiles enterprise in Jaipur; mother leads a community literacy trust. One elder brother married in Mumbai.',
    partnerExpectations:
      'Looking for an intellectually engaged, gentle, and respectful life partner who honors integrity, family closeness, and mindful living.',
    photoKey: 'divya',
    visibility: 'published',
    isCurated: true,
  },
];

export interface UnionStory {
  id: string;
  couple: string;
  location: string;
  timeline: string;
  quote: string;
  outcome: string;
}

export const UNION_STORIES: UnionStory[] = [
  {
    id: 'story_1',
    couple: 'Siddharth Rao & Kavya Iyer',
    location: 'Pune & Chennai',
    timeline: 'Introduced in 2025 · Married 6 months later',
    quote:
      'What set Niku Matrimony apart was the unhurried clarity of the biodata. We spoke about family expectations and career goals in our very first call, without awkward guesswork.',
    outcome: 'Both families met in Pune within three weeks and celebrated their wedding in November.',
  },
  {
    id: 'story_2',
    couple: 'Arjun Mehta & Niharika Kapoor',
    location: 'Mumbai & New Delhi',
    timeline: 'Introduced in 2024 · Married in 2025',
    quote:
      'Knowing that contact details stayed private until both of us accepted an introduction gave my parents complete peace of mind.',
    outcome: 'Now settled in Bandra, balancing architecture and corporate law with both families nearby.',
  },
  {
    id: 'story_3',
    couple: 'Vikramaditya Joshi & Shreya Kulkarni',
    location: 'Bengaluru',
    timeline: 'Introduced in 2025 · Engaged in 4 months',
    quote:
      'No noisy swipe fatigue or inflated compatibility scores—just thoughtful introductions grounded in real family values and shared temperament.',
    outcome: 'Shortlisted each other on Niku Matrimony after reading their family background notes.',
  },
];
