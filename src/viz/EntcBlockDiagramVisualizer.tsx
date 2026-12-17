import { useEffect, useMemo, useRef, useState } from 'react';
import { Cpu, Radio, RefreshCw, Zap } from 'lucide-react';
import { AnimationLoop } from '../engine/core/animation';
import { FormulaBlock } from '../components/FormulaBlock';
import { SimulationToolbar } from '../components/SimulationToolbar';
import { useSimulationStore } from '../store/simulationStore';

type DiagramMode = 'iot-telemetry' | 'solar-mppt' | 'green-bts' | 'ewaste-pcb';

interface BlockInfo {
  id: string;
  label: string;
  shortLabel: string;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  role: string;
  details: string;
  signals: string;
}

const IOT_BLOCKS: BlockInfo[] = [
  {
    id: 'sensors',
    label: 'Environmental Sensors (PM2.5, pH, Temp)',
    shortLabel: '1. Sensors / Transducers',
    x: 28,
    y: 118,
    w: 132,
    h: 64,
    color: '#0284c7',
    role: 'Physical/Chemical → Analog Electrical Signal',
    details: 'Electrochemical gas cells, optical laser PM2.5 counters, and thermistors convert environmental parameters into millivolt or current (4–20 mA) signals.',
    signals: 'Output: 0–3.3 V / 4–20 mA analog signal',
  },
  {
    id: 'adc',
    label: 'Signal Conditioning & N-bit ADC',
    shortLabel: '2. Op-Amp + ADC',
    x: 192,
    y: 118,
    w: 132,
    h: 64,
    color: '#0d9488',
    role: 'Amplification, Anti-Aliasing & Quantization',
    details: 'Instrumentation op-amps amplify mV signals, RC/active low-pass filters prevent aliasing, and an N-bit SAR ADC quantizes voltage into discrete binary levels.',
    signals: 'SPI / I²C digital samples (V_LSB = V_ref / 2ⁿ)',
  },
  {
    id: 'mcu',
    label: 'Low-Power Microcontroller (MCU)',
    shortLabel: '3. MCU (Sleep + DSP)',
    x: 356,
    y: 118,
    w: 132,
    h: 64,
    color: '#16a34a',
    role: 'Data Framing, Calibration & Duty-Cycle Control',
    details: 'Applies sensor calibration curves, averages samples, formats telemetry frames, and enters microamp deep-sleep between transmissions to save energy.',
    signals: 'UART / SPI frame to RF module',
  },
  {
    id: 'rf',
    label: 'LoRa / 4G-5G RF Transceiver & Antenna',
    shortLabel: '4. RF Tx + Antenna',
    x: 520,
    y: 118,
    w: 142,
    h: 64,
    color: '#7c3aed',
    role: 'Modulation, PA & Wireless Telemetry Link',
    details: 'Modulates digital telemetry packets onto an RF carrier (e.g., 865–867 MHz LoRa ISM band in India or NB-IoT) and radiates via an impedance-matched 50 Ω antenna.',
    signals: 'EM wave → Gateway / CPCB Dashboard',
  },
  {
    id: 'solar-psu',
    label: 'Solar PV + MPPT Charger + LiFePO₄ Battery',
    shortLabel: '5. Solar + MPPT Power',
    x: 274,
    y: 232,
    w: 196,
    h: 58,
    color: '#d97706',
    role: 'Autonomous Renewable DC Supply (3.3 V / 5 V)',
    details: 'Harvests sunlight via a compact PV panel, charges a long-life LiFePO₄ battery through an MPPT buck converter, and feeds regulated 3.3 V LDO/buck rails.',
    signals: 'Regulated 3.3 V DC power bus',
  },
];

