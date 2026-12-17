import { useEffect, useMemo, useRef, useState } from 'react';
import { ENERGY_SOURCE_COMPARISON } from '../../datasets/environmentalData';
import { AnimationLoop } from '../../engine/core/animation';
import { calculateRainwaterHarvest } from '../../engine/core/calculations';
import { SimulationRunner } from '../../engine/core/simulation';
import {
  deforestationModel,
  type DeforestationParams,
  type DeforestationState,
} from '../../engine/simulations/deforestation';
import {
  waterCycleModel,
  type WaterCycleParams,
  type WaterCycleState,
} from '../../engine/simulations/waterCycle';
import { FormulaBlock } from '../../components/FormulaBlock';
import { SimulationToolbar } from '../../components/SimulationToolbar';
import { useSimulationStore } from '../../store/simulationStore';
import { EcoBarChart } from '../../viz/EnvironmentalCharts';

type ResourceTab = 'water-cycle' | 'rwh' | 'groundwater' | 'deforestation' | 'energy-compare';

export function NaturalResourcesLab() {
  const [tab, setTab] = useState<ResourceTab>('water-cycle');
  const waterCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const deforestCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const { isPlaying, speed, stepSignal, stepBackSignal, resetSignal, setObservation } =
    useSimulationStore();

  // Water cycle & groundwater runner
  const waterRunnerRef = useRef(
    new SimulationRunner<WaterCycleState, WaterCycleParams>(waterCycleModel),
  );
  const [solarIntensity, setSolarIntensity] = useState(70);
  const [rainfallRate, setRainfallRate] = useState(65);
  const [vegetationCover, setVegetationCover] = useState(70);
  const [groundwaterPumping, setGroundwaterPumping] = useState(35);
  const [waterState, setWaterState] = useState<WaterCycleState>(() =>
    waterRunnerRef.current.getState(),
  );

  // Deforestation runner
  const deforestRunnerRef = useRef(
    new SimulationRunner<DeforestationState, DeforestationParams>(deforestationModel),
  );
  const [forestCoveragePct, setForestCoveragePct] = useState(85);
  const [deforestRain, setDeforestRain] = useState(60);
  const [deforestState, setDeforestState] = useState<DeforestationState>(() =>
    deforestRunnerRef.current.getState(),
  );
  const [stepCount, setStepCount] = useState(0);

  // Rainwater harvesting calculator
  const [roofAreaM2, setRoofAreaM2] = useState(120);
  const [annualRainMm, setAnnualRainMm] = useState(850);
  const [runoffCoeff, setRunoffCoeff] = useState(0.85);
  const rwhResult = useMemo(
    () => calculateRainwaterHarvest(roofAreaM2, annualRainMm, runoffCoeff),
    [roofAreaM2, annualRainMm, runoffCoeff],
  );

  const playingRef = useRef(isPlaying);
  const speedRef = useRef(speed);
  playingRef.current = isPlaying;
  speedRef.current = speed;

  useEffect(() => {
    waterRunnerRef.current.updateParams({
      solarIntensity,
      rainfallRate,
      vegetationCover,
      groundwaterPumping,
    });
  }, [solarIntensity, rainfallRate, vegetationCover, groundwaterPumping]);

  useEffect(() => {
    deforestRunnerRef.current.updateParams({
      forestCoveragePct,
      rainfallIntensity: deforestRain,
    });
  }, [forestCoveragePct, deforestRain]);

  useEffect(() => {
    if (tab === 'water-cycle' || tab === 'groundwater') {
      setObservation(
        tab === 'water-cycle' ? 'Hydrological Cycle Balance' : 'Aquifer Recharge vs Extraction',
        waterState.aquiferLevelPct < 30
          ? 'Groundwater table critically depleted! Lower pumping or boost vegetation & recharge.'
          : 'Vegetation slows runoff and increases aquifer infiltration.',
        [
          { label: 'Infiltration', value: `${waterState.infiltrationRate}` },
          { label: 'Runoff', value: `${waterState.surfaceRunoffRate}` },
          { label: 'Aquifer Level', value: `${waterState.aquiferLevelPct}%` },
        ],
        true,
      );
    } else if (tab === 'rwh') {
      setObservation(
        'Rooftop Rainwater Harvesting Potential',
        `A ${roofAreaM2} m² roof in ${annualRainMm} mm rainfall harvests ${rwhResult.volumeLitres.toLocaleString()} litres/year.`,
        [
          { label: 'Annual Harvest', value: `${rwhResult.volumeLitres.toLocaleString()} L` },
          { label: 'Tank Volume', value: `${rwhResult.volumeCubicMeters} m³` },
          { label: 'Person-Days (135 LPCD)', value: `${rwhResult.personDaysSupplied}` },
        ],
        true,
      );
    } else if (tab === 'deforestation') {
      setObservation(
        'Deforestation Ecological Impact',
        deforestState.currentCoverPct < 40
          ? 'Severe habitat fragmentation: biodiversity drops sharply while soil erosion and flash runoff surge.'
          : 'Intact forest canopy shields soil from raindrop impact and sustains water retention.',
        [
          { label: 'Forest Cover', value: `${deforestState.currentCoverPct}%` },
          { label: 'Biodiversity Index', value: `${deforestState.biodiversityIndex}/100` },
          { label: 'Soil Erosion Risk', value: `${deforestState.soilErosionRate}/100` },
          { label: 'Water Retention', value: `${deforestState.waterRetentionPct}%` },
        ],
        true,
      );
    }
  }, [tab, waterState, roofAreaM2, annualRainMm, rwhResult, deforestState, setObservation]);

  useEffect(() => {
    if (stepSignal === 0) return;
    if (tab === 'deforestation') {
      const next = deforestRunnerRef.current.stepOnce(speed);
      setDeforestState(next);
      setStepCount(deforestRunnerRef.current.getStepCount());
    } else {
      const next = waterRunnerRef.current.stepOnce(speed);
      setWaterState(next);
      setStepCount(waterRunnerRef.current.getStepCount());
    }
  }, [stepSignal, speed, tab]);

  useEffect(() => {
    if (stepBackSignal === 0) return;
    if (tab === 'deforestation') {
      const prev = deforestRunnerRef.current.stepBack();
      if (prev) {
        setDeforestState(prev);
        setStepCount(deforestRunnerRef.current.getStepCount());
      }
    } else {
      const prev = waterRunnerRef.current.stepBack();
      if (prev) {
        setWaterState(prev);
        setStepCount(waterRunnerRef.current.getStepCount());
      }
    }
  }, [stepBackSignal, tab]);

  useEffect(() => {
    if (resetSignal === 0) return;
    setSolarIntensity(70);
    setRainfallRate(65);
    setVegetationCover(70);
    setGroundwaterPumping(35);
    setForestCoveragePct(85);
    setDeforestRain(60);
    setWaterState(waterRunnerRef.current.reset(true));
    setDeforestState(deforestRunnerRef.current.reset(true));
    setStepCount(0);
  }, [resetSignal]);

  useEffect(() => {
    if (tab !== 'water-cycle' && tab !== 'groundwater') return;
    const canvas = waterCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let accum = 0;
    const loop = new AnimationLoop({
      onFrame: (dt) => {
        if (playingRef.current) {
          const next = waterRunnerRef.current.advance(dt, speedRef.current);
          accum += dt;
          if (accum >= 0.25) {
            accum = 0;
            setWaterState(next);
            setStepCount(waterRunnerRef.current.getStepCount());
          }
        }
        drawWaterCycleCanvas(
          ctx,
          canvas.width,
          canvas.height,
          waterRunnerRef.current.getState(),
          tab === 'groundwater',
        );
      },
    });
    loop.start();
    return () => loop.stop();
  }, [tab]);

  useEffect(() => {
    if (tab !== 'deforestation') return;
    const canvas = deforestCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let accum = 0;
    const loop = new AnimationLoop({
      onFrame: (dt) => {
        if (playingRef.current) {
          const next = deforestRunnerRef.current.advance(dt, speedRef.current);
          accum += dt;
          if (accum >= 0.2) {
            accum = 0;
            setDeforestState(next);
            setStepCount(deforestRunnerRef.current.getStepCount());
          }
        }
        drawDeforestationCanvas(ctx, canvas.width, canvas.height, deforestRunnerRef.current.getState());
      },
    });
    loop.start();
    return () => loop.stop();
  }, [tab]);

  return (
    <div className="space-y-4">
      <SimulationToolbar title="Natural Resources & Conservation Lab" stepCount={stepCount} />

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'water-cycle', label: '1. Water Cycle Sim' },
          { id: 'rwh', label: '2. Rainwater Harvesting' },
          { id: 'groundwater', label: '3. Groundwater Depletion' },
          { id: 'deforestation', label: '4. Deforestation Impact' },
          { id: 'energy-compare', label: '5. Renewable vs Fossil' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as ResourceTab)}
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

      {(tab === 'water-cycle' || tab === 'groundwater') && (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-8">
            <canvas ref={waterCanvasRef} width={720} height={330} className="h-auto w-full" />
          </div>
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-4">
            <h4 className="text-sm font-bold">
              {tab === 'water-cycle' ? 'Hydrological Controls' : 'Aquifer Extraction vs Recharge'}
            </h4>
            <Slider label="Solar Evaporation Drive" value={solarIntensity} min={20} max={100} unit="%" onChange={setSolarIntensity} />
            <Slider label="Monsoon Rainfall Rate" value={rainfallRate} min={5} max={100} unit="%" onChange={setRainfallRate} />
            <Slider label="Watershed Vegetation Cover" value={vegetationCover} min={0} max={100} unit="%" onChange={setVegetationCover} />
            <Slider label="Borewell Groundwater Pumping" value={groundwaterPumping} min={0} max={100} unit="%" onChange={setGroundwaterPumping} />
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded bg-skywater-50 p-2 dark:bg-skywater-950/40">
                Aquifer Table: <strong>{waterState.aquiferLevelPct}%</strong>
              </div>
              <div className="rounded bg-emerald-50 p-2 dark:bg-emerald-950/40">
                Infiltration: <strong>{waterState.infiltrationRate}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'rwh' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
            <h4 className="text-sm font-bold">Rooftop Rainwater Harvesting Calculator</h4>
            <Slider label="Catchment Roof Area (A)" value={roofAreaM2} min={20} max={1000} step={10} unit=" m²" onChange={setRoofAreaM2} />
            <Slider label="Annual Rainfall (R)" value={annualRainMm} min={200} max={3000} step={50} unit=" mm" onChange={setAnnualRainMm} />
            <div>
              <label className="block text-xs font-medium">Roof Surface Runoff Coefficient (C)</label>
              <select
                value={runoffCoeff}
                onChange={(e) => setRunoffCoeff(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
              >
                <option value={0.9}>Galvanized Metal / Tile Roof (C = 0.90)</option>
                <option value={0.85}>Concrete RCC Roof (C = 0.85)</option>
                <option value={0.65}>Brick Terrace / Paved Courtyard (C = 0.65)</option>
                <option value={0.2}>Unpaved Vegetated Ground (C = 0.20)</option>
              </select>
            </div>
          </div>
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
            <FormulaBlock
              latex={`V = A \\times R \\times C = ${roofAreaM2} \\times ${annualRainMm} \\times ${runoffCoeff} = ${rwhResult.volumeLitres.toLocaleString()}\\;\\text{L/year}`}
            />
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-lg bg-skywater-50 p-3 dark:bg-skywater-950/40">
                <div className="text-slate-500">Annual Volume</div>
                <div className="text-base font-bold text-skywater-800 dark:text-skywater-200">
                  {rwhResult.volumeLitres.toLocaleString()} L
                </div>
              </div>
              <div className="rounded-lg bg-emerald-50 p-3 dark:bg-emerald-950/40">
                <div className="text-slate-500">Sump Capacity</div>
                <div className="text-base font-bold text-emerald-800 dark:text-emerald-200">
                  {rwhResult.volumeCubicMeters} m³
                </div>
              </div>
              <div className="rounded-lg bg-amber-50 p-3 dark:bg-amber-950/40">
                <div className="text-slate-500">135-LPCD Supply</div>
                <div className="text-base font-bold text-amber-800 dark:text-amber-200">
                  {rwhResult.personDaysSupplied} person-days
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'deforestation' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-8">
            <canvas ref={deforestCanvasRef} width={720} height={330} className="h-auto w-full" />
          </div>
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-4">
            <h4 className="text-sm font-bold">Forest Cover Controls</h4>
            <Slider label="Target Forest Coverage" value={forestCoveragePct} min={5} max={100} unit="%" onChange={setForestCoveragePct} />
            <Slider label="Monsoon Rainfall Intensity" value={deforestRain} min={20} max={100} unit="%" onChange={setDeforestRain} />
            <div className="space-y-1.5 rounded-lg bg-slate-100 p-3 text-xs dark:bg-slate-800">
              <div>Habitat Availability: <strong>{deforestState.habitatAvailabilityPct}%</strong></div>
              <div>Biodiversity Index: <strong>{deforestState.biodiversityIndex}/100</strong></div>
              <div>Soil Erosion Risk: <strong className={deforestState.soilErosionRate > 55 ? 'text-red-600' : ''}>{deforestState.soilErosionRate}/100</strong></div>
              <div>Water Retention: <strong>{deforestState.waterRetentionPct}%</strong></div>
            </div>
          </div>
        </div>
      )}

      {tab === 'energy-compare' && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <EcoBarChart
            title="Renewable vs Non-Renewable Resources: Illustrative CO₂ & Water Footprint"
            labels={ENERGY_SOURCE_COMPARISON.map((e) => e.source)}
            yLabel="Value (g CO₂e/kWh or L/MWh ÷ 10)"
            datasets={[
              {
                label: 'CO₂ Intensity (g CO₂e/kWh)',
                data: ENERGY_SOURCE_COMPARISON.map((e) => e.illustrativeCo2gPerKwh),
                backgroundColor: '#f97316',
              },
              {
                label: 'Cooling/Process Water (×10 L/MWh)',
                data: ENERGY_SOURCE_COMPARISON.map((e) => Math.round(e.waterUseLitersPerMwh / 10)),
                backgroundColor: '#0284c7',
              },
            ]}
          />
        </div>
      )}
    </div>
  );
}

