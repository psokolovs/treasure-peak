import { EventBus, GameEvents } from './EventBus';

export interface SnowballPileState {
  id: string;
  targetNumber: number;       // hidden target (same for all piles on a level)
  currentSnowballs: number;   // mutable count of snowballs in this pile
  initialSnowballs: number;   // starting count (for reference)
  activated: boolean;         // true once player successfully activates
  hintRevealed: boolean;      // true once elf reveals the target for this level
  position: { x: number; y: number };
}

export interface ClimbingTools {
  iceAxes: number;
  springboardParts: number;
  ladders: number;
}

export type ClimbingToolType = 'iceAxes' | 'springboardParts' | 'ladders';

export interface CoinSet {
  pennies: number;
  nickels: number;
  dimes: number;
  quarters: number;
  dollars: number;
}

export class ResourceManager {
  private coins = 0;
  private nets = 10;
  private climbingTools: ClimbingTools = { iceAxes: 0, springboardParts: 0, ladders: 0 };
  private snowballPiles: SnowballPileState[] = [];
  private carriedSnowballs = 0;
  private levelTargetNumber = 0;
  private eventBus: EventBus;

  constructor(eventBus?: EventBus) {
    this.eventBus = eventBus ?? EventBus.getInstance();
  }

  // --- Coins ---
  getCoins(): number {
    return this.coins;
  }

  addCoins(amount: number): void {
    if (amount <= 0) return;
    this.coins += amount;
    this.eventBus.emit(GameEvents.COINS_CHANGED, this.coins);
  }

  spendCoins(amount: number): boolean {
    if (amount <= 0 || this.coins < amount) return false;
    this.coins -= amount;
    this.eventBus.emit(GameEvents.COINS_CHANGED, this.coins);
    return true;
  }

  // --- Nets ---
  getNets(): number {
    return this.nets;
  }

  useNet(): boolean {
    if (this.nets <= 0) return false;
    this.nets--;
    this.eventBus.emit(GameEvents.NETS_CHANGED, this.nets);
    return true;
  }

  addNets(amount: number): void {
    if (amount <= 0) return;
    this.nets += amount;
    this.eventBus.emit(GameEvents.NETS_CHANGED, this.nets);
  }

  // --- Safety net: if nets=0 and coins<4, should spawn coins ---
  needsSafetyNet(): boolean {
    return this.nets === 0 && this.coins < 4;
  }

  // --- Climbing Tools ---
  getClimbingTools(): ClimbingTools {
    return { ...this.climbingTools };
  }

  addClimbingTool(type: ClimbingToolType): boolean {
    if (this.climbingTools[type] >= 4) return false;
    this.climbingTools[type]++;
    return true;
  }

  hasEnoughTools(type: ClimbingToolType): boolean {
    return this.climbingTools[type] >= 4;
  }

  // --- Carried Snowballs ---
  getCarriedSnowballs(): number {
    return this.carriedSnowballs;
  }

  setCarriedSnowballs(count: number): void {
    this.carriedSnowballs = Math.max(0, count);
    this.eventBus.emit(GameEvents.CARRIED_SNOWBALLS_CHANGED, this.carriedSnowballs);
  }

  // --- Level Target Number ---
  getLevelTargetNumber(): number {
    return this.levelTargetNumber;
  }

  setLevelTargetNumber(target: number): void {
    this.levelTargetNumber = target;
  }

  // --- Snowball Piles ---
  getSnowballPiles(): SnowballPileState[] {
    return [...this.snowballPiles];
  }

  setSnowballPiles(piles: SnowballPileState[]): void {
    this.snowballPiles = piles;
  }

  /**
   * Pick up one snowball from a pile into the player's inventory.
   * Returns true if successful, false if pile is empty or not found.
   */
  pickUpSnowball(pileId: string): boolean {
    const pile = this.snowballPiles.find((p) => p.id === pileId);
    if (!pile || pile.activated || pile.currentSnowballs <= 0) return false;
    pile.currentSnowballs--;
    this.carriedSnowballs++;
    this.eventBus.emit(GameEvents.PILE_SNOWBALLS_CHANGED, pileId, pile.currentSnowballs);
    this.eventBus.emit(GameEvents.CARRIED_SNOWBALLS_CHANGED, this.carriedSnowballs);
    return true;
  }

  /**
   * Place one carried snowball into a pile.
   * Returns true if successful, false if player has none or pile not found.
   */
  placeSnowball(pileId: string): boolean {
    const pile = this.snowballPiles.find((p) => p.id === pileId);
    if (!pile || pile.activated || this.carriedSnowballs <= 0) return false;
    this.carriedSnowballs--;
    pile.currentSnowballs++;
    this.eventBus.emit(GameEvents.PILE_SNOWBALLS_CHANGED, pileId, pile.currentSnowballs);
    this.eventBus.emit(GameEvents.CARRIED_SNOWBALLS_CHANGED, this.carriedSnowballs);
    return true;
  }

  /**
   * Activate a pile to check if its current snowball count matches the level target.
   */
  activatePile(pileId: string): 'success' | 'wrong_low' | 'wrong_high' | 'already_activated' {
    const pile = this.snowballPiles.find((p) => p.id === pileId);
    if (!pile) return 'already_activated';
    if (pile.activated) return 'already_activated';

    if (pile.currentSnowballs === this.levelTargetNumber) {
      pile.activated = true;
      return 'success';
    }
    return pile.currentSnowballs < this.levelTargetNumber ? 'wrong_low' : 'wrong_high';
  }

  /**
   * Reveal the hint for all piles on this level (called when golden scroll elf is caught).
   */
  revealHint(): void {
    for (const pile of this.snowballPiles) {
      pile.hintRevealed = true;
    }
    this.eventBus.emit(GameEvents.HINT_REVEALED, this.levelTargetNumber);
  }

  // --- Coin validation for making-change ---
  static coinSetToValue(coins: CoinSet): number {
    return (
      coins.pennies * 1 +
      coins.nickels * 5 +
      coins.dimes * 10 +
      coins.quarters * 25 +
      coins.dollars * 100
    );
  }

  validateCoinSet(coins: CoinSet, targetCents: number): { valid: boolean; changeDue: number } {
    const total = ResourceManager.coinSetToValue(coins);
    if (total < targetCents) {
      return { valid: false, changeDue: 0 };
    }
    return { valid: true, changeDue: total - targetCents };
  }

  // --- Ascent Reset ---
  resetForNewAscent(): void {
    this.nets = 10;
    this.climbingTools = { iceAxes: 0, springboardParts: 0, ladders: 0 };
    this.snowballPiles = [];
    this.carriedSnowballs = 0;
    this.levelTargetNumber = 0;
    // coins carry over between ascents
  }

  // --- Serialization ---
  serialize(): object {
    return {
      coins: this.coins,
      nets: this.nets,
      climbingTools: { ...this.climbingTools },
      snowballPiles: this.snowballPiles.map((p) => ({ ...p, position: { ...p.position } })),
      carriedSnowballs: this.carriedSnowballs,
      levelTargetNumber: this.levelTargetNumber,
    };
  }

  deserialize(data: any): void {
    this.coins = data.coins ?? 0;
    this.nets = data.nets ?? 10;
    this.climbingTools = data.climbingTools ?? { iceAxes: 0, springboardParts: 0, ladders: 0 };
    this.snowballPiles = data.snowballPiles ?? [];
    this.carriedSnowballs = data.carriedSnowballs ?? 0;
    this.levelTargetNumber = data.levelTargetNumber ?? 0;
  }
}
