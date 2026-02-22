export enum GameState {
  EXPLORING = 'EXPLORING',
  PROBLEM_OVERLAY = 'PROBLEM_OVERLAY',
  CHALLENGE_ROOM = 'CHALLENGE_ROOM',
  SHOP = 'SHOP',
  PAUSED = 'PAUSED',
  CUTSCENE = 'CUTSCENE',
}

type TransitionCallback = (from: GameState, to: GameState) => void;

const VALID_TRANSITIONS: Record<GameState, GameState[]> = {
  [GameState.EXPLORING]: [
    GameState.PROBLEM_OVERLAY,
    GameState.CHALLENGE_ROOM,
    GameState.SHOP,
    GameState.PAUSED,
    GameState.CUTSCENE,
  ],
  [GameState.PROBLEM_OVERLAY]: [GameState.EXPLORING, GameState.PAUSED],
  [GameState.CHALLENGE_ROOM]: [GameState.EXPLORING, GameState.PAUSED],
  [GameState.SHOP]: [GameState.EXPLORING, GameState.PAUSED],
  [GameState.PAUSED]: [], // Dynamic — returns to previousState
  [GameState.CUTSCENE]: [GameState.EXPLORING, GameState.PAUSED],
};

export class GameStateMachine {
  private currentState: GameState = GameState.EXPLORING;
  private previousState: GameState | null = null;
  private onTransition: TransitionCallback | null = null;
  private queuedEvents: Array<() => void> = [];

  getState(): GameState {
    return this.currentState;
  }

  getPreviousState(): GameState | null {
    return this.previousState;
  }

  setTransitionCallback(cb: TransitionCallback): void {
    this.onTransition = cb;
  }

  canTransition(to: GameState): boolean {
    if (to === GameState.PAUSED) return true;
    if (this.currentState === GameState.PAUSED) {
      return to === this.previousState;
    }
    return VALID_TRANSITIONS[this.currentState].includes(to);
  }

  transition(to: GameState): boolean {
    if (to === GameState.PAUSED && this.currentState !== GameState.PAUSED) {
      this.previousState = this.currentState;
      const from = this.currentState;
      this.currentState = GameState.PAUSED;
      this.onTransition?.(from, GameState.PAUSED);
      return true;
    }

    if (this.currentState === GameState.PAUSED && to !== GameState.PAUSED) {
      if (this.previousState !== null && to === this.previousState) {
        const from = this.currentState;
        this.currentState = to;
        this.previousState = null;
        this.onTransition?.(from, to);
        this.flushQueuedEvents();
        return true;
      }
      return false;
    }

    if (!this.canTransition(to)) {
      return false;
    }

    const from = this.currentState;
    this.previousState = from;
    this.currentState = to;
    this.onTransition?.(from, to);

    if (to === GameState.EXPLORING) {
      this.flushQueuedEvents();
    }

    return true;
  }

  unpause(): boolean {
    if (this.currentState !== GameState.PAUSED || this.previousState === null) {
      return false;
    }
    return this.transition(this.previousState);
  }

  queueEvent(fn: () => void): void {
    if (this.currentState === GameState.EXPLORING) {
      fn();
    } else {
      this.queuedEvents.push(fn);
    }
  }

  private flushQueuedEvents(): void {
    const events = [...this.queuedEvents];
    this.queuedEvents = [];
    events.forEach((fn) => fn());
  }

  reset(): void {
    this.currentState = GameState.EXPLORING;
    this.previousState = null;
    this.queuedEvents = [];
  }
}
