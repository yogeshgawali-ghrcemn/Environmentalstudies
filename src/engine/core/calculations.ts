import { CPCB_AQI_CATEGORIES, type AqiCategory } from '../../datasets/environmentalData';
import { clamp } from './animation';

export interface RainwaterResult {
  volumeLitres: number;
  volumeCubicMeters: number;
  personDaysSupplied: number;
}

/**
 * Computes annual harvestable rainwater volume: V = A * R * C.
 * Since 1 mm rainfall over 1 m^2 = 1 litre, A(m^2) * R(mm) * C directly equals litres.
 */
export function calculateRainwaterHarvest(
  roofAreaM2: number,
  annualRainfallMm: number,
  runoffCoefficient: number,
  lpcdBenchmark = 135,
): RainwaterResult {
  const area = Math.max(0, Number.isFinite(roofAreaM2) ? roofAreaM2 : 0);
  const rain = Math.max(0, Number.isFinite(annualRainfallMm) ? annualRainfallMm : 0);
  const coeff = clamp(runoffCoefficient, 0, 1);
  const volumeLitres = Math.round(area * rain * coeff);
  const volumeCubicMeters = Number((volumeLitres / 1000).toFixed(2));
  const personDaysSupplied = lpcdBenchmark > 0 ? Math.round(volumeLitres / lpcdBenchmark) : 0;
  return { volumeLitres, volumeCubicMeters, personDaysSupplied };
}

/**
 * Lindeman's 10% trophic energy transfer calculation: E_n = E_1 * (0.10)^(n - 1).
 */
export function calculateTrophicEnergy(producerEnergyKJ: number, trophicLevel: number): number {
  const base = Math.max(0, Number.isFinite(producerEnergyKJ) ? producerEnergyKJ : 0);
  const level = Math.max(1, Math.floor(Number.isFinite(trophicLevel) ? trophicLevel : 1));
  return Number((base * Math.pow(0.1, level - 1)).toFixed(4));
}

export interface SolarCalculationResult {
  dailyEnergyKwh: number;
  annualEnergyKwh: number;
  annualCo2AvoidedKg: number;
}

/**
 * Solar PV daily energy output: E = A * H_sun * eta * PR.
 */
export function calculateSolarOutput(
  panelAreaM2: number,
  sunHoursOrIrradianceKwhM2Day: number,
  efficiency: number,
  performanceRatio = 0.78,
  gridEmissionFactorKgPerKwh = 0.75,
): SolarCalculationResult {
  const area = Math.max(0, Number.isFinite(panelAreaM2) ? panelAreaM2 : 0);
  const irr = Math.max(0, Number.isFinite(sunHoursOrIrradianceKwhM2Day) ? sunHoursOrIrradianceKwhM2Day : 0);
  const eta = clamp(efficiency, 0, 1);
  const pr = clamp(performanceRatio, 0, 1);
  const dailyEnergyKwh = Number((area * irr * eta * pr).toFixed(2));
  const annualEnergyKwh = Number((dailyEnergyKwh * 365).toFixed(1));
  const annualCo2AvoidedKg = Number((annualEnergyKwh * Math.max(0, gridEmissionFactorKgPerKwh)).toFixed(1));
  return { dailyEnergyKwh, annualEnergyKwh, annualCo2AvoidedKg };
}

export interface WindCalculationResult {
  sweptAreaM2: number;
  powerWatts: number;
  powerKw: number;
  dailyEnergyKwh: number;
}

/**
 * Wind turbine aerodynamic power: P = 0.5 * rho * pi * r^2 * v^3 * Cp.
 * Cp is clamped to the theoretical Betz limit (16/27 ≈ 0.5926).
 */
export function calculateWindPower(
  bladeRadiusM: number,
  windSpeedMs: number,
  cp = 0.4,
  airDensityKgM3 = 1.225,
  capacityHoursPerDay = 8,
): WindCalculationResult {
  const r = Math.max(0, Number.isFinite(bladeRadiusM) ? bladeRadiusM : 0);
  const v = Math.max(0, Number.isFinite(windSpeedMs) ? windSpeedMs : 0);
  const rho = Math.max(0, Number.isFinite(airDensityKgM3) ? airDensityKgM3 : 1.225);
  const effectiveCp = clamp(cp, 0, 16 / 27);
  const sweptAreaM2 = Number((Math.PI * r * r).toFixed(2));
  const powerWatts = Number((0.5 * rho * sweptAreaM2 * Math.pow(v, 3) * effectiveCp).toFixed(1));
  const powerKw = Number((powerWatts / 1000).toFixed(3));
  const dailyEnergyKwh = Number((powerKw * Math.max(0, capacityHoursPerDay)).toFixed(2));
  return { sweptAreaM2, powerWatts, powerKw, dailyEnergyKwh };
}

