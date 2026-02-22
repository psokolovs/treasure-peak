/**
 * Word problem templates (ranks 5-7).
 * 10 templates covering multi-step addition/subtraction, multiplication
 * scenarios, division scenarios, comparison, elapsed time, money,
 * distance/measurement, pattern reasoning, fraction context, and
 * combined operations.
 */

import {
  ProblemTemplate,
  uid,
  randInt,
  pick,
  mcChoices,
} from './types';

const names = [
  'Ava',
  'Ben',
  'Carlos',
  'Daisy',
  'Eli',
  'Fiona',
  'Gus',
  'Hana',
] as const;

// ---- Template 1: Multi-step addition/subtraction ----
const multiStepAddSub: ProblemTemplate = {
  contract: {
    templateId: 'word-multi-step-add-sub',
    applicableRanks: [5, 7],
    answerRange: [1, 200],
    operations: ['addition', 'subtraction', 'word problem'],
    inputType: 'number',
  },
  generate(rank) {
    const name = pick(names);
    const start = randInt(10, rank <= 5 ? 30 : 80);
    const found = randInt(5, rank <= 5 ? 20 : 40);
    const lost = randInt(1, Math.min(found + start - 1, rank <= 5 ? 15 : 30));
    const answer = start + found - lost;
    return {
      id: uid(),
      templateId: 'word-multi-step-add-sub',
      question: `${name} has ${start} crystals. They find ${found} more on the trail, then lose ${lost} in the snow. How many crystals does ${name} have now?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: `First add ${start} + ${found}, then subtract ${lost}.`,
      explanation: `${start} + ${found} - ${lost} = ${answer} crystals.`,
      difficulty: rank,
      skill: 'word problems',
    };
  },
};

// ---- Template 2: Multiplication scenario ----
const multScenario: ProblemTemplate = {
  contract: {
    templateId: 'word-multiplication-scenario',
    applicableRanks: [5, 7],
    answerRange: [6, 200],
    operations: ['multiplication', 'word problem'],
    inputType: 'number',
  },
  generate(rank) {
    const name = pick(names);
    const groups = randInt(2, rank <= 5 ? 6 : 10);
    const perGroup = randInt(3, rank <= 5 ? 8 : 12);
    const answer = groups * perGroup;
    const items = pick([
      'treasure coins',
      'snowballs',
      'gems',
      'stickers',
      'pinecones',
    ]);
    return {
      id: uid(),
      templateId: 'word-multiplication-scenario',
      question: `${name} packs ${groups} bags with ${perGroup} ${items} in each bag. How many ${items} are there in total?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: `Multiply the number of bags by the items in each: ${groups} x ${perGroup}.`,
      explanation: `${groups} x ${perGroup} = ${answer} ${items}.`,
      difficulty: rank,
      skill: 'word problems',
    };
  },
};

// ---- Template 3: Division scenario ----
const divScenario: ProblemTemplate = {
  contract: {
    templateId: 'word-division-scenario',
    applicableRanks: [5, 7],
    answerRange: [2, 50],
    operations: ['division', 'word problem'],
    inputType: 'number',
  },
  generate(rank) {
    const name = pick(names);
    const perPerson = randInt(2, rank <= 5 ? 6 : 10);
    const people = randInt(2, rank <= 5 ? 5 : 8);
    const total = perPerson * people;
    const item = pick(['cookies', 'gems', 'stickers', 'berries', 'coins']);
    return {
      id: uid(),
      templateId: 'word-division-scenario',
      question: `${name} has ${total} ${item} to share equally among ${people} friends. How many does each friend get?`,
      correctAnswer: perPerson,
      answerType: 'number',
      hint: `Divide the total by the number of friends: ${total} / ${people}.`,
      explanation: `${total} / ${people} = ${perPerson} ${item} each.`,
      difficulty: rank,
      skill: 'word problems',
    };
  },
};

