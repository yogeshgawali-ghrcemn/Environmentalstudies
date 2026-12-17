import { useEffect, useMemo, useRef, useState } from 'react';
import { ENERGY_SOURCE_COMPARISON } from '../datasets/environmentalData';
import { AnimationLoop } from '../engine/core/animation';
import {
  calculateHouseholdKwh,
  calculateSolarOutput,
  calculateWindPower,
  type ApplianceUsage,
} from '../engine/core/calculations';
import { SimulationRunner } from '../engine/core/simulation';
import {
  smartGridEnergyModel,
  type SmartGridParams,
  type SmartGridState,
} from '../engine/simulations/renewableEnergy';
import { FormulaBlock } from '../components/FormulaBlock';
import { SimulationToolbar } from '../components/SimulationToolbar';
import { useSimulationStore } from '../store/simulationStore';
import { EcoBarChart, EcoLineChart } from './EnvironmentalCharts';

type EnergyTab = 'solar' | 'wind' | 'household' | 'comparison' | 'smart-grid';

const DEFAULT_APPLIANCES: ApplianceUsage[] = [
  { name: 'LED Bulbs (9 W)', watts: 9, quantity: 6, hoursPerDay: 5 },
  { name: 'Ceiling Fans (BLDC 32 W)', watts: 32, quantity: 3, hoursPerDay: 10 },
  { name: 'Refrigerator (avg 120 W)', watts: 120, quantity: 1, hoursPerDay: 12 },
  { name: 'Laptop / Study Desk (60 W)', watts: 60, quantity: 1, hoursPerDay: 5 },
  { name: 'Air Conditioner (1500 W)', watts: 1500, quantity: 1, hoursPerDay: 3 },
];

