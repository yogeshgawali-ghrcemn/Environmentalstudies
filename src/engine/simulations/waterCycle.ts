import { clamp } from '../core/animation';
import type { SimulationModel } from '../core/simulation';

export interface WaterCycleParams {
  solarIntensity: number; // 20 - 100 %
  rainfallRate: number; // 10 - 100 %
  vegetationCover: number; // 0 - 100 %
  groundwaterPumping: number; // 0 - 100 %
}

export interface WaterCycleState {
  phase: number;
  evaporationRate: number;
  transpirationRate: number;
  condensationCloudLoad: number;
  precipitationFlow: number;
  infiltrationRate: number;
  surfaceRunoffRate: number;
  aquiferLevelPct: number;
  reservoirStoragePct: number;
}

export const waterCycleModel: SimulationModel<WaterCycleState, WaterCycleParams> = {
  id: 'water-cycle',
  title: 'Hydrological Cycle & Groundwater Balance',
  fixedStepSeconds: 0.6,
  defaultParams: {
    solarIntensity: 70,
    rainfallRate: 65,
    vegetationCover: 70,
    groundwaterPumping: 35,
  },
  createInitialState: (params) => ({
    phase: 0,
    evaporationRate: params.solarIntensity * 0.6,
    transpirationRate: params.vegetationCover * 0.35,
    condensationCloudLoad: 55,
    precipitationFlow: params.rainfallRate * 0.8,
    infiltrationRate: 45,
    surfaceRunoffRate: 25,
    aquiferLevelPct: 72,
    reservoirStoragePct: 68,
  }),
  stepState: (state, params, dt) => {
    const solar = clamp(params.solarIntensity, 10, 100);
    const rain = clamp(params.rainfallRate, 0, 100);
    const veg = clamp(params.vegetationCover, 0, 100);
    const pump = clamp(params.groundwaterPumping, 0, 100);

    const evaporationRate = Number((solar * 0.58).toFixed(1));
    const transpirationRate = Number(((veg / 100) * solar * 0.36).toFixed(1));
    const cloudInput = (evaporationRate + transpirationRate) * 0.45 + rain * 0.55;
    const condensationCloudLoad = Number(clamp(state.condensationCloudLoad + (cloudInput - state.condensationCloudLoad) * dt * 1.4, 5, 100).toFixed(1));

    const precipitationFlow = Number(clamp((rain * 0.7 + condensationCloudLoad * 0.3), 0, 100).toFixed(1));
    const infiltrationFraction = 0.18 + (veg / 100) * 0.55;
    const infiltrationRate = Number((precipitationFlow * infiltrationFraction).toFixed(1));
    const surfaceRunoffRate = Number((precipitationFlow * (1 - infiltrationFraction)).toFixed(1));

    // Aquifer balance: recharge from infiltration minus groundwater pumping
    const netAquiferDelta = (infiltrationRate * 0.42 - pump * 0.36) * dt * 0.9;
    const aquiferLevelPct = Number(clamp(state.aquiferLevelPct + netAquiferDelta, 5, 100).toFixed(1));

    const netReservoirDelta = (surfaceRunoffRate * 0.35 - evaporationRate * 0.18 - pump * 0.12) * dt * 0.8;
    const reservoirStoragePct = Number(clamp(state.reservoirStoragePct + netReservoirDelta, 8, 100).toFixed(1));

    return {
      phase: (state.phase + dt) % (Math.PI * 20),
      evaporationRate,
      transpirationRate,
      condensationCloudLoad,
      precipitationFlow,
      infiltrationRate,
      surfaceRunoffRate,
      aquiferLevelPct,
      reservoirStoragePct,
    };
  },
};