// ---- Template 4: Comparison word problem ----
const comparisonWP: ProblemTemplate = {
  contract: {
    templateId: 'word-comparison',
    applicableRanks: [5, 7],
    answerRange: [1, 100],
    operations: ['subtraction', 'comparison', 'word problem'],
    inputType: 'number',
  },
  generate(rank) {
    const nameA = pick(names);
    let nameB = pick(names);
    while (nameB === nameA) nameB = pick(names);
    const maxVal = rank <= 5 ? 40 : 100;
    const valA = randInt(10, maxVal);
    const valB = randInt(10, maxVal);
    const diff = Math.abs(valA - valB);
    const item = pick(['crystals', 'snowballs', 'coins', 'gems']);
    return {
      id: uid(),
      templateId: 'word-comparison',
      question: `${nameA} collected ${valA} ${item} and ${nameB} collected ${valB} ${item}. How many more does ${valA >= valB ? nameA : nameB} have than ${valA >= valB ? nameB : nameA}?`,
      correctAnswer: diff,
      answerType: 'number',
      hint: 'Subtract the smaller number from the larger one.',
      explanation: `${Math.max(valA, valB)} - ${Math.min(valA, valB)} = ${diff} more ${item}.`,
      difficulty: rank,
      skill: 'word problems',
    };
  },
};

// ---- Template 5: Elapsed time word problem ----
const elapsedTimeWP: ProblemTemplate = {
  contract: {
    templateId: 'word-elapsed-time',
    applicableRanks: [5, 7],
    answerRange: [5, 180],
    operations: ['telling time', 'subtraction', 'word problem'],
    inputType: 'number',
  },
  generate(rank) {
    const name = pick(names);
    const startH = randInt(8, 11);
    const startM = rank <= 5 ? 0 : pick([0, 15, 30]);
    const duration = rank <= 5 ? pick([15, 30, 45, 60]) : randInt(1, 12) * 15;
    const endTotalM = startH * 60 + startM + duration;
    const endH = Math.floor(endTotalM / 60);
    const endM = endTotalM % 60;
    const displayH = (h: number) => (h > 12 ? h - 12 : h);
    const pad = (n: number) => String(n).padStart(2, '0');
    const startStr = `${displayH(startH)}:${pad(startM)}`;
    const endStr = `${displayH(endH)}:${pad(endM)}`;
    const activity = pick([
      'hiking up the mountain',
      'reading in the cabin',
      'building a snow fort',
      'skating on the frozen lake',
    ]);
    return {
      id: uid(),
      templateId: 'word-elapsed-time',
      question: `${name} started ${activity} at ${startStr} and finished at ${endStr}. How many minutes did it take?`,
      correctAnswer: duration,
      answerType: 'number',
      hint: 'Count the minutes from the start time to the end time.',
      explanation: `From ${startStr} to ${endStr} is ${duration} minutes.`,
      difficulty: rank,
      skill: 'word problems',
    };
  },
};

// ---- Template 6: Money word problem ----
const moneyWP: ProblemTemplate = {
  contract: {
    templateId: 'word-money',
    applicableRanks: [5, 7],
    answerRange: [1, 500],
    operations: ['money', 'addition', 'subtraction', 'word problem'],
    inputType: 'number',
  },
  generate(rank) {
    const name = pick(names);
    const budget = randInt(50, rank <= 5 ? 200 : 500);
    const item1Price = randInt(10, Math.floor(budget / 3));
    const item2Price = randInt(10, Math.floor(budget / 3));
    const spent = item1Price + item2Price;
    const answer = budget - spent;
    const item1 = pick(['hat', 'scarf', 'gloves', 'hot chocolate']);
    const item2 = pick(['map', 'snack', 'compass', 'postcard']);
    const fmt = (c: number) =>
      c >= 100
        ? `$${Math.floor(c / 100)}.${String(c % 100).padStart(2, '0')}`
        : `${c} cents`;
    return {
      id: uid(),
      templateId: 'word-money',
      question: `${name} has ${fmt(budget)}. They buy a ${item1} for ${fmt(item1Price)} and a ${item2} for ${fmt(item2Price)}. How many cents are left?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: `First add the two prices, then subtract from ${budget}.`,
      explanation: `${budget} - ${item1Price} - ${item2Price} = ${answer} cents left.`,
      difficulty: rank,
      skill: 'word problems',
    };
  },
};

// ---- Template 7: Distance / measurement word problem ----
const measurementWP: ProblemTemplate = {
  contract: {
    templateId: 'word-measurement',
    applicableRanks: [5, 7],
    answerRange: [1, 200],
    operations: ['addition', 'measurement', 'word problem'],
    inputType: 'number',
  },
  generate(rank) {
    const name = pick(names);
    const unit = pick(['meters', 'feet', 'steps']);
    const segments = rank <= 5 ? 2 : randInt(2, 3);
    const distances: number[] = [];
    for (let i = 0; i < segments; i++) {
      distances.push(randInt(5, rank <= 5 ? 30 : 60));
    }
    const answer = distances.reduce((a, b) => a + b, 0);
    const segDesc = distances
      .map((d, i) => `${d} ${unit}${i < distances.length - 1 ? ',' : ''}`)
      .join(' then ');
    return {
      id: uid(),
      templateId: 'word-measurement',
      question: `${name} walks ${segDesc}. How far did ${name} walk in total?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: 'Add all the distances together.',
      explanation: `${distances.join(' + ')} = ${answer} ${unit}.`,
      difficulty: rank,
      skill: 'word problems',
    };
  },
};