export function EnergyVisualizer() {
  const [tab, setTab] = useState<EnergyTab>('solar');
  const windCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const gridCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const { isPlaying, speed, stepSignal, stepBackSignal, resetSignal, setObservation } =
    useSimulationStore();

  // Solar calculator
  const [panelAreaM2, setPanelAreaM2] = useState(25);
  const [sunHours, setSunHours] = useState(5.2);
  const [panelEffPct, setPanelEffPct] = useState(20);
  const [perfRatio, setPerfRatio] = useState(0.78);

  // Wind calculator
  const [bladeRadiusM, setBladeRadiusM] = useState(18);
  const [windSpeedMs, setWindSpeedMs] = useState(8);
  const [windCp, setWindCp] = useState(0.4);

  // Household calculator
  const [appliances, setAppliances] = useState<ApplianceUsage[]>(DEFAULT_APPLIANCES);

  // Smart grid simulation
  const gridRunnerRef = useRef(
    new SimulationRunner<SmartGridState, SmartGridParams>(smartGridEnergyModel),
  );
  const [gridState, setGridState] = useState<SmartGridState>(() => gridRunnerRef.current.getState());
  const [smartSavingsPct, setSmartSavingsPct] = useState(20);
  const [cloudCoverPct, setCloudCoverPct] = useState(15);
  const [stepCount, setStepCount] = useState(0);

  const solarResult = useMemo(
    () => calculateSolarOutput(panelAreaM2, sunHours, panelEffPct / 100, perfRatio),
    [panelAreaM2, sunHours, panelEffPct, perfRatio],
  );
  const windResult = useMemo(
    () => calculateWindPower(bladeRadiusM, windSpeedMs, windCp),
    [bladeRadiusM, windSpeedMs, windCp],
  );
  const householdResult = useMemo(() => calculateHouseholdKwh(appliances), [appliances]);

  const playingRef = useRef(isPlaying);
  const speedRef = useRef(speed);
  const windSpeedRef = useRef(windSpeedMs);
  playingRef.current = isPlaying;
  speedRef.current = speed;
  windSpeedRef.current = windSpeedMs;

  useEffect(() => {
    gridRunnerRef.current.updateParams({
      smartEfficiencySavingsPct: smartSavingsPct,
      cloudCoverPct,
    });
  }, [smartSavingsPct, cloudCoverPct]);

  useEffect(() => {
    if (tab === 'solar') {
      setObservation(
        'Solar PV Power Generation Math',
        `E = ${panelAreaM2} m² × ${sunHours} kWh/m²/day × ${(panelEffPct / 100).toFixed(2)} × ${perfRatio} = ${solarResult.dailyEnergyKwh} kWh/day.`,
        [
          { label: 'Daily Output', value: `${solarResult.dailyEnergyKwh} kWh` },
          { label: 'Annual Output', value: `${solarResult.annualEnergyKwh} kWh` },
          { label: 'CO₂ Avoided', value: `${solarResult.annualCo2AvoidedKg} kg/yr` },
        ],
        true,
      );
    } else if (tab === 'wind') {
      setObservation(
        'Wind Power Cubic Law (P ∝ v³)',
        `Doubling wind speed increases available power 8×. Rotor Cp is bounded by Betz’s limit (59.3%).`,
        [
          { label: 'Swept Area', value: `${windResult.sweptAreaM2} m²` },
          { label: 'Power', value: `${windResult.powerKw} kW` },
          { label: 'Daily Energy', value: `${windResult.dailyEnergyKwh} kWh` },
        ],
        true,
      );
    } else if (tab === 'household') {
      setObservation(
        'Household Electricity Audit',
        'Notice how heating/cooling loads (AC) dominate daily kWh compared to LED lighting and BLDC fans.',
        [
          { label: 'Daily Use', value: `${householdResult.dailyKwh} kWh` },
          { label: 'Monthly Bill Units', value: `${householdResult.monthlyKwh} kWh` },
          { label: 'Est. CO₂', value: `${householdResult.monthlyCo2Kg} kg/mo` },
        ],
        true,
      );
    } else if (tab === 'smart-grid') {
      setObservation(
        'Smart Home & Hybrid Renewable Grid',
        `At hour ${gridState.hourOfDay}:00, renewables + battery supply ${gridState.renewableSharePct}% of demand.`,
        [
          { label: 'Solar + Wind', value: `${gridState.totalRenewableKw} kW` },
          { label: 'Home Demand', value: `${gridState.demandKw} kW` },
          { label: 'Battery SOC', value: `${gridState.batteryChargePct}%` },
        ],
        true,
      );
    }
  }, [tab, panelAreaM2, sunHours, panelEffPct, perfRatio, solarResult, windResult, householdResult, gridState, setObservation]);

  useEffect(() => {
    if (stepSignal === 0) return;
    const next = gridRunnerRef.current.stepOnce(speed);
    setGridState(next);
    setStepCount(gridRunnerRef.current.getStepCount());
  }, [stepSignal, speed]);

  useEffect(() => {
    if (stepBackSignal === 0) return;
    const prev = gridRunnerRef.current.stepBack();
    if (prev) {
      setGridState(prev);
      setStepCount(gridRunnerRef.current.getStepCount());
    }
  }, [stepBackSignal]);

  useEffect(() => {
    if (resetSignal === 0) return;
    const init = gridRunnerRef.current.reset(true);
    setGridState(init);
    setStepCount(0);
    setWindSpeedMs(8);
    setAppliances(DEFAULT_APPLIANCES);
  }, [resetSignal]);

  // Wind turbine animation
  useEffect(() => {
    if (tab !== 'wind') return;
    const canvas = windCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let angle = 0;
    const loop = new AnimationLoop({
      onFrame: (dt) => {
        if (playingRef.current) {
          angle += dt * windSpeedRef.current * 0.45 * speedRef.current;
        }
        drawWindTurbine(ctx, canvas.width, canvas.height, angle, windSpeedRef.current);
      },
    });
    loop.start();
    return () => loop.stop();
  }, [tab]);

  // Smart grid animation
  useEffect(() => {
    if (tab !== 'smart-grid') return;
    const canvas = gridCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let accum = 0;
    const loop = new AnimationLoop({
      onFrame: (dt) => {
        if (playingRef.current) {
          const next = gridRunnerRef.current.advance(dt, speedRef.current);
          accum += dt;
          if (accum >= 0.25) {
            accum = 0;
            setGridState(next);
            setStepCount(gridRunnerRef.current.getStepCount());
          }
        }
        drawSmartGrid(ctx, canvas.width, canvas.height, gridRunnerRef.current.getState());
      },
    });
    loop.start();
    return () => loop.stop();
  }, [tab]);

  const windCurveSpeeds = [2, 4, 6, 8, 10, 12, 14];
  const windCurvePower = windCurveSpeeds.map(
    (v) => calculateWindPower(bladeRadiusM, v, windCp).powerKw,
  );

  return (
    <div className="space-y-4">
      <SimulationToolbar
        title="Renewable Energy & Clean Engineering Lab"
        stepCount={stepCount}
        badgeText="Physics-Based Educational Calculator & Simulation"
      />

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'solar', label: '1. Solar PV Calculator' },
          { id: 'wind', label: '2. Wind Turbine & v³ Curve' },
          { id: 'household', label: '3. Household kWh Audit' },
          { id: 'comparison', label: '4. Energy Source Comparison' },
          { id: 'smart-grid', label: '5. Smart Home Grid Sim' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as EnergyTab)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === item.id
                ? 'bg-leaf-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'solar' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
            <h4 className="text-sm font-bold">Solar PV Generation Parameters</h4>
            <RangeSlider label="Array Area (A)" value={panelAreaM2} min={2} max={200} unit=" m²" onChange={setPanelAreaM2} />
            <RangeSlider label="Daily Solar Irradiation (H)" value={sunHours} min={2.5} max={7.0} step={0.1} unit=" kWh/m²/day" onChange={setSunHours} />
            <RangeSlider label="Module Efficiency (η)" value={panelEffPct} min={12} max={24} unit="%" onChange={setPanelEffPct} />
            <RangeSlider label="Performance Ratio (PR)" value={perfRatio} min={0.65} max={0.9} step={0.01} unit="" onChange={setPerfRatio} />
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
            <h4 className="text-sm font-bold">Step-by-Step Calculation</h4>
            <FormulaBlock
              latex={`E = A \\times H \\times \\eta \\times PR = ${panelAreaM2} \\times ${sunHours} \\times ${(panelEffPct / 100).toFixed(2)} \\times ${perfRatio} = ${solarResult.dailyEnergyKwh}\\;\\text{kWh/day}`}
            />
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-lg bg-amber-50 p-3 dark:bg-amber-950/40">
                <div className="text-slate-500">Daily Energy</div>
                <div className="text-base font-bold text-amber-800 dark:text-amber-200">{solarResult.dailyEnergyKwh} kWh</div>
              </div>
              <div className="rounded-lg bg-emerald-50 p-3 dark:bg-emerald-950/40">
                <div className="text-slate-500">Annual Energy</div>
                <div className="text-base font-bold text-emerald-800 dark:text-emerald-200">{solarResult.annualEnergyKwh} kWh</div>
              </div>
              <div className="rounded-lg bg-skywater-50 p-3 dark:bg-skywater-950/40">
                <div className="text-slate-500">Est. CO₂ Offset</div>
                <div className="text-base font-bold text-skywater-800 dark:text-skywater-200">{solarResult.annualCo2AvoidedKg} kg/yr</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'wind' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
            <canvas ref={windCanvasRef} width={520} height={290} className="h-auto w-full" />
            <div className="space-y-2 border-t border-slate-200 p-4 dark:border-slate-800">
              <RangeSlider label="Rotor Blade Radius (r)" value={bladeRadiusM} min={3} max={60} unit=" m" onChange={setBladeRadiusM} />
              <RangeSlider label="Wind Speed (v)" value={windSpeedMs} min={2} max={15} step={0.5} unit=" m/s" onChange={setWindSpeedMs} />
              <RangeSlider label="Power Coefficient (Cp <= 0.593)" value={windCp} min={0.2} max={0.55} step={0.01} unit="" onChange={setWindCp} />
            </div>
          </div>
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
            <FormulaBlock
              latex={`P = \\frac{1}{2} \\rho \\pi r^2 v^3 C_p = ${windResult.powerKw}\\;\\text{kW}`}
            />
            <EcoLineChart
              title="Cubic Wind Power Curve (P scales with v³)"
              labels={windCurveSpeeds.map((v) => `${v} m/s`)}
              yLabel="Power (kW)"
              datasets={[
                {
                  label: `Rotor r=${bladeRadiusM} m Output (kW)`,
                  data: windCurvePower,
                  borderColor: '#0284c7',
                  backgroundColor: 'rgba(2,132,199,0.16)',
                  fill: true,
                },
              ]}
            />
          </div>
        </div>
      )}

      {tab === 'household' && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h4 className="mb-3 text-sm font-bold">Household Electricity Consumption Calculator (1 Unit = 1 kWh = 1,000 Wh)</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="py-2">Appliance</th>
                  <th className="py-2">Power (W)</th>
                  <th className="py-2">Qty</th>
                  <th className="py-2">Hours / Day</th>
                  <th className="py-2">Daily kWh</th>
                  <th className="py-2">Share</th>
                </tr>
              </thead>
              <tbody>
                {appliances.map((item, idx) => {
                  const rowRes = householdResult.breakdown[idx];
                  return (
                    <tr key={item.name} className="border-b border-slate-100 dark:border-slate-800">
                      <td className="py-2 font-medium">{item.name}</td>
                      <td className="py-2 font-mono">{item.watts} W</td>
                      <td className="py-2">
                        <input
                          type="number"
                          min={0}
                          max={20}
                          value={item.quantity}
                          onChange={(e) => {
                            const next = [...appliances];
                            next[idx] = { ...item, quantity: Math.max(0, Number(e.target.value) || 0) };
                            setAppliances(next);
                          }}
                          className="w-14 rounded border border-slate-300 px-1.5 py-0.5 dark:border-slate-700 dark:bg-slate-800"
                        />
                      </td>
                      <td className="py-2">
                        <input
                          type="number"
                          min={0}
                          max={24}
                          step={0.5}
                          value={item.hoursPerDay}
                          onChange={(e) => {
                            const next = [...appliances];
                            next[idx] = {
                              ...item,
                              hoursPerDay: Math.min(24, Math.max(0, Number(e.target.value) || 0)),
                            };
                            setAppliances(next);
                          }}
                          className="w-16 rounded border border-slate-300 px-1.5 py-0.5 dark:border-slate-700 dark:bg-slate-800"
                        />
                      </td>
                      <td className="py-2 font-mono font-semibold">{rowRes.dailyKwh}</td>
                      <td className="py-2">{rowRes.sharePct}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex flex-wrap gap-4 rounded-lg bg-emerald-50 p-3 text-xs dark:bg-emerald-950/40">
            <span>Daily Total: <strong>{householdResult.dailyKwh} kWh</strong></span>
            <span>Monthly Units (30 days): <strong>{householdResult.monthlyKwh} kWh</strong></span>
            <span>Est. Grid CO₂: <strong>{householdResult.monthlyCo2Kg} kg/month</strong></span>
          </div>
        </div>
      )}

      {tab === 'comparison' && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <EcoBarChart
            title="Illustrative Lifecycle Carbon Intensity (g CO₂e / kWh)"
            labels={ENERGY_SOURCE_COMPARISON.map((e) => e.source)}
            yLabel="g CO₂e / kWh"
            datasets={[
              {
                label: 'Illustrative Lifecycle CO₂e',
                data: ENERGY_SOURCE_COMPARISON.map((e) => e.illustrativeCo2gPerKwh),
                backgroundColor: ENERGY_SOURCE_COMPARISON.map((e) =>
                  e.type === 'Renewable' ? '#16a34a' : '#dc2626',
                ),
              },
            ]}
          />
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {ENERGY_SOURCE_COMPARISON.map((e) => (
              <div key={e.source} className="rounded-lg border border-slate-200 p-3 text-xs dark:border-slate-800">
                <div className="flex items-center justify-between font-bold">
                  <span>{e.source}</span>
                  <span className={e.type === 'Renewable' ? 'text-emerald-600' : 'text-red-600'}>
                    {e.type}
                  </span>
                </div>
                <div className="mt-1 text-slate-600 dark:text-slate-300">
                  Water use: ~{e.waterUseLitersPerMwh} L/MWh | Capacity factor: ~{e.capacityFactorPct}%
                </div>
                <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  India example: {e.indiaExample}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'smart-grid' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-8">
            <canvas ref={gridCanvasRef} width={720} height={320} className="h-auto w-full" />
          </div>
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-4">
            <h4 className="text-sm font-bold">Smart Home &amp; Grid Controls</h4>
            <RangeSlider
              label="Smart Appliance Savings"
              value={smartSavingsPct}
              min={0}
              max={45}
              unit="%"
              onChange={setSmartSavingsPct}
            />
            <RangeSlider
              label="Cloud Cover"
              value={cloudCoverPct}
              min={0}
              max={80}
              unit="%"
              onChange={setCloudCoverPct}
            />
            <div className="space-y-1 rounded-lg bg-slate-100 p-3 text-xs dark:bg-slate-800">
              <div>Time of Day: <strong>{gridState.hourOfDay}:00</strong></div>
              <div>Solar: <strong>{gridState.solarPowerKw} kW</strong> | Wind: <strong>{gridState.windPowerKw} kW</strong></div>
              <div>Demand: <strong>{gridState.demandKw} kW</strong> | Grid Backup: <strong>{gridState.gridFossilBackupKw} kW</strong></div>
              <div>Battery Storage: <strong>{gridState.batteryChargePct}%</strong></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function RangeSlider({
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex justify-between text-xs font-medium">
        <span>{label}</span>
        <span className="font-mono font-bold">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 w-full accent-forest-600"
      />
    </div>
  );
}

function drawWindTurbine(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  angle: number,
  windSpeedMs: number,
) {
  ctx.clearRect(0, 0, w, h);
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#bae6fd');
  sky.addColorStop(1, '#dcfce7');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Rolling green ground
  ctx.fillStyle = '#15803d';
  ctx.fillRect(0, h - 42, w, 42);

  // Wind streamlines
  ctx.strokeStyle = 'rgba(2, 132, 199, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const xOffset = ((angle * 28 + i * 95) % (w + 80)) - 40;
    const y = 45 + i * 35;
    ctx.beginPath();
    ctx.moveTo(xOffset, y);
    ctx.lineTo(xOffset + 45, y);
    ctx.stroke();
  }

  // Turbine tower
  const cx = w * 0.5;
  const cy = h * 0.42;
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 10, h - 42);
  ctx.lineTo(cx - 4, cy);
  ctx.lineTo(cx + 4, cy);
  ctx.lineTo(cx + 10, h - 42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rotating 3 blades
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  for (let b = 0; b < 3; b++) {
    ctx.rotate((Math.PI * 2) / 3);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(82, -2);
    ctx.lineTo(82, 3);
    ctx.lineTo(0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(`Wind Speed: ${windSpeedMs} m/s`, 16, 26);
}

function drawSmartGrid(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: SmartGridState,
) {
  ctx.clearRect(0, 0, w, h);
  const isDay = state.hourOfDay >= 6 && state.hourOfDay <= 18;
  ctx.fillStyle = isDay ? '#e0f2fe' : '#0f172a';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = isDay ? '#166534' : '#064e3b';
  ctx.fillRect(0, h - 55, w, 55);

  // Sun / Moon indicator
  const sunX = 70 + ((state.hourOfDay / 24) * (w - 140));
  ctx.fillStyle = isDay ? '#facc15' : '#e2e8f0';
  ctx.beginPath();
  ctx.arc(sunX, 55, 22, 0, Math.PI * 2);
  ctx.fill();

  // Solar rooftop home
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(100, h - 155, 130, 100);
  ctx.fillStyle = '#1e3a8a';
  ctx.beginPath();
  ctx.moveTo(90, h - 155);
  ctx.lineTo(165, h - 205);
  ctx.lineTo(240, h - 155);
  ctx.closePath();
  ctx.fill();

  // Battery bank
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(320, h - 145, 76, 90);
  const chargeH = (state.batteryChargePct / 100) * 76;
  ctx.fillStyle = state.batteryChargePct > 30 ? '#22c55e' : '#f97316';
  ctx.fillRect(328, h - 62 - chargeH, 60, chargeH);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText(`BAT ${state.batteryChargePct}%`, 332, h - 150);

  // Smart meter / Grid tower
  ctx.strokeStyle = isDay ? '#334155' : '#94a3b8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(540, h - 55);
  ctx.lineTo(565, h - 195);
  ctx.lineTo(590, h - 55);
  ctx.stroke();

  // Power flow lines
  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(230, h - 110);
  ctx.lineTo(320, h - 110);
  ctx.stroke();

  ctx.strokeStyle = state.gridFossilBackupKw > 0 ? '#ef4444' : '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(396, h - 110);
  ctx.lineTo(550, h - 110);
  ctx.stroke();

  ctx.fillStyle = isDay ? '#0f172a' : '#f8fafc';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText(
    `Hour ${state.hourOfDay}:00 | Renewable Share: ${state.renewableSharePct}% | Demand: ${state.demandKw} kW`,
    18,
    26,
  );
}