const MPPT_BLOCKS: BlockInfo[] = [
  {
    id: 'pv-array',
    label: 'Solar PV Array (DC Source)',
    shortLabel: '1. Solar PV Array',
    x: 28,
    y: 120,
    w: 128,
    h: 64,
    color: '#d97706',
    role: 'Photovoltaic DC Generation',
    details: 'Series-parallel silicon cells exhibit a non-linear I–V curve with a single Maximum Power Point (V_mpp, I_mpp) that shifts with irradiance and cell temperature.',
    signals: 'Variable DC Voltage (e.g., 30–40 V DC)',
  },
  {
    id: 'dc-dc',
    label: 'DC-DC Buck/Boost MPPT Stage',
    shortLabel: '2. MPPT DC-DC',
    x: 186,
    y: 120,
    w: 132,
    h: 64,
    color: '#0284c7',
    role: 'MOSFET PWM Impedance Matching',
    details: 'Perturb & Observe (P&O) microcontroller algorithm adjusts PWM duty cycle D of the MOSFET switch so input impedance matches the PV panel’s maximum power point.',
    signals: 'High-freq PWM (20–50 kHz) → Regulated DC Bus',
  },
  {
    id: 'bms',
    label: 'BMS & Battery Bank',
    shortLabel: '3. BMS + Battery',
    x: 186,
    y: 232,
    w: 132,
    h: 58,
    color: '#16a34a',
    role: 'Bidirectional Charge Balancing & Protection',
    details: 'Battery Management System monitors cell voltages, current, and temperature to prevent overcharge/deep-discharge and maximize battery cycle life.',
    signals: '48 V DC Storage Bus',
  },
  {
    id: 'inverter',
    label: 'Full-Bridge SPWM Inverter',
    shortLabel: '4. SPWM H-Bridge',
    x: 348,
    y: 120,
    w: 134,
    h: 64,
    color: '#7c3aed',
    role: 'DC → Sinusoidal Pulse-Width Modulated AC',
    details: 'Four IGBT/MOSFET switches driven by Sinusoidal PWM (carrier triangle vs 50 Hz sine reference) synthesize bipolar high-frequency pulses.',
    signals: 'Unfiltered SPWM pulse train',
  },
  {
    id: 'lc-filter',
    label: 'LC Low-Pass Filter & Smart Meter',
    shortLabel: '5. LC Filter + Grid',
    x: 512,
    y: 120,
    w: 146,
    h: 64,
    color: '#0f766e',
    role: 'Harmonic Removal → Clean 230 V, 50 Hz AC',
    details: 'Inductor-capacitor L-C low-pass filter attenuates switching harmonics, delivering a low-THD 230 V, 50 Hz pure sine wave to AC appliances or net meter.',
    signals: 'Clean 230 V AC, 50 Hz',
  },
];

const BTS_BLOCKS: BlockInfo[] = [
  {
    id: 'hybrid-psu',
    label: 'Solar + Wind + SMPS Rectifier (-48 V DC)',
    shortLabel: '1. Hybrid -48V DC Bus',
    x: 30,
    y: 120,
    w: 144,
    h: 66,
    color: '#d97706',
    role: 'Telecom Standard -48 V DC Renewable Supply',
    details: 'Modern green telecom towers prioritize solar/battery power over diesel generators, feeding a -48 V DC bus (chosen historically to minimize electrolytic corrosion).',
    signals: '-48 V DC High-Efficiency Bus',
  },
  {
    id: 'bbu',
    label: 'Baseband Unit (BBU) + AI/Sleep Controller',
    shortLabel: '2. BBU + Sleep Ctrl',
    x: 206,
    y: 120,
    w: 144,
    h: 66,
    color: '#0284c7',
    role: 'Digital Signal Processing & Traffic Scaling',
    details: 'Handles OFDM modulation, error coding, and dynamically puts unused RF carrier time-slots into micro-sleep during low night-time traffic.',
    signals: 'CPRI / eCPRI optical/digital link',
  },
  {
    id: 'pa',
    label: 'GaN / Doherty RF Power Amplifier',
    shortLabel: '3. High-Eff. GaN PA',
    x: 382,
    y: 120,
    w: 140,
    h: 66,
    color: '#16a34a',
    role: 'RF Amplification with Reduced Heat Loss',
    details: 'Gallium Nitride (GaN) Doherty PAs achieve higher drain efficiency (~55–65%) than legacy Class-AB silicon PAs, slashing air-conditioning cooling loads.',
    signals: 'Amplified RF carrier + low waste heat',
  },
  {
    id: 'antenna',
    label: 'MIMO Sector Antenna Array',
    shortLabel: '4. Sector Antenna',
    x: 554,
    y: 120,
    w: 132,
    h: 66,
    color: '#7c3aed',
    role: 'Directional Beamforming Coverage',
    details: 'Radiates focused beams toward active mobile users instead of wasting RF energy omnidirectionally, improving bits-per-joule energy efficiency.',
    signals: '4G / 5G Directional RF Beams',
  },
];

