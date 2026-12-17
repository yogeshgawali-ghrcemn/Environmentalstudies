import { useEffect, useMemo, useRef, useState } from 'react';
import { ILLUSTRATIVE_CLIMATE_SERIES } from '../datasets/environmentalData';
import { AnimationLoop } from '../engine/core/animation';
import {
  calculateCarbonFootprint,
  calculateTreeSequestration,
  type CarbonFootprintInputs,
} from '../engine/core/calculations';
import { SimulationRunner } from '../engine/core/simulation';
import {
  compareLifestyleFootprints,
  estimateTreesNeededToOffset,
} from '../engine/simulations/carbonFootprint';
import {
  greenhouseEffectModel,
  type GreenhouseParams,
  type GreenhouseState,
} from '../engine/simulations/greenhouseEffect';
import { SimulationToolbar } from '../components/SimulationToolbar';
import { useSimulationStore } from '../store/simulationStore';
import { EcoBarChart, EcoDoughnutChart, EcoLineChart } from './EnvironmentalCharts';

type ClimateTab = 'greenhouse' | 'trends' | 'sea-level' | 'footprint';

export function ClimateVisualizer() {
  const [tab, setTab] = useState<ClimateTab>('greenhouse');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const seaCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const { isPlaying, speed, stepSignal, stepBackSignal, resetSignal, setObservation } =
    useSimulationStore();

  const runnerRef = useRef(
    new SimulationRunner<GreenhouseState, GreenhouseParams>(greenhouseEffectModel),
  );
  const [ghgLevel, setGhgLevel] = useState(42);
  const [albedoPct, setAlbedoPct] = useState(30);
  const [simState, setSimState] = useState<GreenhouseState>(() => runnerRef.current.getState());
  const [stepCount, setStepCount] = useState(0);

  // Sea-level & glacier rise illustrative controls
  const [warmingScenarioC, setWarmingScenarioC] = useState(1.5);

  // Carbon footprint calculator state
  const [cfInputs, setCfInputs] = useState<CarbonFootprintInputs>({
    monthlyElectricityKwh: 130,
    carKmPerWeek: 25,
    twoWheelerKmPerWeek: 45,
    busMetroKmPerWeek: 40,
    dietType: 'mixed',
    lpgKgPerMonth: 4.5,
    wasteKgPerWeek: 3.5,
  });
  const [treesPlanted, setTreesPlanted] = useState(25);
  const [treeYears, setTreeYears] = useState(10);

  const cfResult = useMemo(() => calculateCarbonFootprint(cfInputs), [cfInputs]);
  const treeResult = useMemo(
    () => calculateTreeSequestration(treesPlanted, treeYears, 0.8),
    [treesPlanted, treeYears],
  );
  const lifestyleComparison = useMemo(() => compareLifestyleFootprints(), []);

  const playingRef = useRef(isPlaying);
  const speedRef = useRef(speed);
  playingRef.current = isPlaying;
  speedRef.current = speed;

  useEffect(() => {
    runnerRef.current.updateParams({ ghgLevel, surfaceAlbedoPct: albedoPct });
  }, [ghgLevel, albedoPct]);

  useEffect(() => {
    if (tab === 'greenhouse') {
      setObservation(
        'Greenhouse Radiative Energy Balance (Conceptual)',
        'Adjusting GHG level changes outgoing infrared trapping. Simplified model for learning energy-balance concepts, not a full GCM forecast.',
        [
          { label: 'Model Temp', value: `${simState.modelTempC} °C` },
          { label: 'CO₂ Eq.', value: `${simState.co2EquivalentPpm} ppm` },
          { label: 'IR Trapped', value: `${Math.round(simState.trappedInfraredFraction * 100)}%` },
          { label: 'Energy Net', value: `${simState.energyImbalanceWm2} W/m²` },
        ],
        true,
      );
    } else if (tab === 'footprint') {
      setObservation(
        'Personal Carbon Footprint & Sequestration',
        `Estimated annual footprint is ${cfResult.annualTonnesCo2e} t CO₂e/yr. About ${estimateTreesNeededToOffset(cfResult.annualTonnesCo2e, 1, 0.8)} surviving mature trees/yr would be needed to offset this rate.`,
        [
          { label: 'Annual CO₂e', value: `${cfResult.annualTonnesCo2e} t` },
          { label: 'Monthly CO₂e', value: `${cfResult.monthlyKgCo2e} kg` },
          { label: 'Tree Sink', value: `${treeResult.totalTonnes} t` },
        ],
        true,
      );
    } else if (tab === 'sea-level') {
      setObservation(
        'Glacier Melt & Sea-Level Rise (Illustrative)',
        'Warming oceans expand thermally and melting land glaciers add freshwater mass to seas, threatening low-lying deltas.',
        [{ label: 'Model Warming', value: `+${warmingScenarioC.toFixed(1)} °C` }],
        true,
      );
    }
  }, [tab, simState, cfResult, treeResult, warmingScenarioC, setObservation]);

  useEffect(() => {
    if (stepSignal === 0) return;
    const next = runnerRef.current.stepOnce(speed);
    setSimState(next);
    setStepCount(runnerRef.current.getStepCount());
  }, [stepSignal, speed]);

  useEffect(() => {
    if (stepBackSignal === 0) return;
    const prev = runnerRef.current.stepBack();
    if (prev) {
      setSimState(prev);
      setStepCount(runnerRef.current.getStepCount());
    }
  }, [stepBackSignal]);

  useEffect(() => {
    if (resetSignal === 0) return;
    setGhgLevel(42);
    setAlbedoPct(30);
    const initial = runnerRef.current.reset(true);
    setSimState(initial);
    setStepCount(0);
  }, [resetSignal]);

  useEffect(() => {
    if (tab !== 'greenhouse') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let syncAccum = 0;
    const loop = new AnimationLoop({
      onFrame: (dt) => {
        if (playingRef.current) {
          const next = runnerRef.current.advance(dt, speedRef.current);
          syncAccum += dt;
          if (syncAccum >= 0.25) {
            syncAccum = 0;
            setSimState(next);
            setStepCount(runnerRef.current.getStepCount());
          }
        }
        drawGreenhouseCanvas(ctx, canvas.width, canvas.height, runnerRef.current.getState());
      },
    });
    loop.start();
    return () => loop.stop();
  }, [tab]);

  useEffect(() => {
    if (tab !== 'sea-level') return;
    const canvas = seaCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let phase = 0;
    const loop = new AnimationLoop({
      onFrame: (dt) => {
        if (playingRef.current) phase += dt * speedRef.current;
        drawSeaLevelCanvas(ctx, canvas.width, canvas.height, phase, warmingScenarioC);
      },
    });
    loop.start();
    return () => loop.stop();
  }, [tab, warmingScenarioC]);

  return (
    <div className="space-y-4">
      <SimulationToolbar
        title="Climate Change & Carbon Balance Playground"
        stepCount={stepCount}
        badgeText="Conceptual Educational Model (Not a Full GCM Forecast)"
      />

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'greenhouse', label: '1. Greenhouse Radiation' },
          { id: 'trends', label: '2. Temperature & CO₂ Trends' },
          { id: 'sea-level', label: '3. Glaciers & Sea-Level' },
          { id: 'footprint', label: '4. Carbon Footprint & Trees' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as ClimateTab)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === item.id
                ? 'bg-skywater-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'greenhouse' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-8">
            <canvas ref={canvasRef} width={720} height={340} className="h-auto w-full" />
          </div>
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-4">
            <h4 className="text-sm font-bold">Radiative Balance Controls</h4>
            <div>
              <div className="flex justify-between text-xs font-medium">
                <span>Greenhouse Gas Index</span>
                <span className="font-mono font-bold">{ghgLevel}% ({simState.co2EquivalentPpm} ppm eq.)</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={ghgLevel}
                onChange={(e) => setGhgLevel(Number(e.target.value))}
                className="mt-1 w-full accent-amber-600"
              />
              <div className="mt-1 flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setGhgLevel(0)}
                  className="rounded bg-slate-100 px-2 py-1 text-[11px] font-medium hover:bg-slate-200 dark:bg-slate-800"
                >
                  0% (No GHGs)
                </button>
                <button
                  type="button"
                  onClick={() => setGhgLevel(38)}
                  className="rounded bg-emerald-100 px-2 py-1 text-[11px] font-medium text-emerald-900 hover:bg-emerald-200"
                >
                  Pre-industrial
                </button>
                <button
                  type="button"
                  onClick={() => setGhgLevel(82)}
                  className="rounded bg-red-100 px-2 py-1 text-[11px] font-medium text-red-900 hover:bg-red-200"
                >
                  High Emissions
                </button>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium">
                <span>Planetary Albedo (Ice/Clouds)</span>
                <span className="font-mono font-bold">{albedoPct}%</span>
              </div>
              <input
                type="range"
                min={15}
                max={50}
                value={albedoPct}
                onChange={(e) => setAlbedoPct(Number(e.target.value))}
                className="mt-1 w-full accent-skywater-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-amber-50 p-2.5 dark:bg-amber-950/40">
                <div className="text-slate-500 dark:text-slate-400">Model Surface Temp</div>
                <div className="text-base font-bold text-amber-800 dark:text-amber-200">
                  {simState.modelTempC} °C
                </div>
              </div>
              <div className="rounded-lg bg-skywater-50 p-2.5 dark:bg-skywater-950/40">
                <div className="text-slate-500 dark:text-slate-400">IR Energy Trapped</div>
                <div className="text-base font-bold text-skywater-800 dark:text-skywater-200">
                  {Math.round(simState.trappedInfraredFraction * 100)}%
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'trends' && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="rounded-lg bg-skywater-50 px-3 py-2 text-xs text-skywater-900 dark:bg-skywater-950/40 dark:text-skywater-200">
            <strong>{ILLUSTRATIVE_CLIMATE_SERIES.label}:</strong> Demonstrates how rising atmospheric CO₂ correlates with global mean temperature anomaly.
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <EcoLineChart
              title="Illustrative Global Mean Temperature Anomaly (°C)"
              labels={ILLUSTRATIVE_CLIMATE_SERIES.years}
              yLabel="Anomaly (°C)"
              datasets={[
                {
                  label: 'Temperature Anomaly (°C)',
                  data: ILLUSTRATIVE_CLIMATE_SERIES.tempAnomalyC,
                  borderColor: '#dc2626',
                  backgroundColor: 'rgba(220,38,38,0.16)',
                  fill: true,
                },
              ]}
            />
            <EcoLineChart
              title="Illustrative Atmospheric CO₂ Trajectory (ppm)"
              labels={ILLUSTRATIVE_CLIMATE_SERIES.years}
              yLabel="CO₂ (ppm)"
              datasets={[
                {
                  label: 'Atmospheric CO₂ (ppm)',
                  data: ILLUSTRATIVE_CLIMATE_SERIES.co2Ppm,
                  borderColor: '#0284c7',
                  backgroundColor: 'rgba(2,132,199,0.16)',
                  fill: true,
                },
              ]}
            />
          </div>
        </div>
      )}

      {tab === 'sea-level' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-8">
            <canvas ref={seaCanvasRef} width={720} height={320} className="h-auto w-full" />
          </div>
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-4">
            <h4 className="text-sm font-bold">Glacier Melt &amp; Sea-Level Model</h4>
            <div className="flex justify-between text-xs font-medium">
              <span>Illustrative Global Warming</span>
              <span className="font-mono font-bold">+{warmingScenarioC.toFixed(1)} °C</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={4.0}
              step={0.1}
              value={warmingScenarioC}
              onChange={(e) => setWarmingScenarioC(Number(e.target.value))}
              className="w-full accent-red-600"
            />
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Higher warming accelerates mountain glacier retreat (e.g., Himalayan feeders) and ocean thermal expansion, submerging low coastal wetlands and increasing storm-surge salinity intrusion.
            </p>
          </div>
        </div>
      )}

      {tab === 'footprint' && (
        <div className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
              <h4 className="text-sm font-bold">Personal Carbon Footprint Calculator (Illustrative)</h4>
              <div className="grid gap-3 sm:grid-cols-2">
                <NumberField
                  label="Electricity (kWh / month)"
                  value={cfInputs.monthlyElectricityKwh}
                  onChange={(v) => setCfInputs({ ...cfInputs, monthlyElectricityKwh: v })}
                />
                <NumberField
                  label="Car Travel (km / week)"
                  value={cfInputs.carKmPerWeek}
                  onChange={(v) => setCfInputs({ ...cfInputs, carKmPerWeek: v })}
                />
                <NumberField
                  label="Two-Wheeler (km / week)"
                  value={cfInputs.twoWheelerKmPerWeek}
                  onChange={(v) => setCfInputs({ ...cfInputs, twoWheelerKmPerWeek: v })}
                />
                <NumberField
                  label="Bus / Metro (km / week)"
                  value={cfInputs.busMetroKmPerWeek}
                  onChange={(v) => setCfInputs({ ...cfInputs, busMetroKmPerWeek: v })}
                />
                <NumberField
                  label="Cooking LPG (kg / month)"
                  value={cfInputs.lpgKgPerMonth}
                  onChange={(v) => setCfInputs({ ...cfInputs, lpgKgPerMonth: v })}
                />
                <NumberField
                  label="Household Waste (kg / week)"
                  value={cfInputs.wasteKgPerWeek}
                  onChange={(v) => setCfInputs({ ...cfInputs, wasteKgPerWeek: v })}
                />
              </div>
              <div>
                <label className="block text-xs font-medium">Dietary Pattern</label>
                <div className="mt-1 flex gap-2">
                  {(['plant-rich', 'mixed', 'high-meat'] as const).map((diet) => (
                    <button
                      key={diet}
                      type="button"
                      onClick={() => setCfInputs({ ...cfInputs, dietType: diet })}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                        cfInputs.dietType === diet
                          ? 'bg-forest-600 text-white'
                          : 'border border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      {diet.replace('-', ' ')}
                    </button>
                  ))}
                </div>
              </div>
              <div className="rounded-lg bg-emerald-50 p-3 text-sm dark:bg-emerald-950/40">
                Estimated Footprint: <strong>{cfResult.annualTonnesCo2e} tonnes CO₂e / year</strong> ({cfResult.monthlyKgCo2e} kg/month)
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
              <EcoDoughnutChart
                title="Monthly Emission Share (kg CO₂e)"
                labels={['Electricity', 'Transport', 'Diet', 'Cooking & Waste']}
                data={[
                  cfResult.breakdownKgPerMonth.electricity,
                  cfResult.breakdownKgPerMonth.transport,
                  cfResult.breakdownKgPerMonth.diet,
                  cfResult.breakdownKgPerMonth.cookingAndWaste,
                ]}
                colors={['#0ea5e9', '#f97316', '#16a34a', '#a67449']}
              />
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-12">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
              <EcoBarChart
                title="Your Footprint vs Lifestyle Presets (tonnes CO₂e / year)"
                labels={[...lifestyleComparison.map((c) => c.label), 'Your Current Profile']}
                yLabel="Tonnes CO₂e / year"
                datasets={[
                  {
                    label: 'Annual Emissions',
                    data: [
                      ...lifestyleComparison.map((c) => c.result.annualTonnesCo2e),
                      cfResult.annualTonnesCo2e,
                    ],
                    backgroundColor: ['#ef4444', '#f59e0b', '#16a34a', '#0284c7'],
                  },
                ]}
              />
            </div>

            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
              <h4 className="text-sm font-bold">Tree Plantation &amp; Carbon Sequestration Calculator</h4>
              <NumberField
                label="Native Saplings Planted"
                value={treesPlanted}
                onChange={setTreesPlanted}
              />
              <NumberField
                label="Growth Horizon (years)"
                value={treeYears}
                onChange={setTreeYears}
              />
              <div className="space-y-1 rounded-lg bg-forest-50 p-3 text-xs text-forest-950 dark:bg-forest-950/40 dark:text-forest-100">
                <div>
                  Surviving Trees (80% survival assumption): <strong>{treeResult.survivingTrees}</strong>
                </div>
                <div>
                  Illustrative CO₂ Sequestered (~21 kg/tree/yr):{' '}
                  <strong>
                    {treeResult.totalCo2SequesteredKg} kg ({treeResult.totalTonnes} tonnes)
                  </strong>
                </div>
                <p className="pt-1 text-slate-600 dark:text-slate-300">
                  Note: Tree planting complements—never replaces—direct fossil-fuel emission cuts.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
      {label}
      <input
        type="number"
        min={0}
        value={value}
        onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
      />
    </label>
  );
}

function drawGreenhouseCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: GreenhouseState,
) {
  ctx.clearRect(0, 0, w, h);

  // Outer space top -> atmosphere -> Earth surface bottom
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0f172a');
  bg.addColorStop(0.28, '#1e3a8a');
  bg.addColorStop(0.75, '#7dd3fc');
  bg.addColorStop(1, '#15803d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Earth surface crust
  ctx.fillStyle = '#166534';
  ctx.fillRect(0, h - 58, w, 58);

  // GHG atmospheric blanket band
  const ghgOpacity = 0.08 + state.trappedInfraredFraction * 0.72;
  ctx.fillStyle = `rgba(245, 158, 11, ${ghgOpacity})`;
  ctx.fillRect(0, 88, w, 90);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(0, 88, w, 90);
  ctx.setLineDash([]);

  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText(
    `Greenhouse Gas Layer (${state.co2EquivalentPpm} ppm CO₂ eq. | Traps ${Math.round(state.trappedInfraredFraction * 100)}% outgoing IR)`,
    16,
    108,
  );

  // Incoming yellow shortwave solar rays
  for (let i = 0; i < 6; i++) {
    const t = ((state.phase * 0.5 + i / 6) % 1 + 1) % 1;
    const startX = 75 + i * 38;
    const px = startX + t * 50;
    const py = 12 + t * (h - 72);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px - 8, py - 12);
    ctx.lineTo(px, py);
    ctx.stroke();
  }

  // Reflected shortwave rays (albedo)
  const reflectCount = Math.max(1, Math.round((state.reflectedSolarWm2 / 120) * 3));
  for (let i = 0; i < reflectCount; i++) {
    const t = ((state.phase * 0.45 + i / reflectCount) % 1 + 1) % 1;
    const px = 210 + i * 28 + t * 40;
    const py = h - 62 - t * (h - 80);
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + 8, py - 12);
    ctx.stroke();
  }

  // Outgoing red/orange infrared waves & trapped re-radiation downward
  for (let i = 0; i < 7; i++) {
    const t = ((state.phase * 0.35 + i / 7) % 1 + 1) % 1;
    const baseX = 360 + i * 44;
    const trapped = i / 7 < state.trappedInfraredFraction * 1.4;
    if (trapped) {
      // Bounces back down from GHG blanket
      const bounceY = t < 0.5 ? h - 58 - t * 2 * (h - 190) : 132 + (t - 0.5) * 2 * (h - 190);
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(baseX, bounceY, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const escY = h - 58 - t * (h - 68);
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(baseX, escY, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Legend annotations
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText(`Incoming Solar: ${state.incomingSolarWm2} W/m²`, 16, 28);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillText(`Reflected (Albedo): ${state.reflectedSolarWm2} W/m²`, 16, 48);
  ctx.fillStyle = '#fca5a5';
  ctx.fillText(
    `Outgoing to Space: ${state.outgoingSpaceIrWm2} W/m² | Model Temp: ${state.modelTempC} °C`,
    w - 375,
    28,
  );
}

function drawSeaLevelCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  phase: number,
  warmingC: number,
) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(0, 0, w, h);

  // Mountain & glacier retreating with warming
  ctx.fillStyle = '#64748b';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, 90);
  ctx.lineTo(140, 40);
  ctx.lineTo(290, 220);
  ctx.lineTo(w, 220);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  const glacierFactor = Math.max(0.15, 1 - (warmingC - 0.5) / 4.0);
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(40, 72);
  ctx.lineTo(140, 40);
  ctx.lineTo(140 + 115 * glacierFactor, 40 + 125 * glacierFactor);
  ctx.lineTo(70, 140);
  ctx.closePath();
  ctx.fill();

  // Rising sea level
  const seaRisePx = (warmingC - 0.5) * 18;
  const seaY = h - 75 - seaRisePx;
  ctx.fillStyle = 'rgba(2, 132, 199, 0.82)';
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 20) {
    const wave = Math.sin(x * 0.04 + phase * 3) * 4;
    ctx.lineTo(x, seaY + wave);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Coastal village houses showing flood exposure
  const villageX = 520;
  ctx.fillStyle = '#d97706';
  ctx.fillRect(villageX, h - 115, 42, 34);
  ctx.fillRect(villageX + 58, h - 108, 38, 28);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText(
    `Illustrative Warming: +${warmingC.toFixed(1)} °C | Glacier Mass Remaining: ${Math.round(glacierFactor * 100)}%`,
    18,
    26,
  );
  if (seaY < h - 98) {
    ctx.fillStyle = '#b91c1c';
    ctx.fillText('Warning: Low-lying coastal settlement inundated!', 430, 56);
  }
}
