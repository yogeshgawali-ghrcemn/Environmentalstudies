import { BookOpen, Target, X } from 'lucide-react';
import { MODULES } from '../datasets/learningContent';
import { useLearningStore } from '../store/learningStore';
import { ModuleCard } from './ModuleCard';
import { ProgressPanel } from './ProgressPanel';

export function Sidebar() {
  const { currentModuleId, currentTopicId, sidebarOpen, setSidebarOpen } = useLearningStore();
  const currentModule = MODULES.find((m) => m.id === currentModuleId) ?? MODULES[0];
  const currentTopic =
    currentModule.topics.find((t) => t.id === currentTopicId) ?? currentModule.topics[0];

  const content = (
    <div className="flex h-full flex-col gap-3 p-3">
      <div className="flex items-center justify-between lg:hidden">
        <span className="text-xs font-bold uppercase tracking-wide text-forest-800 dark:text-forest-300">
          Curriculum Navigation
        </span>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-md p-1 hover:bg-slate-200 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-center gap-2 px-1">
        <BookOpen className="h-4 w-4 text-forest-600" />
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
          10 Learning Modules
        </h2>
      </div>

      <div className="eco-scroll flex-1 space-y-2 overflow-y-auto pr-1">
        {MODULES.map((mod) => (
          <ModuleCard
            key={mod.id}
            module={mod}
            defaultExpanded={mod.id === currentModuleId}
          />
        ))}
      </div>

      <div className="rounded-xl border border-skywater-200 bg-skywater-50/80 p-3 dark:border-skywater-900/50 dark:bg-skywater-950/30">
        <div className="flex items-center gap-1.5 text-xs font-bold text-skywater-900 dark:text-skywater-200">
          <Target className="h-3.5 w-3.5" />
          Learning Objectives
        </div>
        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] leading-snug text-slate-700 dark:text-slate-300">
          {currentTopic.learningObjectives.map((obj) => (
            <li key={obj}>{obj}</li>
          ))}
        </ul>
      </div>

      <ProgressPanel />
    </div>
  );

  return (
    <>
      <aside className="hidden w-72 shrink-0 border-r border-slate-200 bg-stone-50/80 dark:border-slate-800 dark:bg-slate-950 lg:block">
        <div className="sticky top-[57px] h-[calc(100vh-57px)]">{content}</div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-50 h-full w-80 max-w-[85vw] bg-white shadow-xl dark:bg-slate-950">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
