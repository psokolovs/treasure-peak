/**
 * Fractions problem templates (ranks 5-7).
 * 5 templates: identify fraction from visual, compare fractions,
 * equivalent fractions, add simple fractions, fraction of a number.
 */

import {
  ProblemTemplate,
  uid,
  randInt,
  pick,
  shuffle,
} from './types';

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

function simplify(n: number, d: number): [number, number] {
  const g = gcd(Math.abs(n), Math.abs(d));
  return [n / g, d / g];
}

function fractionStr(n: number, d: number): string {
  return `${n}/${d}`;
}

// ---- Template 1: Identify fraction from visual ----
const identifyFraction: ProblemTemplate = {
  contract: {
    templateId: 'fractions-identify',
    applicableRanks: [5, 6],
    answerRange: [1, 12],
    operations: ['fractions', 'identification'],
    inputType: 'multipleChoice',
  },
  generate(rank) {
    const denominator = pick(rank <= 5 ? [2, 3, 4] : [2, 3, 4, 5, 6, 8]);
    const numerator = randInt(1, denominator - 1);
    const correct = fractionStr(numerator, denominator);
    // Generate wrong fractions
    const wrongs = new Set<string>();
    wrongs.add(fractionStr(denominator - numerator, denominator));
    wrongs.add(fractionStr(numerator, denominator + 1));
    wrongs.add(fractionStr(numerator + 1, denominator));
    wrongs.delete(correct);
    const choices = shuffle([correct, ...[...wrongs].slice(0, 3)]);
    if (!choices.includes(correct)) choices[0] = correct;
    return {
      id: uid(),
      templateId: 'fractions-identify',
      question: `What fraction of the shape is shaded?`,
      correctAnswer: correct,
      answerType: 'multipleChoice',
      choices: choices.slice(0, 4),
      hint: `Count how many equal parts are shaded out of the total parts.`,
      explanation: `${numerator} out of ${denominator} parts are shaded, so the fraction is ${correct}.`,
      difficulty: rank,
      skill: 'fractions',
      visualData: {
        type: 'fractionShape',
        numerator,
        denominator,
        shape: pick(['circle', 'rectangle', 'hexagon']),
      },
    };
  },
};

// ---- Template 2: Compare two fractions ----
const compareFractions: ProblemTemplate = {
  contract: {
    templateId: 'fractions-compare',
    applicableRanks: [5, 7],
    answerRange: [1, 1],
    operations: ['fractions', 'comparison'],
    inputType: 'multipleChoice',
  },
  generate(rank) {
    const denom = pick(rank <= 5 ? [2, 3, 4] : [2, 3, 4, 5, 6, 8]);
    let nA = randInt(1, denom - 1);
    let nB = randInt(1, denom - 1);
    while (nA === nB) nB = randInt(1, denom - 1);
    const fracA = fractionStr(nA, denom);
    const fracB = fractionStr(nB, denom);
    const larger = nA > nB ? fracA : fracB;
    return {
      id: uid(),
      templateId: 'fractions-compare',
      question: `Which fraction is larger: ${fracA} or ${fracB}?`,
      correctAnswer: larger,
      answerType: 'multipleChoice',
      choices: shuffle([fracA, fracB]),
      hint: 'When the denominators are the same, the larger numerator means a larger fraction.',
      explanation: `${larger} is larger because ${Math.max(nA, nB)} > ${Math.min(nA, nB)}.`,
      difficulty: rank,
      skill: 'fractions',
      visualData: {
        type: 'fractionComparison',
        fractionA: { numerator: nA, denominator: denom },
        fractionB: { numerator: nB, denominator: denom },
      },
    };
  },
};

