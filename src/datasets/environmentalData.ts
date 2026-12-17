// Offline scientific reference constants and clearly labelled illustrative datasets.
// Note: Illustrative datasets are simplified educational curves designed to demonstrate
// environmental principles and must not be cited as real-time official measurements.

export interface AqiCategory {
  category: string;
  aqiMin: number;
  aqiMax: number;
  pm25Range: string;
  pm10Range: string;
  color: string;
  healthImpact: string;
}

// Reference: India National Air Quality Index (CPCB) standard categories
export const CPCB_AQI_CATEGORIES: AqiCategory[] = [
  {
    category: 'Good',
    aqiMin: 0,
    aqiMax: 50,
    pm25Range: '0–30 µg/m³',
    pm10Range: '0–50 µg/m³',
    color: '#16a34a',
    healthImpact: 'Minimal impact on human health.',
  },
  {
    category: 'Satisfactory',
    aqiMin: 51,
    aqiMax: 100,
    pm25Range: '31–60 µg/m³',
    pm10Range: '51–100 µg/m³',
    color: '#84cc16',
    healthImpact: 'Minor breathing discomfort to sensitive people.',
  },
  {
    category: 'Moderate',
    aqiMin: 101,
    aqiMax: 200,
    pm25Range: '61–90 µg/m³',
    pm10Range: '101–250 µg/m³',
    color: '#eab308',
    healthImpact: 'Breathing discomfort to people with lung, asthma, and heart conditions.',
  },
  {
    category: 'Poor',
    aqiMin: 201,
    aqiMax: 300,
    pm25Range: '91–120 µg/m³',
    pm10Range: '251–350 µg/m³',
    color: '#f97316',
    healthImpact: 'Breathing discomfort to most people on prolonged exposure.',
  },
  {
    category: 'Very Poor',
    aqiMin: 301,
    aqiMax: 400,
    pm25Range: '121–250 µg/m³',
    pm10Range: '351–430 µg/m³',
    color: '#ef4444',
    healthImpact: 'Respiratory illness on prolonged exposure.',
  },
  {
    category: 'Severe',
    aqiMin: 401,
    aqiMax: 500,
    pm25Range: '250+ µg/m³',
    pm10Range: '430+ µg/m³',
    color: '#991b1b',
    healthImpact: 'Affects healthy people and seriously impacts those with existing diseases.',
  },
];

// Reference: Standard physical & chemical water quality benchmarks (BIS IS 10500 / ecological norms)
export const WATER_QUALITY_BENCHMARKS = [
  { parameter: 'pH (Potable Range)', safeRange: '6.5 – 8.5', unit: 'pH units', note: 'Acidic (<6.5) corrodes pipes; alkaline (>8.5) causes scaling and bitter taste.' },
  { parameter: 'Dissolved Oxygen (DO)', safeRange: '>= 6.0 (healthy aquatic life)', unit: 'mg/L', note: 'Below 4 mg/L stresses fish; below 2 mg/L causes hypoxic dead zones.' },
  { parameter: 'Biochemical Oxygen Demand (BOD)', safeRange: '<= 3.0 (Class B bathing)', unit: 'mg/L', note: 'High BOD indicates heavy organic sewage pollution consuming oxygen.' },
  { parameter: 'Total Dissolved Solids (TDS)', safeRange: '<= 500 (acceptable)', unit: 'mg/L', note: 'Measures dissolved salts and minerals in freshwater.' },
];

export const NOISE_SCALE_DATA = [
  { levelDb: 20, source: 'Whisper / Quiet rural night', category: 'Very Quiet', risk: 'Safe' },
  { levelDb: 45, source: 'Library / Quiet classroom', category: 'Quiet', risk: 'Safe (CPCB Silence Zone day limit: 50 dB)' },
  { levelDb: 55, source: 'Residential daytime background', category: 'Moderate', risk: 'CPCB Residential Day Limit: 55 dB(A)' },
  { levelDb: 75, source: 'Busy urban road traffic', category: 'Loud', risk: 'Stress & sleep disturbance over long exposure' },
  { levelDb: 90, source: 'Heavy truck / Factory machinery', category: 'Very Loud', risk: 'Hearing risk after prolonged daily exposure' },
  { levelDb: 110, source: 'Loudspeakers / Firecrackers nearby', category: 'Hazardous', risk: 'Immediate risk of noise-induced hearing damage' },
];

// Clearly labelled ILLUSTRATIVE educational dataset showing generalized global warming trend
export const ILLUSTRATIVE_CLIMATE_SERIES = {
  isIllustrative: true,
  label: 'Illustrative Educational Trend (Conceptual 1880–2020 Warming & CO₂ Trajectory)',
  years: [1880, 1900, 1920, 1940, 1960, 1980, 2000, 2010, 2020],
  tempAnomalyC: [-0.18, -0.1, -0.22, 0.05, 0.02, 0.25, 0.42, 0.72, 1.02],
  co2Ppm: [291, 296, 303, 310, 317, 339, 369, 390, 414],
};

