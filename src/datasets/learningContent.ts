import type { ModuleMetadata } from '../types';

export const MODULES: ModuleMetadata[] = [
  {
    id: 'environmental-basics',
    number: 1,
    title: 'Introduction to Environmental Education',
    shortTitle: 'Env. Basics',
    description: 'Environment components, ecosystem structure, food chains, trophic energy flow, and ecological balance.',
    accentColor: 'forest',
    iconName: 'Sprout',
    estimatedMinutes: 25,
    topics: [
      {
        id: 'env-components',
        moduleId: 'environmental-basics',
        title: 'Environment, Biotic & Abiotic Components',
        subtitle: 'Understanding natural vs human-made systems and ecological balance',
        introduction:
          'Environmental education equips learners with the scientific understanding and values needed to interact responsibly with Earth’s life-support systems.',
        learningObjectives: [
          'Define environment and distinguish between natural and human-made (anthropogenic) environments.',
          'Classify ecosystem factors into biotic (living) and abiotic (non-living) components.',
          'Explain how ecological balance depends on continuous interactions between living organisms and physical conditions.',
        ],
        detailedExplanation: [
          'The word "environment" comes from the French word "environner", meaning to surround. Scientifically, the environment comprises all external physical, chemical, and biological conditions that influence an organism or community.',
          'Biotic components include all living organisms: autotrophs (green plants, algae, and photosynthetic bacteria that capture sunlight), heterotrophs (herbivores, carnivores, omnivores), and saprotrophs/decomposers (fungi and bacteria that recycle nutrients).',
          'Abiotic components comprise non-living physical and chemical factors: solar radiation, temperature, water, atmospheric gases (O₂, CO₂, N₂), soil minerals, pH, and humidity. Changes in even a single abiotic factor—such as dissolved oxygen or temperature—can reshape the entire biological community.',
          'Natural environments (forests, rivers, coral reefs) self-regulate through biogeochemical cycles, whereas human-made environments (cities, croplands, reservoirs, industrial parks) require deliberate engineering and environmental management to avoid pollution and resource exhaustion.',
        ],
        definitions: [
          { term: 'Environmental Education', meaning: 'A structured learning process that builds knowledge, critical thinking, and responsible stewardship toward natural ecosystems.' },
          { term: 'Biotic Factors', meaning: 'All living organisms in an ecosystem, categorized functionally as producers, consumers, and decomposers.' },
          { term: 'Abiotic Factors', meaning: 'Non-living physical and chemical elements such as sunlight, water, temperature, air, and soil nutrients.' },
          { term: 'Ecological Balance', meaning: 'A dynamic state of equilibrium where population sizes, nutrient cycles, and energy flows remain stable over time.' },
        ],
        scientificPrinciples: [
          'Law of Limiting Factors (Liebig’s Law): Growth is constrained by the scarcest essential abiotic resource (e.g., nitrogen, phosphorus, or water).',
          'Matter cycles endlessly through ecosystems (carbon, nitrogen, water cycles), whereas energy flows unidirectionally from sunlight to heat.',
        ],
        realWorldExamples: [
          'A wetland filters sediment (abiotic), nourishes reeds (producers), supports fish and herons (consumers), and decomposes plant litter into fertile mud (decomposers).',
          'Urban heat islands illustrate how replacing vegetation with concrete and asphalt alters local abiotic microclimates.',
        ],
        indianContextExamples: [
          'In the Indo-Gangetic plain, monsoon rainfall (abiotic) drives seasonal crop productivity while river silt replenishes alluvial soil.',
          'Sacred groves (Devarakadu in Karnataka, Orans in Rajasthan) demonstrate traditional Indian community protection of local ecological balance.',
        ],
        environmentalSignificance:
          'Recognizing the interdependence of biotic and abiotic systems prevents short-sighted engineering decisions that disrupt water tables, pollinators, or soil fertility.',
        summaryPoints: [
          'Environment encompasses interacting lithosphere, hydrosphere, atmosphere, and biosphere.',
          'Producers capture solar energy; consumers transfer it; decomposers return nutrients to abiotic pools.',
          'Human activities modify abiotic conditions rapidly, requiring conscious sustainability practices.',
        ],
        formulas: [
          {
            label: 'Photosynthetic Primary Production (Simplified)',
            latex: '6\\text{CO}_2 + 6\\text{H}_2\\text{O} \\xrightarrow{\\text{sunlight, chlorophyll}} \\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\text{O}_2',
            variables: [
              { symbol: 'CO_2', meaning: 'Atmospheric carbon dioxide', unit: 'gas' },
              { symbol: 'C_6H_{12}O_6', meaning: 'Glucose (stored chemical energy)', unit: 'biomass' },
            ],
            note: 'Producers convert solar photons into chemical energy that fuels almost every food web.',
          },
        ],
        keyFacts: [
          'The biosphere extends roughly from deep ocean trenches (~11 km below sea level) up to high mountain altitudes (~9 km).',
          'Decomposers close the nutrient loop—without them, dead organic matter would lock away essential nitrogen and phosphorus.',
        ],
        learningOutcomes: [
          'Students can identify biotic and abiotic interactions in any local habitat.',
          'Students can explain why human-built environments still depend on natural ecosystem services.',
        ],
        interactiveActivityPrompt:
          'Explore the animated Ecosystem Canvas: click on Sunlight, Producers, Herbivores, Carnivores, and Decomposers to inspect their ecological functions.',
        simulationKey: 'ecosystem-basics',
      },
      {
        id: 'food-chains-energy',
        moduleId: 'environmental-basics',
        title: 'Food Chains, Food Webs & Ecological Pyramids',
        subtitle: 'Trophic levels and the 10% energy transfer law',
        introduction:
          'Every organism occupies a feeding position called a trophic level, governing how energy and biomass move through an ecosystem.',
        learningObjectives: [
          'Differentiate between grazing food chains, detritus food chains, and interconnected food webs.',
          'Explain Lindeman’s 10% trophic energy transfer principle.',
          'Interpret ecological pyramids of energy, biomass, and numbers.',
        ],
        detailedExplanation: [
          'A food chain is a linear sequence showing who eats whom: Sunlight → Grass (Producer, T1) → Grasshopper (Primary Consumer, T2) → Frog (Secondary Consumer, T3) → Snake/Hawk (Tertiary Consumer, T4).',
          'In real ecosystems, organisms feed on multiple species, forming a complex network called a food web. Food webs increase ecosystem stability: if one prey species declines, predators can shift temporarily to alternative prey.',
          'According to Raymond Lindeman’s 10% Law (1942), only about 10% of the chemical energy stored at one trophic level is incorporated into biomass at the next trophic level. The remaining ~90% is lost via cellular respiration (heat), movement, and undigested waste.',
          'Because energy decreases sharply at each step, food chains rarely exceed 4 or 5 trophic levels, and the pyramid of energy is always upright.',
        ],
        definitions: [
          { term: 'Trophic Level', meaning: 'A step or feeding position in a food chain (T1 Producers, T2 Herbivores, T3 Primary Carnivores, T4 Top Predators).' },
          { term: 'Food Web', meaning: 'An interlocking network of multiple food chains within an ecological community.' },
          { term: 'Ecological Pyramid', meaning: 'Graphical representation of energy, biomass, or organism count across successive trophic levels.' },
        ],
        scientificPrinciples: [
          'Second Law of Thermodynamics: Every energy transformation loses usable energy as heat, explaining why the energy pyramid is always upright.',
          'Ten Percent Rule: $E_{n+1} \\approx 0.10 \\times E_n$ (illustrative ecological average; actual transfer efficiency ranges roughly 5–20%).',
        ],
        realWorldExamples: [
          'In a terrestrial grassland, thousands of grass blades support dozens of deer, which support only one or two tigers.',
          'In aquatic ecosystems, biomass pyramids can appear inverted temporarily because microscopic phytoplankton reproduce very rapidly.',
        ],
        indianContextExamples: [
          'In Sundarbans mangroves, leaf detritus feeds crabs and prawns (detritus chain), sustaining estuarine fish and the Royal Bengal Tiger.',
          'Removing apex predators such as tigers or wolves triggers herbivore overgrazing and vegetation collapse (trophic cascade).',
        ],
        environmentalSignificance:
          'Understanding energy loss across trophic levels explains why plant-rich diets require far less land and water per calorie than meat-heavy diets, and why top predators require vast protected habitats.',
        summaryPoints: [
          'Energy flows one way; nutrients cycle continuously.',
          'About 90% of energy is lost at each trophic transfer, limiting food chain length.',
          'Biodiverse food webs resist disturbances far better than simplified monocultures.',
        ],
        formulas: [
          {
            label: 'Lindeman 10% Energy Transfer Model',
            latex: 'E_n = E_1 \\times (0.10)^{n-1}',
            variables: [
              { symbol: 'E_1', meaning: 'Energy fixed by producers (T1)', unit: 'kJ or kcal' },
              { symbol: 'n', meaning: 'Trophic level number (1, 2, 3, ...)', unit: 'dimensionless' },
            ],
            note: 'If producers store 10,000 kJ, T2 gets ~1,000 kJ, T3 gets ~100 kJ, and T4 gets ~10 kJ.',
          },
        ],
        keyFacts: [
          'The pyramid of energy can NEVER be inverted in a healthy ecosystem.',
          'Persistent toxins (like DDT or mercury) behave oppositely to energy: they biomagnify upward, reaching highest concentrations in top predators.',
        ],
        learningOutcomes: [
          'Students can compute illustrative energy availability across 4 trophic levels.',
          'Students can explain why top carnivores are always fewer in number than herbivores.',
        ],
        interactiveActivityPrompt:
          'Adjust solar input in the Ecosystem Canvas and watch how energy packets shrink at each trophic level while decomposers return mineral nutrients.',
        simulationKey: 'ecosystem-basics',
      },
    ],
  },
  {
    id: 'natural-resources',
    number: 2,
    title: 'Natural Resources and Conservation',
    shortTitle: 'Resources',
    description: 'Renewable & non-renewable resources, water cycle, rainwater harvesting, groundwater, and forest conservation.',
    accentColor: 'skywater',
    iconName: 'Droplets',
    estimatedMinutes: 30,
    topics: [
      {
        id: 'water-rainwater-groundwater',
        moduleId: 'natural-resources',
        title: 'Water Resources, Rainwater Harvesting & Groundwater',
        subtitle: 'Hydrological cycle, aquifer recharge, and sustainable water budgeting',
        introduction:
          'Although 71% of Earth is covered by water, less than 1% is readily accessible liquid freshwater for human use and terrestrial ecosystems.',
        learningObjectives: [
          'Trace the hydrological cycle: evaporation, transpiration, condensation, precipitation, infiltration, and runoff.',
          'Calculate potential rooftop rainwater harvesting volume from roof area, rainfall, and runoff coefficient.',
          'Analyze how over-extraction causes groundwater table depletion and how watershed check dams reverse it.',
        ],
        detailedExplanation: [
          'Natural resources are classified as renewable (replenished on human timescales if managed sustainably, like solar, wind, forests, and freshwater) and non-renewable (finite geological stocks like coal, petroleum, and metallic ores).',
          'In the water cycle, solar radiation evaporates water from oceans and transpires moisture from plant leaves (evapotranspiration). Rising moist air cools and condenses into clouds, returning as precipitation.',
          'When rain falls on vegetated soil, a large share infiltrates into porous aquifers, sustaining baseflow in rivers during dry months. When cities replace soil with impermeable concrete, stormwater rushes away as flood runoff instead of recharging aquifers.',
          'Rooftop Rainwater Harvesting (RWH) intercepts clean roof rain, diverts the dusty first flush, filters it through sand and gravel, and either stores it in sumps or recharges borewells.',
        ],
        definitions: [
          { term: 'Aquifer', meaning: 'An underground layer of water-bearing permeable rock, sand, or gravel from which groundwater can be extracted.' },
          { term: 'Rainwater Harvesting', meaning: 'Collection, filtration, storage, or subsurface recharge of rainwater from rooftops and catchments.' },
          { term: 'Watershed Management', meaning: 'Integrated conservation of soil, vegetation, and water within a natural drainage basin.' },
        ],
        scientificPrinciples: [
          'Water Balance Equation: $P = Q + ET + \\Delta S$ (Precipitation equals Runoff + Evapotranspiration + Change in Storage).',
          'Sustainable Yield: Groundwater extraction rate must not exceed natural + artificial aquifer recharge rate.',
        ],
        realWorldExamples: [
          'Permeable pavements and urban bioswales reduce flash flooding while recharging city aquifers.',
          'Drip irrigation delivers water directly to crop roots, cutting evaporation losses compared to flood irrigation.',
        ],
        indianContextExamples: [
          'India’s traditional water harvesting structures—johads in Rajasthan, stepwells (baolis) in Gujarat/Delhi, and tanks (eris) in Tamil Nadu—demonstrate centuries-old watershed engineering.',
          'Chennai made rooftop rainwater harvesting mandatory in 2001, measurably stabilizing urban groundwater levels during subsequent monsoons.',
        ],
        environmentalSignificance:
          'Groundwater supplies the majority of India’s irrigation and rural drinking water; conserving aquifers prevents saltwater intrusion and drought distress.',
        summaryPoints: [
          'Freshwater is renewable only when extraction stays below recharge.',
          'Rooftop RWH and watershed check dams convert monsoon runoff into year-round groundwater security.',
          'Soil conservation and forest cover act as natural sponges that slow runoff and prevent topsoil erosion.',
        ],
        formulas: [
          {
            label: 'Rooftop Rainwater Harvesting Potential',
            latex: 'V = A \\times R \\times C',
            variables: [
              { symbol: 'V', meaning: 'Annual harvestable water volume', unit: 'litres (when R in mm, A in m²)' },
              { symbol: 'A', meaning: 'Catchment roof area', unit: 'm²' },
              { symbol: 'R', meaning: 'Annual rainfall depth', unit: 'mm (1 mm over 1 m² = 1 L)' },
              { symbol: 'C', meaning: 'Runoff coefficient (e.g., 0.85 concrete)', unit: 'dimensionless' },
            ],
            note: 'Because 1 mm × 1 m² = 0.001 m³ = 1 litre, multiplying A(m²) × R(mm) × C directly yields litres.',
          },
        ],
        keyFacts: [
          'Concrete roofs typically have a runoff coefficient of 0.80–0.90, while unpaved soil has 0.10–0.30.',
          'Healthy forest soils can absorb several times more rainfall than compacted barren land.',
        ],
        learningOutcomes: [
          'Students can run the Water Cycle, Rainwater Harvesting, and Groundwater Depletion simulations.',
          'Students can size a rainwater tank for a campus building.',
        ],
        interactiveActivityPrompt:
          'Switch between Water Cycle, RWH Calculator, Groundwater Depletion, and Deforestation Impact in the Explore workspace.',
        simulationKey: 'natural-resources',
      },
      {
        id: 'forest-mineral-land-resources',
        moduleId: 'natural-resources',
        title: 'Forest, Soil, Mineral & Energy Resource Conservation',
        subtitle: 'Deforestation impacts, soil erosion, and sustainable utilization',
        introduction:
          'Forests, fertile topsoil, and minerals underpin food security, biodiversity, and industry—yet over-exploitation degrades them faster than nature can regenerate.',
        learningObjectives: [
          'Explain how deforestation accelerates soil erosion, biodiversity loss, and hydrological disruption.',
          'Describe soil conservation practices such as contour ploughing, terracing, and shelterbelts.',
          'Contrast non-renewable mineral/fossil depletion with circular recycling and renewable energy.',
        ],
        detailedExplanation: [
          'Forests regulate local rainfall, anchor soil with root networks, store carbon in woody biomass, and shelter terrestrial biodiversity. Clearing forests for timber, mining, or unplanned expansion exposes topsoil to raindrop impact and wind erosion.',
          'Topsoil takes centuries to form (roughly 1 cm per 100–400 years depending on climate), yet a single heavy monsoon over bare slopes can wash away tonnes of fertile soil into rivers, silting dams and triggering floods.',
          'Mineral resources (iron ore, bauxite, copper, rare earths) are finite non-renewable geological deposits. Open-cast mining leaves overburden dumps and acid mine drainage unless strict land reclamation and metal recycling are enforced.',
        ],
        definitions: [
          { term: 'Deforestation', meaning: 'Permanent conversion of forested land to non-forest uses such as agriculture, mining, or urban infrastructure.' },
          { term: 'Soil Erosion', meaning: 'Detachment and transport of nutrient-rich topsoil by water, wind, or tillage faster than soil formation.' },
          { term: 'Afforestation vs Reforestation', meaning: 'Afforestation plants trees on historically non-forested land; reforestation restores trees on recently cleared forest land.' },
        ],
        scientificPrinciples: [
          'Root-Shear Stabilization: Tree roots bind soil aggregates and increase infiltration capacity, lowering surface runoff velocity.',
          'Conservation Hierarchy: Refuse unnecessary extraction → Reduce material intensity → Reuse/Recycle metals → Reclaim mined land.',
        ],
        realWorldExamples: [
          'Terrace farming on steep Himalayan slopes breaks slope length, slowing water runoff and retaining fertile silt.',
          'Recycling aluminium scrap saves up to ~95% of the electricity required to smelt primary bauxite ore.',
        ],
        indianContextExamples: [
          'The Chipko Movement (1973, Uttarakhand) pioneered community-led forest conservation by villagers hugging trees to halt commercial felling.',
          'Joint Forest Management (JFM) committees across India partner local communities with Forest Departments to protect regenerating forests.',
        ],
        environmentalSignificance:
          'Conserving forests and topsoil preserves watershed stability, rural livelihoods, and terrestrial carbon sinks.',
        summaryPoints: [
          'Deforestation cascades into habitat loss, soil erosion, reduced groundwater recharge, and higher carbon emissions.',
          'Contour bunding, agroforestry, and cover crops protect topsoil.',
          'Recycling minerals extends finite reserves and curbs mining pollution.',
        ],
        formulas: [
          {
            label: 'Illustrative Forest Habitat & Soil Retention Index',
            latex: 'S_{\\text{retention}} \\propto \\text{CanopyCover}\\% \\times (1 - \\text{SlopeFactor})',
            variables: [
              { symbol: 'CanopyCover', meaning: 'Fraction of ground shielded by tree canopy', unit: '%' },
              { symbol: 'SlopeFactor', meaning: 'Steepness susceptibility to runoff', unit: '0–1' },
            ],
          },
        ],
        keyFacts: [
          'India’s National Forest Policy (1988) sets an aspirational goal of 33% of total geographical area under forest and tree cover.',
          'Loss of mangrove forests increases coastal storm-surge vulnerability.',
        ],
        learningOutcomes: [
          'Students can observe biodiversity and soil erosion consequences in the Deforestation simulator.',
          'Students can compare renewable vs non-renewable resource curves.',
        ],
        interactiveActivityPrompt:
          'Use the Deforestation Impact slider in Explore to reduce forest cover from 90% down to 15% and watch biodiversity, soil erosion, and water retention respond.',
        simulationKey: 'natural-resources',
      },
    ],
  },
  {
    id: 'ecosystems-biodiversity',
    number: 3,
    title: 'Ecosystems and Biodiversity',
    shortTitle: 'Biodiversity',
    description: 'Terrestrial & aquatic biomes, genetic/species/ecosystem diversity, invasive species, and trophic dynamics.',
    accentColor: 'forest',
    iconName: 'Trees',
    estimatedMinutes: 28,
    topics: [
      {
        id: 'biomes-biodiversity-conservation',
        moduleId: 'ecosystems-biodiversity',
        title: 'Biomes, Levels of Biodiversity & Conservation',
        subtitle: 'Terrestrial and aquatic ecosystems, threats, and protected areas',
        introduction:
          'Biodiversity—the variety of life at genetic, species, and ecosystem levels—provides pollination, climate regulation, medicine, and ecological resilience.',
        learningObjectives: [
          'Compare major terrestrial (forest, grassland, desert) and aquatic (freshwater, marine) ecosystems.',
          'Distinguish genetic diversity, species diversity, and ecosystem diversity.',
          'Analyze threats (HIPPO: Habitat loss, Invasive species, Pollution, Population pressure, Over-exploitation) and conservation strategies.',
        ],
        detailedExplanation: [
          'Earth hosts diverse biomes shaped by temperature and precipitation: Tropical & Temperate Forests (high canopy biodiversity), Grasslands (savannas and steppes supporting grazers), Deserts (arid adaptations like deep roots and nocturnal habits), Freshwater lakes/rivers, and Marine oceans/coral reefs.',
          'Biodiversity operates at three nested scales: (1) Genetic diversity (variation within a species, like thousands of traditional rice varieties in India, enabling disease resistance), (2) Species diversity (variety of species in a habitat), and (3) Ecosystem diversity (variety of habitats such as mangroves, alpine meadows, and coral reefs).',
          'In-situ conservation protects species inside their natural habitats via National Parks, Wildlife Sanctuaries, and Biosphere Reserves. Ex-situ conservation preserves threatened species outside their habitats via seed banks, botanical gardens, and captive breeding.',
        ],
        definitions: [
          { term: 'Endangered Species', meaning: 'A species facing a very high risk of extinction in the wild in the near future (IUCN Red List).' },
          { term: 'Invasive Alien Species', meaning: 'Non-native species introduced outside their natural range that spread aggressively and displace native flora/fauna (e.g., Lantana camara, Water hyacinth).' },
          { term: 'Keystone Species', meaning: 'A species whose ecological impact is disproportionately large relative to its abundance (e.g., tigers, sea otters, fig trees).' },
        ],
        scientificPrinciples: [
          'Trophic Interaction Balance: Herbivore populations depend on producer biomass, while predators prevent herbivore overgrazing.',
          'Island Biogeography Principle: Fragmenting a large forest into small isolated patches accelerates local species extinctions.',
        ],
        realWorldExamples: [
          'Reintroducing wolves to Yellowstone triggered a trophic cascade that allowed willow and aspen trees along riverbanks to recover.',
          'Coral reefs occupy less than 1% of the ocean floor yet shelter roughly one-quarter of marine fish species.',
        ],
        indianContextExamples: [
          'India is one of the world’s mega-diverse countries, home to four biodiversity hotspots: Himalayas, Western Ghats, Indo-Burma, and Sundaland (Nicobar).',
          'Notable protected areas: Jim Corbett (Uttarakhand), Kaziranga (Assam), Sundarbans (West Bengal), Gir (Gujarat), and Gulf of Mannar Marine Reserve (Tamil Nadu).',
        ],
        environmentalSignificance:
          'Biodiversity acts as nature’s insurance policy: diverse ecosystems recover faster from droughts, pests, and climate fluctuations.',
        summaryPoints: [
          'Habitat fragmentation and invasive species are leading drivers of biodiversity loss.',
          'In-situ protected areas and wildlife corridors maintain viable breeding populations.',
          'Every trophic guild—producers, herbivores, carnivores, decomposers—plays an indispensable stabilizing role.',
        ],
        formulas: [
          {
            label: 'Simplified Coupled Population Step Model (Educational)',
            latex: '\\Delta H = r_H H \\left(1 - \\frac{H}{K_P}\\right) - a H C',
            variables: [
              { symbol: 'H, C', meaning: 'Herbivore and Carnivore population indices', unit: 'organisms' },
              { symbol: 'K_P', meaning: 'Carrying capacity supported by Producers', unit: 'organisms' },
              { symbol: 'a', meaning: 'Predation interaction coefficient', unit: '1/(org·step)' },
            ],
            note: 'Conceptual Lotka–Volterra style model demonstrating ecological feedback loops.',
          },
        ],
        keyFacts: [
          'India’s Project Tiger (launched 1973) uses the tiger as an umbrella species whose protection safeguards entire forest food webs.',
          'Water hyacinth (Eichhornia crassipes), an invasive aquatic weed, clogs lakes and depletes dissolved oxygen.',
        ],
        learningOutcomes: [
          'Students can experiment with producer, herbivore, carnivore, and decomposer levels in the virtual ecosystem simulator.',
          'Students can explain trophic cascades and carrying capacity.',
        ],
        interactiveActivityPrompt:
          'Launch the Virtual Biodiversity & Population Simulator in Explore: change Producer, Herbivore, Carnivore, or Decomposer populations and observe ecosystem oscillations.',
        simulationKey: 'biodiversity-sim',
      },
    ],
  },
  {
    id: 'pollution',
    number: 4,
    title: 'Environmental Pollution',
    shortTitle: 'Pollution',
    description: 'Air, water, soil, noise, thermal, plastic & marine pollution, AQI/PM2.5/DO/pH indicators, and control.',
    accentColor: 'earth',
    iconName: 'Factory',
    estimatedMinutes: 30,
    topics: [
      {
        id: 'air-water-noise-plastic-pollution',
        moduleId: 'pollution',
        title: 'Air, Water, Soil, Noise, Thermal & Plastic Pollution',
        subtitle: 'Pollutant pathways, environmental quality indicators, and prevention',
        introduction:
          'Pollution occurs when energy or substances enter air, water, or soil faster than natural processes can disperse, dilute, or render them harmless.',
        learningObjectives: [
          'Identify major sources and health/ecological impacts of air, water, soil, noise, thermal, and plastic pollution.',
          'Interpret environmental indicators: AQI, PM2.5, PM10, pH, Dissolved Oxygen (DO), BOD, and decibel (dB) noise levels.',
          'Distinguish illustrative simulation outputs from official regulatory monitoring measurements.',
        ],
        detailedExplanation: [
          'Air Pollution involves particulate matter (PM2.5 <= 2.5 µm that penetrates deep into lung alveoli; PM10 <= 10 µm), sulfur dioxide (SO₂), nitrogen oxides (NOₓ), carbon monoxide (CO), and ground-level ozone (O₃). Wind speed and atmospheric mixing height strongly govern pollutant dispersion.',
          'Water Pollution arises from untreated domestic sewage (high BOD, pathogens), industrial effluents (heavy metals, dyes), agricultural fertilizer runoff (nitrates/phosphates causing algal blooms and eutrophication), and thermal discharges from power plants (warm water holds less dissolved oxygen).',
          'Soil and Plastic Pollution stem from pesticide persistence, industrial dumping, and non-biodegradable plastics breaking down into microplastics (< 5 mm) that enter marine and terrestrial food chains.',
          'Noise Pollution (measured on a logarithmic decibel dB scale) above 65–75 dB causes stress, hypertension, and sleep disturbance, while prolonged >85 dB damages auditory hair cells.',
        ],
        definitions: [
          { term: 'PM2.5', meaning: 'Fine inhalable particulate matter with aerodynamic diameter <= 2.5 micrometres.' },
          { term: 'Dissolved Oxygen (DO)', meaning: 'Concentration of oxygen gas dissolved in water (mg/L); healthy fish habitats typically require >= 5–6 mg/L.' },
          { term: 'Eutrophication', meaning: 'Nutrient enrichment (N, P) of water bodies triggering algal blooms whose decay consumes DO, causing fish kills.' },
          { term: 'Thermal Pollution', meaning: 'Sudden rise or drop in natural water temperature due to industrial cooling discharge, lowering DO solubility.' },
        ],
        scientificPrinciples: [
          'DO–BOD Oxygen Sag Principle: When organic sewage enters a river, microbial decomposition consumes DO faster than atmospheric reaeration, creating a downstream oxygen sag.',
          'Logarithmic Decibel Scale: An increase of +10 dB represents roughly a 10-fold increase in sound intensity.',
        ],
        realWorldExamples: [
          'Electrostatic precipitators and bag filters capture fly ash particles from thermal power plant flue stacks.',
          'Constructed wetlands and Sewage Treatment Plants (STPs) reduce BOD before effluent reaches rivers.',
        ],
        indianContextExamples: [
          'India’s CPCB National Air Quality Index (NAQI) categorizes air into 6 bands from Good (0–50) to Severe (401–500).',
          'Winter temperature inversions in North Indian plains trap vehicular, industrial, and crop-residue smoke close to the ground.',
        ],
        environmentalSignificance:
          'Source prevention—cleaner fuels, zero-liquid discharge, acoustic barriers, and plastic bans—is far cheaper and safer than downstream remediation.',
        summaryPoints: [
          'PM2.5, AQI, pH, DO, BOD, and dB(A) quantify ecosystem and human health stress.',
          'Simulation models demonstrate dispersion and oxygen-sag mechanisms conceptually; real assessments require calibrated sensors.',
          'Preventing pollution at source protects both public health and aquatic/terrestrial biodiversity.',
        ],
        formulas: [
          {
            label: 'Simplified Box-Model Air Concentration (Illustrative)',
            latex: 'C \\propto \\frac{Q}{u \\cdot H}',
            variables: [
              { symbol: 'C', meaning: 'Modelled ground-level pollutant concentration', unit: 'µg/m³' },
              { symbol: 'Q', meaning: 'Emission rate from traffic/industry', unit: 'µg/(m²·s)' },
              { symbol: 'u', meaning: 'Wind speed', unit: 'm/s' },
              { symbol: 'H', meaning: 'Atmospheric mixing height', unit: 'm' },
            ],
            note: 'Low wind (u) and shallow winter inversion (H) cause sharp pollution buildup.',
          },
        ],
        keyFacts: [
          'pH is logarithmic: water at pH 5 is ten times more acidic than water at pH 6.',
          'Warm water holds less dissolved oxygen than cold water, worsening thermal pollution effects in summer.',
        ],
        learningOutcomes: [
          'Students can run Air Dispersion, Water DO Sag, Noise dB, and Plastic Accumulation visualizations.',
          'Students can diagnose pollution sources in the interactive Source Identification challenge.',
        ],
        interactiveActivityPrompt:
          'Explore the 5 interactive pollution labs in Explore: test wind speed on AQI, sewage load on Dissolved Oxygen, traffic dB levels, plastic river accumulation, and identify hidden pollution sources.',
        simulationKey: 'pollution-lab',
      },
    ],
  },
  {
    id: 'climate-change',
    number: 5,
    title: 'Climate Change and Global Warming',
    shortTitle: 'Climate Change',
    description: 'Greenhouse effect, radiative balance, GHGs, sea-level rise, carbon footprint, and sequestration.',
    accentColor: 'skywater',
    iconName: 'ThermometerSun',
    estimatedMinutes: 30,
    topics: [
      {
        id: 'greenhouse-effect-carbon-footprint',
        moduleId: 'climate-change',
        title: 'Greenhouse Effect, Global Warming & Carbon Footprint',
        subtitle: 'Radiative energy balance, climate adaptation/mitigation, and sequestration',
        introduction:
          'While weather describes short-term atmospheric conditions over hours or days, climate describes long-term statistical weather patterns over 30+ years.',
        learningObjectives: [
          'Explain the natural vs enhanced greenhouse effect using incoming shortwave solar radiation and outgoing longwave infrared radiation.',
          'Compare major greenhouse gases (CO₂, CH₄, N₂O) and their sources.',
          'Calculate personal carbon footprints and explore tree carbon sequestration and sea-level rise dynamics.',
        ],
        detailedExplanation: [
          'Earth receives shortwave visible and ultraviolet energy from the Sun. Roughly 30% (planetary albedo) is reflected back to space by clouds, ice, and bright surfaces; the rest warms Earth’s surface.',
          'The warm surface emits longwave infrared (thermal) radiation upward. Greenhouse gases (water vapour, CO₂, CH₄, N₂O) allow incoming sunlight through but absorb and re-emit outgoing infrared radiation in all directions—keeping Earth’s average surface temperature near +15 °C instead of a frozen -18 °C.',
          'Burning coal, oil, and natural gas, combined with deforestation and livestock/landfill methane, increases atmospheric GHG concentrations, trapping extra heat (enhanced greenhouse effect) and driving global warming, glacier melt, thermal ocean expansion, sea-level rise, and more intense heatwaves and extreme rainfall.',
          'Mitigation reduces emissions (renewables, EVs, afforestation carbon sinks), while Adaptation prepares communities for unavoidable climate impacts (heat action plans, drought-tolerant crops, coastal mangroves).',
        ],
        definitions: [
          { term: 'Greenhouse Effect', meaning: 'Radiative trapping of outgoing infrared heat by atmospheric trace gases, warming the lower atmosphere.' },
          { term: 'Carbon Footprint', meaning: 'Total direct and indirect GHG emissions caused by an activity, product, or person, measured in kg or tonnes CO₂e.' },
          { term: 'Carbon Sequestration', meaning: 'Long-term capture and storage of atmospheric CO₂ in forests, soils, oceans, or geological reservoirs.' },
        ],
        scientificPrinciples: [
          'Planetary Energy Balance: Equilibrium temperature occurs when absorbed solar energy equals outgoing infrared energy emitted to space.',
          'Ice–Albedo Feedback: Melting glaciers expose darker ocean or rock, absorbing more sunlight and amplifying warming.',
        ],
        realWorldExamples: [
          'Restoring coastal mangroves both sequesters "blue carbon" and buffers storm surges from sea-level rise.',
          'Shifting urban commutes from solo petrol cars to electric metro rail sharply lowers per-passenger CO₂e.',
        ],
        indianContextExamples: [
          'Himalayan glacier retreat threatens long-term dry-season reliability of rivers such as the Ganga and Indus.',
          'Ahmedabad’s Heat Action Plan (early warnings, cool roofs, shaded shelters) is a widely studied climate adaptation model.',
        ],
        environmentalSignificance:
          'Simplified EcoSphere models illustrate core energy-balance physics conceptually; rigorous climate projections rely on full coupled Atmosphere–Ocean General Circulation Models (GCMs).',
        summaryPoints: [
          'The natural greenhouse effect makes Earth habitable; human GHG emissions amplify it.',
          'Mitigation cuts emissions; adaptation reduces climate vulnerability.',
          'Every saved kWh and planted/protected native tree contributes to climate stability.',
        ],
        formulas: [
          {
            label: 'Conceptual Radiative Energy Balance',
            latex: 'E_{\\text{in}} = \\frac{S_0 (1 - \\alpha)}{4}, \\quad \\Delta F \\approx 5.35 \\ln\\left(\\frac{C}{C_0}\\right)\\;\\text{W/m}^2',
            variables: [
              { symbol: 'S_0', meaning: 'Solar constant (~1361 W/m²)', unit: 'W/m²' },
              { symbol: '\\alpha', meaning: 'Planetary albedo (~0.30)', unit: 'fraction' },
              { symbol: 'C, C_0', meaning: 'Current vs reference CO₂ concentration', unit: 'ppm' },
            ],
            note: 'Simplified logarithmic radiative forcing formula (illustrative educational model, not a full GCM).',
          },
        ],
        keyFacts: [
          'Methane (CH₄) remains in the atmosphere for a shorter time than CO₂ (~12 years) but traps far more heat per kilogram over a 100-year horizon.',
          'Sea-level rise comes from both thermal expansion of warming ocean water and melting land ice (glaciers and ice sheets).',
        ],
        learningOutcomes: [
          'Students can run the animated Greenhouse Effect radiation model and vary GHG concentration.',
          'Students can compute personal carbon footprints and estimate tree sequestration.',
        ],
        interactiveActivityPrompt:
          'Explore the Climate Lab: animate solar vs infrared photons in the Greenhouse Canvas, inspect illustrative warming trends, and test lifestyle changes in the Carbon Footprint & Tree Sequestration calculators.',
        simulationKey: 'climate-lab',
      },
    ],
  },
  {
    id: 'renewable-energy',
    number: 6,
    title: 'Renewable Energy and Sustainable Technologies',
    shortTitle: 'Clean Energy',
    description: 'Solar, wind, hydro, biomass, geothermal, tidal power, EVs, smart grids, and energy math.',
    accentColor: 'leaf',
    iconName: 'Sun',
    estimatedMinutes: 30,
    topics: [
      {
        id: 'solar-wind-clean-tech',
        moduleId: 'renewable-energy',
        title: 'Renewable Energy Systems & Clean Engineering',
        subtitle: 'Solar PV, wind power physics, household audits, and smart grids',
        introduction:
          'Transitioning from fossil fuels to renewable energy and high-efficiency engineering is the cornerstone of global decarbonization.',
        learningObjectives: [
          'Explain operating principles of solar PV, wind turbines, hydro, biomass, geothermal, and tidal energy.',
          'Compute solar electricity generation and wind turbine power using physical formulas with units.',
          'Evaluate energy conservation through LED lighting, star-rated appliances, EVs, green buildings, and smart grids.',
        ],
        detailedExplanation: [
          'Solar Photovoltaic (PV) cells use semiconductor p-n junctions (typically silicon) to convert photons directly into DC electricity via the photovoltaic effect. Concentrated Solar Power (CSP) focuses sunlight with mirrors to drive steam turbines.',
          'Wind Turbines capture kinetic energy from moving air. Available wind power scales with swept area ($A = \\pi r^2$) and the CUBE of wind speed ($v^3$)—meaning doubling wind speed increases theoretical power eightfold! Betz’s Law establishes a theoretical maximum aerodynamic capture efficiency ($C_p$) of 59.3% (16/27).',
          'Hydroelectric plants convert gravitational potential energy of elevated water ($P = \\rho g Q H \\eta$), Biomass converts agricultural/organic residues via combustion or anaerobic biogas digestion, Geothermal taps Earth’s internal heat, and Tidal harnesses predictable ocean tides.',
          'Energy conservation ("the cleanest kWh is the one never used") combines green building passive cooling, BLDC fans, LED lights, Electric Vehicles (EVs), and bidirectional Smart Grids that balance variable solar/wind supply with battery storage.',
        ],
        definitions: [
          { term: 'Photovoltaic Effect', meaning: 'Generation of electric voltage and current in a semiconductor material when exposed to light.' },
          { term: 'Betz Limit', meaning: 'Theoretical maximum fraction (16/27 ≈ 59.3%) of kinetic energy any open wind rotor can extract from wind.' },
          { term: 'Smart Grid', meaning: 'Digitalized electricity network using sensors, smart meters, and storage to balance distributed renewable power.' },
        ],
        scientificPrinciples: [
          'Solar Power Output: $E = A \\times G_{\\text{day}} \\times \\eta \\times PR$ (kWh/day).',
          'Wind Power Law: $P = \\frac{1}{2} \\rho A v^3 C_p$ (Watts).',
        ],
        realWorldExamples: [
          'Replacing five 60 W incandescent bulbs with 9 W LEDs running 5 hours/day saves 1.275 kWh every day.',
          'Regenerative braking in electric trains and EVs recovers kinetic energy back into batteries during deceleration.',
        ],
        indianContextExamples: [
          'Bhadla Solar Park (Rajasthan) and Pavagada Solar Park (Karnataka) are among the world’s largest utility-scale solar parks.',
          'Muppandal Wind Farm (Tamil Nadu) and offshore/coastal wind corridors in Gujarat supply major clean electricity.',
        ],
        environmentalSignificance:
          'Clean energy eliminates sulfur/particulate stack emissions and drastically cuts lifecycle water consumption compared to coal cooling towers.',
        summaryPoints: [
          'Wind power scales with $v^3$, making site wind-speed assessment critical.',
          'Solar PV output depends on area, irradiance, cell efficiency, and performance ratio (dust/temperature losses).',
          'Efficiency + Smart Grids + Renewables together form a reliable low-carbon power system.',
        ],
        formulas: [
          {
            label: 'Solar PV Daily Energy Output',
            latex: 'E_{\\text{solar}} = A \\times H_{\\text{sun}} \\times \\eta \\times PR',
            variables: [
              { symbol: 'A', meaning: 'Panel array area', unit: 'm²' },
              { symbol: 'H_{sun}', meaning: 'Daily solar irradiation', unit: 'kWh/(m²·day)' },
              { symbol: '\\eta', meaning: 'Module conversion efficiency (e.g., 0.18–0.21)', unit: 'fraction' },
              { symbol: 'PR', meaning: 'Performance ratio (inverter/temp losses ~0.78)', unit: 'fraction' },
            ],
          },
          {
            label: 'Wind Turbine Aerodynamic Power',
            latex: 'P_{\\text{wind}} = \\frac{1}{2} \\rho \\pi r^2 v^3 C_p',
            variables: [
              { symbol: '\\rho', meaning: 'Air density (~1.225)', unit: 'kg/m³' },
              { symbol: 'r', meaning: 'Rotor blade radius', unit: 'm' },
              { symbol: 'v', meaning: 'Wind velocity', unit: 'm/s' },
              { symbol: 'C_p', meaning: 'Power coefficient (<= 0.593 Betz limit)', unit: 'fraction' },
            ],
          },
        ],
        keyFacts: [
          '1 unit on an electricity bill equals 1 kilowatt-hour (1 kWh = 3.6 megajoules).',
          'BEE Star Ratings in India help consumers choose high-efficiency refrigerators, ACs, and ceiling fans.',
        ],
        learningOutcomes: [
          'Students can solve solar and wind generation problems step-by-step.',
          'Students can audit household appliances and simulate smart-home savings.',
        ],
        interactiveActivityPrompt:
          'Open Explore to test the Solar PV Calculator, Wind Turbine Visualizer (watch cubic speed response!), Household kWh Audit, and Smart Home Energy Simulator.',
        simulationKey: 'energy-lab',
      },
      {
        id: 'entc-green-electronics-telecom',
        moduleId: 'renewable-energy',
        title: 'E&TC Engineering: IoT Telemetry, MPPT & Green Telecom Block Diagrams',
        subtitle: 'Animated signal flow, power electronics & sustainable telecom for Diploma E&TC',
        introduction:
          'Electronics and Telecommunication (E&TC) engineering drives modern environmental monitoring, solar power conversion, low-power embedded telemetry, and energy-efficient wireless networks.',
        learningObjectives: [
          'Trace end-to-end signal flow in a solar-powered environmental IoT sensor node (Transducer → Op-Amp/ADC → MCU → RF Transceiver).',
          'Explain DC-DC MPPT impedance matching, SPWM H-Bridge inversion, and LC harmonic filtering in solar inverters.',
          'Analyze how -48 V DC hybrid buses, GaN power amplifiers, and dynamic carrier sleep reduce telecom tower energy consumption.',
        ],
        detailedExplanation: [
          'Environmental monitoring networks rely on E&TC hardware: optical laser PM2.5 sensors, electrochemical gas detectors, and dissolved-oxygen probes generate low-level analog signals that pass through instrumentation op-amps and anti-aliasing filters into an N-bit SAR Analog-to-Digital Converter (ADC).',
          'A low-power microcontroller (such as an ARM Cortex-M or ESP32) processes calibration curves, packs frames over UART/SPI, and wakes an RF transceiver (LoRa Sub-GHz or NB-IoT/4G) briefly before returning to microamp deep-sleep mode.',
          'In renewable power electronics, Maximum Power Point Tracking (MPPT) adjusts a MOSFET DC-DC converter’s duty cycle D so the solar PV panel always operates at peak power (V_mpp × I_mpp), while a Sinusoidal PWM (SPWM) H-Bridge inverter and LC low-pass filter generate clean 230 V, 50 Hz AC.',
          'In Green Telecom Base Stations (BTS), replacing diesel generators with solar-hybrid -48 V DC power buses, high-efficiency GaN Doherty power amplifiers, and night-time carrier sleep slots sharply cuts electricity use and carbon emissions.',
        ],
        definitions: [
          { term: 'ADC Quantization Step (LSB)', meaning: 'Smallest voltage change distinguishable by an N-bit ADC: V_LSB = V_ref / 2^n.' },
          { term: 'MPPT (Maximum Power Point Tracking)', meaning: 'Electronic DC-DC duty-cycle control algorithm that extracts maximum power from PV modules across varying sunlight.' },
          { term: 'SPWM Inverter', meaning: 'Full-bridge switching stage comparing a 50 Hz sine wave with a high-frequency triangle carrier, followed by an LC filter.' },
          { term: 'Green Telecom BTS', meaning: 'Mobile base station powered by solar/hybrid -48 V DC buses with sleep-mode baseband scheduling and efficient RF power amplifiers.' },
        ],
        scientificPrinciples: [
          'Nyquist Sampling Theorem: Sampling rate f_s must exceed twice the highest signal bandwidth (f_s > 2 f_max) to avoid aliasing.',
          'Friis Free-Space Path Loss: Wireless link attenuation rises logarithmically with distance d and carrier frequency f.',
        ],
        realWorldExamples: [
          'LoRaWAN environmental buoy and air-quality nodes run for years on compact solar + LiFePO₄ batteries using <1% transmit duty cycles.',
          'Eddy-current separators use Faraday/Lenz electromagnetic repulsion to recover copper and aluminium from shredded waste PCBs.',
        ],
        indianContextExamples: [
          'CPCB Continuous Ambient Air Quality Monitoring Stations (CAAQMS) across Indian cities stream real-time PM2.5, SO₂, and NOₓ telemetry via cellular links.',
          'TRAI’s Green Telecom framework encourages converting rural Indian mobile towers to solar-hybrid -48 V DC power to eliminate diesel generators.',
        ],
        environmentalSignificance:
          'Diploma E&TC engineers directly enable clean-energy integration, precision pollution sensing, low-power IoT design, and responsible e-waste PCB recovery.',
        summaryPoints: [
          'Click any block in the Explore diagrams to inspect hardware interfaces (4–20 mA, SPI, I²C, UART, PWM, RF).',
          'Higher ADC bit resolution shrinks V_LSB, while longer MCU sleep intervals slash average node current.',
          'MPPT + SPWM + LC filtering bridge DC solar arrays to clean AC grids, and Green Telecom cuts RF tower diesel use.',
        ],
        formulas: [
          {
            label: 'ADC Quantization Step (Resolution)',
            latex: 'V_{\\text{LSB}} = \\frac{V_{\\text{ref}}}{2^n}',
            variables: [
              { symbol: 'V_{ref}', meaning: 'ADC reference voltage (e.g., 3.3 V)', unit: 'V' },
              { symbol: 'n', meaning: 'ADC bit depth (e.g., 10, 12, 16)', unit: 'bits' },
            ],
          },
          {
            label: 'Free-Space Path Loss (RF Telemetry Link)',
            latex: '\\text{FSPL(dB)} = 20\\log_{10}(d_{\\text{km}}) + 20\\log_{10}(f_{\\text{MHz}}) + 32.44',
            variables: [
              { symbol: 'd', meaning: 'Link distance', unit: 'km' },
              { symbol: 'f', meaning: 'Carrier frequency (e.g., 865 MHz LoRa)', unit: 'MHz' },
            ],
          },
        ],
        keyFacts: [
          'Telecom racks traditionally use -48 V DC (positive grounded) to prevent galvanic corrosion of copper underground cables.',
          'An LC low-pass filter after an SPWM H-bridge removes switching harmonics above the 50 Hz mains fundamental.',
        ],
        learningOutcomes: [
          'Students can explain every block of IoT telemetry, Solar MPPT/Inverter, Green BTS, and E-Waste PCB recovery diagrams.',
          'Students can calculate ADC LSB step size and interpret PWM duty cycle and sleep duty-cycle savings.',
        ],
        interactiveActivityPrompt:
          'Explore all 4 animated E&TC Engineering Block Diagrams: click individual hardware blocks and tune ADC bits, PWM duty cycle, and BTS sleep mode.',
        simulationKey: 'entc-diagrams',
      },
    ],
  },
  {
    id: 'waste-management',
    number: 7,
    title: 'Waste Management and Circular Economy',
    shortTitle: 'Waste & Circular',
    description: 'Waste segregation, 3Rs, composting, vermicomposting, e-waste, recycling, and circular design.',
    accentColor: 'earth',
    iconName: 'Recycle',
    estimatedMinutes: 28,
    topics: [
      {
        id: 'waste-segregation-circular-economy',
        moduleId: 'waste-management',
        title: 'Solid Waste Segregation, Composting & Circular Economy',
        subtitle: 'From linear "take-make-dispose" to closed-loop resource recovery',
        introduction:
          'In nature, there is no "waste"—one organism’s output becomes another’s nutrient. Circular economy applies this principle to human products and materials.',
        learningObjectives: [
          'Classify waste into biodegradable (wet), recyclable (dry), domestic hazardous, e-waste, and biomedical categories.',
          'Apply the 3R/5R hierarchy (Refuse, Reduce, Reuse, Repurpose, Recycle) and manage aerobic composting.',
          'Contrast linear landfilling with circular economy loops and safe e-waste recycling.',
        ],
        detailedExplanation: [
          'Solid waste streams must be separated at source: Biodegradable/Wet waste (kitchen peels, garden trimmings), Dry Recyclables (clean paper, cardboard, metal cans, glass, rigid PET/HDPE plastics), Domestic Hazardous Waste (batteries, paint cans, expired medicines, CFL bulbs), Electronic Waste (circuit boards, old phones, cables), and Biomedical Waste (syringes, bandages—requiring specialized incineration/autoclaving).',
          'Aerobic Composting converts wet organic waste into nutrient-rich humus using microbes under balanced Carbon-to-Nitrogen ratios (~25–30:1 browns-to-greens), 45–60% moisture, and regular aeration. Vermicomposting accelerates breakdown using earthworms such as Eisenia fetida.',
          'Electronic waste (e-waste) contains valuable recoverable gold, copper, and palladium alongside toxic lead, mercury, cadmium, and brominated flame retardants; informal open burning poisons soil and workers, so e-waste must go only to authorized recyclers.',
        ],
        definitions: [
          { term: 'Circular Economy', meaning: 'An economic model designed to eliminate waste through durability, repair, reuse, remanufacturing, and recycling.' },
          { term: 'Vermicomposting', meaning: 'Bioconversion of organic kitchen/garden waste into nutrient-rich castings using specialized earthworms.' },
          { term: 'Extended Producer Responsibility (EPR)', meaning: 'Policy holding manufacturers responsible for end-of-life collection and recycling of packaging and electronics.' },
        ],
        scientificPrinciples: [
          'Thermophilic Composting Phase: Aerobic microbial metabolism raises pile temperature to 50–65 °C, sanitizing weed seeds and pathogens.',
          'Anaerobic Landfill Hazard: Buried wet waste without oxygen generates methane (CH₄), a potent greenhouse gas and fire hazard.',
        ],
        realWorldExamples: [
          'Modular repairable laptops (such as Framework designs) extend device lifespan and cut e-waste.',
          'Closed-loop glass bottle deposit-return schemes allow bottles to be washed and refilled dozens of times.',
        ],
        indianContextExamples: [
          'Indore (Madhya Pradesh) achieved top cleanliness rankings through 6-stream source segregation, bio-CNG plants for wet waste, and material recovery facilities.',
          'India’s E-Waste (Management) Rules mandate authorized collection centres and EPR targets for electronics producers.',
        ],
        environmentalSignificance:
          'Source segregation and circular product design shrink landfills, prevent groundwater leachate, and conserve virgin timber, ore, and petroleum.',
        summaryPoints: [
          'Wet, dry, hazardous, e-waste, and biomedical waste must never be mixed.',
          'Composting depends on C:N balance, moisture, and oxygen.',
          'Refusing and repairing beat recycling in energy savings.',
        ],
        formulas: [
          {
            label: 'Waste Diversion Rate',
            latex: '\\text{Diversion Rate (\\%)} = \\frac{M_{\\text{composted}} + M_{\\text{recycled}}}{M_{\\text{total}}} \\times 100',
            variables: [
              { symbol: 'M_{composted}', meaning: 'Mass of organics composted/bio-methanated', unit: 'kg' },
              { symbol: 'M_{recycled}', meaning: 'Mass of dry materials recovered', unit: 'kg' },
              { symbol: 'M_{total}', meaning: 'Total solid waste generated', unit: 'kg' },
            ],
          },
        ],
        keyFacts: [
          'One tonne of recycled office paper saves roughly 17 trees and substantial water and bleaching chemicals.',
          'Never throw lithium-ion batteries into ordinary dry/wet trash—crushing them inside compactor trucks causes fires.',
        ],
        learningOutcomes: [
          'Students can play the Waste Segregation Drag-and-Drop Game and E-Waste Challenge.',
          'Students can tune moisture, aeration, and C:N ratio in the Virtual Composting Simulator.',
        ],
        interactiveActivityPrompt:
          'Switch to Explore for the Interactive Waste Segregation Game, Virtual Composting Lab, Recycling Loop Animation, Waste Calculator, Circular Economy Flow, and E-Waste Challenge.',
        simulationKey: 'waste-lab',
      },
    ],
  },
  {
    id: 'sustainable-development',
    number: 8,
    title: 'Sustainable Development & Environmental Management',
    shortTitle: 'SDGs & Policy',
    description: 'Three pillars of sustainability, all 17 UN SDGs, EIA, and Indian environmental legislation.',
    accentColor: 'forest',
    iconName: 'Globe2',
    estimatedMinutes: 30,
    topics: [
      {
        id: 'pillars-sdgs-indian-laws',
        moduleId: 'sustainable-development',
        title: 'Sustainability Pillars, 17 UN SDGs & Environmental Laws',
        subtitle: 'Balancing environment, economy, and equity with governance frameworks',
        introduction:
          'Defined by the 1987 Brundtland Commission, sustainable development meets the needs of the present without compromising the ability of future generations to meet their own needs.',
        learningObjectives: [
          'Analyze the Three Pillars (Triple Bottom Line): Environmental, Economic, and Social sustainability.',
          'Explore all 17 United Nations Sustainable Development Goals (2030 Agenda) and student action challenges.',
          'Summarize key Indian environmental laws, CPCB/SPCBs, National Green Tribunal (NGT), and Environmental Impact Assessment (EIA).',
        ],
        detailedExplanation: [
          'True sustainability sits at the intersection of three interdependent pillars: Environmental (carrying capacity, biodiversity, clean air/water), Economic (viable livelihoods, resource efficiency, green jobs), and Social (equity, health, education, community voice).',
          'Adopted in 2015 by all UN Member States, the 17 Sustainable Development Goals (SDGs) provide a shared blueprint for 2030—linking poverty eradication (SDG 1), clean water (SDG 6), clean energy (SDG 7), sustainable cities (SDG 11), responsible consumption (SDG 12), climate action (SDG 13), oceans (SDG 14), and land ecosystems (SDG 15).',
          'Environmental Impact Assessment (EIA) is a systematic pre-project study evaluating potential ecological and social consequences of major dams, highways, mines, or factories before approval, incorporating public hearings and mitigation plans.',
        ],
        definitions: [
          { term: 'Sustainable Development', meaning: 'Development that balances ecological integrity, economic prosperity, and social justice across generations.' },
          { term: 'Environmental Impact Assessment (EIA)', meaning: 'Preventive planning tool that predicts environmental impacts of proposed projects and identifies mitigation measures.' },
          { term: 'Polluter Pays Principle', meaning: 'Legal principle requiring polluting entities to bear the cost of preventing damage and restoring ecosystems.' },
        ],
        scientificPrinciples: [
          'Precautionary Principle: Where threats of serious or irreversible environmental damage exist, lack of full scientific certainty shall not be used to postpone cost-effective prevention.',
          'Intergenerational Equity: Each generation holds Earth in trust for future generations.',
        ],
        realWorldExamples: [
          'Curitiba (Brazil) integrated bus rapid transit with floodplain park corridors, solving transit and flood control together.',
          'Circular city procurement requires public buses to transition from diesel to electric fleets.',
        ],
        indianContextExamples: [
          'Key Indian Acts: Wildlife Protection Act (1972), Water Act (1974), Forest Conservation Act (1980), Air Act (1981), Environment Protection Act (1986), Biological Diversity Act (2002), and NGT Act (2010).',
          'Central Pollution Control Board (CPCB) coordinates national air/water monitoring networks and emission standards.',
        ],
        environmentalSignificance:
          'Science shows what is happening to ecosystems; environmental law, EIA, and community participation ensure society acts on that science.',
        summaryPoints: [
          'Environment, economy, and society must align—neglecting any pillar destabilizes the other two.',
          'All 17 UN SDGs are interconnected.',
          'India possesses a strong constitutional and statutory environmental framework supported by CPCB and NGT.',
        ],
        formulas: [
          {
            label: 'IPAT Sustainability Identity',
            latex: 'I = P \\times A \\times T',
            variables: [
              { symbol: 'I', meaning: 'Total environmental impact', unit: 'impact index' },
              { symbol: 'P', meaning: 'Population size', unit: 'people' },
              { symbol: 'A', meaning: 'Affluence (consumption per person)', unit: 'goods/person' },
              { symbol: 'T', meaning: 'Technology factor (impact per unit consumed)', unit: 'impact/good' },
            ],
            note: 'Clean technology (lower T) and mindful consumption (sustainable A) reduce total environmental impact.',
          },
        ],
        keyFacts: [
          'Article 48A and Article 51A(g) of the Indian Constitution explicitly address environmental protection and citizens’ duty to protect forests, lakes, rivers, and wildlife.',
          'The Environment (Protection) Act, 1986 empowers the Central Government to issue binding rules on e-waste, plastics, and coastal zones.',
        ],
        learningOutcomes: [
          'Students can navigate all 17 SDGs in the interactive SDG Explorer.',
          'Students can match Indian environmental laws to their enforcement roles.',
        ],
        interactiveActivityPrompt:
          'Open Explore to inspect all 17 UN SDGs with interactive filters, practical Indian examples, and student challenges, plus the Indian Environmental Law & EIA reference explorer.',
        simulationKey: 'sdg-explorer',
      },
    ],
  },
  {
    id: 'practical-activities',
    number: 9,
    title: 'Practical Environmental Activities',
    shortTitle: 'Lab & Field',
    description: '10 guided hands-on lab & field protocols with interactive observation tables and viva prep.',
    accentColor: 'leaf',
    iconName: 'ClipboardCheck',
    estimatedMinutes: 45,
    topics: [
      {
        id: 'guided-field-activities',
        moduleId: 'practical-activities',
        title: '10 Guided Environmental Practicals & Field Audits',
        subtitle: 'Hands-on water, carbon, waste, solar, rainwater, and campus sustainability labs',
        introduction:
          'Environmental science comes alive when students measure real taps, electricity bills, waste bins, and campus ecosystems systematically.',
        learningObjectives: [
          'Follow standardized scientific protocols (Objective, Materials, Theory, Procedure, Observation Table, Conclusion).',
          'Record and analyze quantitative environmental observations.',
          'Prepare confidently for laboratory viva voce assessments.',
        ],
        detailedExplanation: [
          'This module provides 10 complete curriculum-ready practical activities designed for diploma, undergraduate, and Eco-Club fieldwork.',
          'Each activity includes an interactive observation table where you can inspect sample data or log your own measurements directly in the browser, alongside expandable viva questions and answers.',
        ],
        definitions: [
          { term: 'LPCD', meaning: 'Litres Per Capita Per Day—standard benchmark for domestic water planning.' },
          { term: 'Green Audit', meaning: 'Systematic review of an institution’s water, energy, waste, and biodiversity performance.' },
        ],
        scientificPrinciples: [
          'Reproducibility: Documenting materials, units, and procedures lets other teams verify and compare results.',
          'Mass & Energy Accounting: Measuring inputs and outputs reveals hidden inefficiencies.',
        ],
        realWorldExamples: [
          'Student waste audits at university hostels often reveal that >50% of bin weight is compostable food waste.',
          'Rooftop rainwater filtration models demonstrate first-flush diversion clearly in classroom demonstrations.',
        ],
        indianContextExamples: [
          'NAAC Green Campus audits in Indian colleges evaluate rainwater harvesting, solar rooftops, plastic-free policies, and native plantations.',
        ],
        environmentalSignificance:
          'Practical auditing turns passive textbook learners into problem-solving sustainability practitioners.',
        summaryPoints: [
          'All 10 practical activities include objective, materials, theory, steps, observation table, results, conclusion, viva Q&A, and significance.',
          'Progress on completed activities is saved locally in your browser.',
        ],
        formulas: [
          {
            label: 'Volumetric Flow Rate',
            latex: 'Q = \\frac{V}{t}',
            variables: [
              { symbol: 'Q', meaning: 'Tap or pipe flow rate', unit: 'L/min or L/s' },
              { symbol: 'V', meaning: 'Measured bucket volume', unit: 'litres' },
              { symbol: 't', meaning: 'Time to fill', unit: 'min or s' },
            ],
          },
        ],
        keyFacts: [
          'Always wear protective gloves and masks when conducting physical solid-waste audits.',
          'Record units (L, kg, kWh, g) alongside every number in your observation table.',
        ],
        learningOutcomes: [
          'Students can complete structured lab logs and answer viva questions across all 10 environmental practicals.',
        ],
        interactiveActivityPrompt:
          'Switch to the Explore tab to browse all 10 Practical Activities, edit observation tables, practice viva questions, and mark activities complete.',
        simulationKey: 'practical-workspace',
      },
    ],
  },
  {
    id: 'assessments',
    number: 10,
    title: 'Assessment and Student Learning',
    shortTitle: 'Assessments',
    description: 'MCQs, True/False, Match, Fill-in-the-Blanks, Diagram ID, Problem-Solving, and Final Exam.',
    accentColor: 'skywater',
    iconName: 'GraduationCap',
    estimatedMinutes: 35,
    topics: [
      {
        id: 'comprehensive-assessment-center',
        moduleId: 'assessments',
        title: 'Module Practice Tests & Final Comprehensive Assessment',
        subtitle: 'Multi-format offline question bank with instant feedback and analytics',
        introduction:
          'Self-assessment reinforces conceptual understanding, tests quantitative calculation accuracy, and highlights topics that need review.',
        learningObjectives: [
          'Test mastery across all 9 thematic modules using varied question formats.',
          'Solve numerical environmental problems and interpret ecological diagrams.',
          'Review instant explanations and track module-wise scores locally.',
        ],
        detailedExplanation: [
          'The EcoSphere Assessment Engine runs 100% offline using a curated local question bank.',
          'It includes Multiple-Choice Questions (MCQ), True/False, Match-the-Following, Fill-in-the-Blanks, Diagram Identification, Numerical Problem-Solving, and Scenario-Based Decision Questions.',
          'Select either a focused Module Practice Quiz or the Final Comprehensive Assessment covering the full curriculum.',
        ],
        definitions: [
          { term: 'Formative Assessment', meaning: 'Practice quizzes during learning that provide immediate explanations to close knowledge gaps.' },
          { term: 'Summative Assessment', meaning: 'Comprehensive evaluation measuring overall mastery across all environmental modules.' },
        ],
        scientificPrinciples: [
          'Active Retrieval Practice: Testing yourself with immediate feedback strengthens long-term retention far more than re-reading notes.',
        ],
        realWorldExamples: [
          'Environmental engineering exams combine conceptual law questions with numerical rainwater, energy, and AQI calculations.',
        ],
        indianContextExamples: [
          'Prepared in alignment with AICTE/UGC Ability Enhancement Compulsory Course (AECC) Environmental Studies learning outcomes.',
        ],
        environmentalSignificance:
          'Accurate environmental literacy empowers informed citizenship and technical competence.',
        summaryPoints: [
          '7 interactive question formats available completely offline.',
          'Instant answer checking with scientific explanations.',
          'Local progress dashboard tracks completed modules and best scores.',
        ],
        formulas: [],
        keyFacts: [
          'You can also take a focused 3-question check inside the Evaluate tab of any module, or run the full Final Assessment here.',
        ],
        learningOutcomes: [
          'Students can verify mastery across environmental concepts, formulas, Indian laws, and practical applications.',
        ],
        interactiveActivityPrompt:
          'Open the Explore or Evaluate tab to launch Module Practice Tests or the Final Comprehensive Assessment.',
        simulationKey: 'assessment-center',
      },
    ],
  },
];

export function getModuleById(id: string): ModuleMetadata | undefined {
  return MODULES.find((m) => m.id === id);
}

export function getAllTopics() {
  return MODULES.flatMap((m) => m.topics);
}
