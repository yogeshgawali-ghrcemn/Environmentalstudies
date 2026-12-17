import { create } from 'zustand';

export interface ActiveSimControls {
  isPlaying: boolean;
  speed: number;
  stepSignal: number;
  stepBackSignal: number;
  resetSignal: number;
  activeObservationTitle: string;
  activeObservationSummary: string;
  activeObservationMetrics: { label: string; value: string }[];
  isConceptualModel: boolean;

  setPlaying: (playing: boolean) => void;
  togglePlaying: () => void;
  setSpeed: (speed: number) => void;
  triggerStep: () => void;
  triggerStepBack: () => void;
  triggerReset: () => void;
  setObservation: (
    title: string,
    summary: string,
    metrics: { label: string; value: string }[],
    isConceptualModel?: boolean,
  ) => void;
}

export const useSimulationStore = create<ActiveSimControls>((set) => ({
  isPlaying: true,
  speed: 1,
  stepSignal: 0,
  stepBackSignal: 0,
  resetSignal: 0,
  activeObservationTitle: 'Interactive Simulation Ready',
  activeObservationSummary:
    'Use Play/Pause (Space), Step (Right Arrow), Step Back (Left Arrow), Reset (R), and sliders to observe environmental cause and effect.',
  activeObservationMetrics: [],
  isConceptualModel: true,

  setPlaying: (isPlaying) => set({ isPlaying }),
  togglePlaying: () => set((s) => ({ isPlaying: !s.isPlaying })),
  setSpeed: (speed) => set({ speed }),
  triggerStep: () => set((s) => ({ isPlaying: false, stepSignal: s.stepSignal + 1 })),
  triggerStepBack: () =>
    set((s) => ({ isPlaying: false, stepBackSignal: s.stepBackSignal + 1 })),
  triggerReset: () => set((s) => ({ resetSignal: s.resetSignal + 1 })),
  setObservation: (title, summary, metrics, isConceptualModel = true) =>
    set({
      activeObservationTitle: title,
      activeObservationSummary: summary,
      activeObservationMetrics: metrics,
      isConceptualModel,
    }),
}));
