/**
 * Central problem-template registry for Treasure Peak.
 *
 * Every problem category exports an array of ProblemTemplate objects.
 * This file re-exports the shared types/utilities and aggregates all templates.
 */

// Re-export everything from types so consumers can import from index
export type {
  TemplateContract,
  Problem,
  ProblemTemplate,
} from './types';

export {
  uid,
  randInt,
  pick,
  shuffle,
  distractors,
  mcChoices,
} from './types';

// Re-export all template collections
export { countingTemplates } from './counting';
export { additionTemplates } from './addition';
export { subtractionTemplates } from './subtraction';
export { skipCountingTemplates } from './skip-counting';
export { tellingTimeTemplates } from './telling-time';
export { moneyTemplates } from './money';
export { placeValueTemplates } from './place-value';
export { balanceTemplates } from './balance';
export { multiplicationTemplates } from './multiplication';
export { divisionTemplates } from './division';
export { fractionsTemplates } from './fractions';
export { wordProblemTemplates } from './word-problems';

// ---------------------------------------------------------------------------
// Aggregated list of every template for the problem picker
// ---------------------------------------------------------------------------

import type { ProblemTemplate, Problem } from './types';
import { pick } from './types';

import { countingTemplates } from './counting';
import { additionTemplates } from './addition';
import { subtractionTemplates } from './subtraction';
import { skipCountingTemplates } from './skip-counting';
import { tellingTimeTemplates } from './telling-time';
import { moneyTemplates } from './money';
import { placeValueTemplates } from './place-value';
import { balanceTemplates } from './balance';
import { multiplicationTemplates } from './multiplication';
import { divisionTemplates } from './division';
import { fractionsTemplates } from './fractions';
import { wordProblemTemplates } from './word-problems';

export const ALL_TEMPLATES: readonly ProblemTemplate[] = [
  ...countingTemplates,
  ...additionTemplates,
  ...subtractionTemplates,
  ...skipCountingTemplates,
  ...tellingTimeTemplates,
  ...moneyTemplates,
  ...placeValueTemplates,
  ...balanceTemplates,
  ...multiplicationTemplates,
  ...divisionTemplates,
  ...fractionsTemplates,
  ...wordProblemTemplates,
];

/**
 * Return all templates whose applicable rank range includes `rank`.
 */
export function templatesForRank(rank: number): ProblemTemplate[] {
  return ALL_TEMPLATES.filter(
    (t) =>
      rank >= t.contract.applicableRanks[0] &&
      rank <= t.contract.applicableRanks[1],
  );
}

/**
 * Generate a random problem appropriate for the given rank.
 * Optionally filter by inputType or skill.
 */
export function generateProblem(
  rank: number,
  options?: { inputType?: string; skill?: string },
): Problem {
  let pool = templatesForRank(rank);
  if (options?.inputType) {
    pool = pool.filter((t) => t.contract.inputType === options.inputType);
  }
  if (options?.skill) {
    pool = pool.filter((t) =>
      t.contract.operations.some((op) =>
        op.toLowerCase().includes(options.skill!.toLowerCase()),
      ),
    );
  }
  if (pool.length === 0) {
    throw new Error(
      `No templates available for rank ${rank} with options ${JSON.stringify(options)}`,
    );
  }
  const template = pick(pool);
  return template.generate(rank);
}
