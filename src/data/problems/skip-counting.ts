/**
 * Skip counting & pattern problem templates (ranks 2-4).
 * 5 templates: skip by 2s, 5s, 10s, find the missing number in a pattern,
 * and pattern completion (multiple choice).
 */

import {
  ProblemTemplate,
  uid,
  randInt,
  pick,
  mcChoices,
  shuffle,
} from './types';

// ---- Template 1: Skip count by 2s ----
const skipBy2: ProblemTemplate = {
  contract: {
    templateId: 'skip-count-by-2',
    applicableRanks: [2, 3],
    answerRange: [2, 30],
    operations: ['skip counting', 'counting by 2s'],
    inputType: 'number',
  },
  generate(rank) {
    const seqLen = rank === 2 ? 4 : 5;
    const start = randInt(0, 6) * 2; // even start
    const sequence: number[] = [];
    for (let i = 0; i < seqLen; i++) sequence.push(start + i * 2);
    // Hide the last one
    const answer = sequence[sequence.length - 1];
    const display = sequence.slice(0, -1).join(', ') + ', ?';
    return {
      id: uid(),
      templateId: 'skip-count-by-2',
      question: `Count by 2s: ${display}`,
      correctAnswer: answer,
      answerType: 'number',
      hint: 'Each number is 2 more than the one before.',
      explanation: `The pattern is counting by 2s. The next number is ${answer}.`,
      difficulty: rank,
      skill: 'skip counting',
      visualData: { type: 'numberSequence', sequence, hiddenIndex: seqLen - 1 },
    };
  },
};

// ---- Template 2: Skip count by 5s ----
const skipBy5: ProblemTemplate = {
  contract: {
    templateId: 'skip-count-by-5',
    applicableRanks: [2, 3],
    answerRange: [5, 60],
    operations: ['skip counting', 'counting by 5s'],
    inputType: 'number',
  },
  generate(rank) {
    const seqLen = rank === 2 ? 4 : 5;
    const start = randInt(0, 4) * 5;
    const sequence: number[] = [];
    for (let i = 0; i < seqLen; i++) sequence.push(start + i * 5);
    const answer = sequence[sequence.length - 1];
    const display = sequence.slice(0, -1).join(', ') + ', ?';
    return {
      id: uid(),
      templateId: 'skip-count-by-5',
      question: `Count by 5s: ${display}`,
      correctAnswer: answer,
      answerType: 'number',
      hint: 'Add 5 each time.',
      explanation: `Counting by 5s: the next number is ${answer}.`,
      difficulty: rank,
      skill: 'skip counting',
      visualData: { type: 'numberSequence', sequence, hiddenIndex: seqLen - 1 },
    };
  },
};

// ---- Template 3: Skip count by 10s ----
const skipBy10: ProblemTemplate = {
  contract: {
    templateId: 'skip-count-by-10',
    applicableRanks: [2, 4],
    answerRange: [10, 120],
    operations: ['skip counting', 'counting by 10s'],
    inputType: 'number',
  },
  generate(rank) {
    const seqLen = rank <= 2 ? 4 : 5;
    const start = randInt(0, 3) * 10;
    const sequence: number[] = [];
    for (let i = 0; i < seqLen; i++) sequence.push(start + i * 10);
    const answer = sequence[sequence.length - 1];
    const display = sequence.slice(0, -1).join(', ') + ', ?';
    return {
      id: uid(),
      templateId: 'skip-count-by-10',
      question: `Count by 10s: ${display}`,
      correctAnswer: answer,
      answerType: 'number',
      hint: 'Add 10 each time.',
      explanation: `Counting by 10s: the next number is ${answer}.`,
      difficulty: rank,
      skill: 'skip counting',
      visualData: { type: 'numberSequence', sequence, hiddenIndex: seqLen - 1 },
    };
  },
};

// ---- Template 4: Missing number in pattern ----
const missingInPattern: ProblemTemplate = {
  contract: {
    templateId: 'skip-count-missing',
    applicableRanks: [2, 4],
    answerRange: [2, 80],
    operations: ['skip counting', 'patterns'],
    inputType: 'number',
  },
  generate(rank) {
    const steps = [2, 3, 5, 10];
    const step = rank <= 2 ? pick([2, 5]) : pick(steps);
    const seqLen = 5;
    const start = randInt(0, 5) * step;
    const sequence: number[] = [];
    for (let i = 0; i < seqLen; i++) sequence.push(start + i * step);
    // Hide a middle element
    const hiddenIndex = randInt(1, seqLen - 2);
    const answer = sequence[hiddenIndex];
    const display = sequence
      .map((n, i) => (i === hiddenIndex ? '?' : String(n)))
      .join(', ');
    return {
      id: uid(),
      templateId: 'skip-count-missing',
      question: `Find the missing number: ${display}`,
      correctAnswer: answer,
      answerType: 'number',
      hint: `Look at the difference between neighboring numbers. They go up by ${step}.`,
      explanation: `The pattern goes up by ${step}. The missing number is ${answer}.`,
      difficulty: rank,
      skill: 'patterns',
      visualData: { type: 'numberSequence', sequence, hiddenIndex },
    };
  },
};

// ---- Template 5: Pattern rule identification (multiple choice) ----
const patternRule: ProblemTemplate = {
  contract: {
    templateId: 'skip-count-pattern-rule',
    applicableRanks: [3, 4],
    answerRange: [2, 10],
    operations: ['patterns', 'reasoning'],
    inputType: 'multipleChoice',
  },
  generate(rank) {
    const possibleSteps = rank === 3 ? [2, 3, 5] : [2, 3, 4, 5, 10];
    const step = pick(possibleSteps);
    const start = randInt(1, 10);
    const sequence: number[] = [];
    for (let i = 0; i < 5; i++) sequence.push(start + i * step);
    const choices = shuffle(
      [step, ...possibleSteps.filter((s) => s !== step).slice(0, 3)].map(
        String,
      ),
    );
    return {
      id: uid(),
      templateId: 'skip-count-pattern-rule',
      question: `What is the rule? ${sequence.join(', ')}, ...`,
      correctAnswer: String(step),
      answerType: 'multipleChoice',
      choices: choices.slice(0, 4),
      hint: 'Subtract the first number from the second to find the pattern.',
      explanation: `Each number increases by ${step}. The rule is "add ${step}".`,
      difficulty: rank,
      skill: 'patterns',
    };
  },
};

export const skipCountingTemplates: readonly ProblemTemplate[] = [
  skipBy2,
  skipBy5,
  skipBy10,
  missingInPattern,
  patternRule,
];
