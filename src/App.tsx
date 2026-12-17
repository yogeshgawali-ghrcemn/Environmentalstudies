import { useEffect } from 'react';
import { Header } from './components/Header';
import { LearningPanel } from './components/LearningPanel';
import { Sidebar } from './components/Sidebar';
import { StepExplainer } from './components/StepExplainer';
import { useLearningStore } from './store/learningStore';
import { useSimulationStore } from './store/simulationStore';

export default function App() {
  const { theme, projectorMode } = useLearningStore();
  const { togglePlaying, triggerStep, triggerStepBack, triggerReset } =
    useSimulationStore();

  // Sync Tailwind dark class on root html element
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [theme]);

  // Keyboard shortcuts: Space = Play/Pause, ArrowRight = Step, ArrowLeft = Step Back, R = Reset
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        target?.isContentEditable
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlaying();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        triggerStep();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        triggerStepBack();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        triggerReset();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlaying, triggerStep, triggerStepBack, triggerReset]);

  return (
    <div
      className={`min-h-screen bg-stone-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 ${
        projectorMode ? 'projector-mode' : ''
      }`}
    >
      <Header />
      <div className="mx-auto flex max-w-[1600px] flex-col lg:flex-row">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col xl:flex-row">
          <LearningPanel />
          <StepExplainer />
        </div>
      </div>
    </div>
  );
}
