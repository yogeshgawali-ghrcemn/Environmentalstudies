import { Award, RotateCcw } from 'lucide-react';
import { getAllTopics } from '../datasets/learningContent';
import { PRACTICAL_ACTIVITIES } from '../datasets/practicalActivities';
import { useLearningStore } from '../store/learningStore';

export function ProgressPanel() {
  const {
    completedTopicIds,
    completedActivityIds,
    quizScores,
    storageAvailable,
    resetProgress,
  } = useLearningStore();

  const totalTopics = getAllTopics().length;
  const topicPct = totalTopics > 0 ? Math.round((completedTopicIds.length / totalTopics) * 100) : 0;
  const quizCount = Object.keys(quizScores).length;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-100">
          <Award className="h-3.5 w-3.5 text-forest-600" />
          Local Progress
        </span>
        <button
          type="button"
          onClick={resetProgress}
          title="Reset saved local progress"
          className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-red-600"
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>

      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-forest-500 to-skywater-500 transition-all"
          style={{ width: `${topicPct}%` }}
        />
      </div>

      <div className="mt-2 grid grid-cols-3 gap-1 text-center text-[11px]">
        <div className="rounded bg-stone-50 p-1.5 dark:bg-slate-800">
          <div className="font-bold">{completedTopicIds.length}/{totalTopics}</div>
          <div className="text-slate-500">Topics</div>
        </div>
        <div className="rounded bg-stone-50 p-1.5 dark:bg-slate-800">
          <div className="font-bold">{completedActivityIds.length}/{PRACTICAL_ACTIVITIES.length}</div>
          <div className="text-slate-500">Labs</div>
        </div>
        <div className="rounded bg-stone-50 p-1.5 dark:bg-slate-800">
          <div className="font-bold">{quizCount}</div>
          <div className="text-slate-500">Quizzes</div>
        </div>
      </div>

      {!storageAvailable && (
        <p className="mt-2 text-[10px] text-amber-700 dark:text-amber-300">
          Browser storage unavailable; running in session-only fallback mode.
        </p>
      )}
    </div>
  );
}
