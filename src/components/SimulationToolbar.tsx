import { Pause, Play, RotateCcw, SkipBack, SkipForward, Gauge } from 'lucide-react';
import { useSimulationStore } from '../store/simulationStore';

interface SimulationToolbarProps {
  title: string;
  stepCount?: number;
  supportsStepBack?: boolean;
  badgeText?: string;
}

export function SimulationToolbar({
  title,
  stepCount,
  supportsStepBack = true,
  badgeText = 'Conceptual Interactive Model',
}: SimulationToolbarProps) {
  const { isPlaying, speed, togglePlaying, setSpeed, triggerStep, triggerStepBack, triggerReset } =
    useSimulationStore();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-2.5 dark:border-emerald-900/60 dark:bg-emerald-950/40">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-forest-900 dark:text-forest-200">{title}</span>
        <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-medium text-forest-700 ring-1 ring-emerald-200 dark:bg-slate-900 dark:text-forest-300 dark:ring-emerald-800">
          {badgeText}
        </span>
        {typeof stepCount === 'number' && (
          <span className="rounded bg-slate-200/80 px-2 py-0.5 font-mono text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            Step {stepCount}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={togglePlaying}
          title="Play / Pause (Space)"
          className="inline-flex items-center gap-1.5 rounded-lg bg-forest-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-500"
        >
          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {isPlaying ? 'Pause' : 'Play'}
        </button>

        {supportsStepBack && (
          <button
            type="button"
            onClick={triggerStepBack}
            title="Previous Step (Left Arrow)"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <SkipBack className="h-3.5 w-3.5" />
            Back
          </button>
        )}

        <button
          type="button"
          onClick={triggerStep}
          title="Next Simulation Step (Right Arrow)"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <SkipForward className="h-3.5 w-3.5" />
          Step
        </button>

        <button
          type="button"
          onClick={triggerReset}
          title="Reset Simulation (R)"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>

        <label className="ml-1 flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
          <Gauge className="h-3.5 w-3.5 text-skywater-600" />
          <span className="font-medium">{speed.toFixed(1)}x</span>
          <input
            type="range"
            min={0.5}
            max={3}
            step={0.5}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            aria-label="Simulation speed"
            className="h-1.5 w-16 accent-forest-600"
          />
        </label>
      </div>
    </div>
  );
}
