/**
 * Multiplication problem templates (ranks 4-7).
 * 5 templates: basic facts, visual groups, missing factor,
 * two-digit by one-digit, and multi-digit multiplication.
 */

import {
  ProblemTemplate,
  uid,
  randInt,
  pick,
  mcChoices,
} from './types';

const groupItems = [
  'treasure chests',
  'snowballs',
  'bags of gems',
  'cookie boxes',
  'bundles of sticks',
  'packs of cards',
] as const;

// ---- Template 1: Basic multiplication facts ----
const basicFacts: ProblemTemplate = {
  contract: {
    templateId: 'multiplication-basic',
    applicableRanks: [4, 6],
    answerRange: [0, 144],
    operations: ['multiplication'],
    inputType: 'number',
  },
  generate(rank) {
    const maxFactor = rank <= 4 ? 5 : rank === 5 ? 9 : 12;
    const a = randInt(2, maxFactor);
    const b = randInt(2, maxFactor);
    const answer = a * b;
    return {
      id: uid(),
      templateId: 'multiplication-basic',
      question: `${a} x ${b} = ?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: `Think of ${a} groups of ${b}.`,
      explanation: `${a} x ${b} = ${answer}`,
      difficulty: rank,
      skill: 'multiplication',
    };
  },
};

// ---- Template 2: Visual groups ----
const visualGroups: ProblemTemplate = {
  contract: {
    templateId: 'multiplication-visual',
    applicableRanks: [4, 5],
    answerRange: [4, 60],
    operations: ['multiplication', 'counting groups'],
    inputType: 'number',
  },
  generate(rank) {
    const groups = randInt(2, rank === 4 ? 5 : 8);
    const perGroup = randInt(2, rank === 4 ? 5 : 7);
    const answer = groups * perGroup;
    const item = pick(groupItems);
    return {
      id: uid(),
      templateId: 'multiplication-visual',
      question: `There are ${groups} ${item} with ${perGroup} items in each. How many items in total?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: `Multiply the number of groups by the items in each group: ${groups} x ${perGroup}.`,
      explanation: `${groups} x ${perGroup} = ${answer} items total.`,
      difficulty: rank,
      skill: 'multiplication',
      visualData: {
        type: 'equalGroups',
        groupCount: groups,
        perGroup,
        objectKind: item,
      },
    };
  },
};

// ---- Template 3: Missing factor ----
const missingFactor: ProblemTemplate = {
  contract: {
    templateId: 'multiplication-missing-factor',
    applicableRanks: [4, 6],
    answerRange: [2, 12],
    operations: ['multiplication', 'missing number'],
    inputType: 'number',
  },
  generate(rank) {
    const maxFactor = rank <= 4 ? 5 : rank === 5 ? 9 : 12;
    const answer = randInt(2, maxFactor);
    const known = randInt(2, maxFactor);
    const product = answer * known;
    // Randomly decide which factor is missing
    const showFirst = Math.random() < 0.5;
    const question = showFirst
      ? `${known} x ? = ${product}`
      : `? x ${known} = ${product}`;
    return {
      id: uid(),
      templateId: 'multiplication-missing-factor',
      question,
      correctAnswer: answer,
      answerType: 'number',
      hint: `Think: what times ${known} gives ${product}?`,
      explanation: `${answer} x ${known} = ${product}, so the missing number is ${answer}.`,
      difficulty: rank,
      skill: 'multiplication',
    };
  },
};

// ---- Template 4: Two-digit by one-digit ----
const twoByOne: ProblemTemplate = {
  contract: {
    templateId: 'multiplication-2x1',
    applicableRanks: [5, 7],
    answerRange: [20, 500],
    operations: ['multiplication', 'multi-digit'],
    inputType: 'number',
  },
  generate(rank) {
    const maxTwo = rank <= 5 ? 30 : rank === 6 ? 50 : 99;
    const a = randInt(11, maxTwo);
    const b = randInt(2, rank <= 5 ? 5 : 9);
    const answer = a * b;
    return {
      id: uid(),
      templateId: 'multiplication-2x1',
      question: `${a} x ${b} = ?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: `Break it up: (${Math.floor(a / 10) * 10} x ${b}) + (${a % 10} x ${b}).`,
      explanation: `${a} x ${b} = ${answer}`,
      difficulty: rank,
      skill: 'multiplication',
    };
  },
};

// ---- Template 5: Multiplication multiple choice ----
const multMC: ProblemTemplate = {
  contract: {
    templateId: 'multiplication-mc',
    applicableRanks: [4, 7],
    answerRange: [4, 144],
    operations: ['multiplication'],
    inputType: 'multipleChoice',
  },
  generate(rank) {
    const maxFactor = rank <= 4 ? 5 : rank <= 5 ? 9 : 12;
    const a = randInt(2, maxFactor);
    const b = randInt(2, maxFactor);
    const answer = a * b;
    const choices = mcChoices(answer, 4, 1);
    return {
      id: uid(),
      templateId: 'multiplication-mc',
      question: `What is ${a} x ${b}?`,
      correctAnswer: String(answer),
      answerType: 'multipleChoice',
      choices,
      hint: `Count ${a} groups of ${b}.`,
      explanation: `${a} x ${b} = ${answer}`,
      difficulty: rank,
      skill: 'multiplication',
    };
  },
};

export const multiplicationTemplates: readonly ProblemTemplate[] = [
  basicFacts,
  visualGroups,
  missingFactor,
  twoByOne,
  multMC,
];
