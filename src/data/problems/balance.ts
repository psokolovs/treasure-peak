/**
 * Balance / weights problem templates (ranks 2-5).
 * 4 templates: compare weights, balance equation, find missing weight,
 * and two-pan balance reasoning.
 */

import {
  ProblemTemplate,
  uid,
  randInt,
  pick,
  mcChoices,
  shuffle,
} from './types';

const weightObjects = [
  'crystal',
  'rock',
  'snowball',
  'gem',
  'ice block',
  'pinecone',
] as const;

// ---- Template 1: Compare weights ----
const compareWeights: ProblemTemplate = {
  contract: {
    templateId: 'balance-compare',
    applicableRanks: [2, 3],
    answerRange: [1, 20],
    operations: ['balance', 'comparison'],
    inputType: 'multipleChoice',
  },
  generate(rank) {
    const objA = pick(weightObjects);
    let objB = pick(weightObjects);
    while (objB === objA) objB = pick(weightObjects);
    const max = rank === 2 ? 10 : 20;
    const weightA = randInt(1, max);
    let weightB = randInt(1, max);
    while (weightB === weightA) weightB = randInt(1, max);
    const heavier = weightA > weightB ? objA : objB;
    return {
      id: uid(),
      templateId: 'balance-compare',
      question: `A ${objA} weighs ${weightA} and a ${objB} weighs ${weightB}. Which is heavier?`,
      correctAnswer: heavier,
      answerType: 'multipleChoice',
      choices: shuffle([objA, objB]),
      hint: 'The one with the bigger number is heavier.',
      explanation: `${weightA > weightB ? objA : objB} (${Math.max(weightA, weightB)}) is heavier than ${weightA > weightB ? objB : objA} (${Math.min(weightA, weightB)}).`,
      difficulty: rank,
      skill: 'balance',
      visualData: {
        type: 'balanceScale',
        leftLabel: objA,
        leftWeight: weightA,
        rightLabel: objB,
        rightWeight: weightB,
      },
    };
  },
};

// ---- Template 2: Balance equation ----
const balanceEquation: ProblemTemplate = {
  contract: {
    templateId: 'balance-equation',
    applicableRanks: [2, 4],
    answerRange: [1, 30],
    operations: ['balance', 'addition', 'equality'],
    inputType: 'number',
  },
  generate(rank) {
    const max = rank <= 2 ? 8 : rank === 3 ? 15 : 25;
    const leftA = randInt(1, max);
    const leftB = randInt(1, max);
    const total = leftA + leftB;
    const rightKnown = randInt(1, total - 1);
    const answer = total - rightKnown;
    return {
      id: uid(),
      templateId: 'balance-equation',
      question: `The scale balances: ${leftA} + ${leftB} = ${rightKnown} + ?. What is the missing weight?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: `Both sides must equal ${total}. What plus ${rightKnown} equals ${total}?`,
      explanation: `${leftA} + ${leftB} = ${total}, and ${rightKnown} + ${answer} = ${total}. The missing weight is ${answer}.`,
      difficulty: rank,
      skill: 'balance',
      visualData: {
        type: 'balanceEquation',
        left: [leftA, leftB],
        right: [rightKnown, null],
        total,
      },
    };
  },
};

// ---- Template 3: Find missing weight ----
const missingWeight: ProblemTemplate = {
  contract: {
    templateId: 'balance-missing-weight',
    applicableRanks: [3, 5],
    answerRange: [1, 50],
    operations: ['balance', 'subtraction', 'missing number'],
    inputType: 'number',
  },
  generate(rank) {
    const obj = pick(weightObjects);
    const max = rank <= 3 ? 20 : 40;
    const total = randInt(5, max);
    const known = randInt(1, total - 1);
    const answer = total - known;
    return {
      id: uid(),
      templateId: 'balance-missing-weight',
      question: `A bag of ${obj}s weighs ${total} in total. One ${obj} weighs ${known}. How much does the other ${obj} weigh?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: `Subtract the known weight from the total: ${total} - ${known}.`,
      explanation: `${total} - ${known} = ${answer}. The other ${obj} weighs ${answer}.`,
      difficulty: rank,
      skill: 'balance',
      visualData: {
        type: 'balanceScale',
        leftLabel: `bag (${total})`,
        leftWeight: total,
        rightLabel: `${obj} (${known}) + ? `,
        rightWeight: total,
      },
    };
  },
};

// ---- Template 4: Two-pan reasoning (multiple choice) ----
const twoPanReasoning: ProblemTemplate = {
  contract: {
    templateId: 'balance-two-pan',
    applicableRanks: [3, 5],
    answerRange: [1, 40],
    operations: ['balance', 'reasoning', 'equations'],
    inputType: 'multipleChoice',
  },
  generate(rank) {
    // "If 2 crystals = 1 rock, and a rock weighs X, how much does 1 crystal weigh?"
    const objSmall = pick(weightObjects);
    let objBig = pick(weightObjects);
    while (objBig === objSmall) objBig = pick(weightObjects);
    const multiplier = rank <= 3 ? 2 : pick([2, 3, 4]);
    const smallWeight = randInt(2, rank <= 3 ? 10 : 20);
    const bigWeight = smallWeight * multiplier;
    const choices = mcChoices(smallWeight, 4, 1);
    return {
      id: uid(),
      templateId: 'balance-two-pan',
      question: `${multiplier} ${objSmall}s balance with 1 ${objBig}. If the ${objBig} weighs ${bigWeight}, how much does 1 ${objSmall} weigh?`,
      correctAnswer: String(smallWeight),
      answerType: 'multipleChoice',
      choices,
      hint: `Divide the ${objBig}'s weight by ${multiplier}.`,
      explanation: `${bigWeight} / ${multiplier} = ${smallWeight}. Each ${objSmall} weighs ${smallWeight}.`,
      difficulty: rank,
      skill: 'balance',
      visualData: {
        type: 'balanceScale',
        leftLabel: `${multiplier} ${objSmall}s`,
        leftWeight: bigWeight,
        rightLabel: `1 ${objBig}`,
        rightWeight: bigWeight,
      },
    };
  },
};

export const balanceTemplates: readonly ProblemTemplate[] = [
  compareWeights,
  balanceEquation,
  missingWeight,
  twoPanReasoning,
];
