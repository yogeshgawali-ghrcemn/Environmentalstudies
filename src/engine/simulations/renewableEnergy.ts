import { clamp } from '../core/animation';
import { calculateSolarOutput, calculateWindPower } from '../core/calculations';
import type { SimulationModel } from '../core/simulation';

export interface SmartGridParams {
  solarAreaM2: number;
  windSpeedMs: number;
  cloudCoverPct: number;
  smartEfficiencySavingsPct: number;
  baseDemandKw: number;
}

export interface SmartGridState {
  hourOfDay: number; // 0 - 24
  solarPowerKw: number;
  windPowerKw: number;
  totalRenewableKw: number;
  demandKw: number;
  batteryChargePct: number;
  gridFossilBackupKw: number;
  renewableSharePct: number;
}

export const smartGridEnergyModel: SimulationModel<SmartGridState, SmartGridParams> = {
  id: 'smart-grid-energy',
  title: 'Solar + Wind + Smart Home Grid Simulation',
  fixedStepSeconds: 1,
  defaultParams: {
    solarAreaM2: 35,
    windSpeedMs: 7.5,
    cloudCoverPct: 15,
    smartEfficiencySavingsPct: 20,
    baseDemandKw: 5.5,
  },
  createInitialState: () => ({
    hourOfDay: 8,
    solarPowerKw: 3.2,
    windPowerKw: 1.8,
    totalRenewableKw: 5.0,
    demandKw: 4.4,
    batteryChargePct: 55,
    gridFossilBackupKw: 0,
    renewableSharePct: 100,
  }),
  stepState: (state, params, dt) => {
    const hourOfDay = Number(((state.hourOfDay + dt * 1.2) % 24).toFixed(1));
    // Daylight bell curve between 6:00 and 18:00
    const sunElevation = hourOfDay >= 6 && hourOfDay <= 18
      ? Math.sin(((hourOfDay - 6) / 12) * Math.PI)
      : 0;
    const cloudFactor = 1 - clamp(params.cloudCoverPct, 0, 90) / 120;
    const instIrradiance = sunElevation * cloudFactor * 1.0; // kW/m^2 peak ~1.0
    const solarRes = calculateSolarOutput(params.solarAreaM2, instIrradiance, 0.2, 0.8);
    const solarPowerKw = Number(solarRes.dailyEnergyKwh.toFixed(2));

    // Wind turbine with 3.5m small-community rotor radius
    const windRes = calculateWindPower(3.5, params.windSpeedMs, 0.38);
    const windPowerKw = Number(windRes.powerKw.toFixed(2));
    const totalRenewableKw = Number((solarPowerKw + windPowerKw).toFixed(2));

    // Evening demand peak around 19:00–21:00
    const eveningPeak = hourOfDay >= 17 && hourOfDay <= 22 ? 1.35 : 0.9;
    const effFactor = 1 - clamp(params.smartEfficiencySavingsPct, 0, 50) / 100;
    const demandKw = Number((params.baseDemandKw * eveningPeak * effFactor).toFixed(2));

    const netKw = totalRenewableKw - demandKw;
    let batteryChargePct = state.batteryChargePct;
    let gridFossilBackupKw = 0;

    if (netKw >= 0) {
      batteryChargePct = clamp(batteryChargePct + netKw * dt * 2.5, 10, 100);
    } else {
      const dischargeNeeded = -netKw;
      if (batteryChargePct > 15) {
        const batterySupply = Math.min(dischargeNeeded, (batteryChargePct - 15) * 0.4);
        batteryChargePct = clamp(batteryChargePct - batterySupply * dt * 2.5, 15, 100);
        gridFossilBackupKw = Number(Math.max(0, dischargeNeeded - batterySupply).toFixed(2));
      } else {
        gridFossilBackupKw = Number(dischargeNeeded.toFixed(2));
      }
    }

    const renewableSharePct =
      demandKw > 0
        ? Number(clamp(((demandKw - gridFossilBackupKw) / demandKw) * 100, 0, 100).toFixed(1))
        : 100;

    return {
      hourOfDay,
      solarPowerKw,
      windPowerKw,
      totalRenewableKw,
      demandKw,
      batteryChargePct: Number(batteryChargePct.toFixed(1)),
      gridFossilBackupKw,
      renewableSharePct,
    };
  },
};
