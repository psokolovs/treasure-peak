import { EventBus, GameEvents } from './EventBus';

export interface SkillAccuracy {
  skill: string;
  correct: number;
  total: number;
  accuracy: number;
}

export interface SessionRecord {
  date: string;
  duration: number;
  treasuresFound: number;
  problemsSolved: number;
  ascentCompleted: boolean;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  unlocked: boolean;
  unlockedAt?: number;
}

export type AchievementConditionType =
  | 'treasuresDeposited'
  | 'ascentsCompleted'
  | 'problemStreak'
  | 'roomCompletions'
  | 'shopPurchases'
  | 'fastSolve'
  | 'snowballExpert'
  | 'bullyBuster'
  | 'rankReached'
  | 'prizesCollected'
  | 'speedSkating';

interface AchievementDef {
  id: string;
  name: string;
  description: string;
  conditionType: AchievementConditionType;
  threshold: number;
  subType?: string;
}

const ACHIEVEMENT_DEFS: AchievementDef[] = [
  { id: 'first_treasure', name: 'First Treasure', description: 'Find your first treasure', conditionType: 'treasuresDeposited', threshold: 1 },
  { id: 'first_ascent', name: 'First Ascent', description: 'Complete all 3 levels and deposit treasures', conditionType: 'ascentsCompleted', threshold: 1 },
  { id: 'sharp_shooter', name: 'Sharp Shooter', description: 'Solve 10 problems in a row correctly', conditionType: 'problemStreak', threshold: 10 },
  { id: 'time_lord', name: 'Time Lord', description: 'Correctly set 50 clocks in the Time Igloo', conditionType: 'roomCompletions', threshold: 50, subType: 'timeIgloo' },
  { id: 'balanced', name: 'Balanced', description: 'Solve 50 Gold Room puzzles', conditionType: 'roomCompletions', threshold: 50, subType: 'goldRoom' },
  { id: 'crystal_counter', name: 'Crystal Counter', description: 'Count 50 crystal formations correctly', conditionType: 'roomCompletions', threshold: 50, subType: 'crystalCave' },
  { id: 'coin_counter', name: 'Coin Counter', description: 'Correctly make change 20 times in the shop', conditionType: 'shopPurchases', threshold: 20 },
  { id: 'speed_demon', name: 'Speed Demon', description: 'Solve a problem in under 5 seconds', conditionType: 'fastSolve', threshold: 5 },
  { id: 'snowball_expert', name: 'Snowball Expert', description: 'Uncover 50 treasures from snowball piles', conditionType: 'snowballExpert', threshold: 50 },
  { id: 'bully_buster', name: 'Bully Buster', description: 'Trap 20 Snowbullies', conditionType: 'bullyBuster', threshold: 20 },
  { id: 'explorer_star', name: 'Explorer Star', description: 'Reach Star Rank 2', conditionType: 'rankReached', threshold: 2 },
  { id: 'adventurer', name: 'Adventurer', description: 'Reach Star Rank 3', conditionType: 'rankReached', threshold: 3 },
  { id: 'mountaineer', name: 'Mountaineer', description: 'Reach Star Rank 4', conditionType: 'rankReached', threshold: 4 },
  { id: 'mountain_master', name: 'Mountain Master', description: 'Reach Champion rank', conditionType: 'rankReached', threshold: 7 },
  { id: 'thaw_starter', name: 'Thaw Starter', description: 'Reach 75 treasures deposited', conditionType: 'treasuresDeposited', threshold: 75 },
  { id: 'spring_coming', name: 'Spring is Coming', description: 'Reach 225 treasures deposited', conditionType: 'treasuresDeposited', threshold: 225 },
  { id: 'savior', name: 'Savior of the Mountain', description: 'Deposit all 450 treasures', conditionType: 'treasuresDeposited', threshold: 450 },
  { id: 'toy_collector', name: 'Toy Collector', description: 'Earn 15 unique prizes', conditionType: 'prizesCollected', threshold: 15 },
  { id: 'speed_skater', name: 'Speed Skater', description: 'Speed-skate for 60 cumulative seconds', conditionType: 'speedSkating', threshold: 60 },
  { id: 'five_ascents', name: 'Five Timer', description: 'Complete 5 ascents', conditionType: 'ascentsCompleted', threshold: 5 },
  { id: 'ten_ascents', name: 'Seasoned Climber', description: 'Complete 10 ascents', conditionType: 'ascentsCompleted', threshold: 10 },
  { id: 'century', name: 'Century', description: 'Solve 100 problems', conditionType: 'problemStreak', threshold: 100 },
  { id: 'half_thaw', name: 'Halfway There', description: 'Deposit 225 treasures', conditionType: 'treasuresDeposited', threshold: 225 },
  { id: 'big_spender', name: 'Big Spender', description: 'Make 50 shop purchases', conditionType: 'shopPurchases', threshold: 50 },
  { id: 'full_collection', name: 'Full Collection', description: 'Collect 25 unique prizes', conditionType: 'prizesCollected', threshold: 25 },
];

