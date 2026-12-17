import { describe, expect, it } from 'vitest';
import {
  calculateCarbonFootprint,
  calculateHouseholdKwh,
  calculateRainwaterHarvest,
  calculateSolarOutput,
  calculateTreeSequestration,
  calculateTrophicEnergy,
  calculateWasteDiversion,
  calculateWindPower,
  classifyAqi,
  estimateIllustrativeAirQuality,
  estimateWaterQuality,
} from '../engine/core/calculations';

describe('Scientific & Environmental Calculations', () => {
  it('calculates rooftop rainwater harvest volume accurately (V = A * R * C)', () => {
    const res = calculateRainwaterHarvest(120, 700, 0.85);
    expect(res.volumeLitres).toBe(71400);
    expect(res.volumeCubicMeters).toBe(71.4);
    expect(res.personDaysSupplied).toBe(Math.round(71400 / 135));
  });

  it('handles zero or negative inputs gracefully in rainwater calculation', () => {
    const res = calculateRainwaterHarvest(-50, 500, 1.5);
    expect(res.volumeLitres).toBe(0);
  });

  it('follows Lindeman 10% trophic energy transfer law', () => {
    expect(calculateTrophicEnergy(10000, 1)).toBe(10000);
    expect(calculateTrophicEnergy(10000, 2)).toBe(1000);
    expect(calculateTrophicEnergy(10000, 3)).toBe(100);
    expect(calculateTrophicEnergy(10000, 4)).toBe(10);
  });

  it('computes solar PV output E = A * H * eta * PR', () => {
    const res = calculateSolarOutput(20, 5.0, 0.2, 0.8);
    expect(res.dailyEnergyKwh).toBe(16);
    expect(res.annualEnergyKwh).toBe(5840);
  });

  it('verifies cubic velocity scaling and Betz limit clamping for wind power', () => {
    const p5 = calculateWindPower(10, 5, 0.4);
    const p10 = calculateWindPower(10, 10, 0.4);
    expect(p10.powerWatts / p5.powerWatts).toBeCloseTo(8, 2);

    // Cp above Betz limit (16/27 ~ 0.5926) must clamp
    const clamped = calculateWindPower(10, 8, 0.99);
    const betz = calculateWindPower(10, 8, 16 / 27);
    expect(clamped.powerWatts).toBeCloseTo(betz.powerWatts, 1);
  });

  it('computes household kWh appliance breakdown', () => {
    const res = calculateHouseholdKwh([
      { name: 'LED', watts: 10, quantity: 5, hoursPerDay: 4 },
      { name: 'Fan', watts: 50, quantity: 2, hoursPerDay: 10 },
    ]);
    // 0.2 + 1.0 = 1.2 kWh/day
    expect(res.dailyKwh).toBe(1.2);
    expect(res.monthlyKwh).toBe(36);
  });

  it('estimates carbon footprint and tree sequestration', () => {
    const low = calculateCarbonFootprint({
      monthlyElectricityKwh: 60,
      carKmPerWeek: 0,
      twoWheelerKmPerWeek: 0,
      busMetroKmPerWeek: 40,
      dietType: 'plant-rich',
      lpgKgPerMonth: 3,
      wasteKgPerWeek: 2,
    });
    const high = calculateCarbonFootprint({
      monthlyElectricityKwh: 350,
      carKmPerWeek: 150,
      twoWheelerKmPerWeek: 0,
      busMetroKmPerWeek: 0,
      dietType: 'high-meat',
      lpgKgPerMonth: 7,
      wasteKgPerWeek: 6,
    });
    expect(high.annualTonnesCo2e).toBeGreaterThan(low.annualTonnesCo2e);

    const trees = calculateTreeSequestration(100, 10, 0.8, 21);
    expect(trees.survivingTrees).toBe(80);
    expect(trees.totalCo2SequesteredKg).toBe(16800);
  });

  it('computes waste diversion and classifies AQI / water quality', () => {
    const div = calculateWasteDiversion(60, 25, 100);
    expect(div.diversionPct).toBe(85);
    expect(div.landfillKg).toBe(15);

    expect(classifyAqi(35).category).toBe('Good');
    expect(classifyAqi(245).category).toBe('Poor');
    expect(classifyAqi(420).category).toBe('Severe');

    const calmAir = estimateIllustrativeAirQuality(80, 1.0, 250);
    const windyAir = estimateIllustrativeAirQuality(80, 7.0, 900);
    expect(calmAir.aqi).toBeGreaterThan(windyAir.aqi);

    const cleanRiver = estimateWaterQuality(5, 80, 0);
    const pollutedRiver = estimateWaterQuality(95, 25, 6);
    expect(cleanRiver.dissolvedOxygenMgL).toBeGreaterThan(pollutedRiver.dissolvedOxygenMgL);
  });
});