export interface ApplianceUsage {
  name: string;
  watts: number;
  quantity: number;
  hoursPerDay: number;
}

export interface HouseholdElectricityResult {
  dailyKwh: number;
  monthlyKwh: number;
  monthlyCo2Kg: number;
  breakdown: { name: string; dailyKwh: number; sharePct: number }[];
}

export function calculateHouseholdKwh(
  appliances: ApplianceUsage[],
  gridFactorKgPerKwh = 0.75,
): HouseholdElectricityResult {
  const items = appliances.map((item) => {
    const w = Math.max(0, item.watts);
    const q = Math.max(0, item.quantity);
    const h = clamp(item.hoursPerDay, 0, 24);
    const dailyKwh = (w * q * h) / 1000;
    return { name: item.name, dailyKwh };
  });
  const totalDaily = items.reduce((sum, i) => sum + i.dailyKwh, 0);
  const dailyKwh = Number(totalDaily.toFixed(2));
  const monthlyKwh = Number((totalDaily * 30).toFixed(1));
  const monthlyCo2Kg = Number((monthlyKwh * Math.max(0, gridFactorKgPerKwh)).toFixed(1));
  const breakdown = items.map((i) => ({
    name: i.name,
    dailyKwh: Number(i.dailyKwh.toFixed(2)),
    sharePct: totalDaily > 0 ? Number(((i.dailyKwh / totalDaily) * 100).toFixed(1)) : 0,
  }));
  return { dailyKwh, monthlyKwh, monthlyCo2Kg, breakdown };
}

export interface CarbonFootprintInputs {
  monthlyElectricityKwh: number;
  carKmPerWeek: number;
  twoWheelerKmPerWeek: number;
  busMetroKmPerWeek: number;
  dietType: 'plant-rich' | 'mixed' | 'high-meat';
  lpgKgPerMonth: number;
  wasteKgPerWeek: number;
}

export interface CarbonFootprintResult {
  annualTonnesCo2e: number;
  monthlyKgCo2e: number;
  breakdownKgPerMonth: {
    electricity: number;
    transport: number;
    diet: number;
    cookingAndWaste: number;
  };
}

/**
 * Illustrative personal carbon footprint estimator using simplified educational emission factors.
 */
export function calculateCarbonFootprint(inputs: CarbonFootprintInputs): CarbonFootprintResult {
  const elec = Math.max(0, inputs.monthlyElectricityKwh) * 0.75; // kg CO2e / kWh (illustrative grid mix)
  const carMonthly = Math.max(0, inputs.carKmPerWeek) * 4.33 * 0.18;
  const motoMonthly = Math.max(0, inputs.twoWheelerKmPerWeek) * 4.33 * 0.06;
  const transitMonthly = Math.max(0, inputs.busMetroKmPerWeek) * 4.33 * 0.035;
  const transport = carMonthly + motoMonthly + transitMonthly;

  const dietMap: Record<CarbonFootprintInputs['dietType'], number> = {
    'plant-rich': 52,
    mixed: 82,
    'high-meat': 135,
  };
  const diet = dietMap[inputs.dietType];
  const lpg = Math.max(0, inputs.lpgKgPerMonth) * 3.0;
  const waste = Math.max(0, inputs.wasteKgPerWeek) * 4.33 * 0.45;
  const cookingAndWaste = lpg + waste;

  const monthlyKgCo2e = Number((elec + transport + diet + cookingAndWaste).toFixed(1));
  const annualTonnesCo2e = Number(((monthlyKgCo2e * 12) / 1000).toFixed(2));

  return {
    annualTonnesCo2e,
    monthlyKgCo2e,
    breakdownKgPerMonth: {
      electricity: Number(elec.toFixed(1)),
      transport: Number(transport.toFixed(1)),
      diet: Number(diet.toFixed(1)),
      cookingAndWaste: Number(cookingAndWaste.toFixed(1)),
    },
  };
}