export class ProgressTracker {
  private skillStats = new Map<string, { correct: number; total: number }>();
  private sessions: SessionRecord[] = [];
  private achievements = new Map<string, Achievement>();
  private eventBus: EventBus;

  // Counters
  private totalProblemsSolved = 0;
  private currentStreak = 0;
  private bestStreak = 0;
  private totalTreasuresDeposited = 0;
  private ascentsCompleted = 0;
  private roomCompletions = new Map<string, number>();
  private shopPurchases = 0;
  private snowballTreasures = 0;
  private snowbulliesTrapped = 0;
  private currentRank = 1;
  private prizesCollected = 0;
  private speedSkatingSeconds = 0;
  private fastestSolveMs = Infinity;

  constructor(eventBus?: EventBus) {
    this.eventBus = eventBus ?? EventBus.getInstance();
    for (const def of ACHIEVEMENT_DEFS) {
      this.achievements.set(def.id, {
        id: def.id,
        name: def.name,
        description: def.description,
        unlocked: false,
      });
    }
  }

  recordProblemAttempt(skill: string, correct: boolean, solveTimeMs?: number): void {
    const stats = this.skillStats.get(skill) ?? { correct: 0, total: 0 };
    stats.total++;
    if (correct) {
      stats.correct++;
      this.currentStreak++;
      this.bestStreak = Math.max(this.bestStreak, this.currentStreak);
      this.totalProblemsSolved++;
    } else {
      this.currentStreak = 0;
    }
    this.skillStats.set(skill, stats);

    if (solveTimeMs && solveTimeMs < this.fastestSolveMs) {
      this.fastestSolveMs = solveTimeMs;
    }

    this.checkAchievements();
  }

  recordRoomCompletion(roomType: string): void {
    const count = (this.roomCompletions.get(roomType) ?? 0) + 1;
    this.roomCompletions.set(roomType, count);
    this.checkAchievements();
  }

  recordShopPurchase(): void {
    this.shopPurchases++;
    this.checkAchievements();
  }

  recordSnowballTreasure(): void {
    this.snowballTreasures++;
    this.checkAchievements();
  }

  recordSnowbullyTrapped(): void {
    this.snowbulliesTrapped++;
    this.checkAchievements();
  }

  recordAscentComplete(): void {
    this.ascentsCompleted++;
    this.checkAchievements();
  }

  recordTreasuresDeposited(count: number): void {
    this.totalTreasuresDeposited += count;
    this.checkAchievements();
  }

  setRank(rank: number): void {
    this.currentRank = rank;
    this.checkAchievements();
  }

  setPrizesCollected(count: number): void {
    this.prizesCollected = count;
    this.checkAchievements();
  }

  addSpeedSkatingTime(seconds: number): void {
    this.speedSkatingSeconds += seconds;
    this.checkAchievements();
  }

  getSkillAccuracy(skill: string): SkillAccuracy | null {
    const stats = this.skillStats.get(skill);
    if (!stats) return null;
    return {
      skill,
      correct: stats.correct,
      total: stats.total,
      accuracy: stats.total > 0 ? stats.correct / stats.total : 0,
    };
  }

  getAllSkillAccuracies(): SkillAccuracy[] {
    return Array.from(this.skillStats.entries()).map(([skill, stats]) => ({
      skill,
      correct: stats.correct,
      total: stats.total,
      accuracy: stats.total > 0 ? stats.correct / stats.total : 0,
    }));
  }

  getAchievements(): Achievement[] {
    return Array.from(this.achievements.values());
  }

  getUnlockedAchievements(): Achievement[] {
    return this.getAchievements().filter((a) => a.unlocked);
  }

  getCurrentStreak(): number {
    return this.currentStreak;
  }

