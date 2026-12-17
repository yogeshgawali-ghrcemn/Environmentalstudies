export type ModuleId =
  | 'environmental-basics'
  | 'natural-resources'
  | 'ecosystems-biodiversity'
  | 'pollution'
  | 'climate-change'
  | 'renewable-energy'
  | 'waste-management'
  | 'sustainable-development'
  | 'practical-activities'
  | 'assessments';

export type LearningStage = 'understand' | 'explore' | 'evaluate';

export interface FormulaDefinition {
  label: string;
  latex: string;
  variables: { symbol: string; meaning: string; unit: string }[];
  note?: string;
}

export interface DefinitionItem {
  term: string;
  meaning: string;
}

export interface TopicSection {
  id: string;
  moduleId: ModuleId;
  title: string;
  subtitle: string;
  introduction: string;
  learningObjectives: string[];
  detailedExplanation: string[];
  definitions: DefinitionItem[];
  scientificPrinciples: string[];
  realWorldExamples: string[];
  indianContextExamples: string[];
  environmentalSignificance: string;
  summaryPoints: string[];
  formulas: FormulaDefinition[];
  keyFacts: string[];
  learningOutcomes: string[];
  interactiveActivityPrompt: string;
  simulationKey?: string;
}

export interface ModuleMetadata {
  id: ModuleId;
  number: number;
  title: string;
  shortTitle: string;
  description: string;
  accentColor: string;
  iconName: string;
  estimatedMinutes: number;
  topics: TopicSection[];
}

export type QuestionType =
  | 'mcq'
  | 'true-false'
  | 'match'
  | 'fill-blank'
  | 'diagram-id'
  | 'problem-solving'
  | 'scenario';

export interface MatchPair {
  left: string;
  right: string;
}

export interface QuizQuestion {
  id: string;
  moduleId: ModuleId;
  type: QuestionType;
  difficulty: 'foundation' | 'intermediate' | 'applied';
  prompt: string;
  options?: string[];
  correctAnswer: string | number | Record<string, string>;
  matchPairs?: MatchPair[];
  diagramType?: 'food-chain' | 'greenhouse' | 'water-cycle' | 'waste-bins' | 'wind-turbine';
  unitHint?: string;
  explanation: string;
}

export interface SDGGoal {
  number: number;
  title: string;
  shortTitle: string;
  color: string;
  description: string;
  environmentalLink: string;
  indiaExample: string;
  studentActionChallenge: string;
  targets: string[];
}

export interface PracticalActivity {
  id: string;
  number: number;
  title: string;
  objective: string;
  requiredMaterials: string[];
  theory: string;
  procedure: string[];
  observationColumns: string[];
  sampleObservationRows: string[][];
  expectedResults: string;
  conclusion: string;
  vivaQuestions: { question: string; answer: string }[];
  environmentalSignificance: string;
}

export interface SimulationControlState {
  isPlaying: boolean;
  speed: number;
  stepCount: number;
  elapsedSeconds: number;
}
