import { clamp, lerp } from '../core/animation';
import type { SimulationModel } from '../core/simulation';

export interface CompostParams {
  moisturePct: number; // optimal 45 - 60 %
  carbonNitrogenRatio: number; // optimal 25 - 30 : 1
  turningFrequencyPerWeek: number; // 0 - 7 (aeration)
}

export interface CompostState {
  day: number;
  pileTempC: number;
  decompositionPct: number;
  microbialActivityIndex: number;
  odourRisk: 'Low (Aerobic)' | 'Moderate' | 'High (Anaerobic Methane Risk)';
  compostReadiness: string;
}

export const compostingModel: SimulationModel<CompostState, CompostParams> = {
  id: 'composting',
  title: 'Virtual Aerobic Composting Simulator',
  fixedStepSeconds: 1,
  defaultParams: {
    moisturePct: 52,
    carbonNitrogenRatio: 28,
    turningFrequencyPerWeek: 3,
  },
  createInitialState: () => ({
    day: 0,
    pileTempC: 28,
    decompositionPct: 0,
    microbialActivityIndex: 65,
    odourRisk: 'Low (Aerobic)',
    compostReadiness: 'Active Mesophilic Phase',
  }),
  stepState: (state, params, dt) => {
    const day = Number(clamp(state.day + dt * 1.5, 0, 60).toFixed(1));
    const moistureScore = 1 - clamp(Math.abs(params.moisturePct - 52) / 38, 0, 0.9);
    const cnScore = 1 - clamp(Math.abs(params.carbonNitrogenRatio - 28) / 26, 0, 0.85);
    const oxygenScore = clamp(0.25 + (params.turningFrequencyPerWeek / 4) * 0.75, 0.25, 1);

    const microbialActivityIndex = Number((moistureScore * cnScore * oxygenScore * 100).toFixed(1));

    // Thermophilic peak around days 8-24 when well managed
    const activePhaseFactor = state.decompositionPct < 85 ? 1 : 0.35;
    const targetTemp = 26 + (microbialActivityIndex / 100) * 38 * activePhaseFactor;
    const pileTempC = Number(lerp(state.pileTempC, targetTemp, clamp(dt * 0.6, 0.05, 1)).toFixed(1));

    const decompStep = (microbialActivityIndex / 100) * dt * 3.4;
    const decompositionPct = Number(clamp(state.decompositionPct + decompStep, 0, 100).toFixed(1));

    let odourRisk: CompostState['odourRisk'] = 'Low (Aerobic)';
    if (params.turningFrequencyPerWeek <= 1 || params.moisturePct > 72 || params.carbonNitrogenRatio < 15) {
      odourRisk = 'High (Anaerobic Methane Risk)';
    } else if (params.moisturePct > 65 || params.turningFrequencyPerWeek === 2) {
      odourRisk = 'Moderate';
    }

    let compostReadiness = 'Mesophilic Start';
    if (decompositionPct >= 95) compostReadiness = 'Mature Dark Humus Ready!';
    else if (decompositionPct >= 65) compostReadiness = 'Curing & Stabilization Phase';
    else if (pileTempC >= 48) compostReadiness = 'Thermophilic Sanitization Phase';

    return {
      day,
      pileTempC,
      decompositionPct,
      microbialActivityIndex,
      odourRisk,
      compostReadiness,
    };
  },
};
