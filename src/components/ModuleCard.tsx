import { CheckCircle2, ChevronDown, ChevronRight, Circle } from 'lucide-react';
import { useState } from 'react';
import { useLearningStore } from '../store/learningStore';
import type { ModuleMetadata } from '../types';

interface ModuleCardProps {
  module: ModuleMetadata;
  defaultExpanded?: boolean;
}

export function ModuleCard({ module, defaultExpanded = false }: ModuleCardProps) {
  const { currentModuleId, currentTopicId, completedTopicIds, selectTopic } = useLearningStore();
  const isCurrentModule = currentModuleId === module.id;
  const [expanded, setExpanded] = useState(defaultExpanded || isCurrentModule);

  const completedInModule = module.topics.filter((t) =>
    completedTopicIds.includes(t.id),
  ).length;
  const moduleComplete =
    module.topics.length > 0 && completedInModule === module.topics.length;

  return (
    <div
      className={`rounded-xl border transition ${
        isCurrentModule
          ? 'border-forest-400 bg-emerald-50/70 dark:border-forest-700 dark:bg-emerald-950/30'
          : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
      }`}
    >
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="flex w-full items-start justify-between gap-2 p-3 text-left"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="rounded bg-forest-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
              M{module.number}
            </span>
            <span className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">
              {module.shortTitle}
            </span>
            {moduleComplete && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />}
          </div>
          <div className="mt-1 line-clamp-2 text-[11px] font-medium text-slate-600 dark:text-slate-400">
            {module.title}
          </div>
        </div>
        {expanded ? (
          <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
        ) : (
          <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
        )}
      </button>

      {expanded && (
        <div className="space-y-1 border-t border-slate-200/80 px-2.5 py-2 dark:border-slate-800">
          {module.topics.map((topic) => {
            const active = topic.id === currentTopicId;
            const done = completedTopicIds.includes(topic.id);
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => selectTopic(module.id, topic.id)}
                className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition ${
                  active
                    ? 'bg-forest-600 font-semibold text-white shadow-sm'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {done ? (
                  <CheckCircle2
                    className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-white' : 'text-emerald-600'}`}
                  />
                ) : (
                  <Circle className="h-3.5 w-3.5 shrink-0 opacity-60" />
                )}
                <span className="line-clamp-2">{topic.title}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
