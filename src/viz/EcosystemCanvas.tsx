import { useEffect, useRef, useState } from 'react';
import { AnimationLoop, clamp } from '../engine/core/animation';
import { calculateTrophicEnergy } from '../engine/core/calculations';
import { SimulationToolbar } from '../components/SimulationToolbar';
import { useSimulationStore } from '../store/simulationStore';
import { EcoLineChart } from './EnvironmentalCharts';

interface EcosystemNode {
  id: 'sun' | 'producer' | 'herbivore' | 'carnivore' | 'decomposer';
  label: string;
  xRatio: number;
  yRatio: number;
  color: string;
  role: string;
  detail: string;
  energyNote: string;
}

const ECOSYSTEM_NODES: EcosystemNode[] = [
  {
    id: 'sun',
    label: 'Sunlight (Solar Input)',
    xRatio: 0.14,
    yRatio: 0.2,
    color: '#f59e0b',
    role: 'Primary Abiotic Energy Source',
    detail: 'Drives photosynthesis in green plants and warms the biosphere. Almost all food webs begin with solar photons.',
    energyNote: '100% incident photosynthetically active radiation entering the model.',
  },
  {
    id: 'producer',
    label: 'Producers (Plants & Algae)',
    xRatio: 0.28,
    yRatio: 0.68,
    color: '#16a34a',
    role: 'Trophic Level 1 (Autotrophs)',
    detail: 'Convert CO₂, water, and sunlight into glucose biomass while releasing oxygen. Support every consumer level above.',
    energyNote: 'Stores 100% of net primary ecosystem energy (e.g., 10,000 kJ).',
  },
  {
    id: 'herbivore',
    label: 'Herbivores (Primary Consumers)',
    xRatio: 0.52,
    yRatio: 0.55,
    color: '#0284c7',
    role: 'Trophic Level 2 (e.g., Deer, Grasshopper)',
    detail: 'Feed directly on producers, transferring ~10% of plant energy into animal biomass while losing ~90% as heat and respiration.',
    energyNote: 'Receives ~10% of producer energy (1,000 kJ).',
  },
  {
    id: 'carnivore',
    label: 'Carnivores (Secondary/Top)',
    xRatio: 0.77,
    yRatio: 0.38,
    color: '#dc2626',
    role: 'Trophic Level 3–4 (e.g., Frog, Hawk, Tiger)',
    detail: 'Regulate herbivore populations, preventing overgrazing and maintaining vegetation diversity (top-down trophic control).',
    energyNote: 'Receives ~1% at T3 (100 kJ) and ~0.1% at T4 (10 kJ).',
  },
  {
    id: 'decomposer',
    label: 'Decomposers (Fungi & Bacteria)',
    xRatio: 0.55,
    yRatio: 0.85,
    color: '#8c5c38',
    role: 'Nutrient Recyclers (Saprotrophs)',
    detail: 'Break down dead leaves, roots, and animal wastes into mineral nitrates, phosphates, and CO₂ returned to producers.',
    energyNote: 'Closes the matter cycle—without decomposers, nutrients lock up in dead biomass.',
  },
];

interface EcosystemCanvasProps {
  mode: 'basics' | 'biodiversity';
}

