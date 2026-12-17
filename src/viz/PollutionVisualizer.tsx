import { useEffect, useRef, useState } from 'react';
import { AnimationLoop } from '../engine/core/animation';
import { estimateIllustrativeAirQuality, estimateWaterQuality } from '../engine/core/calculations';
import { NOISE_SCALE_DATA } from '../datasets/environmentalData';
import { SimulationToolbar } from '../components/SimulationToolbar';
import { useSimulationStore } from '../store/simulationStore';

type PollutionTab = 'air' | 'water' | 'noise' | 'plastic' | 'source-id';

const SOURCE_CHALLENGES = [
  {
    id: 'src-1',
    clue: 'Downstream of an agricultural belt, river nitrates spike after monsoon rains, triggering green algal mats and night-time fish kills (DO < 2 mg/L).',
    options: ['Fertilizer Agricultural Runoff (Eutrophication)', 'Acoustic Traffic Noise', 'Photovoltaic Panel Reflection'],
    correct: 0,
    explanation: 'Excess NPK fertilizers wash into lakes/rivers, causing algal blooms whose microbial decay strips dissolved oxygen.',
  },
  {
    id: 'src-2',
    clue: 'On a calm winter morning with low wind (1.2 m/s) and shallow inversion, roadside PM2.5 climbs above 210 µg/m³ near diesel truck corridors.',
    options: ['Thermal Cooling Water Discharge', 'Vehicular Exhaust & Temperature Inversion', 'Composting Garden Leaves'],
    correct: 1,
    explanation: 'Low wind and shallow mixing height trap vehicular PM2.5 and NOx near ground level.',
  },
  {
    id: 'src-3',
    clue: 'River temperature rises +6 °C right beside a factory cooling pipe; dissolved oxygen drops even though sewage BOD is low.',
    options: ['Thermal Pollution', 'Noise Pollution', 'Plastic Microbead Litter'],
    correct: 0,
    explanation: 'Hot cooling water lowers oxygen solubility in water and stresses stenothermal aquatic organisms.',
  },
];

