import { clamp, lerp } from '../core/animation';
import type { SimulationModel } from '../core/simulation';

export interface GreenhouseParams {
  ghgLevel: number; // 0 (no GHGs) to 100 (high enhanced GHGs), ~35 = pre-industrial natural baseline
  surfaceAlbedoPct: number; // 15 - 50 % (ice/clouds reflectivity)
  solarFluxWm2: number; // 1340 - 1380 W/m^2
}

export interface GreenhouseState {
  phase: number;
  incomingSolarWm2: number;
  reflectedSolarWm2: number;
  absorbedSolarWm2: number;
  trappedInfraredFraction: number;
  outgoingSpaceIrWm2: number;
  energyImbalanceWm2: number;
  modelTempC: number;
  co2EquivalentPpm: number;
}

export const greenhouseEffectModel: SimulationModel<GreenhouseState, GreenhouseParams> = {
  id: 'greenhouse-effect',
  title: 'Conceptual Greenhouse Radiative Energy Balance',
  fixedStepSeconds: 0.5,
  defaultParams: {
    ghgLevel: 42,
    surfaceAlbedoPct: 30,
    solarFluxWm2: 1361,
  },
  createInitialState: (params) => computeGreenhouseSnapshot(params, 14.5, 0),
  stepState: (state, params, dt) => {
    const next = computeGreenhouseSnapshot(params, state.modelTempC, state.phase + dt, dt);
    return next;
  },
};

function computeGreenhouseSnapshot(
  params: GreenhouseParams,
  prevTempC: number,
  phase: number,
  dt?: number,
): GreenhouseState {
  const ghg = clamp(params.ghgLevel, 0, 100);
  const albedo = clamp(params.surfaceAlbedoPct, 10, 60) / 100;
  const solar = clamp(params.solarFluxWm2, 1300, 1400);

  // Mean top-of-atmosphere incoming solar irradiance = S0 / 4
  const incomingSolarWm2 = Number((solar / 4).toFixed(1));
  const reflectedSolarWm2 = Number((incomingSolarWm2 * albedo).toFixed(1));
  const absorbedSolarWm2 = Number((incomingSolarWm2 - reflectedSolarWm2).toFixed(1));

  // Illustrative GHG trapping fraction from 0 (airless/no-GHG ~ -18 C) up to ~0.58
  const trappedInfraredFraction = Number((clamp((ghg / 100) * 0.58, 0, 0.58)).toFixed(3));
  const co2EquivalentPpm = Math.round(180 + ghg * 5.2);

  // Conceptual equilibrium temperature scaling from -18 C (0 GHG) toward +15 C baseline and +19 C high GHG
  const albedoShiftC = (0.30 - albedo) * 32;
  const targetTempC = -18 + (trappedInfraredFraction / 0.39) * 32.5 + albedoShiftC;

  const modelTempC =
    dt !== undefined
      ? Number(lerp(prevTempC, targetTempC, clamp(dt * 1.6, 0.05, 1)).toFixed(2))
      : Number(targetTempC.toFixed(2));

  // Simplified radiative flux emitted to space approaches absorbedSolarWm2 at equilibrium
  const tempFactor = (modelTempC + 273.15) / 288.0;
  const rawEmission = 238 * Math.pow(tempFactor, 4) * (1 - trappedInfraredFraction * 0.35);
  const outgoingSpaceIrWm2 = Number(clamp(rawEmission, 140, 320).toFixed(1));
  const energyImbalanceWm2 = Number((absorbedSolarWm2 - outgoingSpaceIrWm2).toFixed(1));

  return {
    phase,
    incomingSolarWm2,
    reflectedSolarWm2,
    absorbedSolarWm2,
    trappedInfraredFraction,
    outgoingSpaceIrWm2,
    energyImbalanceWm2,
    modelTempC,
    co2EquivalentPpm,
  };
}
