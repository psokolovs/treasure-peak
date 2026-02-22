export type RoomType = 'timeIgloo' | 'goldRoom' | 'crystalCave';

export interface RoomState {
  completions: number;
  toolsAwarded: number;
  bonusCoinsEarned: number;
}

const TOOLS_REQUIRED = 4;
const BONUS_COINS_PER_EXTRA = 5;

export class RoomManager {
  private rooms: Record<RoomType, RoomState> = {
    timeIgloo: { completions: 0, toolsAwarded: 0, bonusCoinsEarned: 0 },
    goldRoom: { completions: 0, toolsAwarded: 0, bonusCoinsEarned: 0 },
    crystalCave: { completions: 0, toolsAwarded: 0, bonusCoinsEarned: 0 },
  };
  private rank = 1;

  setRank(rank: number): void {
    this.rank = rank;
  }

  getRoomState(room: RoomType): RoomState {
    return { ...this.rooms[room] };
  }

  recordCompletion(room: RoomType): { awardedTool: boolean; bonusCoins: number } {
    const state = this.rooms[room];
    state.completions++;

    if (state.toolsAwarded < TOOLS_REQUIRED) {
      state.toolsAwarded++;
      return { awardedTool: true, bonusCoins: 0 };
    }

    const coins = BONUS_COINS_PER_EXTRA;
    state.bonusCoinsEarned += coins;
    return { awardedTool: false, bonusCoins: coins };
  }

  getDifficultyTier(room: RoomType): number {
    // Map rank (1-7) to difficulty tier (1-5)
    if (this.rank <= 1) return 1;
    if (this.rank <= 2) return 2;
    if (this.rank <= 3) return 3;
    if (this.rank <= 5) return 4;
    return 5;
  }

  getToolsAwarded(room: RoomType): number {
    return this.rooms[room].toolsAwarded;
  }

  needsMoreTools(room: RoomType): boolean {
    return this.rooms[room].toolsAwarded < TOOLS_REQUIRED;
  }

  getRoomForLevel(level: number): RoomType {
    const map: Record<number, RoomType> = {
      1: 'timeIgloo',
      2: 'goldRoom',
      3: 'crystalCave',
    };
    return map[level] ?? 'timeIgloo';
  }

  getToolTypeForLevel(level: number): string {
    const map: Record<number, string> = {
      1: 'iceAxes',
      2: 'springboardParts',
      3: 'ladders',
    };
    return map[level] ?? 'iceAxes';
  }

  resetForNewAscent(): void {
    for (const room of Object.keys(this.rooms) as RoomType[]) {
      this.rooms[room] = { completions: 0, toolsAwarded: 0, bonusCoinsEarned: 0 };
    }
  }

  serialize(): Record<RoomType, RoomState> {
    return {
      timeIgloo: { ...this.rooms.timeIgloo },
      goldRoom: { ...this.rooms.goldRoom },
      crystalCave: { ...this.rooms.crystalCave },
    };
  }

  deserialize(data: any): void {
    if (data?.timeIgloo) this.rooms.timeIgloo = data.timeIgloo;
    if (data?.goldRoom) this.rooms.goldRoom = data.goldRoom;
    if (data?.crystalCave) this.rooms.crystalCave = data.crystalCave;
  }
}