export function EcosystemCanvas({ mode }: EcosystemCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { isPlaying, speed, stepSignal, stepBackSignal, resetSignal, setObservation } =
    useSimulationStore();

  // Module 1 state
  const [selectedNodeId, setSelectedNodeId] = useState<EcosystemNode['id']>('producer');
  const [solarInputKJ, setSolarInputKJ] = useState(10000);

  // Module 3 population state
  const [producerPop, setProducerPop] = useState(80);
  const [herbivorePop, setHerbivorePop] = useState(45);
  const [carnivorePop, setCarnivorePop] = useState(18);
  const [decomposerPop, setDecomposerPop] = useState(70);

  const [stepCount, setStepCount] = useState(0);
  const [popHistory, setPopHistory] = useState<{
    labels: string[];
    producers: number[];
    herbivores: number[];
    carnivores: number[];
    decomposers: number[];
  }>({
    labels: ['t0'],
    producers: [80],
    herbivores: [45],
    carnivores: [18],
    decomposers: [70],
  });

  // Mutable animation refs to avoid React re-render overhead at 60 FPS
  const phaseRef = useRef(0);
  const playingRef = useRef(isPlaying);
  const speedRef = useRef(speed);
  const modeRef = useRef(mode);
  const selectedRef = useRef(selectedNodeId);
  const popsRef = useRef({
    p: producerPop,
    h: herbivorePop,
    c: carnivorePop,
    d: decomposerPop,
  });

  playingRef.current = isPlaying;
  speedRef.current = speed;
  modeRef.current = mode;
  selectedRef.current = selectedNodeId;

  useEffect(() => {
    popsRef.current = {
      p: producerPop,
      h: herbivorePop,
      c: carnivorePop,
      d: decomposerPop,
    };
  }, [producerPop, herbivorePop, carnivorePop, decomposerPop]);

  // Step population ecosystem dynamics when playing or stepped
  const advanceBiodiversityStep = () => {
    setPopHistory((prev) => {
      const p0 = popsRef.current.p;
      const h0 = popsRef.current.h;
      const c0 = popsRef.current.c;
      const d0 = popsRef.current.d;

      // Conceptual discrete ecological feedback equations
      const nutrientBoost = 0.6 + (d0 / 100) * 0.6;
      const nextP = clamp(p0 + 0.18 * p0 * (1 - p0 / 100) * nutrientBoost - 0.0045 * p0 * h0, 5, 100);
      const nextH = clamp(h0 + 0.0035 * p0 * h0 - 0.12 * h0 - 0.007 * h0 * c0, 3, 95);
      const nextC = clamp(c0 + 0.004 * h0 * c0 - 0.14 * c0, 1, 70);
      const detritusInput = (p0 * 0.25 + h0 * 0.4 + c0 * 0.5) * 0.9;
      const nextD = clamp(d0 + (detritusInput - d0 * 0.45) * 0.12, 10, 100);

      const rp = Math.round(nextP);
      const rh = Math.round(nextH);
      const rc = Math.round(nextC);
      const rd = Math.round(nextD);

      setProducerPop(rp);
      setHerbivorePop(rh);
      setCarnivorePop(rc);
      setDecomposerPop(rd);

      const stepNum = prev.labels.length;
      const maxLen = 16;
      const sliceIfNeeded = (arr: number[]) => (arr.length >= maxLen ? arr.slice(1) : arr);
      const sliceLabels = (arr: string[]) => (arr.length >= maxLen ? arr.slice(1) : arr);

      return {
        labels: [...sliceLabels(prev.labels), `t${stepNum}`],
        producers: [...sliceIfNeeded(prev.producers), rp],
        herbivores: [...sliceIfNeeded(prev.herbivores), rh],
        carnivores: [...sliceIfNeeded(prev.carnivores), rc],
        decomposers: [...sliceIfNeeded(prev.decomposers), rd],
      };
    });
  };

  // Update right-hand observation panel summary
  useEffect(() => {
    if (mode === 'basics') {
      const node = ECOSYSTEM_NODES.find((n) => n.id === selectedNodeId) ?? ECOSYSTEM_NODES[1];
      setObservation(
        `Ecosystem Component: ${node.label}`,
        `${node.role} — ${node.detail}`,
        [
          { label: 'Producers (T1)', value: `${calculateTrophicEnergy(solarInputKJ, 1)} kJ` },
          { label: 'Herbivores (T2)', value: `${calculateTrophicEnergy(solarInputKJ, 2)} kJ` },
          { label: 'Carnivores (T3)', value: `${calculateTrophicEnergy(solarInputKJ, 3)} kJ` },
          { label: 'Top Predators (T4)', value: `${calculateTrophicEnergy(solarInputKJ, 4)} kJ` },
        ],
        true,
      );
    } else {
      const balanceStatus =
        producerPop < 25
          ? 'Producer Collapse Risk (Overgrazing / Low Nutrients)'
          : carnivorePop < 4
            ? 'Top-Predator Loss (Herbivore Boom Warning)'
            : decomposerPop < 25
              ? 'Slow Nutrient Recycling'
              : 'Dynamic Trophic Balance';

      setObservation(
        'Virtual Ecosystem Population Balance',
        `${balanceStatus}. Adjust any trophic slider to see cascading changes across the food web.`,
        [
          { label: 'Producers', value: `${producerPop}%` },
          { label: 'Herbivores', value: `${herbivorePop}%` },
          { label: 'Carnivores', value: `${carnivorePop}%` },
          { label: 'Decomposers', value: `${decomposerPop}%` },
        ],
        true,
      );
    }
  }, [mode, selectedNodeId, solarInputKJ, producerPop, herbivorePop, carnivorePop, decomposerPop, setObservation]);

  // Respond to Step, StepBack, and Reset toolbar buttons
  useEffect(() => {
    if (stepSignal === 0) return;
    phaseRef.current += 0.6;
    setStepCount((c) => c + 1);
    if (mode === 'biodiversity') {
      advanceBiodiversityStep();
    }
  }, [stepSignal, mode]);

  useEffect(() => {
    if (stepBackSignal === 0) return;
    phaseRef.current = Math.max(0, phaseRef.current - 0.6);
    setStepCount((c) => Math.max(0, c - 1));
  }, [stepBackSignal]);

  useEffect(() => {
    if (resetSignal === 0) return;
    phaseRef.current = 0;
    setStepCount(0);
    setSolarInputKJ(10000);
    setProducerPop(80);
    setHerbivorePop(45);
    setCarnivorePop(18);
    setDecomposerPop(70);
    setPopHistory({
      labels: ['t0'],
      producers: [80],
      herbivores: [45],
      carnivores: [18],
      decomposers: [70],
    });
  }, [resetSignal]);

  // Periodic biodiversity simulation tick when playing
  useEffect(() => {
    if (mode !== 'biodiversity' || !isPlaying) return;
    const intervalMs = Math.max(450, Math.round(1400 / speed));
    const timer = window.setInterval(() => {
      setStepCount((c) => c + 1);
      advanceBiodiversityStep();
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [mode, isPlaying, speed]);

  // Canvas animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const loop = new AnimationLoop({
      onFrame: (dt) => {
        if (playingRef.current) {
          phaseRef.current += dt * speedRef.current;
        }
        drawEcosystemFrame(
          ctx,
          canvas.width,
          canvas.height,
          phaseRef.current,
          modeRef.current,
          selectedRef.current,
          popsRef.current,
        );
      },
    });
    loop.start();
    return () => loop.stop();
  }, []);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clickX = (e.clientX - rect.left) * scaleX;
    const clickY = (e.clientY - rect.top) * scaleY;

    let closest: EcosystemNode | null = null;
    let bestDist = 72;
    for (const node of ECOSYSTEM_NODES) {
      const nx = node.xRatio * canvas.width;
      const ny = node.yRatio * canvas.height;
      const dist = Math.hypot(clickX - nx, clickY - ny);
      if (dist < bestDist) {
        bestDist = dist;
        closest = node;
      }
    }
    if (closest) {
      setSelectedNodeId(closest.id);
    }
  };

  const selectedNode = ECOSYSTEM_NODES.find((n) => n.id === selectedNodeId) ?? ECOSYSTEM_NODES[1];

  return (
    <div className="space-y-4">
      <SimulationToolbar
        title={
          mode === 'basics'
            ? 'Animated Ecosystem Energy Flow & Food Web'
            : 'Virtual Ecosystem Population Dynamics'
        }
        stepCount={stepCount}
      />

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-b from-skywater-50 to-forest-50 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:to-slate-950">
            <canvas
              ref={canvasRef}
              width={760}
              height={380}
              onClick={handleCanvasClick}
              className="h-auto w-full cursor-pointer select-none"
            />
            <div className="border-t border-slate-200 bg-white/85 px-4 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-300">
              Tip: Click any node on the canvas (Sun, Producers, Herbivores, Carnivores, Decomposers) to inspect its ecological role.
            </div>
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-4">
          {mode === 'basics' ? (
            <>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-forest-700 dark:text-forest-400">
                  Selected Component
                </span>
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: selectedNode.color }}
                />
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                {selectedNode.label}
              </h4>
              <p className="text-xs font-medium text-skywater-700 dark:text-skywater-300">
                {selectedNode.role}
              </p>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {selectedNode.detail}
              </p>
              <div className="rounded-lg bg-emerald-50 p-2.5 text-xs text-forest-900 dark:bg-emerald-950/50 dark:text-emerald-200">
                <strong>Energy Transfer:</strong> {selectedNode.energyNote}
              </div>

              <div className="pt-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Producer Energy Captured (T1): {solarInputKJ.toLocaleString()} kJ
                </label>
                <input
                  type="range"
                  min={1000}
                  max={25000}
                  step={1000}
                  value={solarInputKJ}
                  onChange={(e) => setSolarInputKJ(Number(e.target.value))}
                  className="mt-1 w-full accent-forest-600"
                />
                <div className="mt-2 grid grid-cols-2 gap-1.5 text-xs">
                  <div className="rounded bg-slate-100 p-2 dark:bg-slate-800">
                    T1 Plants: <strong>{calculateTrophicEnergy(solarInputKJ, 1)} kJ</strong>
                  </div>
                  <div className="rounded bg-slate-100 p-2 dark:bg-slate-800">
                    T2 Herbivores: <strong>{calculateTrophicEnergy(solarInputKJ, 2)} kJ</strong>
                  </div>
                  <div className="rounded bg-slate-100 p-2 dark:bg-slate-800">
                    T3 Carnivores: <strong>{calculateTrophicEnergy(solarInputKJ, 3)} kJ</strong>
                  </div>
                  <div className="rounded bg-slate-100 p-2 dark:bg-slate-800">
                    T4 Apex: <strong>{calculateTrophicEnergy(solarInputKJ, 4)} kJ</strong>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Trophic Population Controls
              </h4>
              <SliderRow
                label="Producers (Plants)"
                value={producerPop}
                color="accent-forest-600"
                onChange={setProducerPop}
              />
              <SliderRow
                label="Herbivores (Grazers)"
                value={herbivorePop}
                color="accent-skywater-600"
                onChange={setHerbivorePop}
              />
              <SliderRow
                label="Carnivores (Predators)"
                value={carnivorePop}
                color="accent-red-600"
                onChange={setCarnivorePop}
              />
              <SliderRow
                label="Decomposers (Microbes)"
                value={decomposerPop}
                color="accent-amber-700"
                onChange={setDecomposerPop}
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setCarnivorePop(2);
                  }}
                  className="rounded-md bg-red-50 px-2 py-1 text-xs font-medium text-red-700 ring-1 ring-red-200 hover:bg-red-100 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-800"
                >
                  Test Predator Removal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDecomposerPop(12);
                  }}
                  className="rounded-md bg-amber-50 px-2 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-300 dark:ring-amber-800"
                >
                  Test Low Decomposers
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {mode === 'biodiversity' && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <EcoLineChart
            title="Illustrative Ecosystem Population Trajectory Across Time Steps"
            labels={popHistory.labels}
            yLabel="Population Index (%)"
            datasets={[
              {
                label: 'Producers',
                data: popHistory.producers,
                borderColor: '#16a34a',
                backgroundColor: 'rgba(22,163,74,0.15)',
              },
              {
                label: 'Herbivores',
                data: popHistory.herbivores,
                borderColor: '#0284c7',
                backgroundColor: 'rgba(2,132,199,0.15)',
              },
              {
                label: 'Carnivores',
                data: popHistory.carnivores,
                borderColor: '#dc2626',
                backgroundColor: 'rgba(220,38,38,0.15)',
              },
              {
                label: 'Decomposers',
                data: popHistory.decomposers,
                borderColor: '#a67449',
                backgroundColor: 'rgba(166,116,73,0.15)',
              },
            ]}
          />
        </div>
      )}
    </div>
  );
}

