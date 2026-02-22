/**
 * Division problem templates (ranks 4-7).
 * 4 templates: basic division facts, equal sharing visual,
 * division with remainders, and long division.
 */

import {
  ProblemTemplate,
  uid,
  randInt,
  pick,
  mcChoices,
} from './types';

const shareItems = [
  'cookies',
  'gems',
  'snowballs',
  'treasure coins',
  'stickers',
  'berries',
] as const;

const shareRecipients = [
  'friends',
  'elves',
  'penguins',
  'climbers',
  'explorers',
] as const;

// ---- Template 1: Basic division facts ----
const basicDivision: ProblemTemplate = {
  contract: {
    templateId: 'division-basic',
    applicableRanks: [4, 6],
    answerRange: [1, 12],
    operations: ['division'],
    inputType: 'number',
  },
  generate(rank) {
    const maxFactor = rank <= 4 ? 5 : rank === 5 ? 9 : 12;
    const answer = randInt(1, maxFactor);
    const divisor = randInt(2, maxFactor);
    const dividend = answer * divisor;
    return {
      id: uid(),
      templateId: 'division-basic',
      question: `${dividend} / ${divisor} = ?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: `Think: what times ${divisor} equals ${dividend}?`,
      explanation: `${dividend} / ${divisor} = ${answer}`,
      difficulty: rank,
      skill: 'division',
    };
  },
};

// ---- Template 2: Equal sharing visual ----
const equalSharing: ProblemTemplate = {
  contract: {
    templateId: 'division-sharing',
    applicableRanks: [4, 5],
    answerRange: [1, 12],
    operations: ['division', 'sharing equally'],
    inputType: 'number',
  },
  generate(rank) {
    const groups = randInt(2, rank === 4 ? 5 : 8);
    const perGroup = randInt(2, rank === 4 ? 5 : 7);
    const total = groups * perGroup;
    const item = pick(shareItems);
    const recipient = pick(shareRecipients);
    return {
      id: uid(),
      templateId: 'division-sharing',
      question: `You have ${total} ${item} to share equally among ${groups} ${recipient}. How many does each one get?`,
      correctAnswer: perGroup,
      answerType: 'number',
      hint: `Divide ${total} by ${groups}.`,
      explanation: `${total} / ${groups} = ${perGroup}. Each gets ${perGroup} ${item}.`,
      difficulty: rank,
      skill: 'division',
      visualData: {
        type: 'sharingGrid',
        total,
        groups,
        objectKind: item,
        recipientKind: recipient,
      },
    };
  },
};

// ---- Template 3: Division with remainders ----
const divisionWithRemainder: ProblemTemplate = {
  contract: {
    templateId: 'division-remainder',
    applicableRanks: [5, 7],
    answerRange: [1, 20],
    operations: ['division', 'remainders'],
    inputType: 'number',
  },
  generate(rank) {
    const divisor = randInt(2, rank <= 5 ? 5 : 9);
    const quotient = randInt(2, rank <= 5 ? 8 : 15);
    const remainder = randInt(1, divisor - 1);
    const dividend = quotient * divisor + remainder;
    // Ask for the remainder
    return {
      id: uid(),
      templateId: 'division-remainder',
      question: `${dividend} / ${divisor} = ? remainder ?. What is the remainder?`,
      correctAnswer: remainder,
      answerType: 'number',
      hint: `Find the largest multiple of ${divisor} that fits into ${dividend}, then see what is left over.`,
      explanation: `${dividend} / ${divisor} = ${quotient} remainder ${remainder}. The remainder is ${remainder}.`,
      difficulty: rank,
      skill: 'division',
    };
  },
};

// ---- Template 4: Division multiple choice (larger numbers) ----
const divisionMC: ProblemTemplate = {
  contract: {
    templateId: 'division-mc',
    applicableRanks: [5, 7],
    answerRange: [2, 50],
    operations: ['division'],
    inputType: 'multipleChoice',
  },
  generate(rank) {
    const maxQuotient = rank <= 5 ? 12 : rank === 6 ? 25 : 50;
    const answer = randInt(2, maxQuotient);
    const divisor = randInt(2, rank <= 5 ? 9 : 12);
    const dividend = answer * divisor;
    const choices = mcChoices(answer, 4, 1);
    return {
      id: uid(),
      templateId: 'division-mc',
      question: `What is ${dividend} / ${divisor}?`,
      correctAnswer: String(answer),
      answerType: 'multipleChoice',
      choices,
      hint: `Think: ${divisor} times what equals ${dividend}?`,
      explanation: `${dividend} / ${divisor} = ${answer}`,
      difficulty: rank,
      skill: 'division',
    };
  },
};

export const divisionTemplates: readonly ProblemTemplate[] = [
  basicDivision,
  equalSharing,
  divisionWithRemainder,
  divisionMC,
];
