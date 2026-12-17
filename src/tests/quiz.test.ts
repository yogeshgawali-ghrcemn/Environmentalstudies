import { describe, expect, it } from 'vitest';
import { evaluateQuestionAnswer, scoreQuizSet } from '../components/QuizEngine';
import { MODULES } from '../datasets/learningContent';
import { PRACTICAL_ACTIVITIES } from '../datasets/practicalActivities';
import { getQuestionsByModule, QUIZ_QUESTIONS } from '../datasets/quizQuestions';
import { UN_SDGS } from '../datasets/sdgData';

describe('Offline Curriculum & Assessment Integrity', () => {
  it('contains all 10 educational modules, 17 UN SDGs, and 10 practical activities', () => {
    expect(MODULES).toHaveLength(10);
    expect(UN_SDGS).toHaveLength(17);
    expect(PRACTICAL_ACTIVITIES).toHaveLength(10);
    const entcTopic = MODULES.flatMap((m) => m.topics).find(
      (t) => t.id === 'entc-green-electronics-telecom',
    );
    expect(entcTopic?.simulationKey).toBe('entc-diagrams');
  });

  it('every learning module has at least one topic and quiz questions available', () => {
    for (const mod of MODULES) {
      expect(mod.topics.length).toBeGreaterThan(0);
      expect(getQuestionsByModule(mod.id).length).toBeGreaterThan(0);
    }
  });

  it('evaluates MCQ, fill-in-the-blank, and match-the-following questions accurately', () => {
    const mcq = QUIZ_QUESTIONS.find((q) => q.type === 'mcq')!;
    expect(evaluateQuestionAnswer(mcq, mcq.correctAnswer)).toBe(true);
    expect(evaluateQuestionAnswer(mcq, 99)).toBe(false);

    const fill = QUIZ_QUESTIONS.find((q) => q.type === 'fill-blank')!;
    expect(evaluateQuestionAnswer(fill, `  ${String(fill.correctAnswer).toUpperCase()}  `)).toBe(true);
    expect(evaluateQuestionAnswer(fill, 'wrong')).toBe(false);

    const match = QUIZ_QUESTIONS.find((q) => q.type === 'match')!;
    expect(evaluateQuestionAnswer(match, match.correctAnswer)).toBe(true);
    expect(evaluateQuestionAnswer(match, {})).toBe(false);
  });

  it('computes full quiz score summary accurately', () => {
    const subset = QUIZ_QUESTIONS.slice(0, 4);
    const allCorrectAnswers: Record<string, unknown> = {};
    for (const q of subset) {
      allCorrectAnswers[q.id] = q.correctAnswer;
    }
    const result = scoreQuizSet(subset, allCorrectAnswers);
    expect(result.score).toBe(4);
    expect(result.total).toBe(4);
    expect(result.percentage).toBe(100);
  });
});
