/**
 * Place value problem templates (ranks 3-5).
 * 5 templates: identify digit value, expanded form, compare numbers,
 * compose number from parts, and round to nearest ten/hundred.
 */

import {
  ProblemTemplate,
  uid,
  randInt,
  pick,
  mcChoices,
  shuffle,
} from './types';

type PlaceName = 'ones' | 'tens' | 'hundreds' | 'thousands';

function placeMultiplier(place: PlaceName): number {
  switch (place) {
    case 'ones':
      return 1;
    case 'tens':
      return 10;
    case 'hundreds':
      return 100;
    case 'thousands':
      return 1000;
  }
}

function digitAt(num: number, place: PlaceName): number {
  return Math.floor(num / placeMultiplier(place)) % 10;
}

// ---- Template 1: What digit is in the ___ place? ----
const identifyDigit: ProblemTemplate = {
  contract: {
    templateId: 'place-value-identify',
    applicableRanks: [3, 5],
    answerRange: [0, 9],
    operations: ['place value', 'digit identification'],
    inputType: 'number',
  },
  generate(rank) {
    const max = rank <= 3 ? 999 : 9999;
    const num = randInt(100, max);
    const places: PlaceName[] =
      rank <= 3 ? ['ones', 'tens', 'hundreds'] : ['ones', 'tens', 'hundreds', 'thousands'];
    const place = pick(places);
    const answer = digitAt(num, place);
    return {
      id: uid(),
      templateId: 'place-value-identify',
      question: `In the number ${num.toLocaleString()}, what digit is in the ${place} place?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: `The ${place} place is the ${place === 'ones' ? 'rightmost' : place === 'tens' ? 'second from right' : place === 'hundreds' ? 'third from right' : 'fourth from right'} digit.`,
      explanation: `In ${num.toLocaleString()}, the ${place} digit is ${answer}.`,
      difficulty: rank,
      skill: 'place value',
      visualData: { type: 'placeValueChart', number: num, highlightPlace: place },
    };
  },
};

// ---- Template 2: Expanded form ----
const expandedForm: ProblemTemplate = {
  contract: {
    templateId: 'place-value-expanded',
    applicableRanks: [3, 5],
    answerRange: [100, 9999],
    operations: ['place value', 'expanded form'],
    inputType: 'multipleChoice',
  },
  generate(rank) {
    const max = rank <= 3 ? 999 : 9999;
    const num = randInt(100, max);
    const h = Math.floor(num / 100) % 10;
    const t = Math.floor(num / 10) % 10;
    const o = num % 10;
    const th = Math.floor(num / 1000);

    const parts: string[] = [];
    if (th > 0) parts.push(`${th * 1000}`);
    if (h > 0) parts.push(`${h * 100}`);
    if (t > 0) parts.push(`${t * 10}`);
    if (o > 0) parts.push(`${o}`);
    const correctStr = parts.join(' + ');

    // Generate wrong answers by tweaking digits
    const wrong1Parts = [...parts];
    if (wrong1Parts.length > 0) {
      wrong1Parts[0] = String(parseInt(wrong1Parts[0]) + (parseInt(wrong1Parts[0]) >= 100 ? 100 : 10));
    }
    const wrong2Parts = parts.map((p) => String(parseInt(p) + 1));
    const choices = shuffle(
      [...new Set([correctStr, wrong1Parts.join(' + '), wrong2Parts.join(' + ')])].slice(0, 3),
    );
    if (choices.length < 4) choices.push(parts.reverse().join(' + '));
    if (!choices.includes(correctStr)) choices[0] = correctStr;

    return {
      id: uid(),
      templateId: 'place-value-expanded',
      question: `What is the expanded form of ${num}?`,
      correctAnswer: correctStr,
      answerType: 'multipleChoice',
      choices: shuffle(choices.slice(0, 4)),
      hint: 'Break the number into hundreds, tens, and ones.',
      explanation: `${num} = ${correctStr}`,
      difficulty: rank,
      skill: 'place value',
    };
  },
};

// ---- Template 3: Compare two numbers ----
const compareNumbers: ProblemTemplate = {
  contract: {
    templateId: 'place-value-compare',
    applicableRanks: [3, 5],
    answerRange: [100, 9999],
    operations: ['place value', 'comparison'],
    inputType: 'multipleChoice',
  },
  generate(rank) {
    const max = rank <= 3 ? 999 : 9999;
    const a = randInt(100, max);
    let b = randInt(100, max);
    while (b === a) b = randInt(100, max);
    const symbol = a > b ? '>' : '<';
    const choices = shuffle(['>', '<', '=']);
    return {
      id: uid(),
      templateId: 'place-value-compare',
      question: `Which symbol goes in the blank? ${a} ___ ${b}`,
      correctAnswer: symbol,
      answerType: 'multipleChoice',
      choices,
      hint: 'Compare the digits from left to right.',
      explanation: `${a} is ${a > b ? 'greater than' : 'less than'} ${b}, so ${a} ${symbol} ${b}.`,
      difficulty: rank,
      skill: 'place value',
    };
  },
};

// ---- Template 4: Compose number from parts ----
const composeNumber: ProblemTemplate = {
  contract: {
    templateId: 'place-value-compose',
    applicableRanks: [3, 5],
    answerRange: [100, 9999],
    operations: ['place value', 'composing numbers'],
    inputType: 'number',
  },
  generate(rank) {
    const h = randInt(1, 9);
    const t = randInt(0, 9);
    const o = randInt(0, 9);
    let answer: number;
    let question: string;
    if (rank >= 5) {
      const th = randInt(1, 9);
      answer = th * 1000 + h * 100 + t * 10 + o;
      question = `What number has ${th} thousand, ${h} hundred, ${t} tens, and ${o} ones?`;
    } else {
      answer = h * 100 + t * 10 + o;
      question = `What number has ${h} hundreds, ${t} tens, and ${o} ones?`;
    }
    return {
      id: uid(),
      templateId: 'place-value-compose',
      question,
      correctAnswer: answer,
      answerType: 'number',
      hint: 'Multiply each digit by its place value and add them up.',
      explanation: `The number is ${answer}.`,
      difficulty: rank,
      skill: 'place value',
    };
  },
};

// ---- Template 5: Round to nearest ten or hundred ----
const roundNumber: ProblemTemplate = {
  contract: {
    templateId: 'place-value-round',
    applicableRanks: [3, 5],
    answerRange: [10, 10000],
    operations: ['place value', 'rounding'],
    inputType: 'number',
  },
  generate(rank) {
    const roundTo = rank <= 3 ? 10 : pick([10, 100]);
    const max = rank <= 3 ? 200 : 2000;
    const num = randInt(11, max);
    const answer = Math.round(num / roundTo) * roundTo;
    return {
      id: uid(),
      templateId: 'place-value-round',
      question: `Round ${num} to the nearest ${roundTo === 10 ? 'ten' : 'hundred'}.`,
      correctAnswer: answer,
      answerType: 'number',
      hint: `Look at the digit to the right of the ${roundTo === 10 ? 'tens' : 'hundreds'} place. If it is 5 or more, round up.`,
      explanation: `${num} rounded to the nearest ${roundTo === 10 ? 'ten' : 'hundred'} is ${answer}.`,
      difficulty: rank,
      skill: 'place value',
    };
  },
};

export const placeValueTemplates: readonly ProblemTemplate[] = [
  identifyDigit,
  expandedForm,
  compareNumbers,
  composeNumber,
  roundNumber,
];