export function PollutionVisualizer() {
  const [tab, setTab] = useState<PollutionTab>('air');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { isPlaying, speed, stepSignal, resetSignal, setObservation } = useSimulationStore();

  // Air controls
  const [emissionIndex, setEmissionIndex] = useState(55);
  const [windSpeedMs, setWindSpeedMs] = useState(3.2);
  const [mixingHeightM, setMixingHeightM] = useState(600);

  // Water controls
  const [sewageLoad, setSewageLoad] = useState(40);
  const [riverFlow, setRiverFlow] = useState(65);
  const [thermalRiseC, setThermalRiseC] = useState(2);

  // Noise & Plastic controls
  const [noiseDb, setNoiseDb] = useState(68);
  const [singleUseRate, setSingleUseRate] = useState(65);
  const [cleanupRate, setCleanupRate] = useState(25);

  // Source ID quiz state
  const [sourceAnswers, setSourceAnswers] = useState<Record<string, number>>({});

  const phaseRef = useRef(0);
  const stateRef = useRef({
    tab,
    emissionIndex,
    windSpeedMs,
    mixingHeightM,
    sewageLoad,
    riverFlow,
    thermalRiseC,
    noiseDb,
    singleUseRate,
    cleanupRate,
  });
  stateRef.current = {
    tab,
    emissionIndex,
    windSpeedMs,
    mixingHeightM,
    sewageLoad,
    riverFlow,
    thermalRiseC,
    noiseDb,
    singleUseRate,
    cleanupRate,
  };

  const playingRef = useRef(isPlaying);
  const speedRef = useRef(speed);
  playingRef.current = isPlaying;
  speedRef.current = speed;

  const airRes = estimateIllustrativeAirQuality(emissionIndex, windSpeedMs, mixingHeightM);
  const waterRes = estimateWaterQuality(sewageLoad, riverFlow, thermalRiseC);
  const netPlasticRate = Math.max(0, singleUseRate - cleanupRate);

  useEffect(() => {
    if (tab === 'air') {
      setObservation(
        'Illustrative Air Dispersion Model',
        `Category: ${airRes.category.category}. ${airRes.category.healthImpact} (Conceptual box model—not a real-time CPCB sensor reading).`,
        [
          { label: 'Model AQI', value: `${airRes.aqi}` },
          { label: 'PM2.5', value: `${airRes.pm25} µg/m³` },
          { label: 'PM10', value: `${airRes.pm10} µg/m³` },
          { label: 'Wind', value: `${windSpeedMs} m/s` },
        ],
        true,
      );
    } else if (tab === 'water') {
      setObservation(
        'Illustrative River Water Quality Model',
        `Status: ${waterRes.status}. Higher organic sewage BOD and thermal discharge sharply reduce Dissolved Oxygen.`,
        [
          { label: 'Dissolved O₂', value: `${waterRes.dissolvedOxygenMgL} mg/L` },
          { label: 'BOD', value: `${waterRes.bodMgL} mg/L` },
          { label: 'Model pH', value: `${waterRes.ph}` },
        ],
        true,
      );
    } else if (tab === 'noise') {
      setObservation(
        'Acoustic Noise Exposure Visualizer',
        noiseDb > 85
          ? 'Hazardous decibel exposure—risk of hearing fatigue/damage without ear protection.'
          : noiseDb > 55
            ? 'Exceeds typical CPCB residential daytime limit (55 dB).'
            : 'Within comfortable quiet/residential classroom range.',
        [{ label: 'Sound Level', value: `${noiseDb} dB(A)` }],
        true,
      );
    } else if (tab === 'plastic') {
      setObservation(
        'Plastic Waste Accumulation Model',
        netPlasticRate > 35
          ? 'Plastic inflows exceed river cleanup, driving microplastic fragmentation downstream.'
          : 'Higher recovery and reduced single-use inputs curb marine plastic accumulation.',
        [
          { label: 'Net Accumulation Index', value: `${netPlasticRate}/100` },
          { label: 'Recovery Rate', value: `${cleanupRate}%` },
        ],
        true,
      );
    }
  }, [tab, airRes, waterRes, windSpeedMs, noiseDb, netPlasticRate, cleanupRate, setObservation]);

  useEffect(() => {
    if (stepSignal > 0) phaseRef.current += 0.7;
  }, [stepSignal]);

  useEffect(() => {
    if (resetSignal > 0) {
      phaseRef.current = 0;
      setEmissionIndex(55);
      setWindSpeedMs(3.2);
      setMixingHeightM(600);
      setSewageLoad(40);
      setRiverFlow(65);
      setThermalRiseC(2);
      setNoiseDb(68);
      setSingleUseRate(65);
      setCleanupRate(25);
      setSourceAnswers({});
    }
  }, [resetSignal]);

  useEffect(() => {
    if (tab === 'source-id') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const loop = new AnimationLoop({
      onFrame: (dt) => {
        if (playingRef.current) {
          phaseRef.current += dt * speedRef.current;
        }
        drawPollutionFrame(ctx, canvas.width, canvas.height, phaseRef.current, stateRef.current);
      },
    });
    loop.start();
    return () => loop.stop();
  }, [tab]);

  const tabs: { id: PollutionTab; label: string }[] = [
    { id: 'air', label: '1. Air Dispersion' },
    { id: 'water', label: '2. Water & DO Sag' },
    { id: 'noise', label: '3. Noise Level (dB)' },
    { id: 'plastic', label: '4. Plastic Accumulation' },
    { id: 'source-id', label: '5. Source Identification' },
  ];

  return (
    <div className="space-y-4">
      <SimulationToolbar
        title="Environmental Pollution Interactive Lab"
        supportsStepBack={false}
        badgeText="Illustrative Model (Distinguished from Measured Sensor Data)"
      />

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === t.id
                ? 'bg-forest-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab !== 'source-id' ? (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-8">
            <canvas ref={canvasRef} width={720} height={330} className="h-auto w-full" />
            <div className="border-t border-slate-200 bg-amber-50/70 px-4 py-2 text-xs text-amber-900 dark:border-slate-800 dark:bg-amber-950/30 dark:text-amber-200">
              Note: Values shown above are <strong>illustrative educational simulations</strong> demonstrating physical dispersion and oxygen-sag dynamics, not live local monitoring readings.
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-4">
            {tab === 'air' && (
              <>
                <h4 className="text-sm font-bold">Air Dispersion Parameters</h4>
                <ControlSlider
                  label="Emission Source Rate"
                  value={emissionIndex}
                  min={15}
                  max={100}
                  unit="%"
                  onChange={setEmissionIndex}
                />
                <ControlSlider
                  label="Wind Speed (u)"
                  value={windSpeedMs}
                  min={0.8}
                  max={10}
                  step={0.2}
                  unit=" m/s"
                  onChange={setWindSpeedMs}
                />
                <ControlSlider
                  label="Mixing Height (H)"
                  value={mixingHeightM}
                  min={150}
                  max={1200}
                  step={50}
                  unit=" m"
                  onChange={setMixingHeightM}
                />
                <div
                  className="rounded-lg p-3 text-white"
                  style={{ backgroundColor: airRes.category.color }}
                >
                  <div className="text-xs font-semibold uppercase">Model CPCB Band</div>
                  <div className="text-lg font-bold">
                    AQI {airRes.aqi} — {airRes.category.category}
                  </div>
                  <div className="text-xs opacity-95">
                    PM2.5: {airRes.pm25} µg/m³ | PM10: {airRes.pm10} µg/m³
                  </div>
                </div>
              </>
            )}

            {tab === 'water' && (
              <>
                <h4 className="text-sm font-bold">River Contamination Controls</h4>
                <ControlSlider
                  label="Untreated Sewage BOD Load"
                  value={sewageLoad}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={setSewageLoad}
                />
                <ControlSlider
                  label="River Dilution Flow"
                  value={riverFlow}
                  min={15}
                  max={100}
                  unit=" m³/s"
                  onChange={setRiverFlow}
                />
                <ControlSlider
                  label="Thermal Discharge (+ΔT)"
                  value={thermalRiseC}
                  min={0}
                  max={10}
                  step={0.5}
                  unit=" °C"
                  onChange={setThermalRiseC}
                />
                <div className="space-y-1 rounded-lg bg-skywater-50 p-3 text-xs dark:bg-skywater-950/40">
                  <div>
                    Dissolved Oxygen: <strong>{waterRes.dissolvedOxygenMgL} mg/L</strong> (Healthy &gt;= 6.0)
                  </div>
                  <div>
                    Model BOD: <strong>{waterRes.bodMgL} mg/L</strong> | pH: <strong>{waterRes.ph}</strong>
                  </div>
                  <div className="font-semibold text-skywater-900 dark:text-skywater-200">
                    {waterRes.status}
                  </div>
                </div>
              </>
            )}

            {tab === 'noise' && (
              <>
                <h4 className="text-sm font-bold">Noise Level (dB) Explorer</h4>
                <ControlSlider
                  label="Ambient Sound Level"
                  value={noiseDb}
                  min={20}
                  max={115}
                  unit=" dB(A)"
                  onChange={setNoiseDb}
                />
                <div className="space-y-1.5 pt-1">
                  {NOISE_SCALE_DATA.map((item) => (
                    <button
                      key={item.levelDb}
                      type="button"
                      onClick={() => setNoiseDb(item.levelDb)}
                      className="flex w-full items-center justify-between rounded border border-slate-200 px-2.5 py-1.5 text-left text-xs hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                    >
                      <span>{item.source}</span>
                      <span className="font-mono font-bold">{item.levelDb} dB</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {tab === 'plastic' && (
              <>
                <h4 className="text-sm font-bold">Plastic Waste Accumulation</h4>
                <ControlSlider
                  label="Single-Use Plastic Input"
                  value={singleUseRate}
                  min={5}
                  max={100}
                  unit="%"
                  onChange={setSingleUseRate}
                />
                <ControlSlider
                  label="Collection & Circular Recovery"
                  value={cleanupRate}
                  min={0}
                  max={95}
                  unit="%"
                  onChange={setCleanupRate}
                />
                <div className="rounded-lg bg-slate-100 p-3 text-xs dark:bg-slate-800">
                  Net Downstream Plastic Load: <strong>{netPlasticRate}%</strong>
                  <p className="mt-1 text-slate-600 dark:text-slate-300">
                    Sunlight UV + wave abrasion fragments macroplastics into persistent microplastics (&lt; 5 mm).
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h4 className="text-base font-bold">Pollution Source Identification Activity</h4>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Analyze each field scenario and diagnose the primary pollution source.
          </p>
          <div className="space-y-4">
            {SOURCE_CHALLENGES.map((ch, idx) => {
              const picked = sourceAnswers[ch.id];
              return (
                <div
                  key={ch.id}
                  className="rounded-lg border border-slate-200 p-4 dark:border-slate-800"
                >
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    Case {idx + 1}: {ch.clue}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {ch.options.map((opt, optIdx) => {
                      const isPicked = picked === optIdx;
                      const isCorrect = optIdx === ch.correct;
                      let btnStyle =
                        'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200';
                      if (picked !== undefined) {
                        if (isCorrect) {
                          btnStyle = 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200';
                        } else if (isPicked) {
                          btnStyle = 'border-red-500 bg-red-50 text-red-800 dark:bg-red-950/60 dark:text-red-200';
                        }
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSourceAnswers((s) => ({ ...s, [ch.id]: optIdx }))}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {picked !== undefined && (
                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                      <strong>Explanation:</strong> {ch.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function ControlSlider({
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

function drawPollutionFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  phase: number,
  s: {
    tab: PollutionTab;
    emissionIndex: number;
    windSpeedMs: number;
    mixingHeightM: number;
    sewageLoad: number;
    riverFlow: number;
    thermalRiseC: number;
    noiseDb: number;
    singleUseRate: number;
    cleanupRate: number;
  },
) {
  ctx.clearRect(0, 0, w, h);

  if (s.tab === 'air') {
    const air = estimateIllustrativeAirQuality(s.emissionIndex, s.windSpeedMs, s.mixingHeightM);
    const hazeAlpha = Math.min(0.65, air.pm25 / 320);

    // Sky + atmospheric inversion ceiling
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(0, 0, w, h);
    const ceilingY = Math.max(40, h - (s.mixingHeightM / 1200) * (h - 90) - 45);
    ctx.fillStyle = `rgba(120, 113, 108, ${hazeAlpha})`;
    ctx.fillRect(0, ceilingY, w, h - ceilingY - 45);

    // Mixing height dashed boundary
    ctx.strokeStyle = '#dc2626';
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(0, ceilingY);
    ctx.lineTo(w, ceilingY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#991b1b';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(`Mixing Ceiling (${s.mixingHeightM} m)`, 14, ceilingY - 6);

    // Ground & factory stack
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, h - 45, w, 45);
    ctx.fillStyle = '#334155';
    ctx.fillRect(65, h - 145, 55, 100);
    ctx.fillRect(82, h - 205, 22, 60);

    // Plume particles driven by wind speed
    const count = Math.round(s.emissionIndex * 0.85);
    for (let i = 0; i < count; i++) {
      const progress = ((phase * (0.15 + s.windSpeedMs * 0.05) + i / count) % 1 + 1) % 1;
      const px = 95 + progress * (w - 110);
      const spread = 12 + progress * (80 / Math.max(1, s.windSpeedMs * 0.45));
      const py = Math.max(
        ceilingY + 8,
        Math.min(h - 52, h - 205 + Math.sin(i * 2.3 + phase * 2) * spread),
      );
      ctx.fillStyle = `rgba(71, 85, 105, ${0.65 - progress * 0.35})`;
      ctx.beginPath();
      ctx.arc(px, py, 4 + progress * 7, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(`Model PM2.5: ${air.pm25} µg/m³ | AQI: ${air.aqi} (${air.category.category})`, 16, 26);
  } else if (s.tab === 'water') {
    const wq = estimateWaterQuality(s.sewageLoad, s.riverFlow, s.thermalRiseC);
    ctx.fillStyle = '#f0f9ff';
    ctx.fillRect(0, 0, w, h);

    // River banks
    ctx.fillStyle = '#84cc16';
    ctx.fillRect(0, 0, w, 65);
    ctx.fillRect(0, h - 65, w, 65);

    // River gradient shifting from clean blue upstream to brownish-green sag zone
    const riverGrad = ctx.createLinearGradient(0, 0, w, 0);
    riverGrad.addColorStop(0, '#0ea5e9');
    const sagColor = wq.dissolvedOxygenMgL < 3 ? '#78716c' : wq.dissolvedOxygenMgL < 5.5 ? '#65a30d' : '#0284c7';
    riverGrad.addColorStop(0.42, sagColor);
    riverGrad.addColorStop(1, '#38bdf8');
    ctx.fillStyle = riverGrad;
    ctx.fillRect(0, 65, w, h - 130);

    // Discharge pipe at x = 180
    ctx.fillStyle = '#334155';
    ctx.fillRect(160, 25, 36, 52);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText('Effluent Outfall', 132, 18);

    // Animated water flow ripples & O2 bubbles
    const flowVel = 0.2 + (s.riverFlow / 100) * 0.45;
    for (let i = 0; i < 26; i++) {
      const t = ((phase * flowVel + i / 26) % 1 + 1) % 1;
      const rx = t * w;
      const ry = 88 + ((i * 37) % (h - 176));
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(rx, ry, 18, 2.5);
    }

    // Fish icons upstream vs downstream
    const fishCount = wq.dissolvedOxygenMgL >= 5.5 ? 5 : wq.dissolvedOxygenMgL >= 3 ? 2 : 0;
    for (let f = 0; f < fishCount; f++) {
      const fx = 280 + ((f * 90 + phase * 35) % (w - 310));
      const fy = 120 + (f % 3) * 45;
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.ellipse(fx, fy, 11, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(
      `DO: ${wq.dissolvedOxygenMgL} mg/L | BOD: ${wq.bodMgL} mg/L | Status: ${wq.status}`,
      16,
      46,
    );
  } else if (s.tab === 'noise') {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    const amp = ((s.noiseDb - 15) / 100) * 95;
    const waveColor = s.noiseDb > 85 ? '#ef4444' : s.noiseDb > 55 ? '#f59e0b' : '#22c55e';
    ctx.strokeStyle = waveColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 4) {
      const y =
        h / 2 +
        Math.sin(x * 0.035 - phase * 6) * amp * Math.sin((x / w) * Math.PI) +
        Math.cos(x * 0.08 + phase * 9) * (amp * 0.25);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(`Sound Pressure Level: ${s.noiseDb} dB(A)`, 22, 36);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('Reference: CPCB Daytime Residential Limit = 55 dB(A) | Silence Zone = 50 dB(A)', 22, h - 22);
  } else if (s.tab === 'plastic') {
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(0, 0, w, h);
    // River flowing into ocean bay
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 80, w, h - 120);
    ctx.fillStyle = '#d6d3d1';
    ctx.fillRect(0, h - 40, w, 40);

    const netLoad = Math.max(2, s.singleUseRate - s.cleanupRate);
    const pieces = Math.round(netLoad * 0.7);
    for (let i = 0; i < pieces; i++) {
      const px = ((i * 53 + phase * 42) % (w - 30)) + 15;
      const py = 100 + ((i * 29) % (h - 155)) + Math.sin(phase * 3 + i) * 5;
      ctx.fillStyle = i % 3 === 0 ? '#ef4444' : i % 3 === 1 ? '#f8fafc' : '#facc15';
      ctx.fillRect(px, py, 10, 6);
    }

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(`Active Plastic Debris Load: ${Math.max(0, s.singleUseRate - s.cleanupRate)}% (Recovery: ${s.cleanupRate}%)`, 18, 34);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText('River Mouth → Coastal Gyre Accumulation', 18, 56);
  }
}
