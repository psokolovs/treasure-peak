type EventCallback = (...args: any[]) => void;

export class EventBus {
  private listeners = new Map<string, Set<EventCallback>>();
  private static instance: EventBus | null = null;

  static getInstance(): EventBus {
    if (!EventBus.instance) {
      EventBus.instance = new EventBus();
    }
    return EventBus.instance;
  }

  static resetInstance(): void {
    EventBus.instance?.removeAll();
    EventBus.instance = null;
  }

  on(event: string, callback: EventCallback): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
    return () => this.off(event, callback);
  }

  off(event: string, callback: EventCallback): void {
    this.listeners.get(event)?.delete(callback);
  }

  emit(event: string, ...args: any[]): void {
    this.listeners.get(event)?.forEach((cb) => {
      try {
        cb(...args);
      } catch (err) {
        console.error(`EventBus: error in listener for "${event}"`, err);
      }
    });
  }

  removeAll(): void {
    this.listeners.clear();
  }

  listenerCount(event: string): number {
    return this.listeners.get(event)?.size ?? 0;
  }
}

// Event name constants
export const GameEvents = {
  RANK_CHANGED: 'RankChanged',
  THAW_MILESTONE: 'ThawMilestone',
  ACHIEVEMENT_UNLOCKED: 'AchievementUnlocked',
  TREASURE_COLLECTED: 'TreasureCollected',
  LEVEL_TRANSITION: 'LevelTransition',
  ASCENT_COMPLETE: 'AscentComplete',
  PROBLEM_ANSWERED: 'ProblemAnswered',
  COINS_CHANGED: 'CoinsChanged',
  NETS_CHANGED: 'NetsChanged',
  CARRIED_SNOWBALLS_CHANGED: 'CarriedSnowballsChanged',
  PILE_SNOWBALLS_CHANGED: 'PileSnowballsChanged',
  HINT_REVEALED: 'HintRevealed',
  REQUEST_SAVE: 'RequestSave',
} as const;
