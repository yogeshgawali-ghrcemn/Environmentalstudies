import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  FlaskConical,
  Sparkles,
} from 'lucide-react';
import { getAllTopics, MODULES } from '../datasets/learningContent';
import { NaturalResourcesLab } from '../modules/natural-resources/NaturalResourcesLab';
import { PracticalActivitiesLab } from '../modules/practical-activities/PracticalActivitiesLab';
import { SdgExplorerLab } from '../modules/sustainable-development/SdgExplorerLab';
import { useLearningStore } from '../store/learningStore';
import type { LearningStage } from '../types';
import { ClimateVisualizer } from '../viz/ClimateVisualizer';
import { EcosystemCanvas } from '../viz/EcosystemCanvas';
import { EnergyVisualizer } from '../viz/EnergyVisualizer';
import { EntcBlockDiagramVisualizer } from '../viz/EntcBlockDiagramVisualizer';
import { PollutionVisualizer } from '../viz/PollutionVisualizer';
import { WasteVisualizer } from '../viz/WasteVisualizer';
import { QuizEngine } from './QuizEngine';

export function LearningPanel() {
  const {
    currentModuleId,
    currentTopicId,
    currentStage,
    completedTopicIds,
    setStage,
    nextTopic,
    prevTopic,
    toggleTopicComplete,
  } = useLearningStore();

  const mod = MODULES.find((m) => m.id === currentModuleId) ?? MODULES[0];
  const topic = mod.topics.find((t) => t.id === currentTopicId) ?? mod.topics[0];

  const allTopics = getAllTopics();
  const currentIdx = allTopics.findIndex((t) => t.id === topic.id);
  const isCompleted = completedTopicIds.includes(topic.id);

  const stages: { id: LearningStage; label: string; subtitle: string; icon: JSX.Element }[] = [
    {
      id: 'understand',
      label: '1. Understand',
      subtitle: 'Concepts & Principles',
      icon: <BookOpen className="h-4 w-4" />,
    },
    {
      id: 'explore',
      label: '2. Explore',
      subtitle: 'Interactive Simulation',
      icon: <FlaskConical className="h-4 w-4" />,
    },
    {
      id: 'evaluate',
      label: '3. Evaluate',
      subtitle: 'Quiz & Reflection',
      icon: <ClipboardList className="h-4 w-4" />,
    },
  ];

  const renderSimulationWorkspace = () => {
    switch (topic.simulationKey) {
      case 'ecosystem-basics':
        return <EcosystemCanvas mode="basics" />;
      case 'natural-resources':
        return <NaturalResourcesLab />;
      case 'biodiversity-sim':
        return <EcosystemCanvas mode="biodiversity" />;
      case 'pollution-lab':
        return <PollutionVisualizer />;
      case 'climate-lab':
        return <ClimateVisualizer />;
      case 'energy-lab':
        return <EnergyVisualizer />;
      case 'entc-diagrams':
        return <EntcBlockDiagramVisualizer />;
      case 'waste-lab':
        return <WasteVisualizer />;
      case 'sdg-explorer':
        return <SdgExplorerLab />;
      case 'practical-workspace':
        return <PracticalActivitiesLab />;
      case 'assessment-center':
        return <QuizEngine moduleId="assessments" allowModuleSwitch />;
      default:
        return <EcosystemCanvas mode="basics" />;
    }
  };

  return (
    <main className="min-w-0 flex-1 p-4 sm:p-6">
      <div className="mx-auto max-w-5xl space-y-5">
        {/* Topic Header & Completion */}
        <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-white via-emerald-50/40 to-skywater-50/50 p-5 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-forest-600 px-2.5 py-0.5 text-xs font-bold text-white">
                  Module {mod.number} of {MODULES.length}
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Topic {currentIdx + 1} of {allTopics.length} • ~{mod.estimatedMinutes} min
                </span>
              </div>
              <h2 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
                {topic.title}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{topic.subtitle}</p>
            </div>

            <button
              type="button"
              onClick={() => toggleTopicComplete(topic.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                isCompleted
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'border border-forest-600 text-forest-700 hover:bg-emerald-50 dark:text-forest-300 dark:hover:bg-emerald-950/40'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {isCompleted ? 'Completed' : 'Mark Topic Complete'}
            </button>
          </div>

          {/* 3-Stage Pedagogical Tabs */}
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {stages.map((st) => {
              const active = currentStage === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStage(st.id)}
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition ${
                    active
                      ? 'border-forest-600 bg-forest-600 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {st.icon}
                  <div>
                    <div className="text-xs font-bold">{st.label}</div>
                    <div className={`text-[11px] ${active ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'}`}>
                      {st.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* STAGE 1: UNDERSTAND */}
        {currentStage === 'understand' && (
          <div className="space-y-4">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-bold uppercase tracking-wide text-forest-700 dark:text-forest-400">
                Introduction &amp; Core Explanation
              </h3>
              <p className="mt-2 text-sm font-medium leading-relaxed text-slate-800 dark:text-slate-200">
                {topic.introduction}
              </p>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {topic.detailedExplanation.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
            </section>

            {/* Key Definitions & Scientific Principles */}
            <div className="grid gap-4 md:grid-cols-2">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Important Definitions
                </h3>
                <dl className="mt-3 space-y-2.5 text-xs">
                  {topic.definitions.map((def) => (
                    <div key={def.term} className="rounded-lg bg-stone-50 p-2.5 dark:bg-slate-800/70">
                      <dt className="font-bold text-forest-800 dark:text-forest-300">{def.term}</dt>
                      <dd className="mt-0.5 leading-relaxed text-slate-700 dark:text-slate-300">
                        {def.meaning}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Scientific Principles &amp; Environmental Significance
                </h3>
                <ul className="mt-3 list-disc space-y-2 pl-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {topic.scientificPrinciples.map((sp) => (
                    <li key={sp}>{sp}</li>
                  ))}
                </ul>
                <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs leading-relaxed text-forest-950 dark:bg-emerald-950/40 dark:text-emerald-100">
                  <strong>Why It Matters:</strong> {topic.environmentalSignificance}
                </div>
              </section>
            </div>

            {/* Real-World & Indian Context Examples */}
            <div className="grid gap-4 md:grid-cols-2">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <h3 className="text-sm font-bold text-skywater-800 dark:text-skywater-300">
                  Real-World Examples
                </h3>
                <ul className="mt-2.5 list-disc space-y-2 pl-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {topic.realWorldExamples.map((ex) => (
                    <li key={ex}>{ex}</li>
                  ))}
                </ul>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <h3 className="text-sm font-bold text-amber-800 dark:text-amber-300">
                  Indian Environmental Context
                </h3>
                <ul className="mt-2.5 list-disc space-y-2 pl-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {topic.indianContextExamples.map((ex) => (
                    <li key={ex}>{ex}</li>
                  ))}
                </ul>
              </section>
            </div>

            {/* Summary & CTA to Explore */}
            <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 dark:border-emerald-900/50 dark:bg-emerald-950/30">
              <div className="max-w-xl">
                <h3 className="text-sm font-bold text-forest-900 dark:text-forest-200">
                  Topic Summary
                </h3>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
                  {topic.summaryPoints.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => setStage('explore')}
                className="inline-flex items-center gap-2 rounded-xl bg-forest-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-forest-700"
              >
                <Sparkles className="h-4 w-4" />
                Launch Interactive Simulation
              </button>
            </section>
          </div>
        )}

        {/* STAGE 2: EXPLORE */}
        {currentStage === 'explore' && (
          <div className="space-y-4">{renderSimulationWorkspace()}</div>
        )}

        {/* STAGE 3: EVALUATE */}
        {currentStage === 'evaluate' && (
          <div className="space-y-4">
            <QuizEngine
              moduleId={mod.id}
              allowModuleSwitch={mod.id === 'assessments'}
            />
          </div>
        )}

        {/* Previous / Next Topic Footer Controls */}
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            disabled={currentIdx <= 0}
            onClick={prevTopic}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Previous Topic
          </button>

          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {currentIdx + 1} / {allTopics.length}
          </span>

          <button
            type="button"
            disabled={currentIdx >= allTopics.length - 1}
            onClick={nextTopic}
            className="inline-flex items-center gap-1.5 rounded-lg bg-forest-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-forest-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next Topic
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </main>
  );
}
