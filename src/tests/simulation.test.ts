import { describe, expect, it } from 'vitest';
import { SimulationRunner } from '../engine/core/simulation';
import { deforestationModel } from '../engine/simulations/deforestation';
import { greenhouseEffectModel } from '../engine/simulations/greenhouseEffect';
import { smartGridEnergyModel } from '../engine/simulations/renewableEnergy';
import { compostingModel } from '../engine/simulations/wasteManagement';
import { waterCycleModel } from '../engine/simulations/waterCycle';

describe('Simulation Engine & Environmental Models', () => {
  it('supports stepOnce, stepBack, and reset on SimulationRunner', () => {
    const runner = new SimulationRunner(deforestationModel);
    expect(runner.getStepCount()).toBe(0);

    runner.updateParams({ forestCoveragePct: 30 });
    runner.stepOnce(1);
    const afterStep1 = runner.getState();
    expect(runner.getStepCount()).toBe(1);
    expect(afterStep1.currentCoverPct).toBeLessThan(85);

    const prev = runner.stepBack();
    expect(prev).not.toBeNull();
    expect(runner.getStepCount()).toBe(0);
    expect(runner.getState().currentCoverPct).toBe(85);

    runner.stepOnce(1);
    runner.reset(true);
    expect(runner.getStepCount()).toBe(0);
    expect(runner.getParams().forestCoveragePct).toBe(85);
  });

  it('deforestation increases soil erosion and lowers biodiversity when cover drops', () => {
    const runner = new SimulationRunner(deforestationModel);
    const healthy = runner.getState();
    runner.updateParams({ forestCoveragePct: 15 });
    for (let i = 0; i < 8; i++) runner.stepOnce(1);
    const degraded = runner.getState();

    expect(degraded.biodiversityIndex).toBeLessThan(healthy.biodiversityIndex);
    expect(degraded.soilErosionRate).toBeGreaterThan(healthy.soilErosionRate);
    expect(degraded.waterRetentionPct).toBeLessThan(healthy.waterRetentionPct);
  });

  it('greenhouse model warms when GHG level rises and cools toward -18°C at zero GHGs', () => {
    const runner = new SimulationRunner(greenhouseEffectModel);
    runner.updateParams({ ghgLevel: 0 });
    for (let i = 0; i < 12; i++) runner.stepOnce(1);
    const zeroGhgTemp = runner.getState().modelTempC;
    expect(zeroGhgTemp).toBeLessThan(0);

    runner.updateParams({ ghgLevel: 85 });
    for (let i = 0; i < 12; i++) runner.stepOnce(1);
    const highGhgTemp = runner.getState().modelTempC;
    expect(highGhgTemp).toBeGreaterThan(zeroGhgTemp);
  });

  it('water cycle depletes aquifer when pumping greatly exceeds rainfall infiltration', () => {
    const runner = new SimulationRunner(waterCycleModel);
    const initialAquifer = runner.getState().aquiferLevelPct;
    runner.updateParams({ rainfallRate: 5, vegetationCover: 10, groundwaterPumping: 100 });
    for (let i = 0; i < 8; i++) runner.stepOnce(1);
    expect(runner.getState().aquiferLevelPct).toBeLessThan(initialAquifer);
  });

  it('composting reaches thermophilic temperatures under optimal parameters', () => {
    const runner = new SimulationRunner(compostingModel);
    for (let i = 0; i < 10; i++) runner.stepOnce(1);
    const state = runner.getState();
    expect(state.pileTempC).toBeGreaterThan(45);
    expect(state.decompositionPct).toBeGreaterThan(0);
    expect(state.odourRisk).toBe('Low (Aerobic)');
  });

  it('smart grid computes renewable share within 0-100% bounds', () => {
    const runner = new SimulationRunner(smartGridEnergyModel);
    for (let i = 0; i < 6; i++) runner.stepOnce(1);
    const s = runner.getState();
    expect(s.renewableSharePct).toBeGreaterThanOrEqual(0);
    expect(s.renewableSharePct).toBeLessThanOrEqual(100);
  });
});
