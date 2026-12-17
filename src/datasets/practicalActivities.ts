import type { PracticalActivity } from '../types';

export const PRACTICAL_ACTIVITIES: PracticalActivity[] = [
  {
    id: 'act-water-consumption',
    number: 1,
    title: 'Calculate Household Water Consumption',
    objective: 'Measure and analyze daily per-capita domestic water usage across household activities and identify practical conservation opportunities.',
    requiredMaterials: [
      'Measuring bucket (known volume, e.g., 10 L or 15 L)',
      'Stopwatch or mobile timer',
      'Household water meter (if installed)',
      'Notebook / EcoSphere observation sheet',
    ],
    theory:
      'Domestic freshwater consumption varies widely by fixture efficiency and habits. In urban India, the Central Public Health and Environmental Engineering Organisation (CPHEEO) benchmark for piped water supply with sewerage is typically around 135 litres per capita per day (LPCD). Measuring flow rates (Q = Volume / Time) reveals hidden losses from leaking taps and inefficient flushes.',
    procedure: [
      'Measure the flow rate of kitchen and bathroom taps by timing how many seconds it takes to fill a 10 L bucket.',
      'Record the duration or number of uses per day for bathing, toilet flushing, clothes washing, dishwashing, drinking/cooking, and cleaning.',
      'Multiply each activity’s flow rate or unit volume by daily frequency across all household members.',
      'Divide total daily household consumption by the number of family members to obtain LPCD.',
      'Identify the top two water-intensive activities and propose aerators, dual-flush retrofits, or reuse of RO reject water.',
    ],
    observationColumns: ['Activity', 'Flow / Unit Volume', 'Daily Uses / Duration', 'Total (L/day)', 'Conservation Option'],
    sampleObservationRows: [
      ['Bathing (bucket vs shower)', '15 L / bucket', '4 persons × 1.5 buckets', '90', 'Use 1-bucket cap or low-flow head'],
      ['Toilet flushing', '10 L / flush', '4 persons × 4 flushes', '160', 'Dual-flush (3/6 L) cistern'],
      ['Clothes washing', '70 L / cycle', '1 cycle / day', '70', 'Full loads only; reuse rinse water'],
      ['Kitchen & dishwashing', '8 L / min', '12 min / day', '96', 'Install tap aerator (saves ~40%)'],
      ['Drinking, cooking & mopping', '25 L / day', 'Fixed daily estimate', '25', 'Reuse RO reject water for mopping'],
    ],
    expectedResults:
      'Total sample household usage = 441 L/day for 4 members (110.25 LPCD). Implementing aerators and dual-flush fixtures can reduce consumption by 25–35%.',
    conclusion:
      'Simple behavioural adjustments and low-cost plumbing retrofits substantially lower per-capita freshwater demand without reducing hygiene.',
    vivaQuestions: [
      { question: 'What is LPCD and why is it used in water planning?', answer: 'LPCD stands for Litres Per Capita Per Day; it normalizes total water demand by population size for municipal supply design.' },
      { question: 'How much water can a dripping tap (1 drop/sec) waste in a month?', answer: 'Roughly 400–600 litres per month depending on drop size (~0.05 mL/drop at higher drip rates even more).' },
      { question: 'Name two household uses suitable for greywater or RO reject water.', answer: 'Floor mopping, toilet flushing, and watering ornamental non-edible garden plants.' },
    ],
    environmentalSignificance:
      'Reducing domestic water demand eases groundwater extraction, lowers municipal pumping electricity, and decreases sewage treatment volume.',
  },
  {
    id: 'act-carbon-footprint',
    number: 2,
    title: 'Calculate Personal Carbon Footprint',
    objective: 'Estimate monthly and annual CO₂-equivalent emissions from personal electricity, transport, diet, and waste habits using emission factors.',
    requiredMaterials: [
      'Last 3 monthly electricity bills (kWh units)',
      'Weekly travel distance log by transport mode (km)',
      'Dietary pattern & waste log',
      'EcoSphere Carbon Footprint Calculator (Module 5)',
    ],
    theory:
      'A carbon footprint measures total greenhouse gas emissions caused directly and indirectly by an individual, expressed in kilograms or tonnes of CO₂ equivalent (kg CO₂e). Emission = Activity Data × Emission Factor. Because grid electricity in many regions still relies partly on coal, saving 1 kWh cuts roughly 0.7–0.8 kg CO₂e (illustrative grid factor).',
    procedure: [
      'Read total kWh consumed from your household electricity bill and divide by the number of residents.',
      'Estimate weekly kilometres travelled by two-wheeler, car, bus, metro/train, and walking/cycling.',
      'Record dietary profile (plant-rich, mixed, high meat) and monthly LPG cylinder usage.',
      'Compute emissions for each category using standard illustrative emission factors.',
      'Rank categories from highest to lowest and design a 90-day personal reduction target.',
    ],
    observationColumns: ['Emission Category', 'Monthly Activity Data', 'Illustrative Factor', 'Monthly CO₂e (kg)', 'Target Action'],
    sampleObservationRows: [
      ['Personal share of electricity', '95 kWh/month', '0.75 kg CO₂e/kWh', '71.3', 'LEDs + 26 °C AC setpoint'],
      ['Commute (petrol scooter)', '240 km/month', '0.06 kg CO₂e/km', '14.4', 'Shift 50% trips to metro/bus'],
      ['Cooking LPG share', '3.5 kg LPG/month', '3.0 kg CO₂e/kg', '10.5', 'Pressure cooking & lid use'],
      ['Food & lifestyle estimate', 'Balanced mixed diet', 'Illustrative 75 kg/mo', '75.0', 'Cut food waste & local seasonal food'],
    ],
    expectedResults:
      'Illustrative monthly total ≈ 171.2 kg CO₂e (~2.05 tonnes CO₂e/year). Electricity and diet are typically the largest levers for urban students.',
    conclusion:
      'Quantifying personal emissions identifies high-impact lifestyle changes rather than symbolic low-impact actions.',
    vivaQuestions: [
      { question: 'Why is carbon footprint expressed as CO₂e instead of pure CO₂?', answer: 'Because methane (CH₄) and nitrous oxide (N₂O) have higher Global Warming Potentials, so CO₂e converts all GHGs to a common warming scale.' },
      { question: 'What is the difference between Scope 1 and Scope 2 personal emissions?', answer: 'Scope 1 covers direct fuel burning (scooter petrol, LPG); Scope 2 covers indirect emissions from purchased grid electricity.' },
    ],
    environmentalSignificance:
      'Collective reductions in household energy and transport emissions directly support SDG 13 (Climate Action) and India’s Mission LiFE.',
  },
  {
    id: 'act-waste-audit',
    number: 3,
    title: 'Conduct a Waste Audit',
    objective: 'Categorize, weigh, and analyze solid waste generated by a household or classroom over 3 days to improve segregation and diversion.',
    requiredMaterials: [
      'Reusable gloves and face mask',
      'Digital spring or kitchen weighing scale',
      '4 labelled collection bins/sheets (Wet/Organic, Dry Recyclable, Hazardous/E-waste, Reject)',
      'Data recording sheet',
    ],
    theory:
      'Solid waste audits follow a mass-balance approach to understand composition before planning composting or recycling infrastructure. In India, municipal solid waste commonly contains 45–55% biodegradable organic matter that loses recyclability when mixed with plastics and hazardous items.',
    procedure: [
      'Collect all waste generated over 3 consecutive days without altering normal habits.',
      'Wearing gloves, sort the waste onto labelled sheets into Organic, Paper/Cardboard, Plastics, Metal/Glass, E-waste/Hazardous, and Inert Reject.',
      'Weigh each category separately and record mass in grams or kilograms.',
      'Calculate percentage share of each category: (Category Mass / Total Mass) × 100.',
      'Determine the diversion potential (Organic + Recyclable %) that need not go to a landfill.',
    ],
    observationColumns: ['Waste Category', 'Day 1 (g)', 'Day 2 (g)', 'Day 3 (g)', 'Share (%)'],
    sampleObservationRows: [
      ['Kitchen & food scraps (Wet)', '650', '580', '710', '52.4%'],
      ['Paper & cardboard (Dry)', '220', '190', '250', '17.8%'],
      ['Clean plastics & PET (Dry)', '140', '160', '130', '11.6%'],
      ['Glass & metal tins (Dry)', '110', '90', '120', '8.6%'],
      ['Sanitary / mixed reject', '120', '110', '120', '9.5%'],
    ],
    expectedResults:
      'Over 90% of audited waste is either compostable (52.4%) or recyclable (38.0%) when kept uncontaminated by source segregation.',
    conclusion:
      'Source segregation transforms "garbage" into compost feedstock and industrial secondary raw materials, reducing landfill methane.',
    vivaQuestions: [
      { question: 'Why does mixing wet kitchen waste with paper ruin recycling?', answer: 'Moisture and grease contaminate paper fibres, making pulping uneconomical or impossible.' },
      { question: 'What is the colour code for dry vs wet waste bins in many Indian cities?', answer: 'Green for wet/biodegradable waste and Blue for dry/recyclable waste (with Red/Black for domestic hazardous waste).' },
    ],
    environmentalSignificance:
      'Diverting organics from landfills prevents anaerobic methane emissions and leachate groundwater contamination.',
  },
  {
    id: 'act-renewable-applications',
    number: 4,
    title: 'Identify Renewable Energy Applications',
    objective: 'Survey real-world renewable energy installations in your locality or campus and evaluate their power rating, placement, and maintenance needs.',
    requiredMaterials: [
      'Field notebook and camera/sketchpad',
      'Compass (or phone compass) for panel orientation check',
      'Facility specification sheet or nameplate data',
    ],
    theory:
      'Renewable technologies convert naturally replenished energy flows—solar irradiance, wind kinetic energy, flowing water, or biomass—into electricity or heat. In the Northern Hemisphere (including India), fixed solar PV panels face true South tilted roughly equal to local latitude to maximize annual solar capture.',
    procedure: [
      'Inspect at least three local applications (e.g., rooftop solar PV, solar water heater, solar street lamp, biogas digester, or micro-wind/hydro unit).',
      'Record nameplate capacity (kW or litres/day), orientation/tilt, and shading conditions.',
      'Estimate daily energy output using local peak sun hours (typically 4.5–5.5 kWh/m²/day in much of India).',
      'Note maintenance observations (dust accumulation on glass, battery health, inverter status).',
      'Compare CO₂ avoided against an equivalent coal-grid supply.',
    ],
    observationColumns: ['Installation', 'Rated Capacity', 'Orientation / Site Note', 'Est. Daily Output', 'Observed Maintenance Need'],
    sampleObservationRows: [
      ['Campus Rooftop Solar PV', '10 kWp', 'South-facing, 20° tilt, unshaded', '~42 kWh/day', 'Bi-weekly dust cleaning'],
      ['Hostel Solar Water Heater', '500 LPD', 'Evacuated tube collector, South', '~25 kWh thermal eq.', 'Check hard-water scaling'],
      ['Solar LED Street Lights', '40 W panel each', 'Along perimeter walkway', '~0.18 kWh/night', 'Battery check every 3 years'],
    ],
    expectedResults:
      'A clean, unshaded 10 kWp campus rooftop system can offset ~12,000–15,000 kWh annually, avoiding ~9–11 tonnes CO₂e/year.',
    conclusion:
      'Site orientation, shading avoidance, and regular dust cleaning strongly influence real-world renewable performance.',
    vivaQuestions: [
      { question: 'Why should solar panels in India generally face South?', answer: 'Because India lies in the Northern Hemisphere, the sun tracks across the southern sky for most of the year.' },
      { question: 'What is the role of an inverter in a solar PV system?', answer: 'It converts Direct Current (DC) produced by solar cells into Alternating Current (AC) synchronized with grid voltage and frequency.' },
    ],
    environmentalSignificance:
      'Decentralized solar reduces transmission losses and displaces fossil-fuel peak generation.',
  },
  {
    id: 'act-rwh-model',
    number: 5,
    title: 'Prepare a Rainwater Harvesting Model',
    objective: 'Construct and demonstrate a working tabletop rooftop rainwater harvesting and sand-gravel recharge filter model.',
    requiredMaterials: [
      'Cardboard/acrylic sloped roof model',
      'PVC gutter channel and downpipe tubing',
      'Transparent plastic bottle cut for filtration column',
      'Washed coarse gravel, fine sand, and activated charcoal',
      'First-flush diverter T-joint and collection jar',
    ],
    theory:
      'Rooftop rainwater harvesting (RWH) captures precipitation from impervious roofs and routes it through a first-flush separator (discarding initial roof dust/bird droppings) and a multi-media filter into either a storage sump or a groundwater recharge pit. Harvested volume follows V = A × R × C.',
    procedure: [
      'Assemble a sloped catchment roof with a gutter leading to a vertical downpipe.',
      'Add a first-flush bypass tube with an end cap to trap the first few millilitres of dirty runoff.',
      'Layer the transparent filter bottle from bottom to top: mesh screen, coarse gravel, fine sand, and charcoal.',
      'Pour measured muddy water over the roof to simulate rainfall runoff.',
      'Compare turbidity of raw runoff vs filtered water and calculate theoretical harvest for a 100 m² real roof.',
    ],
    observationColumns: ['Stage', 'Input Volume (mL)', 'Visual Clarity', 'Flow Rate', 'Design Purpose'],
    sampleObservationRows: [
      ['Raw roof runoff', '1000', 'Cloudy with silt', 'Fast', 'Simulates initial monsoon shower'],
      ['After first-flush bypass', '900', 'Slightly turbid', 'Controlled', 'Diverts settled roof dust'],
      ['Post sand-gravel-charcoal filter', '840', 'Clear', 'Steady drip', 'Removes suspended solids & odour'],
    ],
    expectedResults:
      'The model visibly clarifies runoff through mechanical straining and adsorption; a real 100 m² concrete roof (C = 0.85) in 800 mm rainfall yields 68,000 L/year.',
    conclusion:
      'First-flush diversion and layered media filtration are essential before storing or recharging rainwater into aquifers.',
    vivaQuestions: [
      { question: 'What is the runoff coefficient (C) and why is it less than 1?', answer: 'It is the fraction of rainfall that becomes harvestable runoff; evaporation, wetting, and splash losses keep C below 1 (typically 0.8–0.9 for concrete roofs).' },
      { question: 'Why is a first-flush device critical?', answer: 'It prevents accumulated roof dust, leaves, and droppings from clogging filters or contaminating storage tanks.' },
    ],
    environmentalSignificance:
      'Rooftop RWH reverses falling urban water tables, reduces monsoon street flooding, and improves groundwater quality.',
  },
  {
    id: 'act-local-problem',
    number: 6,
    title: 'Analyse Local Environmental Problems',
    objective: 'Investigate a real environmental issue in your neighbourhood or campus using field observations, root-cause analysis, and stakeholder mapping.',
    requiredMaterials: [
      'Site observation checklist',
      'Camera / sketch map',
      'Interview notes from 3–5 local residents or campus staff',
    ],
    theory:
      'Effective environmental management starts with separating symptoms (e.g., overflowing drains or roadside burning) from root causes (e.g., lack of segregated collection frequency or blocked culverts). Using the DPSIR framework (Drivers–Pressures–State–Impact–Response) structures scientific problem-solving.',
    procedure: [
      'Select one visible local issue: open waste burning, stagnant stormwater drain, traffic dust/noise hotspot, or tree-cover loss.',
      'Document location, time-of-day patterns, visible indicators, and affected groups.',
      'Classify causes using the DPSIR framework.',
      'Identify responsible civic bodies (Municipal Corporation, SPCB, Forest Dept.) and citizen roles.',
      'Draft an actionable 3-step mitigation proposal.',
    ],
    observationColumns: ['DPSIR Element', 'Field Finding (Example: Roadside Leaf Burning)', 'Evidence / Metric', 'Recommended Action'],
    sampleObservationRows: [
      ['Driver & Pressure', 'Swept dry leaves burned for quick volume reduction', 'Observed 3 smoke piles/week', 'Provide leaf-composting pits'],
      ['State & Impact', 'Local PM2.5 smoke plume & eye irritation', 'Visible haze within 50 m', 'Enforce municipal burning ban'],
      ['Response', 'Campus garden composting + gardener awareness', 'Zero burning within 30 days', 'Convert leaves to garden mulch'],
    ],
    expectedResults:
      'Structured DPSIR mapping reveals low-cost operational fixes (such as leaf-mulch cages) that eliminate recurring local pollution.',
    conclusion:
      'Local environmental issues often persist due to missing infrastructure or awareness rather than technical impossibility.',
    vivaQuestions: [
      { question: 'What does DPSIR stand for in environmental assessment?', answer: 'Drivers, Pressures, State, Impact, and Response.' },
      { question: 'Why is open burning of dry leaves harmful even though leaves are natural?', answer: 'Smouldering incomplete combustion releases high PM2.5, carbon monoxide, and PAHs while wasting valuable organic carbon.' },
    ],
    environmentalSignificance:
      'Trains students in civic environmental stewardship and evidence-based local governance.',
  },
  {
    id: 'act-biodeg-comparison',
    number: 7,
    title: 'Compare Biodegradable and Non-Biodegradable Materials',
    objective: 'Conduct a 4-week controlled soil-burial experiment comparing decomposition rates of organic and synthetic materials.',
    requiredMaterials: [
      '4 labelled mesh pouches or perforated jars with moist garden soil',
      'Test samples: vegetable peel, unbleached paper strip, cotton cloth piece, LDPE plastic bag strip',
      'Weighing scale & magnifying glass',
    ],
    theory:
      'Microorganisms (bacteria and fungi) secrete extracellular enzymes that break down natural polymers like cellulose, starch, and proteins into CO₂, water, and humus. Synthetic petroleum polymers (polyethylene, polypropylene) have strong C–C backbones that resist microbial enzymatic cleavage, persisting for decades to centuries.',
    procedure: [
      'Weigh each dry sample (~5 g) before starting and record initial appearance.',
      'Bury each sample separately in moist, aerated soil pots kept out of direct scorching sun.',
      'Maintain light soil moisture weekly and inspect samples at Day 7, Day 14, Day 21, and Day 28.',
      'Gently brush off soil, dry briefly, weigh remaining intact mass, and record texture/colour changes.',
      'Plot percentage mass loss over 4 weeks for each material.',
    ],
    observationColumns: ['Material', 'Initial Mass (g)', 'Day 14 Observation', 'Day 28 Mass (g)', 'Degradation (%)'],
    sampleObservationRows: [
      ['Vegetable peel', '10.0', 'Darkened, soft, fragmented', '0.8 (humus traces)', '92%'],
      ['Newspaper strip', '5.0', 'Torn, fungal threads visible', '1.4', '72%'],
      ['100% Cotton cloth', '5.0', 'Frayed & weakened', '3.1', '38%'],
      ['LDPE plastic strip', '5.0', 'Completely unchanged', '5.0', '0%'],
    ],
    expectedResults:
      'Organic food waste and paper degrade rapidly via microbial activity, whereas conventional plastic retains 100% of its mass.',
    conclusion:
      'Material persistence determines waste management strategy: organics belong in composting, whereas non-biodegradable plastics require reduction and closed-loop recycling.',
    vivaQuestions: [
      { question: 'Why is soil moisture and aeration necessary for biodegradation?', answer: 'Aerobic decomposer microbes need moisture for enzymatic reactions and oxygen for cellular respiration.' },
      { question: 'What is the difference between "oxo-degradable" and genuinely compostable bioplastics?', answer: 'Oxo-degradable plastics merely fragment into harmful microplastics, whereas certified compostable plastics mineralize into CO₂, water, and biomass.' },
    ],
    environmentalSignificance:
      'Demonstrates visually why single-use plastics accumulate in soils, rivers, and oceans.',
  },
  {
    id: 'act-campus-plan',
    number: 8,
    title: 'Develop a Campus Sustainability Plan',
    objective: 'Design an integrated 1-year sustainability roadmap covering energy, water, waste, and green cover for your school or college campus.',
    requiredMaterials: [
      'Campus map / building list',
      'Baseline utility data (water, electricity, waste)',
      'EcoSphere SDG Explorer & Calculators',
    ],
    theory:
      'Institutional sustainability planning aligns campus operations with measurable SMART targets (Specific, Measurable, Achievable, Relevant, Time-bound) and frameworks such as India’s Green Campus initiatives and UN SDGs 6, 7, 11, 12, 13, and 15.',
    procedure: [
      'Form a cross-disciplinary student-faculty green audit team.',
      'Establish baseline metrics for electricity (kWh/student), water (LPCD), waste diversion (%), and tree canopy.',
      'Prioritize quick-win interventions (LED retrofits, dual-bins, tap aerators) alongside medium-term projects (rooftop solar, rainwater recharge).',
      'Assign budget estimates, timelines, and student Eco-Club monitoring responsibilities.',
      'Define quarterly verification KPIs.',
    ],
    observationColumns: ['Domain', 'Current Baseline', '1-Year SMART Target', 'Key Intervention', 'Lead Owner'],
    sampleObservationRows: [
      ['Energy', '4,500 kWh/month', 'Reduce grid draw by 25%', 'LED bulbs + 15 kWp rooftop solar', 'Electrical Dept & Eco-Club'],
      ['Water', '12,000 L/day', 'Cut freshwater intake 20%', 'Aerators + 2 RWH recharge pits', 'Campus Maintenance'],
      ['Waste', 'Unsegregated bins', '80% wet waste composted on-site', 'Colour-coded bins + vermicompost pit', 'Student Volunteers'],
      ['Biodiversity', '40% native species', 'Plant 100 native saplings', 'Miyawaki pocket forest & label boards', 'Botany / NSS Unit'],
    ],
    expectedResults:
      'A structured, measurable campus sustainability blueprint with clear accountability and payback estimates.',
    conclusion:
      'Institutional green transitions succeed when technical audits are paired with continuous student monitoring.',
    vivaQuestions: [
      { question: 'Why is a baseline audit needed before setting sustainability targets?', answer: 'Without baseline measurements, you cannot verify whether an intervention actually saved water, energy, or waste.' },
      { question: 'Why prefer native tree species over exotic ornamentals in campus plantations?', answer: 'Native trees support local pollinators and birds, require less irrigation, and resist local pests better.' },
    ],
    environmentalSignificance:
      'Turns educational campuses into living laboratories for climate action and resource stewardship.',
  },
  {
    id: 'act-plastic-free',
    number: 9,
    title: 'Design a Plastic-Free Campus Campaign',
    objective: 'Plan and execute a behavioural and supply-chain campaign to eliminate single-use plastics from campus canteens and events.',
    requiredMaterials: [
      'Canteen disposable inventory checklist',
      'Reusable alternatives cost-comparison sheet',
      'Campaign pledge cards & posters',
    ],
    theory:
      'Single-use plastics (straws, thin carry bags, foam cups, cutlery) provide minutes of convenience but persist for centuries. Behaviour-change campaigns work best when structural alternatives (water refill stations, steel plate deposit systems) accompany awareness messaging.',
    procedure: [
      'Survey campus canteens and stationery shops to list all single-use plastic items distributed weekly.',
      'Calculate weekly and annual count of cups, spoons, bags, and PET bottles.',
      'Identify practical replacements (steel cutlery, leaf/bagasse plates, RO water refill dispensers).',
      'Design a 3-week phased rollout: Awareness Week, Bring-Your-Own-Bottle Week, and Plastic-Free Event Policy.',
      'Measure post-campaign reduction in plastic bin volume.',
    ],
    observationColumns: ['Single-Use Item', 'Baseline Weekly Count', 'Sustainable Alternative', 'Projected Annual Savings'],
    sampleObservationRows: [
      ['Plastic water bottles (500 mL)', '450 / week', 'Filtered water refill stations + BYOB', '~23,400 bottles/year avoided'],
      ['Disposable plastic cups', '800 / week', 'Washable steel tumblers / kulhads', '~41,600 cups/year avoided'],
      ['Plastic straws & spoons', '600 / week', 'Steel spoons; no-straw default', '~31,200 pieces/year avoided'],
    ],
    expectedResults:
      'Eliminating top 3 single-use items avoids over 95,000 plastic pieces annually on a medium-sized campus.',
    conclusion:
      'Upstream elimination (refill + reusables) is far more effective than trying to recycle contaminated single-use plastics.',
    vivaQuestions: [
      { question: 'Why is "Reduce and Reuse" prioritized above "Recycle" in the waste hierarchy?', answer: 'Recycling still consumes energy, water, and collection logistics, whereas avoiding disposables eliminates resource demand altogether.' },
      { question: 'Which single-use plastic items were banned nationwide in India from July 2022?', answer: 'Items including plastic earbuds, balloon sticks, candy/ice-cream sticks, polystyrene thermocol decoration, plates, cups, glasses, cutlery, straws, and thin carry bags.' },
    ],
    environmentalSignificance:
      'Directly curbs urban litter, clogged drains, and microplastic entry into soil and freshwater food chains.',
  },
  {
    id: 'act-awareness-poster',
    number: 10,
    title: 'Prepare an Environmental Awareness Poster',
    objective: 'Communicate a complex environmental concept accurately and persuasively through visual hierarchy, verified facts, and a clear call to action.',
    requiredMaterials: [
      'A2/A3 recycled chart paper or digital vector tool',
      'Verified environmental data from EcoSphere modules',
      'Sketch markers / colour palette (forest green, sky blue, earth tones)',
    ],
    theory:
      'Effective science communication bridges technical knowledge and public behaviour. A strong educational poster follows the 3-second rule (clear headline), 30-second rule (infographic visual + 3 verified facts), and actionable takeaway (specific habit students can adopt today).',
    procedure: [
      'Choose a focused theme (e.g., "Beat Microplastics", "Harvest Every Monsoon Drop", or "Save 1 kWh Every Day").',
      'Verify all numerical claims against credible scientific principles or explicitly label illustrative models.',
      'Sketch layout with 40% visual diagram, 30% concise facts/formulas, and 30% open whitespace.',
      'Include a concrete local Call-to-Action (CTA) tailored to students.',
      'Peer-review the poster for scientific accuracy, contrast, and readability from 3 metres away.',
    ],
    observationColumns: ['Design Criterion', 'Self-Check Question', 'Target Standard', 'Status'],
    sampleObservationRows: [
      ['Scientific Accuracy', 'Are units, definitions, and claims verified?', 'Zero unverified statistics', 'Checked'],
      ['Visual Hierarchy', 'Is the main message readable from 3 metres?', 'Headline >= 36 pt equivalent', 'Checked'],
      ['Actionability', 'Does it state what a student can do today?', 'At least 2 concrete actions', 'Checked'],
    ],
    expectedResults:
      'A high-contrast, scientifically accurate awareness poster suitable for classroom boards, corridors, and Eco-Club exhibitions.',
    conclusion:
      'Combining clear visual diagrams with accurate, actionable steps maximizes student engagement and recall.',
    vivaQuestions: [
      { question: 'Why should environmental posters avoid exaggerated or unverified alarmist numbers?', answer: 'Inaccurate claims erode scientific credibility; verified facts empower lasting, rational environmental action.' },
      { question: 'What makes a Call-to-Action effective in behaviour-change posters?', answer: 'Specificity, low barrier to start, and relevance to the audience’s daily routine.' },
    ],
    environmentalSignificance:
      'Multiplies environmental literacy across classrooms and communities, reinforcing SDG Target 4.7.',
  },
];
