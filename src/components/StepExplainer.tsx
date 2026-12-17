import { Activity, Calculator, CheckSquare, Info, Keyboard, Lightbulb } from 'lucide-react';
import { MODULES } from '../datasets/learningContent';
import { useLearningStore } from '../store/learningStore';
import { useSimulationStore } from '../store/simulationStore';
import { FormulaBlock } from './FormulaBlock';

export function StepExplainer() {
  const { currentModuleId, currentTopicId, showExplanationPanel } = useLearningStore();
  const {
    activeObservationTitle,
    activeObservationSummary,
    activeObservationMetrics,
    isConceptualModel,
  } = useSimulationStore();

  if (!showExplanationPanel) return null;

  const mod = MODULES.find((m) => m.id === currentModuleId) ?? MODULES[0];
  const topic = mod.topics.find((t) => t.id === currentTopicId) ?? mod.topics[0];

  return (
    <aside className="w-full shrink-0 border-t border-slate-200 bg-stone-50/70 dark:border-slate-800 dark:bg-slate-950 xl:w-88 xl:w-[340px] xl:border-l xl:border-t-0">
      <div className="eco-scroll space-y-4 p-4 xl:sticky xl:top-[57px] xl:h-[calc(100vh-57px)] xl:overflow-y-auto">
        {/* Live Simulation Observation Panel */}
        <div className="rounded-xl border border-emerald-200 bg-white p-3.5 shadow-sm dark:border-emerald-900/60 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-800 dark:text-forest-300">
              <Activity className="h-4 w-4 text-forest-600" />
              Live Observation &amp; Results
            </span>
            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
              {isConceptualModel ? 'Model Output' : 'Reference'}
            </span>
          </div>
          <h4 className="mt-2 text-xs font-bold text-slate-900 dark:text-white">
            {activeObservationTitle}
          </h4>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {activeObservationSummary}
          </p>
          {activeObservationMetrics.length > 0 && (
            <div className="mt-2.5 grid grid-cols-2 gap-1.5">
              {activeObservationMetrics.map((m) => (
                <div
                  key={m.label}
                  className="rounded-lg bg-stone-50 px-2.5 py-1.5 text-xs dark:bg-slate-800"
                >
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{m.label}</div>
                  <div className="font-mono font-bold text-slate-900 dark:text-white">{m.value}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Scientific Formulas */}
        {topic.formulas.length > 0 && (
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-1.5 text-xs font-bold text-skywater-800 dark:text-skywater-300">
              <Calculator className="h-4 w-4" />
              Scientific Formulas
            </div>
            <div className="mt-2 space-y-3">
              {topic.formulas.map((f) => (
                <div
                  key={f.label}
                  className="rounded-lg border border-slate-100 bg-stone-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-800/60"
                >
                  <div className="text-[11px] font-bold text-slate-800 dark:text-slate-200">
                    {f.label}
                  </div>
                  <FormulaBlock latex={f.latex} className="text-xs" />
                  <ul className="mt-1 space-y-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                    {f.variables.map((v) => (
                      <li key={v.symbol}>
                        <code>{v.symbol}</code>: {v.meaning} ({v.unit})
                      </li>
                    ))}
                  </ul>
                  {f.note && (
                    <p className="mt-1 text-[11px] italic text-slate-500 dark:text-slate-400">
                      {f.note}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Important Facts */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
            <Lightbulb className="h-4 w-4" />
            Important Scientific Facts
          </div>
          <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            {topic.keyFacts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        </div>

        {/* Learning Outcomes */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-1.5 text-xs font-bold text-forest-800 dark:text-forest-300">
            <CheckSquare className="h-4 w-4" />
            Learning Outcomes
          </div>
          <ul className="mt-2 space-y-1 text-xs text-slate-700 dark:text-slate-300">
            {topic.learningOutcomes.map((lo) => (
              <li key={lo} className="flex items-start gap-1.5">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-forest-500" />
                <span>{lo}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Activity Instructions */}
        <div className="rounded-xl border border-skywater-200 bg-skywater-50/60 p-3.5 text-xs dark:border-skywater-900/50 dark:bg-skywater-950/30">
          <div className="flex items-center gap-1.5 font-bold text-skywater-900 dark:text-skywater-200">
            <Info className="h-4 w-4" />
            Interactive Activity Guide
          </div>
          <p className="mt-1 leading-relaxed text-slate-700 dark:text-slate-300">
            {topic.interactiveActivityPrompt}
          </p>
        </div>

        {/* Keyboard Shortcuts Reference */}
        <div className="rounded-xl border border-slate-200 bg-white p-3 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          <div className="mb-1 flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
            <Keyboard className="h-3.5 w-3.5" />
            Simulation Shortcuts
          </div>
          <div className="grid grid-cols-2 gap-1">
            <span><kbd className="rounded bg-slate-100 px-1 dark:bg-slate-800">Space</kbd> Play / Pause</span>
            <span><kbd className="rounded bg-slate-100 px-1 dark:bg-slate-800">→</kbd> Next Step</span>
            <span><kbd className="rounded bg-slate-100 px-1 dark:bg-slate-800">←</kbd> Step Back</span>
            <span><kbd className="rounded bg-slate-100 px-1 dark:bg-slate-800">R</kbd> Reset Sim</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
