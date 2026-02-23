/**
 * Money & coins problem templates (ranks 2-5).
 * 6 templates: count coins, total value, make change,
 * compare amounts, coin combinations, and money word problems.
 */

import {
  ProblemTemplate,
  uid,
  randInt,
  pick,
  mcChoices,
  shuffle,
} from './types';

interface CoinSet {
  pennies: number;
  nickels: number;
  dimes: number;
  quarters: number;
}

function coinValue(coins: CoinSet): number {
  return coins.pennies + coins.nickels * 5 + coins.dimes * 10 + coins.quarters * 25;
}

function describeCoinSet(coins: CoinSet): string {
  const parts: string[] = [];
  if (coins.quarters > 0)
    parts.push(`${coins.quarters} quarter${coins.quarters > 1 ? 's' : ''}`);
  if (coins.dimes > 0)
    parts.push(`${coins.dimes} dime${coins.dimes > 1 ? 's' : ''}`);
  if (coins.nickels > 0)
    parts.push(`${coins.nickels} nickel${coins.nickels > 1 ? 's' : ''}`);
  if (coins.pennies > 0)
    parts.push(`${coins.pennies} penn${coins.pennies > 1 ? 'ies' : 'y'}`);
  return parts.join(', ');
}

function randomCoins(rank: number): CoinSet {
  if (rank <= 2) {
    return {
      pennies: randInt(0, 4),
      nickels: randInt(0, 3),
      dimes: randInt(0, 2),
      quarters: 0,
    };
  }
  if (rank <= 3) {
    return {
      pennies: randInt(0, 4),
      nickels: randInt(0, 3),
      dimes: randInt(0, 3),
      quarters: randInt(0, 2),
    };
  }
  return {
    pennies: randInt(0, 4),
    nickels: randInt(0, 4),
    dimes: randInt(0, 4),
    quarters: randInt(0, 4),
  };
}

function formatCents(cents: number): string {
  if (cents >= 100) {
    const dollars = Math.floor(cents / 100);
    const remaining = cents % 100;
    return remaining === 0
      ? `$${dollars}.00`
      : `$${dollars}.${String(remaining).padStart(2, '0')}`;
  }
  return `${cents}\u00A2`;
}

// ---- Template 1: Count coins ----
const countCoins: ProblemTemplate = {
  contract: {
    templateId: 'money-count-coins',
    applicableRanks: [2, 4],
    answerRange: [1, 200],
    operations: ['money', 'counting coins'],
    inputType: 'coins',
  },
  generate(rank) {
    let coins = randomCoins(rank);
    // Ensure at least some value
    while (coinValue(coins) === 0) coins = randomCoins(rank);
    const answer = coinValue(coins);
    return {
      id: uid(),
      templateId: 'money-count-coins',
      question: `How many cents is ${describeCoinSet(coins)} worth?`,
      correctAnswer: answer,
      answerType: 'coins',
      hint: 'Start with the biggest coins and count down.',
      explanation: `${describeCoinSet(coins)} = ${formatCents(answer)}.`,
      difficulty: rank,
      skill: 'money',
      visualData: { type: 'coinDisplay', coins },
    };
  },
};

// ---- Template 2: Total value of mixed coins (multiple choice) ----
const totalValueMC: ProblemTemplate = {
  contract: {
    templateId: 'money-total-value-mc',
    applicableRanks: [2, 4],
    answerRange: [5, 200],
    operations: ['money', 'addition'],
    inputType: 'multipleChoice',
  },
  generate(rank) {
    let coins = randomCoins(rank);
    while (coinValue(coins) < 5) coins = randomCoins(rank);
    const answer = coinValue(coins);
    const choices = mcChoices(answer, 4, 1);
    return {
      id: uid(),
      templateId: 'money-total-value-mc',
      question: `What is the total value? ${describeCoinSet(coins)}`,
      correctAnswer: `${answer}\u00A2`,
      answerType: 'multipleChoice',
      choices: choices.map((c) => `${c}\u00A2`),
      hint: 'Add up each coin type separately, then combine.',
      explanation: `The coins add up to ${formatCents(answer)}.`,
      difficulty: rank,
      skill: 'money',
      visualData: { type: 'coinDisplay', coins },
    };
  },
};

