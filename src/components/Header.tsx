import {
  Cpu,
  Leaf,
  Menu,
  Monitor,
  Moon,
  PanelRightClose,
  PanelRightOpen,
  PlayCircle,
  Sun,
} from 'lucide-react';
import { getAllTopics } from '../datasets/learningContent';
import { useLearningStore } from '../store/learningStore';

export function Header() {
  const {
    theme,
    projectorMode,
    showExplanationPanel,
    completedTopicIds,
    toggleTheme,
    toggleProjectorMode,
    toggleExplanationPanel,
    startLearning,
    selectTopic,
    setSidebarOpen,
    sidebarOpen,
  } = useLearningStore();

  const totalTopics = getAllTopics().length;
  const pct = totalTopics > 0 ? Math.round((completedTopicIds.length / totalTopics) * 100) : 0;

  return (
    <header className="sticky top-0 z-30 border-b border-emerald-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-2.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle module navigation"
            className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-forest-600 to-skywater-600 text-white shadow-sm">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold tracking-tight text-forest-900 dark:text-forest-300 sm:text-base">
                EcoSphere – Environmental Education &amp; Sustainability by Yogesh B Gawali
              </h1>
              <p className="hidden text-[11px] text-slate-500 dark:text-slate-400 sm:block">
                Understand • Explore • Evaluate — Offline Interactive Learning Environment
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="hidden items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-forest-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300 md:flex">
            <span>Progress: {pct}%</span>
            <span className="text-emerald-600/70">
              ({completedTopicIds.length}/{totalTopics})
            </span>
          </div>

          <button
            type="button"
            onClick={startLearning}
            className="hidden items-center gap-1.5 rounded-lg bg-forest-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-forest-700 sm:inline-flex"
          >
            <PlayCircle className="h-3.5 w-3.5" />
            Start Learning
          </button>

          <button
            type="button"
            onClick={() => selectTopic('renewable-energy', 'entc-green-electronics-telecom', 'explore')}
            title="Open Diploma E&TC Animated Block Diagrams"
            className="inline-flex items-center gap-1.5 rounded-lg bg-skywater-600 px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-skywater-700"
          >
            <Cpu className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">E&amp;TC Diagrams</span>
            <span className="sm:hidden">E&amp;TC</span>
          </button>

          <button
            type="button"
            onClick={toggleProjectorMode}
            title="Toggle large-text classroom projector mode"
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              projectorMode
                ? 'border-skywater-500 bg-skywater-50 text-skywater-800 dark:bg-skywater-950/50 dark:text-skywater-200'
                : 'border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Projector</span>
          </button>

          <button
            type="button"
            onClick={toggleExplanationPanel}
            title="Show or hide right explanation panel"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {showExplanationPanel ? (
              <PanelRightClose className="h-3.5 w-3.5" />
            ) : (
              <PanelRightOpen className="h-3.5 w-3.5" />
            )}
            <span className="hidden xl:inline">
              {showExplanationPanel ? 'Hide Guide' : 'Show Guide'}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle light/dark theme"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