function SliderRow({
  label,
  value,
  color,
  onChange,
}: {
  label: string;
  value: number;
  color: string;
  onChange: (val: number) => void;
}) {
  return (
    <div>
      <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
        <span>{label}</span>
        <span className="font-mono font-semibold">{value}%</span>
      </div>
      <input
        type="range"
        min={2}
        max={100}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`mt-1 w-full ${color}`}
      />
    </div>
  );
}

function drawEcosystemFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  phase: number,
  mode: 'basics' | 'biodiversity',
  selectedId: EcosystemNode['id'],
  pops: { p: number; h: number; c: number; d: number },
) {
  ctx.clearRect(0, 0, w, h);

  // Sky and soil strata
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  skyGrad.addColorStop(0, '#bae6fd');
  skyGrad.addColorStop(1, '#f0fdf4');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h * 0.72);

  const soilGrad = ctx.createLinearGradient(0, h * 0.72, 0, h);
  soilGrad.addColorStop(0, '#8c5c38');
  soilGrad.addColorStop(1, '#4f3324');
  ctx.fillStyle = soilGrad;
  ctx.fillRect(0, h * 0.72, w, h * 0.28);

  // Grass line
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(0, h * 0.7, w, 8);

  const links: [EcosystemNode['id'], EcosystemNode['id'], string, number][] = [
    ['sun', 'producer', '#f59e0b', 5],
    ['producer', 'herbivore', '#16a34a', 4],
    ['herbivore', 'carnivore', '#0284c7', 3],
    ['producer', 'decomposer', '#65a30d', 2],
    ['herbivore', 'decomposer', '#64748b', 2],
    ['carnivore', 'decomposer', '#991b1b', 2],
    ['decomposer', 'producer', '#d97706', 3],
  ];

  const getPos = (id: EcosystemNode['id']) => {
    const n = ECOSYSTEM_NODES.find((item) => item.id === id)!;
    return { x: n.xRatio * w, y: n.yRatio * h, node: n };
  };

  // Draw flow connections & animated energy/nutrient particles
  for (let i = 0; i < links.length; i++) {
    const [fromId, toId, color, packetCount] = links[i];
    const from = getPos(fromId);
    const to = getPos(toId);

    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 3;
    ctx.setLineDash(fromId === 'decomposer' ? [6, 5] : []);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.restore();

    // Animated packets
    for (let k = 0; k < packetCount; k++) {
      const t = ((phase * 0.45 + k / packetCount + i * 0.13) % 1 + 1) % 1;
      const px = from.x + (to.x - from.x) * t;
      const py = from.y + (to.y - from.y) * t;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(px, py, fromId === 'sun' ? 4.5 : 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Draw nodes with dynamic scale in biodiversity mode
  for (const node of ECOSYSTEM_NODES) {
    const x = node.xRatio * w;
    const y = node.yRatio * h;
    let radius = 34;
    if (mode === 'biodiversity') {
      const scaleMap: Record<EcosystemNode['id'], number> = {
        sun: 32,
        producer: 20 + (pops.p / 100) * 26,
        herbivore: 18 + (pops.h / 100) * 24,
        carnivore: 16 + (pops.c / 100) * 24,
        decomposer: 18 + (pops.d / 100) * 22,
      };
      radius = scaleMap[node.id];
    }

    // Sun rays animation
    if (node.id === 'sun') {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(phase * 0.4);
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
      ctx.lineWidth = 2.5;
      for (let a = 0; a < 10; a++) {
        const ang = (a * Math.PI * 2) / 10;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * (radius + 4), Math.sin(ang) * (radius + 4));
        ctx.lineTo(Math.cos(ang) * (radius + 14), Math.sin(ang) * (radius + 14));
        ctx.stroke();
      }
      ctx.restore();
    }

    const isSelected = node.id === selectedId;
    ctx.save();
    ctx.fillStyle = node.color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = isSelected ? 4 : 2;
    ctx.strokeStyle = isSelected ? '#0f172a' : '#ffffff';
    ctx.stroke();

    // Node short badge text
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const shortLabels: Record<EcosystemNode['id'], string> = {
      sun: 'SUN',
      producer: mode === 'biodiversity' ? `P: ${pops.p}%` : 'PLANTS',
      herbivore: mode === 'biodiversity' ? `H: ${pops.h}%` : 'HERBIVORE',
      carnivore: mode === 'biodiversity' ? `C: ${pops.c}%` : 'CARNIVORE',
      decomposer: mode === 'biodiversity' ? `D: ${pops.d}%` : 'DECOMP.',
    };
    ctx.fillText(shortLabels[node.id], x, y + 4);
    ctx.restore();
  }

  // Heat loss arrows to sky (Second Law of Thermodynamics)
  ctx.save();
  ctx.fillStyle = '#b91c1c';
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText('~90% Energy Lost as Respiration Heat at Each Step', w * 0.44, 24);
  ctx.restore();
}