  getTotalProblemsSolved(): number {
    return this.totalProblemsSolved;
  }

  private checkAchievements(): void {
    for (const def of ACHIEVEMENT_DEFS) {
      const achievement = this.achievements.get(def.id)!;
      if (achievement.unlocked) continue;

      let met = false;
      switch (def.conditionType) {
        case 'treasuresDeposited':
          met = this.totalTreasuresDeposited >= def.threshold;
          break;
        case 'ascentsCompleted':
          met = this.ascentsCompleted >= def.threshold;
          break;
        case 'problemStreak':
          met = def.threshold <= 10 ? this.bestStreak >= def.threshold : this.totalProblemsSolved >= def.threshold;
          break;
        case 'roomCompletions':
          met = (this.roomCompletions.get(def.subType ?? '') ?? 0) >= def.threshold;
          break;
        case 'shopPurchases':
          met = this.shopPurchases >= def.threshold;
          break;
        case 'fastSolve':
          met = this.fastestSolveMs < def.threshold * 1000;
          break;
        case 'snowballExpert':
          met = this.snowballTreasures >= def.threshold;
          break;
        case 'bullyBuster':
          met = this.snowbulliesTrapped >= def.threshold;
          break;
        case 'rankReached':
          met = this.currentRank >= def.threshold;
          break;
        case 'prizesCollected':
          met = this.prizesCollected >= def.threshold;
          break;
        case 'speedSkating':
          met = this.speedSkatingSeconds >= def.threshold;
          break;
      }

      if (met) {
        achievement.unlocked = true;
        achievement.unlockedAt = Date.now();
        this.eventBus.emit(GameEvents.ACHIEVEMENT_UNLOCKED, achievement);
      }
    }
  }

  addSessionRecord(record: SessionRecord): void {
    this.sessions.push(record);
  }

  getSessionHistory(): SessionRecord[] {
    return [...this.sessions];
  }

  serialize(): object {
    return {
      skillStats: Object.fromEntries(this.skillStats),
      sessions: this.sessions,
      achievements: Object.fromEntries(
        Array.from(this.achievements.entries()).map(([k, v]) => [k, { unlocked: v.unlocked, unlockedAt: v.unlockedAt }])
      ),
      totalProblemsSolved: this.totalProblemsSolved,
      bestStreak: this.bestStreak,
      totalTreasuresDeposited: this.totalTreasuresDeposited,
      ascentsCompleted: this.ascentsCompleted,
      roomCompletions: Object.fromEntries(this.roomCompletions),
      shopPurchases: this.shopPurchases,
      snowballTreasures: this.snowballTreasures,
      snowbulliesTrapped: this.snowbulliesTrapped,
      prizesCollected: this.prizesCollected,
      speedSkatingSeconds: this.speedSkatingSeconds,
      fastestSolveMs: this.fastestSolveMs,
    };
  }

  deserialize(data: any): void {
    if (!data) return;
    if (data.skillStats) {
      this.skillStats = new Map(Object.entries(data.skillStats));
    }
    this.sessions = data.sessions ?? [];
    if (data.achievements) {
      for (const [id, val] of Object.entries(data.achievements) as [string, any][]) {
        const ach = this.achievements.get(id);
        if (ach) {
          ach.unlocked = val.unlocked ?? false;
          ach.unlockedAt = val.unlockedAt;
        }
      }
    }
    this.totalProblemsSolved = data.totalProblemsSolved ?? 0;
    this.bestStreak = data.bestStreak ?? 0;
    this.totalTreasuresDeposited = data.totalTreasuresDeposited ?? 0;
    this.ascentsCompleted = data.ascentsCompleted ?? 0;
    if (data.roomCompletions) {
      this.roomCompletions = new Map(Object.entries(data.roomCompletions));
    }
    this.shopPurchases = data.shopPurchases ?? 0;
    this.snowballTreasures = data.snowballTreasures ?? 0;
    this.snowbulliesTrapped = data.snowbulliesTrapped ?? 0;
    this.prizesCollected = data.prizesCollected ?? 0;
    this.speedSkatingSeconds = data.speedSkatingSeconds ?? 0;
    this.fastestSolveMs = data.fastestSolveMs ?? Infinity;
  }

  static getAchievementDefs(): AchievementDef[] {
    return [...ACHIEVEMENT_DEFS];
  }
}
