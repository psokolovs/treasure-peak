import { EventBus, GameEvents } from './EventBus';
import { RANKS, type RankConfig } from '@/data/rank-config';

const THAW_MILESTONES = [75, 150, 225, 300, 375, 450];

export type ThawState = 'frozen' | 'slight_thaw' | 'spring_begins' | 'halfway' | 'almost_there' | 'final_push' | 'full_restoration';

const THAW_STATE_MAP: Record<number, ThawState> = {
  0: 'frozen',
  75: 'slight_thaw',
  150: 'spring_begins',
  225: 'halfway',
  300: 'almost_there',
  375: 'final_push',
  450: 'full_restoration',
};

export class ProgressionManager {
  private totalTreasuresDeposited = 0;
  private treasuresThisAscent: string[] = [];
  private currentRank = 1;
  private eventBus: EventBus;

  constructor(eventBus?: EventBus) {
    this.eventBus = eventBus ?? EventBus.getInstance();
  }

  getTotalTreasures(): number {
    return this.totalTreasuresDeposited;
  }

  getCurrentRank(): number {
    return this.currentRank;
  }

  getRankConfig(): RankConfig {
    return RANKS[this.currentRank - 1];
  }

  getRankTitle(): string {
    return this.getRankConfig().name;
  }

  getThawState(): ThawState {
    let state: ThawState = 'frozen';
    for (const milestone of THAW_MILESTONES) {
      if (this.totalTreasuresDeposited >= milestone) {
        state = THAW_STATE_MAP[milestone];
      }
    }
    return state;
  }

  getThawProgress(): number {
    return Math.min(this.totalTreasuresDeposited / 450, 1);
  }

  addTreasureThisAscent(treasureId: string): void {
    this.treasuresThisAscent.push(treasureId);
  }

  getTreasuresThisAscent(): string[] {
    return [...this.treasuresThisAscent];
  }

  depositTreasures(): number {
    const count = this.treasuresThisAscent.length;
    const oldTotal = this.totalTreasuresDeposited;
    this.totalTreasuresDeposited += count;
    this.treasuresThisAscent = [];

    // Check thaw milestones
    for (const milestone of THAW_MILESTONES) {
      if (oldTotal < milestone && this.totalTreasuresDeposited >= milestone) {
        this.eventBus.emit(GameEvents.THAW_MILESTONE, this.totalTreasuresDeposited);
      }
    }

    // Check rank change
    const oldRank = this.currentRank;
    this.recalculateRank();
    if (this.currentRank !== oldRank) {
      this.eventBus.emit(GameEvents.RANK_CHANGED, this.currentRank, oldRank);
    }

    return count;
  }

  private recalculateRank(): void {
    for (let i = RANKS.length - 1; i >= 0; i--) {
      if (this.totalTreasuresDeposited >= RANKS[i].treasureThreshold) {
        this.currentRank = RANKS[i].rank;
        return;
      }
    }
    this.currentRank = 1;
  }

  resetForNewAscent(): void {
    this.treasuresThisAscent = [];
  }

  getSnowballPilesPerLevel(): number {
    return this.getRankConfig().snowballPilesPerLevel;
  }

  getMaxTreasuresPerAscent(): number {
    return this.getRankConfig().maxTreasuresPerAscent;
  }

  serialize(): object {
    return {
      totalTreasuresDeposited: this.totalTreasuresDeposited,
      treasuresThisAscent: [...this.treasuresThisAscent],
      currentRank: this.currentRank,
    };
  }

  deserialize(data: any): void {
    this.totalTreasuresDeposited = data.totalTreasuresDeposited ?? 0;
    this.treasuresThisAscent = data.treasuresThisAscent ?? [];
    this.currentRank = data.currentRank ?? 1;
    this.recalculateRank();
  }

  static getRankConfigs(): readonly RankConfig[] {
    return RANKS;
  }

  static getThawMilestones(): number[] {
    return [...THAW_MILESTONES];
  }
}