// ---- Template 8: Pattern / reasoning word problem ----
const patternWP: ProblemTemplate = {
  contract: {
    templateId: 'word-pattern',
    applicableRanks: [5, 7],
    answerRange: [1, 200],
    operations: ['patterns', 'multiplication', 'word problem'],
    inputType: 'number',
  },
  generate(rank) {
    const name = pick(names);
    const perDay = randInt(2, rank <= 5 ? 8 : 12);
    const days = randInt(3, rank <= 5 ? 5 : 7);
    const answer = perDay * days;
    const activity = pick([
      'collects snowflakes',
      'solves math puzzles',
      'finds gems',
      'reads pages',
    ]);
    return {
      id: uid(),
      templateId: 'word-pattern',
      question: `Every day ${name} ${activity}. If ${name} does ${perDay} each day for ${days} days, how many total?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: `This is a multiplication problem: ${perDay} x ${days}.`,
      explanation: `${perDay} x ${days} = ${answer} total.`,
      difficulty: rank,
      skill: 'word problems',
    };
  },
};

// ---- Template 9: Fraction context word problem ----
const fractionWP: ProblemTemplate = {
  contract: {
    templateId: 'word-fraction',
    applicableRanks: [5, 7],
    answerRange: [1, 100],
    operations: ['fractions', 'word problem'],
    inputType: 'number',
  },
  generate(rank) {
    const name = pick(names);
    const denom = pick(rank <= 5 ? [2, 4] : [2, 3, 4, 5]);
    const num = randInt(1, denom - 1);
    const wholeBase = randInt(2, rank <= 5 ? 6 : 10);
    const total = wholeBase * denom;
    const answer = (total * num) / denom;
    const item = pick(['cookies', 'gems', 'crystals', 'pages', 'stickers']);
    return {
      id: uid(),
      templateId: 'word-fraction',
      question: `${name} has ${total} ${item}. They give away ${num}/${denom} of them. How many ${item} did ${name} give away?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: `Find ${num}/${denom} of ${total}. Divide by ${denom} first, then multiply by ${num}.`,
      explanation: `${num}/${denom} of ${total} = ${answer} ${item}.`,
      difficulty: rank,
      skill: 'word problems',
    };
  },
};

// ---- Template 10: Combined operations ----
const combinedOps: ProblemTemplate = {
  contract: {
    templateId: 'word-combined-ops',
    applicableRanks: [6, 7],
    answerRange: [1, 300],
    operations: ['addition', 'multiplication', 'word problem'],
    inputType: 'multipleChoice',
  },
  generate(rank) {
    const nameA = pick(names);
    let nameB = pick(names);
    while (nameB === nameA) nameB = pick(names);
    const bags = randInt(2, rank === 6 ? 5 : 8);
    const perBag = randInt(3, rank === 6 ? 7 : 10);
    const extra = randInt(1, 15);
    const answer = bags * perBag + extra;
    const item = pick(['gems', 'coins', 'snowballs', 'crystals']);
    const choices = mcChoices(answer, 4, 1);
    return {
      id: uid(),
      templateId: 'word-combined-ops',
      question: `${nameA} has ${bags} bags with ${perBag} ${item} in each, plus ${extra} loose ${item}. How many ${item} does ${nameA} have altogether?`,
      correctAnswer: String(answer),
      answerType: 'multipleChoice',
      choices,
      hint: `First multiply ${bags} x ${perBag}, then add ${extra}.`,
      explanation: `(${bags} x ${perBag}) + ${extra} = ${bags * perBag} + ${extra} = ${answer} ${item}.`,
      difficulty: rank,
      skill: 'word problems',
    };
  },
};

export const wordProblemTemplates: readonly ProblemTemplate[] = [
  multiStepAddSub,
  multScenario,
  divScenario,
  comparisonWP,
  elapsedTimeWP,
  moneyWP,
  measurementWP,
  patternWP,
  fractionWP,
  combinedOps,
];
