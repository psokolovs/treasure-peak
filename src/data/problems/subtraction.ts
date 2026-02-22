/**
 * Subtraction problem templates (ranks 1-4).
 * 6 templates: single-digit, double-digit, missing subtrahend,
 * visual subtraction, subtraction with regrouping, and multiple choice.
 */

import {
  ProblemTemplate,
  uid,
  randInt,
  pick,
  mcChoices,
} from './types';

const themeItems = [
  'snowballs',
  'treasures',
  'crystals',
  'coins',
  'icicles',
  'acorns',
] as const;

// ---- Template 1: Single-digit subtraction ----
const singleDigitSub: ProblemTemplate = {
  contract: {
    templateId: 'subtraction-single-digit',
    applicableRanks: [1, 2],
    answerRange: [0, 9],
    operations: ['subtraction'],
    inputType: 'number',
  },
  generate(rank) {
    const max = rank === 1 ? 5 : 9;
    const a = randInt(1, max);
    const b = randInt(0, a);
    const answer = a - b;
    return {
      id: uid(),
      templateId: 'subtraction-single-digit',
      question: `${a} - ${b} = ?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: `Start at ${a} and count back ${b}.`,
      explanation: `${a} - ${b} = ${answer}`,
      difficulty: rank,
      skill: 'subtraction',
    };
  },
};

// ---- Template 2: Double-digit subtraction ----
const doubleDigitSub: ProblemTemplate = {
  contract: {
    templateId: 'subtraction-double-digit',
    applicableRanks: [2, 4],
    answerRange: [0, 99],
    operations: ['subtraction'],
    inputType: 'number',
  },
  generate(rank) {
    let a: number, b: number;
    if (rank <= 2) {
      // No borrowing
      const at = randInt(2, 5);
      const au = randInt(3, 9);
      const bt = randInt(1, at - 1);
      const bu = randInt(0, au);
      a = at * 10 + au;
      b = bt * 10 + bu;
    } else {
      a = randInt(20, 99);
      b = randInt(10, a - 1);
    }
    const answer = a - b;
    return {
      id: uid(),
      templateId: 'subtraction-double-digit',
      question: `${a} - ${b} = ?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: 'Subtract the ones first, then subtract the tens.',
      explanation: `${a} - ${b} = ${answer}`,
      difficulty: rank,
      skill: 'subtraction',
    };
  },
};

// ---- Template 3: Missing subtrahend ----
const missingSub: ProblemTemplate = {
  contract: {
    templateId: 'subtraction-missing-number',
    applicableRanks: [2, 4],
    answerRange: [1, 50],
    operations: ['subtraction', 'missing number'],
    inputType: 'number',
  },
  generate(rank) {
    const max = rank <= 2 ? 10 : rank === 3 ? 30 : 50;
    const answer = randInt(1, max);
    const result = randInt(0, max);
    const a = result + answer;
    return {
      id: uid(),
      templateId: 'subtraction-missing-number',
      question: `${a} - ? = ${result}`,
      correctAnswer: answer,
      answerType: 'number',
      hint: `Think: what do I take away from ${a} to get ${result}?`,
      explanation: `${a} - ${answer} = ${result}, so the missing number is ${answer}.`,
      difficulty: rank,
      skill: 'subtraction',
    };
  },
};

// ---- Template 4: Visual subtraction (themed) ----
const visualSub: ProblemTemplate = {
  contract: {
    templateId: 'subtraction-visual',
    applicableRanks: [1, 3],
    answerRange: [0, 15],
    operations: ['subtraction', 'counting'],
    inputType: 'number',
  },
  generate(rank) {
    const max = rank === 1 ? 6 : rank === 2 ? 12 : 15;
    const a = randInt(2, max);
    const b = randInt(1, a);
    const answer = a - b;
    const item = pick(themeItems);
    return {
      id: uid(),
      templateId: 'subtraction-visual',
      question: `You have ${a} ${item}. ${b} roll away. How many are left?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: `Cross out ${b} of the ${item} and count what remains.`,
      explanation: `${a} - ${b} = ${answer} ${item} left.`,
      difficulty: rank,
      skill: 'subtraction',
      visualData: {
        type: 'removeFromGroup',
        objectKind: item,
        total: a,
        removed: b,
      },
    };
  },
};

// ---- Template 5: Subtraction with regrouping ----
const regroupingSub: ProblemTemplate = {
  contract: {
    templateId: 'subtraction-regrouping',
    applicableRanks: [3, 4],
    answerRange: [1, 89],
    operations: ['subtraction', 'regrouping'],
    inputType: 'number',
  },
  generate(rank) {
    // Force regrouping: ones digit of b > ones digit of a
    const at = randInt(3, 9);
    const au = randInt(0, 3);
    const bt = randInt(1, at - 1);
    const bu = randInt(au + 1, 9);
    const a = at * 10 + au;
    const b = bt * 10 + bu;
    const answer = a - b;
    return {
      id: uid(),
      templateId: 'subtraction-regrouping',
      question: `${a} - ${b} = ?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: 'You need to borrow from the tens column to subtract the ones.',
      explanation: `${a} - ${b} = ${answer}. You can borrow 10 from the tens place to help.`,
      difficulty: rank,
      skill: 'subtraction',
    };
  },
};

// ---- Template 6: Subtraction multiple choice ----
const subMultipleChoice: ProblemTemplate = {
  contract: {
    templateId: 'subtraction-multiple-choice',
    applicableRanks: [1, 4],
    answerRange: [0, 80],
    operations: ['subtraction'],
    inputType: 'multipleChoice',
  },
  generate(rank) {
    const maxA = [8, 20, 50, 90][rank - 1] ?? 90;
    const a = randInt(2, maxA);
    const b = randInt(1, a);
    const answer = a - b;
    const choices = mcChoices(answer, 4, 0);
    return {
      id: uid(),
      templateId: 'subtraction-multiple-choice',
      question: `What is ${a} - ${b}?`,
      correctAnswer: String(answer),
      answerType: 'multipleChoice',
      choices,
      hint: `Start at ${a} and count back ${b}.`,
      explanation: `${a} - ${b} = ${answer}`,
      difficulty: rank,
      skill: 'subtraction',
    };
  },
};

export const subtractionTemplates: readonly ProblemTemplate[] = [
  singleDigitSub,
  doubleDigitSub,
  missingSub,
  visualSub,
  regroupingSub,
  subMultipleChoice,
];