export function calculateTreeSequestration(
  treesPlanted: number,
  years: number,
  survivalRate = 0.8,
  kgCo2PerTreeYear = 21,
): { survivingTrees: number; totalCo2SequesteredKg: number; totalTonnes: number } {
  const count = Math.max(0, Math.round(treesPlanted));
  const yr = Math.max(0, years);
  const surv = clamp(survivalRate, 0, 1);
  const survivingTrees = Math.round(count * surv);
  const totalCo2SequesteredKg = Number((survivingTrees * yr * Math.max(0, kgCo2PerTreeYear)).toFixed(1));
  const totalTonnes = Number((totalCo2SequesteredKg / 1000).toFixed(2));
  return { survivingTrees, totalCo2SequesteredKg, totalTonnes };
}

export function calculateWasteDiversion(
  compostedKg: number,
  recycledKg: number,
  totalKg: number,
): { divertedKg: number; landfillKg: number; diversionPct: number } {
  const total = Math.max(0, totalKg);
  const comp = Math.max(0, compostedKg);
  const rec = Math.max(0, recycledKg);
  const divertedKg = Math.min(total, comp + rec);
  const landfillKg = Number(Math.max(0, total - divertedKg).toFixed(2));
  const diversionPct = total > 0 ? Number(((divertedKg / total) * 100).toFixed(1)) : 0;
  return { divertedKg: Number(divertedKg.toFixed(2)), landfillKg, diversionPct };
}

export function classifyAqi(aqiValue: number): AqiCategory {
  const val = clamp(Math.round(aqiValue), 0, 500);
  return (
    CPCB_AQI_CATEGORIES.find((cat) => val >= cat.aqiMin && val <= cat.aqiMax) ??
    CPCB_AQI_CATEGORIES[CPCB_AQI_CATEGORIES.length - 1]
  );
}

/**
 * Conceptual box-model estimator linking emission rate, wind speed, and mixing height to illustrative AQI & PM2.5.
 */
export function estimateIllustrativeAirQuality(
  emissionIndex: number,
  windSpeedMs: number,
  mixingHeightM: number,
): { pm25: number; pm10: number; aqi: number; category: AqiCategory } {
  const q = clamp(emissionIndex, 10, 100);
  const u = Math.max(0.6, windSpeedMs);
  const h = Math.max(120, mixingHeightM);
  const dilution = (u / 3.0) * (h / 600);
  const pm25 = Math.round(clamp((q * 2.2) / dilution, 8, 360));
  const pm10 = Math.round(pm25 * 1.65);
  const aqi = Math.round(clamp(pm25 * 1.45, 18, 495));
  return { pm25, pm10, aqi, category: classifyAqi(aqi) };
}

/**
 * Illustrative river dissolved oxygen (DO) and pH response to organic sewage & industrial load.
 */
export function estimateWaterQuality(
  organicSewageLoad: number,
  riverFlowRate: number,
  thermalDischargeC: number,
): { dissolvedOxygenMgL: number; bodMgL: number; ph: number; status: string } {
  const flow = Math.max(10, riverFlowRate);
  const load = clamp(organicSewageLoad, 0, 100);
  const tempPenalty = Math.max(0, thermalDischargeC) * 0.11;
  const bodMgL = Number(((load * 0.45) / (flow / 50)).toFixed(1));
  const dissolvedOxygenMgL = Number(clamp(8.8 - bodMgL * 0.22 - tempPenalty, 0.8, 9.2).toFixed(1));
  const ph = Number(clamp(7.3 - (load / 100) * 0.9, 5.6, 8.6).toFixed(2));
  let status = 'Healthy Aquatic Habitat';
  if (dissolvedOxygenMgL < 2.5) status = 'Critical Hypoxia (Fish Kill Risk)';
  else if (dissolvedOxygenMgL < 5.0) status = 'Stressed / Polluted';
  else if (dissolvedOxygenMgL < 6.5) status = 'Moderately Impacted';
  return { dissolvedOxygenMgL, bodMgL, ph, status };
}
