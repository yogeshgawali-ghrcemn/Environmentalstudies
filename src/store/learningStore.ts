import { create } from 'zustand';
import { MODULES } from '../datasets/learningContent';
import type { LearningStage, ModuleId } from '../types';

export interface LearningProgressState {
  currentModuleId: ModuleId;
  currentTopicId: string;
  currentStage: LearningStage;
  hasStarted: boolean;
  completedTopicIds: string[];
  completedActivityIds: string[];
  quizScores: Record<string, { score: number; total: number }>;
  theme: 'light' | 'dark';
  projectorMode: boolean;
  showExplanationPanel: boolean;
  sidebarOpen: boolean;
  storageAvailable: boolean;

  startLearning: () => void;
  selectTopic: (moduleId: ModuleId, topicId?: string, stage?: LearningStage) => void;
  setStage: (stage: LearningStage) => void;
  nextTopic: () => void;
  prevTopic: () => void;
  toggleTopicComplete: (topicId: string) => void;
  markTopicComplete: (topicId: string) => void;
  toggleActivityComplete: (activityId: string) => void;
  recordQuizScore: (key: string, score: number, total: number) => void;
  toggleTheme: () => void;
  toggleProjectorMode: () => void;
  toggleExplanationPanel: () => void;
  setSidebarOpen: (open: boolean) => void;
  resetProgress: () => void;
}

const STORAGE_KEY = 'ecosphere_progress_v1';

interface PersistedShape {
  completedTopicIds: string[];
  completedActivityIds: string[];
  quizScores: Record<string, { score: number; total: number }>;
  theme: 'light' | 'dark';
}

function safeReadStorage(): { data: Partial<PersistedShape>; available: boolean } {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { data: {}, available: false };
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { data: {}, available: true };
    const parsed = JSON.parse(raw) as Partial<PersistedShape>;
    return { data: parsed ?? {}, available: true };
  } catch {
    return { data: {}, available: false };
  }
}

function safeWriteStorage(payload: PersistedShape): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    }
  } catch {
    // Graceful fallback when storage is blocked or quota is exceeded
  }
}

const initialStorage = safeReadStorage();
const allTopicEntries = MODULES.flatMap((m) =>
  m.topics.map((t) => ({ moduleId: m.id, topicId: t.id })),
);

export const useLearningStore = create<LearningProgressState>((set, get) => {
  const persist = (next: Partial<LearningProgressState>) => {
    const merged = { ...get(), ...next };
    safeWriteStorage({
      completedTopicIds: merged.completedTopicIds,
      completedActivityIds: merged.completedActivityIds,
      quizScores: merged.quizScores,
      theme: merged.theme,
    });
  };

  return {
    currentModuleId: MODULES[0].id,
    currentTopicId: MODULES[0].topics[0].id,
    currentStage: 'understand',
    hasStarted: true,
    completedTopicIds: Array.isArray(initialStorage.data.completedTopicIds)
      ? initialStorage.data.completedTopicIds
      : [],
    completedActivityIds: Array.isArray(initialStorage.data.completedActivityIds)
      ? initialStorage.data.completedActivityIds
      : [],
    quizScores:
      initialStorage.data.quizScores && typeof initialStorage.data.quizScores === 'object'
        ? initialStorage.data.quizScores
        : {},
    theme: initialStorage.data.theme === 'dark' ? 'dark' : 'light',
    projectorMode: false,
    showExplanationPanel: true,
    sidebarOpen: false,
    storageAvailable: initialStorage.available,

    startLearning: () => {
      set({
        hasStarted: true,
        currentModuleId: MODULES[0].id,
        currentTopicId: MODULES[0].topics[0].id,
        currentStage: 'understand',
      });
    },

    selectTopic: (moduleId, topicId, stage) => {
      const mod = MODULES.find((m) => m.id === moduleId) ?? MODULES[0];
      const resolvedTopic =
        mod.topics.find((t) => t.id === topicId) ?? mod.topics[0];
      set((state) => ({
        hasStarted: true,
        currentModuleId: mod.id,
        currentTopicId: resolvedTopic.id,
        currentStage: stage ?? state.currentStage,
        sidebarOpen: false,
      }));
    },

    setStage: (stage) => set({ currentStage: stage }),

    nextTopic: () => {
      const { currentTopicId } = get();
      const idx = allTopicEntries.findIndex((e) => e.topicId === currentTopicId);
      if (idx >= 0 && idx < allTopicEntries.length - 1) {
        const next = allTopicEntries[idx + 1];
        set({
          currentModuleId: next.moduleId,
          currentTopicId: next.topicId,
          currentStage: 'understand',
        });
      }
    },

    prevTopic: () => {
      const { currentTopicId } = get();
      const idx = allTopicEntries.findIndex((e) => e.topicId === currentTopicId);
      if (idx > 0) {
        const prev = allTopicEntries[idx - 1];
        set({
          currentModuleId: prev.moduleId,
          currentTopicId: prev.topicId,
          currentStage: 'understand',
        });
      }
    },

    toggleTopicComplete: (topicId) => {
      const current = get().completedTopicIds;
      const exists = current.includes(topicId);
      const completedTopicIds = exists
        ? current.filter((id) => id !== topicId)
        : [...current, topicId];
      set({ completedTopicIds });
      persist({ completedTopicIds });
    },

    markTopicComplete: (topicId) => {
      const current = get().completedTopicIds;
      if (current.includes(topicId)) return;
      const completedTopicIds = [...current, topicId];
      set({ completedTopicIds });
      persist({ completedTopicIds });
    },

    toggleActivityComplete: (activityId) => {
      const current = get().completedActivityIds;
      const exists = current.includes(activityId);
      const completedActivityIds = exists
        ? current.filter((id) => id !== activityId)
        : [...current, activityId];
      set({ completedActivityIds });
      persist({ completedActivityIds });
    },

    recordQuizScore: (key, score, total) => {
      const existing = get().quizScores[key];
      const bestScore = existing ? Math.max(existing.score, score) : score;
      const quizScores = {
        ...get().quizScores,
        [key]: { score: bestScore, total },
      };
      set({ quizScores });
      persist({ quizScores });
    },

    toggleTheme: () => {
      const nextTheme = get().theme === 'light' ? 'dark' : 'light';
      set({ theme: nextTheme });
      persist({ theme: nextTheme });
    },

    toggleProjectorMode: () => set((s) => ({ projectorMode: !s.projectorMode })),

    toggleExplanationPanel: () =>
      set((s) => ({ showExplanationPanel: !s.showExplanationPanel })),

    setSidebarOpen: (open) => set({ sidebarOpen: open }),

    resetProgress: () => {
      const empty: Partial<LearningProgressState> = {
        completedTopicIds: [],
        completedActivityIds: [],
        quizScores: {},
      };
      set(empty);
      persist(empty);
    },
  };
});