function Slider({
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
        className="mt-1 w-full accent-skywater-600"
      />
    </div>
  );
}

function drawWaterCycleCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: WaterCycleState,
  highlightGroundwater: boolean,
) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(0, 0, w, h * 0.65);

  // Land slope + river/ocean basin
  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.42);
  ctx.lineTo(w * 0.56, h * 0.62);
  ctx.lineTo(w, h * 0.62);
  ctx.lineTo(w, h * 0.72);
  ctx.lineTo(0, h * 0.72);
  ctx.closePath();
  ctx.fill();

  // Subsoil & porous aquifer layer
  ctx.fillStyle = '#78350f';
  ctx.fillRect(0, h * 0.72, w * 0.65, h * 0.28);

  const aquiferHeight = (state.aquiferLevelPct / 100) * (h * 0.24);
  ctx.fillStyle = highlightGroundwater ? '#0284c7' : '#0ea5e9';
  ctx.fillRect(0, h - aquiferHeight, w * 0.65, aquiferHeight);

  // Ocean/reservoir right
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(w * 0.65, h * 0.62, w * 0.35, h * 0.38);

  // Cloud
  const cloudX = 160 + Math.sin(state.phase * 0.4) * 25;
  ctx.fillStyle = `rgba(248, 250, 252, ${0.65 + (state.condensationCloudLoad / 100) * 0.35})`;
  ctx.beginPath();
  ctx.arc(cloudX, 68, 28, 0, Math.PI * 2);
  ctx.arc(cloudX + 32, 62, 34, 0, Math.PI * 2);
  ctx.arc(cloudX + 68, 70, 26, 0, Math.PI * 2);
  ctx.fill();

  // Raindrops
  const dropCount = Math.round((state.precipitationFlow / 100) * 20);
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2;
  for (let i = 0; i < dropCount; i++) {
    const t = ((state.phase * 1.4 + i / Math.max(1, dropCount)) % 1 + 1) % 1;
    const dx = cloudX - 10 + (i % 7) * 16;
    const dy = 96 + t * 90;
    ctx.beginPath();
    ctx.moveTo(dx, dy);
    ctx.lineTo(dx - 3, dy + 9);
    ctx.stroke();
  }

  // Evaporation arrows rising from ocean
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const t = ((state.phase * 0.6 + i * 0.25) % 1 + 1) % 1;
    const ex = w * 0.72 + i * 42;
    const ey = h * 0.6 - t * 90;
    ctx.beginPath();
    ctx.moveTo(ex, ey + 14);
    ctx.lineTo(ex, ey);
    ctx.stroke();
  }

  // Labels
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText(`Precipitation: ${state.precipitationFlow} | Infiltration: ${state.infiltrationRate}`, 14, 24);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`Aquifer Water Table: ${state.aquiferLevelPct}%`, 18, h - 14);
  ctx.fillText(`Evaporation: ${state.evaporationRate}`, w * 0.72, h * 0.78);
}

function drawDeforestationCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: DeforestationState,
) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(0, 0, w, h * 0.62);

  // Soil shifts from rich dark organic topsoil to eroded pale tan
  const erosionFactor = state.soilErosionRate / 100;
  ctx.fillStyle = erosionFactor > 0.5 ? '#c29b70' : '#65a30d';
  ctx.fillRect(0, h * 0.62, w, h * 0.38);

  // Draw 18 tree slots; active count mirrors currentCoverPct
  const totalSlots = 18;
  const liveTrees = Math.round((state.currentCoverPct / 100) * totalSlots);

  for (let i = 0; i < totalSlots; i++) {
    const tx = 36 + i * 38;
    const ty = h * 0.62 + (i % 2) * 14;
    if (i < liveTrees) {
      // Healthy tree
      ctx.fillStyle = '#78350f';
      ctx.fillRect(tx - 4, ty - 28, 8, 28);
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.arc(tx, ty - 42, 18, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Cleared stump
      ctx.fillStyle = '#78350f';
      ctx.fillRect(tx - 5, ty - 8, 10, 8);
    }
  }

  // Animated muddy runoff particles proportional to erosion
  const siltCount = Math.round((state.soilErosionRate / 100) * 16);
  ctx.fillStyle = '#92400e';
  for (let i = 0; i < siltCount; i++) {
    const px = ((state.phase * 70 + i * 48) % (w - 20)) + 10;
    const py = h * 0.72 + ((i * 19) % 70);
    ctx.beginPath();
    ctx.arc(px, py, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(
    `Forest Cover: ${state.currentCoverPct}% | Biodiversity: ${state.biodiversityIndex}/100 | Erosion Risk: ${state.soilErosionRate}/100`,
    16,
    26,
  );
}
