/**
 * Counting & number recognition problem templates (ranks 1-2).
 * 8 templates covering: count objects, identify numbers, compare quantities,
 * number sequencing, and more.
 */

import {
  ProblemTemplate,
  uid,
  randInt,
  pick,
  mcChoices,
  shuffle,
} from './types';

const objects = [
  'snowflakes',
  'crystals',
  'pine cones',
  'icicles',
  'pebbles',
  'acorns',
  'stars',
  'mittens',
] as const;

// ---- Template 1: Count the objects (visual) ----
const countObjects: ProblemTemplate = {
  contract: {
    templateId: 'counting-objects',
    applicableRanks: [1, 2],
    answerRange: [1, 20],
    operations: ['counting'],
    inputType: 'number',
  },
  generate(rank) {
    const max = rank === 1 ? 10 : 20;
    const count = randInt(1, max);
    const obj = pick(objects);
    return {
      id: uid(),
      templateId: 'counting-objects',
      question: `Count the ${obj}. How many do you see?`,
      correctAnswer: count,
      answerType: 'number',
      hint: `Try pointing to each ${obj.slice(0, -1)} and counting one by one.`,
      explanation: `There are ${count} ${obj}.`,
      difficulty: rank,
      skill: 'counting',
      visualData: { type: 'objectGrid', objectKind: obj, count },
    };
  },
};

// ---- Template 2: What number is this? (number recognition) ----
const numberRecognition: ProblemTemplate = {
  contract: {
    templateId: 'counting-number-recognition',
    applicableRanks: [1, 2],
    answerRange: [0, 50],
    operations: ['number recognition'],
    inputType: 'multipleChoice',
  },
  generate(rank) {
    const max = rank === 1 ? 20 : 50;
    const num = randInt(0, max);
    const choices = mcChoices(num, 4, 0);
    return {
      id: uid(),
      templateId: 'counting-number-recognition',
      question: `What number is shown?`,
      correctAnswer: String(num),
      answerType: 'multipleChoice',
      choices,
      hint: 'Look at the digits carefully.',
      explanation: `The number shown is ${num}.`,
      difficulty: rank,
      skill: 'number recognition',
      visualData: { type: 'largeNumber', value: num },
    };
  },
};

// ---- Template 3: Which group has more? ----
const compareGroups: ProblemTemplate = {
  contract: {
    templateId: 'counting-compare-groups',
    applicableRanks: [1, 2],
    answerRange: [1, 15],
    operations: ['counting', 'comparison'],
    inputType: 'multipleChoice',
  },
  generate(rank) {
    const max = rank === 1 ? 8 : 15;
    const a = randInt(1, max);
    let b = randInt(1, max);
    while (b === a) b = randInt(1, max);
    const objA = pick(objects);
    let objB = pick(objects);
    while (objB === objA) objB = pick(objects);
    const correctLabel = a > b ? 'Group A' : 'Group B';
    return {
      id: uid(),
      templateId: 'counting-compare-groups',
      question: `Which group has more? Count each group carefully!`,
      correctAnswer: correctLabel,
      answerType: 'multipleChoice',
      choices: shuffle(['Group A', 'Group B']),
      hint: 'Count each group and compare the totals.',
      explanation: `Group A has ${a} and Group B has ${b}. ${correctLabel} has more!`,
      difficulty: rank,
      skill: 'comparison',
      visualData: {
        type: 'twoGroups',
        groupA: { kind: objA, count: a, label: 'Group A' },
        groupB: { kind: objB, count: b, label: 'Group B' },
      },
    };
  },
};