// ---- Template 3: Equivalent fractions ----
const equivalentFractions: ProblemTemplate = {
  contract: {
    templateId: 'fractions-equivalent',
    applicableRanks: [5, 7],
    answerRange: [1, 24],
    operations: ['fractions', 'equivalence'],
    inputType: 'number',
  },
  generate(rank) {
    const baseDenom = pick([2, 3, 4, 5]);
    const baseNum = randInt(1, baseDenom - 1);
    const multiplier = randInt(2, rank <= 5 ? 3 : 4);
    const newDenom = baseDenom * multiplier;
    const answer = baseNum * multiplier;
    return {
      id: uid(),
      templateId: 'fractions-equivalent',
      question: `Fill in the blank: ${fractionStr(baseNum, baseDenom)} = ?/${newDenom}`,
      correctAnswer: answer,
      answerType: 'number',
      hint: `The denominator was multiplied by ${multiplier}. Do the same to the numerator.`,
      explanation: `${fractionStr(baseNum, baseDenom)} = ${fractionStr(answer, newDenom)} (multiply top and bottom by ${multiplier}).`,
      difficulty: rank,
      skill: 'fractions',
      visualData: {
        type: 'equivalentFractions',
        original: { numerator: baseNum, denominator: baseDenom },
        target: { numerator: answer, denominator: newDenom },
      },
    };
  },
};

// ---- Template 4: Add simple fractions (same denominator) ----
const addFractions: ProblemTemplate = {
  contract: {
    templateId: 'fractions-add',
    applicableRanks: [6, 7],
    answerRange: [1, 12],
    operations: ['fractions', 'addition'],
    inputType: 'multipleChoice',
  },
  generate(rank) {
    const denom = pick(rank === 6 ? [3, 4, 5] : [3, 4, 5, 6, 8]);
    const nA = randInt(1, denom - 2);
    const nB = randInt(1, denom - nA);
    const sumNum = nA + nB;
    const [sn, sd] = simplify(sumNum, denom);
    const correct =
      sn >= sd ? (sd === 1 ? String(sn) : fractionStr(sn, sd)) : fractionStr(sn, sd);
    // Generate wrong options
    const wrongs = new Set<string>();
    wrongs.add(fractionStr(sumNum, denom * 2)); // common mistake: add denoms
    wrongs.add(fractionStr(nA + nB + 1, denom));
    wrongs.add(fractionStr(Math.max(1, nA + nB - 1), denom));
    wrongs.delete(correct);
    const choices = shuffle([correct, ...[...wrongs].slice(0, 3)]);
    if (!choices.includes(correct)) choices[0] = correct;
    return {
      id: uid(),
      templateId: 'fractions-add',
      question: `${fractionStr(nA, denom)} + ${fractionStr(nB, denom)} = ?`,
      correctAnswer: correct,
      answerType: 'multipleChoice',
      choices: choices.slice(0, 4),
      hint: 'When the denominators are the same, just add the numerators.',
      explanation: `${fractionStr(nA, denom)} + ${fractionStr(nB, denom)} = ${fractionStr(sumNum, denom)}${sn !== sumNum || sd !== denom ? ` = ${correct}` : ''}.`,
      difficulty: rank,
      skill: 'fractions',
    };
  },
};

// ---- Template 5: Fraction of a number ----
const fractionOfNumber: ProblemTemplate = {
  contract: {
    templateId: 'fractions-of-number',
    applicableRanks: [5, 7],
    answerRange: [1, 100],
    operations: ['fractions', 'multiplication', 'of a number'],
    inputType: 'number',
  },
  generate(rank) {
    const denom = pick(rank <= 5 ? [2, 3, 4] : [2, 3, 4, 5, 6]);
    const num = randInt(1, denom - 1);
    // Pick a whole that divides evenly
    const wholeBase = randInt(2, rank <= 5 ? 6 : 10);
    const whole = wholeBase * denom;
    const answer = (whole * num) / denom;
    return {
      id: uid(),
      templateId: 'fractions-of-number',
      question: `What is ${fractionStr(num, denom)} of ${whole}?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: `First divide ${whole} by ${denom}, then multiply by ${num}.`,
      explanation: `${fractionStr(num, denom)} of ${whole} = ${whole} / ${denom} x ${num} = ${answer}.`,
      difficulty: rank,
      skill: 'fractions',
    };
  },
};

export const fractionsTemplates: readonly ProblemTemplate[] = [
  identifyFraction,
  compareFractions,
  equivalentFractions,
  addFractions,
  fractionOfNumber,
];