const PCB_BLOCKS: BlockInfo[] = [
  {
    id: 'pcb-in',
    label: 'EOL Telecom / Consumer PCB Intake',
    shortLabel: '1. E-Waste PCB Input',
    x: 26,
    y: 124,
    w: 134,
    h: 62,
    color: '#8c5c38',
    role: 'Collection & Hazardous Component Removal',
    details: 'Technicians safely remove lithium batteries, electrolytic capacitors, and mercury relays before mechanical processing to prevent fires and toxic spills.',
    signals: 'Depopulated bare/IC boards',
  },
  {
    id: 'shredder',
    label: 'Two-Stage Shredder & Pulverizer',
    shortLabel: '2. Shred & Granulate',
    x: 190,
    y: 124,
    w: 134,
    h: 62,
    color: '#475569',
    role: 'Liberating Metals from FR-4 Fiberglass',
    details: 'Granulates multi-layer FR-4 epoxy boards into fine particles (< 2 mm) so copper traces, gold bond wires, and resin separate cleanly.',
    signals: 'Mixed metallic + resin granules',
  },
  {
    id: 'eddy',
    label: 'Magnetic & Eddy-Current Separator',
    shortLabel: '3. Mag + Eddy Sort',
    x: 354,
    y: 124,
    w: 142,
    h: 62,
    color: '#0284c7',
    role: 'Electromagnetic Non-Ferrous Repulsion',
    details: 'Permanent magnets pull ferrous steel/iron; rotating high-speed magnetic drums induce eddy currents (Lenz’s Law) in copper & aluminium to fling them into clean bins.',
    signals: 'Separated Cu/Al vs FR-4 resin',
  },
  {
    id: 'recovery',
    label: 'Hydrometallurgical Cu/Au Refining',
    shortLabel: '4. Cu / Au Recovery',
    x: 526,
    y: 124,
    w: 146,
    h: 62,
    color: '#16a34a',
    role: 'Closed-Loop Secondary Electronics Metals',
    details: 'Controlled eco-leaching & electrowinning recover 95%+ copper, silver, and gold without toxic open-air acid burning, feeding new PCB fabrication.',
    signals: 'Pure Cu, Au, Pd ingots → Circular PCB',
  },
];