// ---- Template 4: What number comes next? ----
const nextNumber: ProblemTemplate = {
  contract: {
    templateId: 'counting-next-number',
    applicableRanks: [1, 2],
    answerRange: [2, 30],
    operations: ['counting', 'sequencing'],
    inputType: 'number',
  },
  generate(rank) {
    const max = rank === 1 ? 12 : 28;
    const start = randInt(1, max);
    const answer = start + 1;
    return {
      id: uid(),
      templateId: 'counting-next-number',
      question: `What number comes right after ${start}?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: 'Count one more from the number shown.',
      explanation: `The number after ${start} is ${answer}.`,
      difficulty: rank,
      skill: 'sequencing',
    };
  },
};

// ---- Template 5: What number comes before? ----
const beforeNumber: ProblemTemplate = {
  contract: {
    templateId: 'counting-before-number',
    applicableRanks: [1, 2],
    answerRange: [0, 29],
    operations: ['counting', 'sequencing'],
    inputType: 'number',
  },
  generate(rank) {
    const max = rank === 1 ? 12 : 30;
    const num = randInt(1, max);
    const answer = num - 1;
    return {
      id: uid(),
      templateId: 'counting-before-number',
      question: `What number comes right before ${num}?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: 'Count backwards by one.',
      explanation: `The number before ${num} is ${answer}.`,
      difficulty: rank,
      skill: 'sequencing',
    };
  },
};

// ---- Template 6: Count by tens (visual groups) ----
const countByTens: ProblemTemplate = {
  contract: {
    templateId: 'counting-by-tens',
    applicableRanks: [1, 2],
    answerRange: [10, 100],
    operations: ['counting', 'tens'],
    inputType: 'number',
  },
  generate(rank) {
    const groups = rank === 1 ? randInt(1, 5) : randInt(1, 10);
    const answer = groups * 10;
    const obj = pick(objects);
    return {
      id: uid(),
      templateId: 'counting-by-tens',
      question: `Each bag has 10 ${obj}. How many ${obj} are there in total?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: 'Count by tens: 10, 20, 30 ...',
      explanation: `${groups} groups of 10 is ${answer}.`,
      difficulty: rank,
      skill: 'counting',
      visualData: { type: 'groupsOfTen', objectKind: obj, groupCount: groups },
    };
  },
};

// ---- Template 7: Order three numbers (smallest to largest) ----
const orderNumbers: ProblemTemplate = {
  contract: {
    templateId: 'counting-order-numbers',
    applicableRanks: [1, 2],
    answerRange: [1, 30],
    operations: ['ordering', 'comparison'],
    inputType: 'multipleChoice',
  },
  generate(rank) {
    const max = rank === 1 ? 15 : 30;
    const nums = new Set<number>();
    while (nums.size < 3) nums.add(randInt(1, max));
    const sorted = [...nums].sort((a, b) => a - b);
    const correctStr = sorted.join(', ');
    const wrong1 = [...sorted].reverse().join(', ');
    const wrong2 = shuffle([...sorted]).join(', ');
    const choices = shuffle(
      [...new Set([correctStr, wrong1, wrong2])].slice(0, 3),
    );
    if (!choices.includes(correctStr)) choices[0] = correctStr;
    return {
      id: uid(),
      templateId: 'counting-order-numbers',
      question: `Put these numbers in order from smallest to largest: ${shuffle([...sorted]).join(', ')}`,
      correctAnswer: correctStr,
      answerType: 'multipleChoice',
      choices: shuffle(choices),
      hint: 'Find the smallest number first.',
      explanation: `In order: ${correctStr}.`,
      difficulty: rank,
      skill: 'ordering',
    };
  },
};

// ---- Template 8: How many fingers? (visual) ----
const countFingers: ProblemTemplate = {
  contract: {
    templateId: 'counting-fingers',
    applicableRanks: [1, 2],
    answerRange: [1, 10],
    operations: ['counting'],
    inputType: 'number',
  },
  generate(rank) {
    const count = rank === 1 ? randInt(1, 5) : randInt(1, 10);
    return {
      id: uid(),
      templateId: 'counting-fingers',
      question: `How many fingers are being held up?`,
      correctAnswer: count,
      answerType: 'number',
      hint: 'Count each finger one at a time.',
      explanation: `There are ${count} fingers.`,
      difficulty: rank,
      skill: 'counting',
      visualData: { type: 'fingers', count },
    };
  },
};

export const countingTemplates: readonly ProblemTemplate[] = [
  countObjects,
  numberRecognition,
  compareGroups,
  nextNumber,
  beforeNumber,
  countByTens,
  orderNumbers,
  countFingers,
];
