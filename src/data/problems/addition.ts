/**
 * Addition problem templates (ranks 1-4).
 * 6 templates covering single-digit, double-digit, three-addend,
 * missing-addend, visual addition, and addition with regrouping.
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
  'stars',
  'gems',
] as const;

// ---- Template 1: Simple single-digit addition ----
const singleDigitAdd: ProblemTemplate = {
  contract: {
    templateId: 'addition-single-digit',
    applicableRanks: [1, 2],
    answerRange: [0, 18],
    operations: ['addition'],
    inputType: 'number',
  },
  generate(rank) {
    const max = rank === 1 ? 5 : 9;
    const a = randInt(0, max);
    const b = randInt(0, max);
    const answer = a + b;
    return {
      id: uid(),
      templateId: 'addition-single-digit',
      question: `${a} + ${b} = ?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: `Start at ${a} and count up ${b} more.`,
      explanation: `${a} + ${b} = ${answer}`,
      difficulty: rank,
      skill: 'addition',
    };
  },
};

// ---- Template 2: Double-digit addition (no regrouping at rank 2, regrouping at 3-4) ----
const doubleDigitAdd: ProblemTemplate = {
  contract: {
    templateId: 'addition-double-digit',
    applicableRanks: [2, 4],
    answerRange: [10, 198],
    operations: ['addition'],
    inputType: 'number',
  },
  generate(rank) {
    let a: number, b: number;
    if (rank <= 2) {
      // No regrouping: units sum < 10
      const au = randInt(1, 4);
      const bu = randInt(1, 9 - au);
      a = randInt(1, 5) * 10 + au;
      b = randInt(1, 4) * 10 + bu;
    } else {
      a = randInt(10, 99);
      b = randInt(10, 99);
    }
    const answer = a + b;
    return {
      id: uid(),
      templateId: 'addition-double-digit',
      question: `${a} + ${b} = ?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: 'Add the ones first, then add the tens.',
      explanation: `${a} + ${b} = ${answer}`,
      difficulty: rank,
      skill: 'addition',
    };
  },
};

// ---- Template 3: Three addends ----
const threeAddends: ProblemTemplate = {
  contract: {
    templateId: 'addition-three-addends',
    applicableRanks: [2, 4],
    answerRange: [3, 50],
    operations: ['addition'],
    inputType: 'number',
  },
  generate(rank) {
    const max = rank <= 2 ? 9 : rank === 3 ? 15 : 20;
    const a = randInt(1, max);
    const b = randInt(1, max);
    const c = randInt(1, max);
    const answer = a + b + c;
    return {
      id: uid(),
      templateId: 'addition-three-addends',
      question: `${a} + ${b} + ${c} = ?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: `First add ${a} + ${b}, then add ${c} to the result.`,
      explanation: `${a} + ${b} + ${c} = ${answer}`,
      difficulty: rank,
      skill: 'addition',
    };
  },
};

// ---- Template 4: Missing addend ----
const missingAddend: ProblemTemplate = {
  contract: {
    templateId: 'addition-missing-addend',
    applicableRanks: [2, 4],
    answerRange: [1, 50],
    operations: ['addition', 'missing number'],
    inputType: 'number',
  },
  generate(rank) {
    const max = rank <= 2 ? 10 : rank === 3 ? 30 : 50;
    const answer = randInt(1, max);
    const a = randInt(1, max);
    const total = a + answer;
    return {
      id: uid(),
      templateId: 'addition-missing-addend',
      question: `${a} + ? = ${total}`,
      correctAnswer: answer,
      answerType: 'number',
      hint: `Think: what do I add to ${a} to get ${total}?`,
      explanation: `${a} + ${answer} = ${total}, so the missing number is ${answer}.`,
      difficulty: rank,
      skill: 'addition',
    };
  },
};

// ---- Template 5: Visual addition (themed items) ----
const visualAdd: ProblemTemplate = {
  contract: {
    templateId: 'addition-visual',
    applicableRanks: [1, 3],
    answerRange: [2, 20],
    operations: ['addition', 'counting'],
    inputType: 'number',
  },
  generate(rank) {
    const max = rank === 1 ? 5 : rank === 2 ? 10 : 12;
    const a = randInt(1, max);
    const b = randInt(1, max);
    const answer = a + b;
    const item = pick(themeItems);
    return {
      id: uid(),
      templateId: 'addition-visual',
      question: `You have ${a} ${item} and find ${b} more. How many ${item} do you have now?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: `Count all the ${item} together.`,
      explanation: `${a} + ${b} = ${answer} ${item}.`,
      difficulty: rank,
      skill: 'addition',
      visualData: {
        type: 'twoGroupsMerge',
        objectKind: item,
        groupA: a,
        groupB: b,
      },
    };
  },
};

// ---- Template 6: Addition with multiple choice ----
const addMultipleChoice: ProblemTemplate = {
  contract: {
    templateId: 'addition-multiple-choice',
    applicableRanks: [1, 4],
    answerRange: [1, 100],
    operations: ['addition'],
    inputType: 'multipleChoice',
  },
  generate(rank) {
    const maxA = [5, 15, 40, 50][rank - 1] ?? 50;
    const maxB = [5, 10, 30, 50][rank - 1] ?? 50;
    const a = randInt(1, maxA);
    const b = randInt(1, maxB);
    const answer = a + b;
    const choices = mcChoices(answer, 4, 0);
    return {
      id: uid(),
      templateId: 'addition-multiple-choice',
      question: `What is ${a} + ${b}?`,
      correctAnswer: String(answer),
      answerType: 'multipleChoice',
      choices,
      hint: 'Try counting on from the bigger number.',
      explanation: `${a} + ${b} = ${answer}`,
      difficulty: rank,
      skill: 'addition',
    };
  },
};

export const additionTemplates: readonly ProblemTemplate[] = [
  singleDigitAdd,
  doubleDigitAdd,
  threeAddends,
  missingAddend,
  visualAdd,
  addMultipleChoice,
];