export function EntcBlockDiagramVisualizer() {
  const [mode, setMode] = useState<DiagramMode>('iot-telemetry');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { isPlaying, speed, stepSignal, stepBackSignal, resetSignal, setObservation } =
    useSimulationStore();

  // Interactive E&TC engineering parameters
  const [adcBits, setAdcBits] = useState(12);
  const [sampleIntervalSec, setSampleIntervalSec] = useState(15);
  const [mpptDutyPct, setMpptDutyPct] = useState(55);
  const [irradianceWm2, setIrradianceWm2] = useState(800);
  const [trafficLoadPct, setTrafficLoadPct] = useState(45);
  const [sleepEnabled, setSleepEnabled] = useState(true);
  const [stepCount, setStepCount] = useState(0);

  const blocks = useMemo(() => {
    switch (mode) {
      case 'iot-telemetry':
        return IOT_BLOCKS;
      case 'solar-mppt':
        return MPPT_BLOCKS;
      case 'green-bts':
        return BTS_BLOCKS;
      case 'ewaste-pcb':
        return PCB_BLOCKS;
    }
  }, [mode]);

  const [selectedBlockId, setSelectedBlockId] = useState<string>(IOT_BLOCKS[0].id);

  useEffect(() => {
    setSelectedBlockId(blocks[0].id);
  }, [blocks]);

  const selectedBlock = blocks.find((b) => b.id === selectedBlockId) ?? blocks[0];

  // E&TC quantitative indicators
  const lsbMv = Number(((3300 / Math.pow(2, adcBits))).toFixed(3));
  const avgIotCurrentMa = Number((0.08 + (1.8 * 18) / sampleIntervalSec).toFixed(2));
  const mpptMatchEfficiency = Math.round(
    100 - Math.abs(mpptDutyPct - (35 + (irradianceWm2 / 1000) * 35)) * 1.1,
  );
  const btsPowerKw = Number(
    (sleepEnabled ? 0.65 + (trafficLoadPct / 100) * 1.45 : 1.75 + (trafficLoadPct / 100) * 0.65).toFixed(2),
  );

  const phaseRef = useRef(0);
  const playingRef = useRef(isPlaying);
  const speedRef = useRef(speed);
  const stateRef = useRef({
    mode,
    selectedBlockId,
    adcBits,
    sampleIntervalSec,
    mpptDutyPct,
    irradianceWm2,
    trafficLoadPct,
    sleepEnabled,
    lsbMv,
    mpptMatchEfficiency,
    btsPowerKw,
  });

  playingRef.current = isPlaying;
  speedRef.current = speed;
  stateRef.current = {
    mode,
    selectedBlockId,
    adcBits,
    sampleIntervalSec,
    mpptDutyPct,
    irradianceWm2,
    trafficLoadPct,
    sleepEnabled,
    lsbMv,
    mpptMatchEfficiency,
    btsPowerKw,
  };

  useEffect(() => {
    if (mode === 'iot-telemetry') {
      setObservation(
        `E&TC IoT Block: ${selectedBlock.shortLabel}`,
        `${selectedBlock.role}. At ${adcBits}-bit ADC (Vref = 3.3 V), 1 LSB = ${lsbMv} mV.`,
        [
          { label: 'ADC Step (LSB)', value: `${lsbMv} mV` },
          { label: 'Levels (2ⁿ)', value: `${Math.pow(2, adcBits).toLocaleString()}` },
          { label: 'Avg Node Current', value: `${avgIotCurrentMa} mA` },
        ],
        true,
      );
    } else if (mode === 'solar-mppt') {
      setObservation(
        `Power Electronics: ${selectedBlock.shortLabel}`,
        `${selectedBlock.role}. Adjusting MPPT duty cycle D=${mpptDutyPct}% matches PV impedance.`,
        [
          { label: 'Irradiance', value: `${irradianceWm2} W/m²` },
          { label: 'MPPT Match', value: `${Math.max(40, mpptMatchEfficiency)}%` },
          { label: 'AC Output', value: '230 V / 50 Hz' },
        ],
        true,
      );
    } else if (mode === 'green-bts') {
      setObservation(
        `Green Telecom BTS: ${selectedBlock.shortLabel}`,
        `${selectedBlock.role}. Dynamic carrier sleep saves significant PA power at low traffic.`,
        [
          { label: 'Traffic Load', value: `${trafficLoadPct}%` },
          { label: 'BTS Power Draw', value: `${btsPowerKw} kW` },
          { label: 'Sleep Mode', value: sleepEnabled ? 'Active' : 'Disabled' },
        ],
        true,
      );
    } else {
      setObservation(
        `E-Waste PCB Lifecycle: ${selectedBlock.shortLabel}`,
        `${selectedBlock.role}. Authorized hydrometallurgical recovery prevents heavy-metal leaching.`,
        [{ label: 'Target Recovery', value: 'Cu, Au, Ag, Pd' }],
        true,
      );
    }
  }, [
    mode,
    selectedBlock,
    adcBits,
    lsbMv,
    avgIotCurrentMa,
    mpptDutyPct,
    irradianceWm2,
    mpptMatchEfficiency,
    trafficLoadPct,
    btsPowerKw,
    sleepEnabled,
    setObservation,
  ]);

  useEffect(() => {
    if (stepSignal === 0) return;
    phaseRef.current += 0.7;
    setStepCount((c) => c + 1);
  }, [stepSignal]);

  useEffect(() => {
    if (stepBackSignal === 0) return;
    phaseRef.current = Math.max(0, phaseRef.current - 0.7);
    setStepCount((c) => Math.max(0, c - 1));
  }, [stepBackSignal]);

  useEffect(() => {
    if (resetSignal === 0) return;
    phaseRef.current = 0;
    setStepCount(0);
    setAdcBits(12);
    setSampleIntervalSec(15);
    setMpptDutyPct(55);
    setIrradianceWm2(800);
    setTrafficLoadPct(45);
    setSleepEnabled(true);
  }, [resetSignal]);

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
        drawEntcDiagram(ctx, canvas.width, canvas.height, phaseRef.current, stateRef.current);
      },
    });
    loop.start();
    return () => loop.stop();
  }, []);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) * canvas.width) / rect.width;
    const y = ((e.clientY - rect.top) * canvas.height) / rect.height;

    const hit = blocks.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    if (hit) {
      setSelectedBlockId(hit.id);
    }
  };

  return (
    <div className="space-y-4">
      <SimulationToolbar
        title="Diploma E&TC Engineering — Animated Block Diagrams"
        stepCount={stepCount}
        badgeText="Electronics & Telecom Sustainability Lab"
      />

      {/* Diagram Selector */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'iot-telemetry', label: '1. IoT Env. Telemetry Node', icon: <Cpu className="h-3.5 w-3.5" /> },
          { id: 'solar-mppt', label: '2. Solar MPPT & SPWM Inverter', icon: <Zap className="h-3.5 w-3.5" /> },
          { id: 'green-bts', label: '3. Green Telecom Base Station', icon: <Radio className="h-3.5 w-3.5" /> },
          { id: 'ewaste-pcb', label: '4. E-Waste PCB Recovery Flow', icon: <RefreshCw className="h-3.5 w-3.5" /> },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setMode(item.id as DiagramMode)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              mode === item.id
                ? 'bg-skywater-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      {/* Main Animated Block Diagram Canvas + Interactive Block Inspector */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-8">
          <canvas
            ref={canvasRef}
            width={720}
            height={330}
            onClick={handleCanvasClick}
            className="h-auto w-full cursor-pointer select-none"
          />
          <div className="border-t border-slate-200 bg-skywater-50/70 px-4 py-2 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-300">
            Interactive Tip: Click any block in the animated block diagram to inspect its E&amp;TC hardware role, signals, and power/ADC behavior.
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wide text-skywater-700 dark:text-skywater-400">
              Selected Block
            </span>
            <h4 className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
              {selectedBlock.label}
            </h4>
            <p className="text-xs font-semibold text-forest-700 dark:text-forest-400">
              {selectedBlock.role}
            </p>
          </div>
          <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            {selectedBlock.details}
          </p>
          <div className="rounded-lg bg-stone-100 p-2 font-mono text-[11px] text-slate-800 dark:bg-slate-800 dark:text-slate-200">
            {selectedBlock.signals}
          </div>

          {/* Mode-Specific E&TC Parameter Sliders */}
          {mode === 'iot-telemetry' && (
            <div className="space-y-2.5 border-t border-slate-200 pt-3 dark:border-slate-800">
              <div className="text-xs font-bold">Telemetry Node Tuning</div>
              <label className="block text-xs">
                ADC Resolution: <strong>{adcBits}-bit</strong> (LSB = {lsbMv} mV)
                <input
                  type="range"
                  min={8}
                  max={16}
                  step={2}
                  value={adcBits}
                  onChange={(e) => setAdcBits(Number(e.target.value))}
                  className="mt-1 w-full accent-skywater-600"
                />
              </label>
              <label className="block text-xs">
                Tx Duty Interval: <strong>{sampleIntervalSec} s</strong> (Avg {avgIotCurrentMa} mA)
                <input
                  type="range"
                  min={5}
                  max={60}
                  step={5}
                  value={sampleIntervalSec}
                  onChange={(e) => setSampleIntervalSec(Number(e.target.value))}
                  className="mt-1 w-full accent-forest-600"
                />
              </label>
            </div>
          )}

          {mode === 'solar-mppt' && (
            <div className="space-y-2.5 border-t border-slate-200 pt-3 dark:border-slate-800">
              <div className="text-xs font-bold">Converter &amp; MPPT Tuning</div>
              <label className="block text-xs">
                Solar Irradiance: <strong>{irradianceWm2} W/m²</strong>
                <input
                  type="range"
                  min={200}
                  max={1000}
                  step={50}
                  value={irradianceWm2}
                  onChange={(e) => setIrradianceWm2(Number(e.target.value))}
                  className="mt-1 w-full accent-amber-600"
                />
              </label>
              <label className="block text-xs">
                PWM Duty Cycle (D): <strong>{mpptDutyPct}%</strong> (Match: {Math.max(40, mpptMatchEfficiency)}%)
                <input
                  type="range"
                  min={20}
                  max={80}
                  step={1}
                  value={mpptDutyPct}
                  onChange={(e) => setMpptDutyPct(Number(e.target.value))}
                  className="mt-1 w-full accent-skywater-600"
                />
              </label>
            </div>
          )}

          {mode === 'green-bts' && (
            <div className="space-y-2.5 border-t border-slate-200 pt-3 dark:border-slate-800">
              <div className="text-xs font-bold">Telecom Tower Power Tuning</div>
              <label className="block text-xs">
                Mobile Traffic Load: <strong>{trafficLoadPct}%</strong> ({btsPowerKw} kW)
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={trafficLoadPct}
                  onChange={(e) => setTrafficLoadPct(Number(e.target.value))}
                  className="mt-1 w-full accent-skywater-600"
                />
              </label>
              <label className="flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={sleepEnabled}
                  onChange={(e) => setSleepEnabled(e.target.checked)}
                  className="accent-forest-600"
                />
                Enable Dynamic Carrier Micro-Sleep Mode
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Quick E&TC Formula Reference */}
      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:grid-cols-2">
        <div>
          <div className="text-xs font-bold text-skywater-800 dark:text-skywater-300">
            ADC Quantization Resolution (Sensor Interface)
          </div>
          <FormulaBlock
            latex={`V_{\\text{LSB}} = \\frac{V_{\\text{ref}}}{2^n} = \\frac{3.3\\;\\text{V}}{2^{${adcBits}}} = ${lsbMv}\\;\\text{mV}`}
            className="text-xs"
          />
        </div>
        <div>
          <div className="text-xs font-bold text-forest-800 dark:text-forest-300">
            Boost / Buck MPPT Duty Cycle &amp; RF Path Loss
          </div>
          <FormulaBlock
            latex={`V_{\\text{out,buck}} = D \\cdot V_{\\text{in}}, \\quad \\text{FSPL(dB)} = 20\\log_{10}(d) + 20\\log_{10}(f) + 32.44`}
            className="text-xs"
          />
        </div>
      </div>
    </div>
  );
}

