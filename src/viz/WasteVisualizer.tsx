import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimationLoop } from '../engine/core/animation';
import { calculateWasteDiversion } from '../engine/core/calculations';
import { SimulationRunner } from '../engine/core/simulation';
import {
  compostingModel,
  type CompostParams,
  type CompostState,
} from '../engine/simulations/wasteManagement';
import { SimulationToolbar } from '../components/SimulationToolbar';
import { useSimulationStore } from '../store/simulationStore';

type WasteTab = 'segregation' | 'compost' | 'recycling' | 'calculator' | 'circular' | 'ewaste';

type BinType = 'wet' | 'dry' | 'hazardous' | 'ewaste';

interface WasteItem {
  id: string;
  name: string;
  correctBin: BinType;
  tip: string;
}

const WASTE_GAME_ITEMS: WasteItem[] = [
  { id: 'w1', name: 'Vegetable & fruit peels', correctBin: 'wet', tip: 'Compostable nitrogen-rich wet organic waste.' },
  { id: 'w2', name: 'Clean flattened cardboard box', correctBin: 'dry', tip: 'Dry fibre recyclable in blue paper stream.' },
  { id: 'w3', name: 'Old broken smartphone & charger', correctBin: 'ewaste', tip: 'Contains recoverable metals + toxic battery/solder.' },
  { id: 'w4', name: 'Used AA lithium battery', correctBin: 'hazardous', tip: 'Fire and heavy-metal hazard; never mix in general bins.' },
  { id: 'w5', name: 'Rinsed PET water bottle', correctBin: 'dry', tip: 'Clean rigid plastic goes to dry recycling.' },
  { id: 'w6', name: 'Tea leaves & coffee grounds', correctBin: 'wet', tip: 'Ideal green feedstock for composting or vermicomposting.' },
  { id: 'w7', name: 'Expired medicine blister pack', correctBin: 'hazardous', tip: 'Domestic hazardous biomedical/chemical waste.' },
  { id: 'w8', name: 'Discarded laptop circuit board', correctBin: 'ewaste', tip: 'Send only to authorized EPR e-waste recyclers.' },
];

