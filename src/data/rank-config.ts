/**
 * Rank configuration for Treasure Peak.
 *
 * There are 7 star-ranks. Players advance by collecting treasures during
 * ascents. Each rank tunes gameplay difficulty and the math-problem tier.
 *
 * Rough pacing: a player reaches Champion after ~20-30 ascents assuming
 * they collect most available treasures each run.
 */

export interface RankConfig {
  /** Display rank number (1-7) */
  rank: number;
  /** Human-readable name */
  name: string;
  /** Number of snowball piles placed per level */
  snowballPilesPerLevel: number;
  /** Maximum treasures a player can earn in one ascent */
  maxTreasuresPerAscent: number;
  /** Which difficulty tier of math problems to draw from (1-7) */
  problemDifficultyTier: number;
  /** Base speed multiplier for enemies (1 = normal) */
  enemySpeed: number;
  /** Number of snowbullies on the mountain */
  snowbullyCount: number;
  /** Whether mischief elves appear */
  mischiefElvesEnabled: boolean;
  /** Whether breakable bridges can appear */
  breakableBridges: boolean;
  /** Price multiplier applied to shop items */
  shopPriceMultiplier: number;
  /** Cumulative treasures required to unlock this rank */
  treasureThreshold: number;
}

export const RANKS: readonly RankConfig[] = [
  {
    rank: 1,
    name: 'Beginner',
    snowballPilesPerLevel: 5,
    maxTreasuresPerAscent: 8,
    problemDifficultyTier: 1,
    enemySpeed: 0.6,
    snowbullyCount: 0,
    mischiefElvesEnabled: false,
    breakableBridges: false,
    shopPriceMultiplier: 1.0,
    treasureThreshold: 0,
  },
  {
    rank: 2,
    name: 'Explorer',
    snowballPilesPerLevel: 5,
    maxTreasuresPerAscent: 10,
    problemDifficultyTier: 2,
    enemySpeed: 0.7,
    snowbullyCount: 1,
    mischiefElvesEnabled: false,
    breakableBridges: false,
    shopPriceMultiplier: 1.0,
    treasureThreshold: 15,
  },
  {
    rank: 3,
    name: 'Adventurer',
    snowballPilesPerLevel: 4,
    maxTreasuresPerAscent: 12,
    problemDifficultyTier: 3,
    enemySpeed: 0.8,
    snowbullyCount: 2,
    mischiefElvesEnabled: false,
    breakableBridges: true,
    shopPriceMultiplier: 1.1,
    treasureThreshold: 45,
  },
  {
    rank: 4,
    name: 'Mountaineer',
    snowballPilesPerLevel: 4,
    maxTreasuresPerAscent: 14,
    problemDifficultyTier: 4,
    enemySpeed: 0.9,
    snowbullyCount: 3,
    mischiefElvesEnabled: true,
    breakableBridges: true,
    shopPriceMultiplier: 1.2,
    treasureThreshold: 90,
  },
  {
    rank: 5,
    name: 'Trailblazer',
    snowballPilesPerLevel: 3,
    maxTreasuresPerAscent: 16,
    problemDifficultyTier: 5,
    enemySpeed: 1.0,
    snowbullyCount: 4,
    mischiefElvesEnabled: true,
    breakableBridges: true,
    shopPriceMultiplier: 1.3,
    treasureThreshold: 150,
  },
  {
    rank: 6,
    name: 'SummitSeeker',
    snowballPilesPerLevel: 3,
    maxTreasuresPerAscent: 18,
    problemDifficultyTier: 6,
    enemySpeed: 1.1,
    snowbullyCount: 5,
    mischiefElvesEnabled: true,
    breakableBridges: true,
    shopPriceMultiplier: 1.5,
    treasureThreshold: 250,
  },
  {
    rank: 7,
    name: 'Champion',
    snowballPilesPerLevel: 2,
    maxTreasuresPerAscent: 20,
    problemDifficultyTier: 7,
    enemySpeed: 1.2,
    snowbullyCount: 6,
    mischiefElvesEnabled: true,
    breakableBridges: true,
    shopPriceMultiplier: 1.8,
    treasureThreshold: 375,
  },
] as const;

/** Look up the rank config for a given rank number (1-7). */
export function getRankConfig(rank: number): RankConfig {
  const cfg = RANKS.find((r) => r.rank === rank);
  if (!cfg) throw new Error(`Invalid rank: ${rank}`);
  return cfg;
}

/**
 * Given a cumulative treasure count, return the highest rank the player
 * qualifies for.
 */
export function rankForTreasures(totalTreasures: number): RankConfig {
  let best = RANKS[0];
  for (const r of RANKS) {
    if (totalTreasures >= r.treasureThreshold) {
      best = r;
    }
  }
  return best;
}

/** Return the next rank config, or null if already Champion. */
export function nextRank(currentRank: number): RankConfig | null {
  const idx = RANKS.findIndex((r) => r.rank === currentRank);
  if (idx === -1 || idx === RANKS.length - 1) return null;
  return RANKS[idx + 1];
}

/** How many more treasures until the next rank? Returns 0 if already Champion. */
export function treasuresToNextRank(
  currentRank: number,
  totalTreasures: number,
): number {
  const next = nextRank(currentRank);
  if (!next) return 0;
  return Math.max(0, next.treasureThreshold - totalTreasures);
}
