import { clamp, lerp } from '../core/animation';
import type { SimulationModel } from '../core/simulation';

export interface DeforestationParams {
  forestCoveragePct: number; // 5 - 100 %
  rainfallIntensity: number; // 20 - 100 %
  reforestationEffort: number; // 0 - 10 %/step recovery toggle
}

export interface DeforestationState {
  currentCoverPct: number;
  habitatAvailabilityPct: number;
  biodiversityIndex: number; // 0 - 100
  soilErosionRate: number; // 0 - 100 illustrative index (higher = worse)
  waterRetentionPct: number; // 0 - 100
  carbonStoredIndex: number; // 0 - 100
  phase: number;
}

export const deforestationModel: SimulationModel<DeforestationState, DeforestationParams> = {
  id: 'deforestation',
  title: 'Deforestation, Habitat & Soil Erosion Impact',
  fixedStepSeconds: 0.5,
  defaultParams: {
    forestCoveragePct: 85,
    rainfallIntensity: 60,
    reforestationEffort: 0,
  },
  createInitialState: (params) => {
    const cover = clamp(params.forestCoveragePct, 5, 100);
    return computeEcologicalConsequences(cover, params.rainfallIntensity, 0);
  },
  stepState: (state, params, dt) => {
    const targetCover = clamp(
      params.forestCoveragePct + params.reforestationEffort * dt * 2,
      5,
      100,
    );
    const nextCover = Number(lerp(state.currentCoverPct, targetCover, clamp(dt * 2.2, 0.05, 1)).toFixed(1));
    return computeEcologicalConsequences(nextCover, params.rainfallIntensity, state.phase + dt);
  },
};

function computeEcologicalConsequences(
  coverPct: number,
  rainfallIntensity: number,
  phase: number,
): DeforestationState {
  const f = clamp(coverPct, 0, 100) / 100;
  const rain = clamp(rainfallIntensity, 10, 100) / 100;

  // Habitat fragmentation causes non-linear drop in biodiversity below ~40% forest cover
  const habitatAvailabilityPct = Number((Math.pow(f, 1.15) * 100).toFixed(1));
  const biodiversityIndex = Number((clamp(Math.pow(f, 1.35) * 100, 4, 100)).toFixed(1));
  const waterRetentionPct = Number((clamp(15 + f * 78, 12, 95)).toFixed(1));
  const soilErosionRate = Number((clamp((1 - f) * 85 * (0.45 + 0.55 * rain) + 4, 4, 98)).toFixed(1));
  const carbonStoredIndex = Number((f * 100).toFixed(1));

  return {
    currentCoverPct: Number(coverPct.toFixed(1)),
    habitatAvailabilityPct,
    biodiversityIndex,
    soilErosionRate,
    waterRetentionPct,
    carbonStoredIndex,
    phase,
  };
}
