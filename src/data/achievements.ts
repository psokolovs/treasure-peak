/**
 * Achievement definitions for Treasure Peak.
 *
 * Each achievement has a unique id, display metadata, and a machine-readable
 * condition that the game engine evaluates against player stats.
 */

export type AchievementConditionType =
  | 'totalTreasures'
  | 'totalAscents'
  | 'correctStreak'
  | 'clockProblemsSolved'
  | 'coinProblemsSolved'
  | 'crystalProblemsSolved'
  | 'shopPurchases'
  | 'fastestSolveSeconds'
  | 'snowballTreasures'
  | 'snowbulliesDefeated'
  | 'rankReached'
  | 'prizesCollected'
  | 'ascentTimeSeconds'
  | 'balanceProblemsSolved'
  | 'wordProblemsSolved'
  | 'perfectAscents'
  | 'hintScrollsUsed'
  | 'bridgesCrossed'
  | 'multiplicationSolved'
  | 'fractionsSolved';

export interface AchievementCondition {
  type: AchievementConditionType;
  /** Threshold to reach. For "fastestSolveSeconds" and "ascentTimeSeconds"
   *  the player must be *at or below* this value. For everything else
   *  the player must be *at or above*. */
  threshold: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  condition: AchievementCondition;
  /** Emoji or icon key used by the UI layer */
  icon: string;
}