// Clearly labelled ILLUSTRATIVE comparison of lifecycle electricity emissions & land characteristics
export const ENERGY_SOURCE_COMPARISON = [
  {
    source: 'Solar PV',
    type: 'Renewable',
    illustrativeCo2gPerKwh: 45,
    capacityFactorPct: 21,
    waterUseLitersPerMwh: 20,
    indiaExample: 'Bhadla Solar Park (Rajasthan) & Pavagada Solar Park (Karnataka)',
  },
  {
    source: 'Onshore Wind',
    type: 'Renewable',
    illustrativeCo2gPerKwh: 12,
    capacityFactorPct: 32,
    waterUseLitersPerMwh: 4,
    indiaExample: 'Muppandal Wind Farm (Tamil Nadu) & Kutch Wind Corridor (Gujarat)',
  },
  {
    source: 'Hydroelectric',
    type: 'Renewable',
    illustrativeCo2gPerKwh: 24,
    capacityFactorPct: 42,
    waterUseLitersPerMwh: 1800,
    indiaExample: 'Tehri Hydro Project (Uttarakhand) & Bhakra Nangal (Himachal/Punjab)',
  },
  {
    source: 'Biomass',
    type: 'Renewable',
    illustrativeCo2gPerKwh: 230,
    capacityFactorPct: 55,
    waterUseLitersPerMwh: 900,
    indiaExample: 'Bagasse cogeneration in Maharashtra & Punjab agricultural residue plants',
  },
  {
    source: 'Natural Gas',
    type: 'Non-Renewable',
    illustrativeCo2gPerKwh: 490,
    capacityFactorPct: 60,
    waterUseLitersPerMwh: 850,
    indiaExample: 'Combined-cycle gas power plants in Gujarat and Andhra Pradesh',
  },
  {
    source: 'Coal Thermal',
    type: 'Non-Renewable',
    illustrativeCo2gPerKwh: 820,
    capacityFactorPct: 68,
    waterUseLitersPerMwh: 2200,
    indiaExample: 'Conventional thermal plants (requires flue-gas desulfurization & ash ponds)',
  },
];

export interface IndianLawItem {
  name: string;
  year: number;
  purpose: string;
  keyProvision: string;
}

export const INDIAN_ENVIRONMENTAL_LAWS: IndianLawItem[] = [
  {
    name: 'Wildlife (Protection) Act',
    year: 1972,
    purpose: 'Protects wild animals, birds, and plants and establishes protected areas.',
    keyProvision: 'Created legal framework for National Parks, Wildlife Sanctuaries, and species schedules.',
  },
  {
    name: 'Water (Prevention and Control of Pollution) Act',
    year: 1974,
    purpose: 'Prevents and controls water pollution and maintains wholesomeness of water.',
    keyProvision: 'Established Central Pollution Control Board (CPCB) and State Pollution Control Boards (SPCBs).',
  },
  {
    name: 'Forest (Conservation) Act',
    year: 1980,
    purpose: 'Checks deforestation and restricts diversion of forest land for non-forest use.',
    keyProvision: 'Requires prior Central Government approval before clearing forest land.',
  },
  {
    name: 'Air (Prevention and Control of Pollution) Act',
    year: 1981,
    purpose: 'Prevents, controls, and abates air pollution across industrial and urban zones.',
    keyProvision: 'Empowers SPCBs to declare air pollution control areas and set stack emission norms.',
  },
  {
    name: 'Environment (Protection) Act',
    year: 1986,
    purpose: 'Umbrella legislation enacted after the 1984 Bhopal Gas Tragedy for overall environmental protection.',
    keyProvision: 'Authorizes Environmental Impact Assessment (EIA) notifications, coastal zone rules, and waste rules.',
  },
  {
    name: 'Biological Diversity Act',
    year: 2002,
    purpose: 'Conserves biological diversity and ensures fair and equitable sharing of benefits.',
    keyProvision: 'Established the National Biodiversity Authority (NBA) and local Biodiversity Management Committees.',
  },
  {
    name: 'National Green Tribunal (NGT) Act',
    year: 2010,
    purpose: 'Provides speedy and specialized judicial disposal of environmental disputes.',
    keyProvision: 'Dedicated green court handling air, water, forest, and biodiversity cases across India.',
  },
];

export const INDIAN_BIODIVERSITY_HIGHLIGHTS = [
  {
    name: 'Western Ghats',
    type: 'Biodiversity Hotspot',
    state: 'Maharashtra, Goa, Karnataka, Kerala, Tamil Nadu',
    notableSpecies: 'Lion-tailed macaque, Malabar civet, Nilgiri tahr',
  },
  {
    name: 'Sundarbans National Park',
    type: 'Mangrove Biosphere Reserve',
    state: 'West Bengal',
    notableSpecies: 'Royal Bengal Tiger, estuarine crocodile, Sundari mangrove trees',
  },
  {
    name: 'Kaziranga National Park',
    type: 'Floodplain Grassland Reserve',
    state: 'Assam',
    notableSpecies: 'Indian one-horned rhinoceros, wild water buffalo, swamp deer',
  },
  {
    name: 'Jim Corbett National Park',
    type: 'First National Park in India (1936)',
    state: 'Uttarakhand',
    notableSpecies: 'Bengal tiger, Asian elephant, gharial along Ramganga river',
  },
  {
    name: 'Gulf of Mannar Marine Reserve',
    type: 'Marine Biosphere Reserve',
    state: 'Tamil Nadu',
    notableSpecies: 'Dugong (sea cow), coral reefs, sea turtles, seagrasses',
  },
];

export const INDIAN_RIVER_EXAMPLES = [
  {
    river: 'Ganga',
    basin: 'Northern Plains',
    issues: 'Municipal sewage, industrial tannery/textile effluents, agricultural runoff, flow diversion.',
    initiative: 'Namami Gange Programme (sewage treatment plants, riverfront ghats, afforestation).',
  },
  {
    river: 'Yamuna',
    basin: 'Delhi–Agra Stretch',
    issues: 'High organic BOD load, untreated drains, ammonia spikes, low lean-season dilution flow.',
    initiative: 'Interceptor sewer projects and wetland restoration along floodplains.',
  },
  {
    river: 'Godavari & Cauvery',
    basin: 'Peninsular India',
    issues: 'Seasonal rainfall dependence, irrigation abstraction, sand mining.',
    initiative: 'Watershed conservation, drip irrigation, and check-dam recharge.',
  },
];
