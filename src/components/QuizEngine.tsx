import { useMemo, useState } from 'react';
import { Award, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { MODULES } from '../datasets/learningContent';
import { getQuestionsByModule } from '../datasets/quizQuestions';
import { useLearningStore } from '../store/learningStore';
import type { ModuleId, QuizQuestion } from '../types';

export function evaluateQuestionAnswer(
  q: QuizQuestion,
  userAnswer: unknown,
): boolean {
  if (userAnswer === undefined || userAnswer === null) return false;
  if (q.type === 'fill-blank') {
    const expected = String(q.correctAnswer).trim().toLowerCase();
    const given = String(userAnswer).trim().toLowerCase();
    return given === expected;
  }
  if (q.type === 'match' && q.matchPairs) {
    const expectedMap = q.correctAnswer as Record<string, string>;
    const givenMap = userAnswer as Record<string, string>;
    return q.matchPairs.every((pair) => givenMap?.[pair.left] === expectedMap[pair.left]);
  }
  return userAnswer === q.correctAnswer;
}

export function scoreQuizSet(
  questions: QuizQuestion[],
  answers: Record<string, unknown>,
): { score: number; total: number; percentage: number } {
  let score = 0;
  for (const q of questions) {
    if (evaluateQuestionAnswer(q, answers[q.id])) {
      score += 1;
    }
  }
  const total = questions.length;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  return { score, total, percentage };
}

interface QuizEngineProps {
  moduleId: ModuleId;
  allowModuleSwitch?: boolean;
}

export function QuizEngine({ moduleId, allowModuleSwitch = false }: QuizEngineProps) {
  const [selectedScope, setSelectedScope] = useState<ModuleId>(moduleId);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [submitted, setSubmitted] = useState(false);

  const { recordQuizScore, quizScores } = useLearningStore();
  const activeScope = allowModuleSwitch ? selectedScope : moduleId;
  const questions = useMemo(() => getQuestionsByModule(activeScope), [activeScope]);

  const result = useMemo(
    () => scoreQuizSet(questions, answers),
    [questions, answers],
  );

  const handleSubmit = () => {
    setSubmitted(true);
    recordQuizScore(activeScope, result.score, result.total);
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const bestSaved = quizScores[activeScope];

  return (
    <div className="space-y-4">
      {allowModuleSwitch && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
            Assessment Scope:
          </span>
          <select
            value={selectedScope}
            onChange={(e) => {
              setSelectedScope(e.target.value as ModuleId);
              setAnswers({});
              setSubmitted(false);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="assessments">Final Comprehensive Assessment (All Modules — {getQuestionsByModule('assessments').length} Qs)</option>
            {MODULES.filter((m) => m.id !== 'assessments').map((m) => (
              <option key={m.id} value={m.id}>
                Module {m.number}: {m.shortTitle} ({getQuestionsByModule(m.id).length} Qs)
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/30">
        <div className="text-xs">
          <strong className="text-forest-900 dark:text-forest-200">
            {activeScope === 'assessments' ? 'Comprehensive Exam' : 'Module Knowledge Check'}
          </strong>
          <span className="ml-2 text-slate-600 dark:text-slate-300">
            {questions.length} offline questions • Instant scientific feedback
          </span>
        </div>
        {bestSaved && (
          <div className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-forest-700 shadow-sm dark:bg-slate-900 dark:text-forest-300">
            <Award className="h-3.5 w-3.5 text-amber-500" />
            Best Score: {bestSaved.score}/{bestSaved.total}
          </div>
        )}
      </div>

      <div className="space-y-4">
        {questions.map((q, idx) => {
          const userVal = answers[q.id];
          const isCorrect = submitted ? evaluateQuestionAnswer(q, userVal) : false;

          return (
            <div
              key={q.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  Q{idx + 1} • {q.type.replace('-', ' ')} • {q.difficulty}
                </span>
                {submitted && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-bold ${
                      isCorrect ? 'text-emerald-600' : 'text-red-600'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" /> Correct
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4" /> Review Needed
                      </>
                    )}
                  </span>
                )}
              </div>

              {q.diagramType && <InlineQuestionDiagram type={q.diagramType} />}

              <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                {q.prompt}
              </p>

              {(q.type === 'mcq' ||
                q.type === 'true-false' ||
                q.type === 'diagram-id' ||
                q.type === 'problem-solving' ||
                q.type === 'scenario') &&
                q.options && (
                  <div className="mt-3 space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const picked = userVal === optIdx;
                      const correctOpt = q.correctAnswer === optIdx;
                      let style =
                        'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800';
                      if (submitted) {
                        if (correctOpt) {
                          style = 'border-emerald-600 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-200';
                        } else if (picked) {
                          style = 'border-red-500 bg-red-50 text-red-900 dark:bg-red-950/40 dark:text-red-200';
                        }
                      } else if (picked) {
                        style = 'border-forest-600 bg-forest-50 ring-1 ring-forest-500 dark:bg-forest-950/40';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={submitted}
                          onClick={() => setAnswers((a) => ({ ...a, [q.id]: optIdx }))}
                          className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium transition ${style}`}
                        >
                          <span className="font-mono font-bold">
                            {String.fromCharCode(65 + optIdx)}.
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

              {q.type === 'fill-blank' && (
                <div className="mt-3 flex items-center gap-2">
                  <input
                    type="text"
                    disabled={submitted}
                    value={typeof userVal === 'string' ? userVal : ''}
                    onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                    placeholder="Type your answer..."
                    className="w-full max-w-xs rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                  {submitted && !isCorrect && (
                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                      Expected: {String(q.correctAnswer)}
                    </span>
                  )}
                </div>
              )}

              {q.type === 'match' && q.matchPairs && (
                <div className="mt-3 space-y-2">
                  {q.matchPairs.map((pair) => {
                    const currentMap = (userVal as Record<string, string> | undefined) ?? {};
                    const rightChoices = q.matchPairs!.map((p) => p.right);
                    return (
                      <div
                        key={pair.left}
                        className="grid items-center gap-2 sm:grid-cols-2 rounded-lg bg-stone-50 p-2 text-xs dark:bg-slate-800"
                      >
                        <span className="font-semibold">{pair.left}</span>
                        <select
                          disabled={submitted}
                          value={currentMap[pair.left] ?? ''}
                          onChange={(e) =>
                            setAnswers((a) => ({
                              ...a,
                              [q.id]: { ...currentMap, [pair.left]: e.target.value },
                            }))
                          }
                          className="rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                        >
                          <option value="">-- Select match --</option>
                          {rightChoices.map((rc) => (
                            <option key={rc} value={rc}>
                              {rc}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>
              )}

              {submitted && (
                <div className="mt-3 rounded-lg bg-skywater-50/80 p-3 text-xs text-slate-700 dark:bg-skywater-950/30 dark:text-slate-200">
                  <strong>Explanation:</strong> {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex gap-2">
          {!submitted ? (
            <button
              type="button"
              onClick={handleSubmit}
              className="rounded-lg bg-forest-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-forest-700"
            >
              Submit Assessment
            </button>
          ) : (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Retake Quiz
            </button>
          )}
        </div>

        {submitted && (
          <div className="text-sm font-bold text-forest-800 dark:text-forest-300">
            Score Summary: {result.score} / {result.total} ({result.percentage}%)
          </div>
        )}
      </div>
    </div>
  );
}

function InlineQuestionDiagram({ type }: { type: NonNullable<QuizQuestion['diagramType']> }) {
  return (
    <div className="mt-2 rounded-lg border border-slate-200 bg-stone-50 p-2 dark:border-slate-700 dark:bg-slate-800/70">
      <svg viewBox="0 0 420 90" className="h-20 w-full max-w-md">
        {type === 'food-chain' && (
          <>
            <rect x="10" y="25" width="75" height="36" rx="6" fill="#16a34a" />
            <text x="47" y="47" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">Plants (T1)</text>
            <path d="M88 43 L112 43" stroke="#334155" strokeWidth="2" />
            <rect x="114" y="25" width="80" height="36" rx="6" fill="#0284c7" />
            <text x="154" y="47" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">Deer (T2)</text>
            <path d="M196 43 L220 43" stroke="#334155" strokeWidth="2" />
            <rect x="222" y="25" width="80" height="36" rx="6" fill="#dc2626" />
            <text x="262" y="47" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">Tiger (T4)</text>
            <rect x="322" y="25" width="88" height="36" rx="6" fill="#8c5c38" />
            <text x="366" y="47" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">Fungi/Bacteria</text>
          </>
        )}
        {type === 'water-cycle' && (
          <>
            <rect x="10" y="55" width="140" height="24" fill="#0284c7" rx="4" />
            <text x="80" y="71" textAnchor="middle" fill="#fff" fontSize="10">Ocean / Lake</text>
            <rect x="180" y="42" width="90" height="37" fill="#16a34a" rx="4" />
            <text x="225" y="64" textAnchor="middle" fill="#fff" fontSize="10">Forest Canopy</text>
            <path d="M225 40 L225 14" stroke="#0ea5e9" strokeWidth="2" strokeDasharray="3,2" />
            <ellipse cx="225" cy="14" rx="40" ry="10" fill="#cbd5e1" />
            <text x="340" y="48" fill="#475569" fontSize="10" fontWeight="bold">Vapour → Cloud</text>
          </>
        )}
        {type === 'greenhouse' && (
          <>
            <rect x="10" y="62" width="400" height="20" fill="#166534" rx="4" />
            <rect x="10" y="25" width="400" height="20" fill="rgba(245,158,11,0.35)" stroke="#d97706" strokeDasharray="4,2" />
            <text x="210" y="39" textAnchor="middle" fill="#92400e" fontSize="10" fontWeight="bold">GHG Blanket (CO₂, CH₄, H₂O)</text>
            <path d="M70 5 L100 60" stroke="#eab308" strokeWidth="3" />
            <path d="M270 60 L270 35 L295 58" stroke="#dc2626" strokeWidth="2.5" fill="none" />
          </>
        )}
        {type === 'wind-turbine' && (
          <>
            <line x1="120" y1="80" x2="120" y2="35" stroke="#475569" strokeWidth="5" />
            <circle cx="120" cy="35" r="5" fill="#0f172a" />
            <line x1="120" y1="35" x2="120" y2="8" stroke="#0284c7" strokeWidth="3" />
            <line x1="120" y1="35" x2="144" y2="49" stroke="#0284c7" strokeWidth="3" />
            <line x1="120" y1="35" x2="96" y2="49" stroke="#0284c7" strokeWidth="3" />
            <text x="260" y="42" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="bold">Betz Limit: Cp max = 16/27</text>
          </>
        )}
        {type === 'waste-bins' && (
          <>
            <rect x="20" y="20" width="85" height="52" rx="6" fill="#16a34a" />
            <text x="62" y="49" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">Green (Wet)</text>
            <rect x="120" y="20" width="85" height="52" rx="6" fill="#0284c7" />
            <text x="162" y="49" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">Blue (Dry)</text>
            <rect x="220" y="20" width="165" height="52" rx="6" fill="#7e22ce" />
            <text x="302" y="49" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">Authorized E-Waste / Hazardous</text>
          </>
        )}
      </svg>
    </div>
  );
}