// ---- Template 3: Make change ----
const makeChange: ProblemTemplate = {
  contract: {
    templateId: 'money-make-change',
    applicableRanks: [3, 5],
    answerRange: [1, 99],
    operations: ['money', 'subtraction', 'making change'],
    inputType: 'number',
  },
  generate(rank) {
    const paidAmounts = [25, 50, 100];
    const paid = rank <= 3 ? pick([25, 50]) : pick(paidAmounts);
    const price = randInt(1, paid - 1);
    const answer = paid - price;
    return {
      id: uid(),
      templateId: 'money-make-change',
      question: `You buy something for ${formatCents(price)} and pay with ${formatCents(paid)}. How many cents change do you get back?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: `Subtract the price from what you paid: ${paid} - ${price}.`,
      explanation: `${formatCents(paid)} - ${formatCents(price)} = ${formatCents(answer)} change.`,
      difficulty: rank,
      skill: 'money',
    };
  },
};

// ---- Template 4: Compare amounts ----
const compareAmounts: ProblemTemplate = {
  contract: {
    templateId: 'money-compare',
    applicableRanks: [2, 4],
    answerRange: [1, 200],
    operations: ['money', 'comparison'],
    inputType: 'multipleChoice',
  },
  generate(rank) {
    let coinsA = randomCoins(rank);
    let coinsB = randomCoins(rank);
    while (coinValue(coinsA) === coinValue(coinsB)) {
      coinsB = randomCoins(rank);
    }
    const valA = coinValue(coinsA);
    const valB = coinValue(coinsB);
    // Ensure both have value
    while (valA === 0) coinsA = randomCoins(rank);
    while (valB === 0) coinsB = randomCoins(rank);
    const correctLabel = valA > valB ? 'Pile A' : 'Pile B';
    return {
      id: uid(),
      templateId: 'money-compare',
      question: `Pile A: ${describeCoinSet(coinsA)}. Pile B: ${describeCoinSet(coinsB)}. Which pile is worth more?`,
      correctAnswer: correctLabel,
      answerType: 'multipleChoice',
      choices: shuffle(['Pile A', 'Pile B']),
      hint: 'Count the total value of each pile.',
      explanation: `Pile A = ${formatCents(valA)}, Pile B = ${formatCents(valB)}. ${correctLabel} is worth more.`,
      difficulty: rank,
      skill: 'money',
      visualData: {
        type: 'twoCoinPiles',
        pileA: coinsA,
        pileB: coinsB,
      },
    };
  },
};

// ---- Template 5: How many coins needed? ----
const coinCombination: ProblemTemplate = {
  contract: {
    templateId: 'money-coin-combo',
    applicableRanks: [3, 5],
    answerRange: [1, 20],
    operations: ['money', 'counting'],
    inputType: 'number',
  },
  generate(rank) {
    const coinType = pick(
      rank <= 3
        ? (['nickels', 'dimes'] as const)
        : (['nickels', 'dimes', 'quarters'] as const),
    );
    const coinVal = coinType === 'nickels' ? 5 : coinType === 'dimes' ? 10 : 25;
    const count = randInt(2, rank <= 3 ? 8 : 12);
    const total = count * coinVal;
    return {
      id: uid(),
      templateId: 'money-coin-combo',
      question: `How many ${coinType} do you need to make ${formatCents(total)}?`,
      correctAnswer: count,
      answerType: 'number',
      hint: `Each ${coinType.slice(0, -1)} is worth ${coinVal} cents.`,
      explanation: `${formatCents(total)} / ${coinVal}\u00A2 = ${count} ${coinType}.`,
      difficulty: rank,
      skill: 'money',
    };
  },
};

// ---- Template 6: Money word problem ----
const moneyWordProblem: ProblemTemplate = {
  contract: {
    templateId: 'money-word-problem',
    applicableRanks: [3, 5],
    answerRange: [1, 200],
    operations: ['money', 'addition', 'word problem'],
    inputType: 'number',
  },
  generate(rank) {
    const items = [
      { name: 'apple', minPrice: 15, maxPrice: 50 },
      { name: 'cookie', minPrice: 10, maxPrice: 35 },
      { name: 'hot chocolate', minPrice: 50, maxPrice: 99 },
      { name: 'sticker', minPrice: 5, maxPrice: 25 },
      { name: 'pencil', minPrice: 10, maxPrice: 40 },
    ];
    const item1 = pick(items);
    let item2 = pick(items);
    while (item2.name === item1.name) item2 = pick(items);
    const price1 = randInt(item1.minPrice, item1.maxPrice);
    const price2 = randInt(item2.minPrice, item2.maxPrice);
    const answer = price1 + price2;
    return {
      id: uid(),
      templateId: 'money-word-problem',
      question: `You buy a ${item1.name} for ${formatCents(price1)} and a ${item2.name} for ${formatCents(price2)}. How many cents do you spend in total?`,
      correctAnswer: answer,
      answerType: 'number',
      hint: 'Add the two prices together.',
      explanation: `${formatCents(price1)} + ${formatCents(price2)} = ${formatCents(answer)}.`,
      difficulty: rank,
      skill: 'money',
    };
  },
};

export const moneyTemplates: readonly ProblemTemplate[] = [
  countCoins,
  totalValueMC,
  makeChange,
  compareAmounts,
  coinCombination,
  moneyWordProblem,
];