function drawEntcDiagram(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  phase: number,
  s: {
    mode: DiagramMode;
    selectedBlockId: string;
    adcBits: number;
    sampleIntervalSec: number;
    mpptDutyPct: number;
    irradianceWm2: number;
    trafficLoadPct: number;
    sleepEnabled: boolean;
    lsbMv: number;
    mpptMatchEfficiency: number;
    btsPowerKw: number;
  },
) {
  ctx.clearRect(0, 0, w, h);

  // Clean technical schematic grid background
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < w; gx += 24) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 0; gy < h; gy += 24) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  let activeBlocks: BlockInfo[] = IOT_BLOCKS;
  let title = 'Block Diagram 1: Solar-Powered IoT Environmental Telemetry Node';
  if (s.mode === 'solar-mppt') {
    activeBlocks = MPPT_BLOCKS;
    title = 'Block Diagram 2: Solar PV MPPT DC-DC + SPWM Inverter & LC Filter';
  } else if (s.mode === 'green-bts') {
    activeBlocks = BTS_BLOCKS;
    title = 'Block Diagram 3: Green Telecom Base Station (-48 V DC & Sleep-Mode PA)';
  } else if (s.mode === 'ewaste-pcb') {
    activeBlocks = PCB_BLOCKS;
    title = 'Block Diagram 4: E-Waste PCB Material Recovery & Circular Hardware Flow';
  }

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText(title, 22, 28);

  // Draw animated waveform preview at top strip
  if (s.mode === 'iot-telemetry') {
    drawMiniWave(ctx, 48, 48, 130, 38, phase, 'Analog Sensor (mV)', '#0284c7', 'analog');
    drawMiniWave(ctx, 212, 48, 130, 38, phase, `${s.adcBits}-bit Quantized`, '#0d9488', 'digital');
    drawMiniWave(ctx, 376, 48, 130, 38, phase, 'UART/SPI Frames', '#16a34a', 'pwm');
  } else if (s.mode === 'solar-mppt') {
    drawMiniWave(ctx, 48, 48, 130, 38, phase, 'PV DC Input', '#d97706', 'dc');
    drawMiniWave(ctx, 212, 48, 130, 38, phase, `PWM D=${s.mpptDutyPct}%`, '#0284c7', 'pwm');
    drawMiniWave(ctx, 515, 48, 140, 38, phase, 'Clean 50Hz AC', '#0f766e', 'analog');
  } else if (s.mode === 'green-bts') {
    drawMiniWave(ctx, 48, 48, 145, 38, phase, '-48 V DC Bus', '#d97706', 'dc');
    drawMiniWave(ctx, 225, 48, 145, 38, phase, s.sleepEnabled ? 'Micro-Sleep Duty' : 'Continuous Tx', '#0284c7', 'pwm');
  }

  // Draw connecting signal arrows + animated data/current packets
  const drawLink = (x1: number, y1: number, x2: number, y2: number, color: string, label?: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Arrowhead
    const ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 8 * Math.cos(ang - 0.45), y2 - 8 * Math.sin(ang - 0.45));
    ctx.lineTo(x2 - 8 * Math.cos(ang + 0.45), y2 - 8 * Math.sin(ang + 0.45));
    ctx.closePath();
    ctx.fill();

    // Animated moving signal dot
    for (let k = 0; k < 2; k++) {
      const t = ((phase * 0.65 + k * 0.5) % 1 + 1) % 1;
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t;
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    if (label) {
      ctx.fillStyle = '#475569';
      ctx.font = 'bold 10px ui-monospace, monospace';
      ctx.fillText(label, (x1 + x2) / 2 - 14, (y1 + y2) / 2 - 8);
    }
  };

  if (s.mode === 'iot-telemetry') {
    drawLink(160, 150, 192, 150, '#0284c7', 'mV');
    drawLink(324, 150, 356, 150, '#0d9488', 'SPI');
    drawLink(488, 150, 520, 150, '#16a34a', 'UART');
    // Power bus up from Solar MPPT to MCU & RF
    drawLink(372, 232, 412, 182, '#d97706', '3.3V');
    drawLink(440, 232, 570, 182, '#d97706', '3.3V');
    // Radiating RF waves from antenna
    drawRfWaves(ctx, 682, 140, phase, '#7c3aed', 1);
  } else if (s.mode === 'solar-mppt') {
    drawLink(156, 152, 186, 152, '#d97706', 'DC');
    drawLink(318, 152, 348, 152, '#0284c7', 'Bus');
    drawLink(482, 152, 512, 152, '#7c3aed', 'SPWM');
    drawLink(252, 184, 252, 232, '#16a34a', 'Chg');
  } else if (s.mode === 'green-bts') {
    drawLink(174, 153, 206, 153, '#d97706', '-48V');
    drawLink(350, 153, 382, 153, '#0284c7', 'eCPRI');
    drawLink(522, 153, 554, 153, '#16a34a', 'RF');
    drawRfWaves(ctx, 696, 142, phase, '#7c3aed', s.trafficLoadPct / 100);
  } else {
    drawLink(160, 155, 190, 155, '#8c5c38');
    drawLink(324, 155, 354, 155, '#475569');
    drawLink(496, 155, 526, 155, '#0284c7');
  }

  // Draw schematic blocks
  for (const b of activeBlocks) {
    const isSelected = b.id === s.selectedBlockId;
    ctx.save();
    ctx.fillStyle = b.color;
    roundRect(ctx, b.x, b.y, b.w, b.h, 10);
    ctx.fill();

    ctx.lineWidth = isSelected ? 3.5 : 1.5;
    ctx.strokeStyle = isSelected ? '#0f172a' : '#ffffff';
    roundRect(ctx, b.x, b.y, b.w, b.h, 10);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.shortLabel, b.x + b.w / 2, b.y + b.h / 2 + 4, b.w - 10);
    ctx.restore();
  }
}

