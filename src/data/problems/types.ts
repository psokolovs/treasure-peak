/**
 * Shared types and utility functions for problem templates.
 *
 * This file exists to avoid circular imports between the index (which
 * aggregates all templates) and the individual template modules (which
 * need these interfaces and helpers).
 */

// ---------------------------------------------------------------------------
// Interfaces
// ---------------------------------------------------------------------------

/** Metadata describing a template (used for filtering / selection). */
export interface TemplateContract {
  templateId: string;
  /** Inclusive rank range this template is valid for: [min, max]. */
  applicableRanks: [number, number];
  /** Inclusive range of correct-answer values the template may produce. */
  answerRange: [number, number];
  /** Human-readable list of math operations involved. */
  operations: string[];
  /** What input widget the player uses to answer. */
  inputType: 'number' | 'clock' | 'coins' | 'multipleChoice' | 'dragAndDrop';
}

/** A concrete, generated problem instance. */
export interface Problem {
  /** Unique id for this specific generated instance (uuid-ish). */
  id: string;
  /** Which template produced this problem. */
  templateId: string;
  /** The question text shown to the player. */
  question: string;
  /** The correct answer. */
  correctAnswer: number | string;
  /** What input widget the player uses to answer. */
  answerType: 'number' | 'clock' | 'coins' | 'multipleChoice' | 'dragAndDrop';
  /** For multiple-choice problems. */
  choices?: string[];
  /** Optional hint text (revealed by hint scroll). */
  hint?: string;
  /** Shown after the player answers. */
  explanation?: string;
  /** Difficulty rating 1-7. */
  difficulty: number;
  /** Human-readable skill tag (e.g. "addition", "telling-time"). */
  skill: string;
  /** Extra data the renderer may use (coin images, clock angles, etc.). */
  visualData?: Record<string, unknown>;
}

/**
 * A ProblemTemplate bundles the static contract metadata with a generator
 * function that produces a fresh Problem each time it is called.
 */
export interface ProblemTemplate {
  contract: TemplateContract;
  generate: (rank: number) => Problem;
}

// ---------------------------------------------------------------------------
// Utility helpers shared across template files
// ---------------------------------------------------------------------------

let _counter = 0;

/** Generate a short, unique-enough problem id. */
export function uid(): string {
  _counter += 1;
  return `p_${Date.now().toString(36)}_${_counter.toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

/** Random integer in [min, max] inclusive. */
export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** Pick a random element from an array. */
export function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Shuffle an array (returns a new array). */
export function shuffle<T>(arr: readonly T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Generate plausible wrong answers near the correct one.
 * Returns `count` unique wrong numbers that are not equal to `correct`.
 */
export function distractors(
  correct: number,
  count: number,
  min = 0,
  max?: number,
): number[] {
  const upper = max ?? correct + 10;
  const lower = Math.max(min, 0);
  const set = new Set<number>();
  let safety = 0;
  while (set.size < count && safety < 200) {
    safety++;
    const offset = randInt(-3, 3) || 1;
    let d = correct + offset;
    if (d < lower) d = lower + randInt(0, 3);
    if (d > upper) d = upper - randInt(0, 3);
    if (d !== correct && d >= lower) set.add(d);
  }
  // If we still need more, just pad
  let pad = 1;
  while (set.size < count) {
    if (correct + pad !== correct) set.add(correct + pad);
    pad++;
  }
  return [...set].slice(0, count);
}

/**
 * Build a multiple-choice array: the correct answer plus distractors,
 * shuffled. Returns the string[] choices array.
 */
export function mcChoices(correct: number, count = 4, min = 0): string[] {
  const wrongs = distractors(correct, count - 1, min);
  return shuffle([correct, ...wrongs]).map(String);
}