export const ACHIEVEMENTS: readonly Achievement[] = [
  // --- Treasure milestones ---
  {
    id: 'first_treasure',
    name: 'First Treasure',
    description: 'Collect your very first treasure!',
    condition: { type: 'totalTreasures', threshold: 1 },
    icon: 'gem',
  },
  {
    id: 'thaw_starter',
    name: 'Thaw Starter',
    description: 'Collect 75 treasures and begin to thaw the mountain.',
    condition: { type: 'totalTreasures', threshold: 75 },
    icon: 'sun',
  },
  {
    id: 'spring_is_coming',
    name: 'Spring is Coming',
    description: 'Collect 225 treasures. The snow is melting!',
    condition: { type: 'totalTreasures', threshold: 225 },
    icon: 'flower',
  },
  {
    id: 'savior',
    name: 'Savior',
    description: 'Collect 450 treasures and save the mountain!',
    condition: { type: 'totalTreasures', threshold: 450 },
    icon: 'trophy',
  },

  // --- Ascent milestones ---
  {
    id: 'first_ascent',
    name: 'First Ascent',
    description: 'Complete your first ascent up the mountain.',
    condition: { type: 'totalAscents', threshold: 1 },
    icon: 'mountain',
  },
  {
    id: 'seasoned_climber',
    name: 'Seasoned Climber',
    description: 'Complete 10 ascents.',
    condition: { type: 'totalAscents', threshold: 10 },
    icon: 'flag',
  },

  // --- Accuracy ---
  {
    id: 'sharp_shooter',
    name: 'Sharp Shooter',
    description: 'Answer 10 problems in a row correctly.',
    condition: { type: 'correctStreak', threshold: 10 },
    icon: 'target',
  },

  // --- Problem-type specialists ---
  {
    id: 'time_lord',
    name: 'Time Lord',
    description: 'Solve 50 clock-reading problems.',
    condition: { type: 'clockProblemsSolved', threshold: 50 },
    icon: 'clock',
  },
  {
    id: 'balanced',
    name: 'Balanced',
    description: 'Solve 50 coin / gold-room problems.',
    condition: { type: 'coinProblemsSolved', threshold: 50 },
    icon: 'coins',
  },
  {
    id: 'crystal_counter',
    name: 'Crystal Counter',
    description: 'Solve 50 crystal-counting problems.',
    condition: { type: 'crystalProblemsSolved', threshold: 50 },
    icon: 'crystal',
  },
  {
    id: 'scale_master',
    name: 'Scale Master',
    description: 'Solve 30 balance / weight problems.',
    condition: { type: 'balanceProblemsSolved', threshold: 30 },
    icon: 'scale',
  },
  {
    id: 'storyteller',
    name: 'Storyteller',
    description: 'Solve 40 word problems.',
    condition: { type: 'wordProblemsSolved', threshold: 40 },
    icon: 'book',
  },
  {
    id: 'times_table_hero',
    name: 'Times Table Hero',
    description: 'Solve 40 multiplication problems.',
    condition: { type: 'multiplicationSolved', threshold: 40 },
    icon: 'star',
  },
  {
    id: 'fraction_fan',
    name: 'Fraction Fan',
    description: 'Solve 30 fraction problems.',
    condition: { type: 'fractionsSolved', threshold: 30 },
    icon: 'pie',
  },

  // --- Shop ---
  {
    id: 'coin_counter',
    name: 'Coin Counter',
    description: 'Make 20 purchases from the shop.',
    condition: { type: 'shopPurchases', threshold: 20 },
    icon: 'shop',
  },

  // --- Speed ---
  {
    id: 'speed_demon',
    name: 'Speed Demon',
    description: 'Solve a problem in under 5 seconds.',
    condition: { type: 'fastestSolveSeconds', threshold: 5 },
    icon: 'lightning',
  },
  {
    id: 'speed_skater',
    name: 'Speed Skater',
    description: 'Complete an ascent in under 60 seconds.',
    condition: { type: 'ascentTimeSeconds', threshold: 60 },
    icon: 'skate',
  },

  // --- Snowball combat ---
  {
    id: 'snowball_expert',
    name: 'Snowball Expert',
    description: 'Earn 50 treasures by solving snowball problems.',
    condition: { type: 'snowballTreasures', threshold: 50 },
    icon: 'snowball',
  },
  {
    id: 'bully_buster',
    name: 'Bully Buster',
    description: 'Defeat 20 snowbullies.',
    condition: { type: 'snowbulliesDefeated', threshold: 20 },
    icon: 'shield',
  },

  // --- Rank progression ---
  {
    id: 'explorer_star',
    name: 'Explorer Star',
    description: 'Reach Explorer rank (rank 2).',
    condition: { type: 'rankReached', threshold: 2 },
    icon: 'star2',
  },
  {
    id: 'adventurer_star',
    name: 'Adventurer Star',
    description: 'Reach Adventurer rank (rank 3).',
    condition: { type: 'rankReached', threshold: 3 },
    icon: 'star3',
  },
  {
    id: 'mountain_master',
    name: 'Mountain Master',
    description: 'Reach Champion rank and master the mountain!',
    condition: { type: 'rankReached', threshold: 7 },
    icon: 'crown',
  },

  // --- Prizes ---
  {
    id: 'toy_collector',
    name: 'Toy Collector',
    description: 'Collect 15 different toy prizes.',
    condition: { type: 'prizesCollected', threshold: 15 },
    icon: 'gift',
  },

  // --- Misc ---
  {
    id: 'perfect_run',
    name: 'Perfect Run',
    description: 'Complete 5 ascents with no wrong answers.',
    condition: { type: 'perfectAscents', threshold: 5 },
    icon: 'sparkle',
  },
  {
    id: 'hint_seeker',
    name: 'Hint Seeker',
    description: 'Use 10 hint scrolls.',
    condition: { type: 'hintScrollsUsed', threshold: 10 },
    icon: 'scroll',
  },
  {
    id: 'bridge_runner',
    name: 'Bridge Runner',
    description: 'Cross 25 breakable bridges successfully.',
    condition: { type: 'bridgesCrossed', threshold: 25 },
    icon: 'bridge',
  },
] as const;

/** Look up an achievement by id. */
export function getAchievement(id: string): Achievement | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}

/**
 * Evaluate which achievements are newly unlocked given a stats snapshot.
 * Returns only achievements not already in `unlockedIds`.
 */
export function evaluateAchievements(
  stats: Record<AchievementConditionType, number>,
  unlockedIds: Set<string>,
): Achievement[] {
  const newly: Achievement[] = [];
  for (const a of ACHIEVEMENTS) {
    if (unlockedIds.has(a.id)) continue;
    const value = stats[a.condition.type] ?? 0;
    const { type, threshold } = a.condition;
    // "Less-is-better" conditions
    if (type === 'fastestSolveSeconds' || type === 'ascentTimeSeconds') {
      if (value > 0 && value <= threshold) newly.push(a);
    } else {
      if (value >= threshold) newly.push(a);
    }
  }
  return newly;
}