function drawMiniWave(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  phase: number,
  label: string,
  color: string,
  kind: 'analog' | 'digital' | 'pwm' | 'dc',
) {
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1;
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  const mid = y + h * 0.58;
  for (let i = 0; i <= w - 12; i += 2) {
    const px = x + 6 + i;
    const t = i / (w - 12);
    let py = mid;
    if (kind === 'analog') {
      py = mid - Math.sin(t * Math.PI * 4 - phase * 4) * 9;
    } else if (kind === 'digital') {
      const raw = Math.sin(t * Math.PI * 4 - phase * 4);
      const step = Math.round(raw * 3) / 3;
      py = mid - step * 9;
    } else if (kind === 'pwm') {
      const cycle = ((t * 5 - phase * 0.8) % 1 + 1) % 1;
      py = cycle < 0.45 ? mid - 9 : mid + 7;
    } else {
      py = mid - 5;
    }
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  ctx.fillStyle = '#334155';
  ctx.font = 'bold 9px system-ui, sans-serif';
  ctx.fillText(label, x + 6, y + 11);
  ctx.restore();
}

function drawRfWaves(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  phase: number,
  color: string,
  intensity: number,
) {
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const r = 10 + ((phase * 18 + i * 12) % 34);
    ctx.strokeStyle = color;
    ctx.globalAlpha = Math.max(0.15, (1 - r / 44) * (0.4 + 0.6 * intensity));
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, r, -0.55, 0.55);
    ctx.stroke();
  }
  ctx.restore();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
