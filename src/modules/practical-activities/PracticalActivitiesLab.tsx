import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Circle } from 'lucide-react';
import { PRACTICAL_ACTIVITIES } from '../../datasets/practicalActivities';
import { useLearningStore } from '../../store/learningStore';

export function PracticalActivitiesLab() {
  const [selectedId, setSelectedId] = useState(PRACTICAL_ACTIVITIES[0].id);
  const [openVivaIdx, setOpenVivaIdx] = useState<number | null>(0);
  const [customNotes, setCustomNotes] = useState<Record<string, string>>({});

  const { completedActivityIds, toggleActivityComplete } = useLearningStore();
  const activity =
    PRACTICAL_ACTIVITIES.find((a) => a.id === selectedId) ?? PRACTICAL_ACTIVITIES[0];
  const isCompleted = completedActivityIds.includes(activity.id);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          Select Practical Lab ({completedActivityIds.length} / {PRACTICAL_ACTIVITIES.length} completed)
        </span>
        <div className="flex flex-wrap gap-1.5">
          {PRACTICAL_ACTIVITIES.map((act) => {
            const done = completedActivityIds.includes(act.id);
            return (
              <button
                key={act.id}
                type="button"
                onClick={() => {
                  setSelectedId(act.id);
                  setOpenVivaIdx(0);
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  act.id === activity.id
                    ? 'bg-forest-600 text-white'
                    : done
                      ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200'
                      : 'border border-slate-200 bg-stone-50 text-slate-700 hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                #{act.number} {done ? '✓' : ''}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
          <div>
            <span className="text-xs font-bold uppercase tracking-wide text-forest-700 dark:text-forest-400">
              Practical Activity {activity.number}
            </span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{activity.title}</h3>
          </div>
          <button
            type="button"
            onClick={() => toggleActivityComplete(activity.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              isCompleted
                ? 'bg-emerald-600 text-white'
                : 'border border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200'
            }`}
          >
            {isCompleted ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
            {isCompleted ? 'Marked Complete' : 'Mark Activity Complete'}
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg bg-emerald-50/80 p-3.5 text-xs dark:bg-emerald-950/30">
            <div className="font-bold text-forest-900 dark:text-forest-300">1. Objective</div>
            <p className="mt-1 leading-relaxed text-slate-700 dark:text-slate-200">{activity.objective}</p>
          </div>
          <div className="rounded-lg bg-skywater-50/80 p-3.5 text-xs dark:bg-skywater-950/30">
            <div className="font-bold text-skywater-900 dark:text-skywater-300">2. Required Materials</div>
            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-700 dark:text-slate-200">
              {activity.requiredMaterials.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="text-xs leading-relaxed">
          <div className="font-bold text-slate-900 dark:text-white">3. Scientific Theory</div>
          <p className="mt-1 text-slate-700 dark:text-slate-300">{activity.theory}</p>
        </div>

        <div className="text-xs">
          <div className="font-bold text-slate-900 dark:text-white">4. Step-by-Step Procedure</div>
          <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-slate-700 dark:text-slate-300">
            {activity.procedure.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>

        <div>
          <div className="mb-2 text-xs font-bold text-slate-900 dark:text-white">
            5. Sample Observation Table (Illustrative Reference)
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800">
                <tr>
                  {activity.observationColumns.map((col) => (
                    <th key={col} className="px-3 py-2 font-semibold">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {activity.sampleObservationRows.map((row, rIdx) => (
                  <tr key={rIdx} className="border-t border-slate-200 dark:border-slate-800">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-3 py-2">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-900 dark:text-white">
            Your Field Observation Notes
            <textarea
              rows={2}
              value={customNotes[activity.id] ?? ''}
              onChange={(e) =>
                setCustomNotes((n) => ({ ...n, [activity.id]: e.target.value }))
              }
              placeholder="Record your measured household, lab, or campus observations here..."
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-xs font-normal dark:border-slate-700 dark:bg-slate-800"
            />
          </label>
        </div>

        <div className="grid gap-3 md:grid-cols-3 text-xs">
          <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
            <div className="font-bold">6. Expected Results</div>
            <p className="mt-1 text-slate-600 dark:text-slate-300">{activity.expectedResults}</p>
          </div>
          <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
            <div className="font-bold">7. Conclusion</div>
            <p className="mt-1 text-slate-600 dark:text-slate-300">{activity.conclusion}</p>
          </div>
          <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
            <div className="font-bold">8. Environmental Significance</div>
            <p className="mt-1 text-slate-600 dark:text-slate-300">{activity.environmentalSignificance}</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-900 dark:text-white">
            9. Viva Voce Questions &amp; Answers
          </div>
          {activity.vivaQuestions.map((vq, idx) => {
            const open = openVivaIdx === idx;
            return (
              <div
                key={vq.question}
                className="rounded-lg border border-slate-200 dark:border-slate-800"
              >
                <button
                  type="button"
                  onClick={() => setOpenVivaIdx(open ? null : idx)}
                  className="flex w-full items-center justify-between px-3 py-2 text-left text-xs font-semibold"
                >
                  <span>{vq.question}</span>
                  {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>
                {open && (
                  <div className="border-t border-slate-200 bg-stone-50 px-3 py-2 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-200">
                    {vq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