const BIN_META: { id: BinType; title: string; colorClass: string }[] = [
  { id: 'wet', title: 'Green Bin (Wet / Biodegradable)', colorClass: 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' },
  { id: 'dry', title: 'Blue Bin (Dry Recyclables)', colorClass: 'border-sky-500 bg-sky-50 dark:bg-sky-950/40' },
  { id: 'hazardous', title: 'Red Bin (Domestic Hazardous)', colorClass: 'border-red-500 bg-red-50 dark:bg-red-950/40' },
  { id: 'ewaste', title: 'Purple Bin (E-Waste Collection)', colorClass: 'border-purple-500 bg-purple-50 dark:bg-purple-950/40' },
];

const EWASTE_QUIZ = [
  {
    item: 'CRT / Old Monitor & Circuit Solder',
    hazard: 'Lead (Pb) & Brominated Flame Retardants',
    action: 'Hand over to authorized CPCB/SPCB e-waste dismantler',
    options: ['Lead & Flame Retardants', 'Pure Calcium Carbonate', 'Vitamin C'],
    correct: 0,
  },
  {
    item: 'CFL Fluorescent Lamp',
    hazard: 'Mercury (Hg) vapour',
    action: 'Store unbroken in protective box for hazardous collection',
    options: ['Liquid Nitrogen', 'Mercury Vapour', 'Table Salt'],
    correct: 1,
  },
  {
    item: 'Swollen Lithium-Ion Laptop Battery',
    hazard: 'Thermal runaway fire risk & Cobalt/Lithium leaching',
    action: 'Tape terminals and drop at certified battery collection point',
    options: ['Safe to crush in wet compost', 'Thermal runaway fire & heavy-metal risk', 'Dissolves harmlessly in rain'],
    correct: 1,
  },
];

export function WasteVisualizer() {
  const [tab, setTab] = useState<WasteTab>('segregation');
  const compostCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const recycleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const circularCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const { isPlaying, speed, stepSignal, stepBackSignal, resetSignal, setObservation } =
    useSimulationStore();

  // Drag & drop / accessible click-assign segregation state
  const [placements, setPlacements] = useState<Record<string, BinType>>({});
  const [selectedItemId, setSelectedItemId] = useState<string | null>(WASTE_GAME_ITEMS[0].id);

  // Composting sim
  const compostRunnerRef = useRef(new SimulationRunner<CompostState, CompostParams>(compostingModel));
  const [moisturePct, setMoisturePct] = useState(52);
  const [cnRatio, setCnRatio] = useState(28);
  const [turningFreq, setTurningFreq] = useState(3);
  const [compostState, setCompostState] = useState<CompostState>(() => compostRunnerRef.current.getState());
  const [stepCount, setStepCount] = useState(0);

  // Waste generation calculator
  const [householdMembers, setHouseholdMembers] = useState(4);
  const [kgPerPersonDay, setKgPerPersonDay] = useState(0.45);
  const [compostSharePct, setCompostSharePct] = useState(50);
  const [recycleSharePct, setRecycleSharePct] = useState(30);

  // E-waste challenge answers
  const [ewastePicks, setEwastePicks] = useState<Record<number, number>>({});

  const playingRef = useRef(isPlaying);
  const speedRef = useRef(speed);
  playingRef.current = isPlaying;
  speedRef.current = speed;

  const segregationScore = useMemo(() => {
    let correct = 0;
    for (const item of WASTE_GAME_ITEMS) {
      if (placements[item.id] === item.correctBin) correct += 1;
    }
    return correct;
  }, [placements]);

  const wasteCalc = useMemo(() => {
    const monthlyTotalKg = Number((householdMembers * kgPerPersonDay * 30).toFixed(1));
    const compostedKg = (monthlyTotalKg * compostSharePct) / 100;
    const recycledKg = (monthlyTotalKg * Math.min(100 - compostSharePct, recycleSharePct)) / 100;
    return {
      monthlyTotalKg,
      ...calculateWasteDiversion(compostedKg, recycledKg, monthlyTotalKg),
    };
  }, [householdMembers, kgPerPersonDay, compostSharePct, recycleSharePct]);

  useEffect(() => {
    compostRunnerRef.current.updateParams({
      moisturePct,
      carbonNitrogenRatio: cnRatio,
      turningFrequencyPerWeek: turningFreq,
    });
  }, [moisturePct, cnRatio, turningFreq]);

  useEffect(() => {
    if (tab === 'segregation') {
      setObservation(
        'Source Segregation Challenge',
        `Sorted ${Object.keys(placements).length}/${WASTE_GAME_ITEMS.length} items (${segregationScore} correct). Drag items or click an item then click a bin.`,
        [{ label: 'Score', value: `${segregationScore} / ${WASTE_GAME_ITEMS.length}` }],
        true,
      );
    } else if (tab === 'compost') {
      setObservation(
        'Aerobic Composting Microbiome',
        `${compostState.compostReadiness}. Optimal moisture (45–60%), C:N (~25–30:1), and regular turning avoid anaerobic methane.`,
        [
          { label: 'Day', value: `${compostState.day}` },
          { label: 'Pile Temp', value: `${compostState.pileTempC} °C` },
          { label: 'Progress', value: `${compostState.decompositionPct}%` },
          { label: 'Odour Risk', value: compostState.odourRisk },
        ],
        true,
      );
    } else if (tab === 'calculator') {
      setObservation(
        'Monthly Waste Diversion Balance',
        `Diverting ${wasteCalc.diversionPct}% leaves only ${wasteCalc.landfillKg} kg/month for landfill.`,
        [
          { label: 'Total Waste', value: `${wasteCalc.monthlyTotalKg} kg/mo` },
          { label: 'Diverted', value: `${wasteCalc.divertedKg} kg/mo` },
          { label: 'Landfill', value: `${wasteCalc.landfillKg} kg/mo` },
        ],
        true,
      );
    }
  }, [tab, placements, segregationScore, compostState, wasteCalc, setObservation]);

  useEffect(() => {
    if (stepSignal === 0) return;
    const next = compostRunnerRef.current.stepOnce(speed);
    setCompostState(next);
    setStepCount(compostRunnerRef.current.getStepCount());
  }, [stepSignal, speed]);

  useEffect(() => {
    if (stepBackSignal === 0) return;
    const prev = compostRunnerRef.current.stepBack();
    if (prev) {
      setCompostState(prev);
      setStepCount(compostRunnerRef.current.getStepCount());
    }
  }, [stepBackSignal]);

  useEffect(() => {
    if (resetSignal === 0) return;
    setPlacements({});
    setEwastePicks({});
    const init = compostRunnerRef.current.reset(true);
    setCompostState(init);
    setStepCount(0);
  }, [resetSignal]);

  // Composting animation
  useEffect(() => {
    if (tab !== 'compost') return;
    const canvas = compostCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let accum = 0;
    const loop = new AnimationLoop({
      onFrame: (dt) => {
        if (playingRef.current) {
          const next = compostRunnerRef.current.advance(dt, speedRef.current);
          accum += dt;
          if (accum >= 0.25) {
            accum = 0;
            setCompostState(next);
            setStepCount(compostRunnerRef.current.getStepCount());
          }
        }
        drawCompostCanvas(ctx, canvas.width, canvas.height, compostRunnerRef.current.getState());
      },
    });
    loop.start();
    return () => loop.stop();
  }, [tab]);

  // Recycling animation
  useEffect(() => {
    if (tab !== 'recycling' && tab !== 'circular') return;
    const canvas = tab === 'recycling' ? recycleCanvasRef.current : circularCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let phase = 0;
    const loop = new AnimationLoop({
      onFrame: (dt) => {
        if (playingRef.current) phase += dt * speedRef.current;
        if (tab === 'recycling') drawRecyclingProcess(ctx, canvas.width, canvas.height, phase);
        else drawCircularEconomy(ctx, canvas.width, canvas.height, phase);
      },
    });
    loop.start();
    return () => loop.stop();
  }, [tab]);

  const assignItemToBin = (itemId: string, bin: BinType) => {
    setPlacements((prev) => ({ ...prev, [itemId]: bin }));
    const nextUnassigned = WASTE_GAME_ITEMS.find((i) => i.id !== itemId && !placements[i.id]);
    setSelectedItemId(nextUnassigned?.id ?? null);
  };

  return (
    <div className="space-y-4">
      <SimulationToolbar title="Waste Management & Circular Economy Playground" stepCount={stepCount} />

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'segregation', label: '1. Waste Segregation Game' },
          { id: 'compost', label: '2. Virtual Composting' },
          { id: 'recycling', label: '3. Recycling Process' },
          { id: 'calculator', label: '4. Waste Calculator' },
          { id: 'circular', label: '5. Circular Economy' },
          { id: 'ewaste', label: '6. E-Waste Challenge' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as WasteTab)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === item.id
                ? 'bg-earth-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'segregation' && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold">Drag-and-Drop (or Click) Waste Segregation</h4>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Drag an item card onto the matching bin—or click an item, then click its destination bin.
              </p>
            </div>
            <div className="rounded-lg bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
              Score: {segregationScore} / {WASTE_GAME_ITEMS.length}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {WASTE_GAME_ITEMS.map((item) => {
              const placed = placements[item.id];
              const isCorrect = placed === item.correctBin;
              const isSelected = selectedItemId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', item.id)}
                  onClick={() => setSelectedItemId(item.id)}
                  className={`cursor-grab rounded-lg border px-3 py-2 text-xs font-medium transition ${
                    placed
                      ? isCorrect
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                        : 'border-red-500 bg-red-50 text-red-800 dark:bg-red-950/50 dark:text-red-200'
                      : isSelected
                        ? 'border-forest-600 bg-forest-50 ring-2 ring-forest-400 dark:bg-forest-950/40'
                        : 'border-slate-300 bg-stone-50 hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800'
                  }`}
                >
                  {item.name}
                  {placed && (
                    <span className="ml-1.5 font-bold">
                      {isCorrect ? '✓' : `✗ (${item.correctBin})`}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {BIN_META.map((bin) => {
              const itemsHere = WASTE_GAME_ITEMS.filter((i) => placements[i.id] === bin.id);
              return (
                <div
                  key={bin.id}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const id = e.dataTransfer.getData('text/plain');
                    if (id) assignItemToBin(id, bin.id);
                  }}
                  onClick={() => {
                    if (selectedItemId) assignItemToBin(selectedItemId, bin.id);
                  }}
                  className={`min-h-[125px] cursor-pointer rounded-xl border-2 border-dashed p-3 transition hover:shadow-sm ${bin.colorClass}`}
                >
                  <div className="text-xs font-bold">{bin.title}</div>
                  <div className="mt-2 space-y-1">
                    {itemsHere.map((it) => (
                      <div
                        key={it.id}
                        className={`rounded px-2 py-1 text-[11px] ${
                          it.correctBin === bin.id
                            ? 'bg-emerald-600 text-white'
                            : 'bg-red-600 text-white'
                        }`}
                      >
                        {it.name} — {it.tip}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'compost' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-8">
            <canvas ref={compostCanvasRef} width={720} height={310} className="h-auto w-full" />
          </div>
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-4">
            <h4 className="text-sm font-bold">Compost Bin Controls</h4>
            <Slider label="Moisture (Ideal 45–60%)" value={moisturePct} min={15} max={85} unit="%" onChange={setMoisturePct} />
            <Slider label="C:N Ratio (Ideal 25–30:1)" value={cnRatio} min={10} max={50} unit=":1" onChange={setCnRatio} />
            <Slider label="Turning / Aeration (per week)" value={turningFreq} min={0} max={7} unit="×" onChange={setTurningFreq} />
            <div className="space-y-1 rounded-lg bg-earth-50 p-3 text-xs text-earth-900 dark:bg-slate-800 dark:text-slate-200">
              <div>Phase: <strong>{compostState.compostReadiness}</strong></div>
              <div>Core Temp: <strong>{compostState.pileTempC} °C</strong> | Decomposition: <strong>{compostState.decompositionPct}%</strong></div>
              <div>Odour Status: <strong>{compostState.odourRisk}</strong></div>
            </div>
          </div>
        </div>
      )}

      {tab === 'recycling' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <canvas ref={recycleCanvasRef} width={760} height={300} className="h-auto w-full" />
        </div>
      )}

      {tab === 'circular' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <canvas ref={circularCanvasRef} width={760} height={320} className="h-auto w-full" />
        </div>
      )}

      {tab === 'calculator' && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h4 className="mb-3 text-sm font-bold">Household Waste Generation &amp; Diversion Calculator</h4>
          <div className="grid gap-4 sm:grid-cols-2">
            <Slider label="Household Members" value={householdMembers} min={1} max={12} unit=" people" onChange={setHouseholdMembers} />
            <Slider label="Generation Rate" value={kgPerPersonDay} min={0.15} max={1.5} step={0.05} unit=" kg/person/day" onChange={setKgPerPersonDay} />
            <Slider label="Wet Waste Composted" value={compostSharePct} min={0} max={75} unit="%" onChange={setCompostSharePct} />
            <Slider label="Dry Waste Recycled" value={recycleSharePct} min={0} max={75} unit="%" onChange={setRecycleSharePct} />
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3 text-xs">
            <div className="rounded-lg bg-slate-100 p-3 dark:bg-slate-800">Monthly Total: <strong>{wasteCalc.monthlyTotalKg} kg</strong></div>
            <div className="rounded-lg bg-emerald-50 p-3 dark:bg-emerald-950/40">Diverted from Landfill: <strong>{wasteCalc.divertedKg} kg ({wasteCalc.diversionPct}%)</strong></div>
            <div className="rounded-lg bg-amber-50 p-3 dark:bg-amber-950/40">Residual Landfill Waste: <strong>{wasteCalc.landfillKg} kg</strong></div>
          </div>
        </div>
      )}

      {tab === 'ewaste' && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h4 className="text-sm font-bold">E-Waste Hazard &amp; Safe Disposal Challenge</h4>
          {EWASTE_QUIZ.map((q, idx) => {
            const pick = ewastePicks[idx];
            return (
              <div key={q.item} className="rounded-lg border border-slate-200 p-3 text-xs dark:border-slate-800">
                <div className="font-semibold text-slate-900 dark:text-white">
                  {idx + 1}. Identify the primary hazard in: {q.item}
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {q.options.map((opt, oIdx) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setEwastePicks((p) => ({ ...p, [idx]: oIdx }))}
                      className={`rounded border px-2.5 py-1 font-medium ${
                        pick === undefined
                          ? 'border-slate-300 hover:bg-slate-50 dark:border-slate-700'
                          : oIdx === q.correct
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                            : pick === oIdx
                              ? 'border-red-500 bg-red-50 text-red-800'
                              : 'border-slate-200 opacity-60'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {pick !== undefined && (
                  <div className="mt-1.5 text-slate-600 dark:text-slate-300">
                    <strong>Safe Disposal:</strong> {q.action}
                  </div>
                )}
              </div>
            );
          })}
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
        className="mt-1 w-full accent-earth-600"
      />
    </div>
  );
}

function drawCompostCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: CompostState,
) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#faf6f2';
  ctx.fillRect(0, 0, w, h);

  // Compost bin container
  ctx.fillStyle = '#78350f';
  ctx.fillRect(140, 75, 240, 185);

  // Humus colour transitions from fresh green/brown to dark rich compost
  const prog = state.decompositionPct / 100;
  const r = Math.round(115 - prog * 65);
  const g = Math.round(135 - prog * 95);
  const b = Math.round(52 - prog * 30);
  ctx.fillStyle = `rgb(${r},${g},${b})`;
  const pileHeight = 165 - prog * 45; // volume shrinks as organics mineralize
  ctx.fillRect(152, 250 - pileHeight, 216, pileHeight);

  // Thermometer gauge
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(450, 75, 28, 175);
  const tempFill = Math.min(1, Math.max(0.1, (state.pileTempC - 20) / 50)) * 165;
  ctx.fillStyle = state.pileTempC > 48 ? '#ef4444' : '#f59e0b';
  ctx.fillRect(454, 245 - tempFill, 20, tempFill);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText(`${state.pileTempC} °C`, 490, 165);
  ctx.fillText(`Day ${state.day} | ${state.decompositionPct}% Humus`, 140, 48);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(state.compostReadiness, 140, 285);
}

function drawRecyclingProcess(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  phase: number,
) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#f0fdf4';
  ctx.fillRect(0, 0, w, h);

  const stages = [
    { label: '1. Segregate', color: '#0284c7' },
    { label: '2. Collect & MRF Sort', color: '#16a34a' },
    { label: '3. Clean & Shred', color: '#eab308' },
    { label: '4. Remelt / Pulp', color: '#f97316' },
    { label: '5. New Product', color: '#15803d' },
  ];

  // Conveyor belt
  ctx.fillStyle = '#334155';
  ctx.fillRect(40, 175, w - 80, 18);

  stages.forEach((st, idx) => {
    const x = 60 + idx * 140;
    ctx.fillStyle = st.color;
    ctx.fillRect(x, 85, 112, 54);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText(st.label, x + 8, 116);
  });

  // Moving items along belt
  for (let i = 0; i < 6; i++) {
    const t = ((phase * 0.25 + i / 6) % 1 + 1) % 1;
    const ix = 50 + t * (w - 110);
    ctx.fillStyle = t > 0.78 ? '#22c55e' : '#38bdf8';
    ctx.fillRect(ix, 155, 16, 18);
  }

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('Material Recovery & Closed-Loop Recycling Flow', 40, 42);
}

function drawCircularEconomy(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  phase: number,
) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h / 2 + 10;
  const radius = 105;

  ctx.strokeStyle = '#16a34a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  const nodes = [
    'Eco-Design',
    'Clean Production',
    'Shared Use',
    'Repair & Refurbish',
    'Remanufacture',
    'Recycle',
  ];
  nodes.forEach((label, idx) => {
    const ang = (idx / nodes.length) * Math.PI * 2 - Math.PI / 2;
    const nx = cx + Math.cos(ang) * radius;
    const ny = cy + Math.sin(ang) * radius;
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(nx, ny, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, nx, ny + 42);
  });

  // Animated orbiting resource token
  const orbAng = phase * 1.1;
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(cx + Math.cos(orbAng) * radius, cy + Math.sin(orbAng) * radius, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('Circular Economy Loop: Keep Materials in Use & Regenerate Nature', 24, 30);
}
