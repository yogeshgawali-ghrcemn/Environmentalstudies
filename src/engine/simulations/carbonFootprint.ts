import {
  calculateCarbonFootprint,
  calculateTreeSequestration,
  type CarbonFootprintInputs,
  type CarbonFootprintResult,
} from '../core/calculations';

export interface CarbonScenarioComparison {
  label: string;
  inputs: CarbonFootprintInputs;
  result: CarbonFootprintResult;
}

export const LIFESTYLE_PRESETS: { label: string; description: string; inputs: CarbonFootprintInputs }[] = [
  {
    label: 'High-Consumption Urban',
    description: 'Frequent AC, daily solo car commute, high-meat diet',
    inputs: {
      monthlyElectricityKwh: 380,
      carKmPerWeek: 160,
      twoWheelerKmPerWeek: 0,
      busMetroKmPerWeek: 10,
      dietType: 'high-meat',
      lpgKgPerMonth: 7,
      wasteKgPerWeek: 7,
    },
  },
  {
    label: 'Average Student Household',
    description: 'Moderate fan/appliance use, scooter + bus commute, mixed diet',
    inputs: {
      monthlyElectricityKwh: 140,
      carKmPerWeek: 20,
      twoWheelerKmPerWeek: 50,
      busMetroKmPerWeek: 45,
      dietType: 'mixed',
      lpgKgPerMonth: 4.5,
      wasteKgPerWeek: 4,
    },
  },
  {
    label: 'Low-Carbon Sustainable',
    description: 'Solar/LED efficiency, metro + cycling, plant-rich diet & composting',
    inputs: {
      monthlyElectricityKwh: 75,
      carKmPerWeek: 0,
      twoWheelerKmPerWeek: 10,
      busMetroKmPerWeek: 70,
      dietType: 'plant-rich',
      lpgKgPerMonth: 3.5,
      wasteKgPerWeek: 1.5,
    },
  },
];

export function compareLifestyleFootprints(): CarbonScenarioComparison[] {
  return LIFESTYLE_PRESETS.map((preset) => ({
    label: preset.label,
    inputs: preset.inputs,
    result: calculateCarbonFootprint(preset.inputs),
  }));
}

export function estimateTreesNeededToOffset(
  annualTonnesCo2e: number,
  years = 10,
  survivalRate = 0.8,
): number {
  const targetKg = Math.max(0, annualTonnesCo2e) * 1000;
  const singleTreePerYear = calculateTreeSequestration(1, years, 1, 21).totalCo2SequesteredKg;
  if (singleTreePerYear <= 0 || survivalRate <= 0) return 0;
  return Math.ceil(targetKg / ((singleTreePerYear / years) * survivalRate));
}
