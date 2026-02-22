import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GameStateMachine, GameState } from '../../game/systems/GameStateMachine';

describe('GameStateMachine', () => {
  let sm: GameStateMachine;

  beforeEach(() => {
    sm = new GameStateMachine();
  });

  // -----------------------------------------------------------------------
  // Initial state
  // -----------------------------------------------------------------------
  it('starts in EXPLORING state', () => {
    expect(sm.getState()).toBe(GameState.EXPLORING);
  });

  it('previousState starts as null', () => {
    expect(sm.getPreviousState()).toBeNull();
  });

  // -----------------------------------------------------------------------
  // Full 36-transition table
  // -----------------------------------------------------------------------
  describe('transition table', () => {
    // ---- From EXPLORING ----
    describe('from EXPLORING', () => {
      it('can transition to PROBLEM_OVERLAY', () => {
        expect(sm.transition(GameState.PROBLEM_OVERLAY)).toBe(true);
        expect(sm.getState()).toBe(GameState.PROBLEM_OVERLAY);
      });

      it('can transition to CHALLENGE_ROOM', () => {
        expect(sm.transition(GameState.CHALLENGE_ROOM)).toBe(true);
        expect(sm.getState()).toBe(GameState.CHALLENGE_ROOM);
      });

      it('can transition to SHOP', () => {
        expect(sm.transition(GameState.SHOP)).toBe(true);
        expect(sm.getState()).toBe(GameState.SHOP);
      });

      it('can transition to PAUSED', () => {
        expect(sm.transition(GameState.PAUSED)).toBe(true);
        expect(sm.getState()).toBe(GameState.PAUSED);
      });

      it('can transition to CUTSCENE', () => {
        expect(sm.transition(GameState.CUTSCENE)).toBe(true);
        expect(sm.getState()).toBe(GameState.CUTSCENE);
      });

      it('cannot transition to EXPLORING (self-loop)', () => {
        expect(sm.transition(GameState.EXPLORING)).toBe(false);
        expect(sm.getState()).toBe(GameState.EXPLORING);
      });
    });

    // ---- From PROBLEM_OVERLAY ----
    describe('from PROBLEM_OVERLAY', () => {
      beforeEach(() => {
        sm.transition(GameState.PROBLEM_OVERLAY);
      });

      it('can transition to EXPLORING', () => {
        expect(sm.transition(GameState.EXPLORING)).toBe(true);
        expect(sm.getState()).toBe(GameState.EXPLORING);
      });

      it('can transition to PAUSED', () => {
        expect(sm.transition(GameState.PAUSED)).toBe(true);
        expect(sm.getState()).toBe(GameState.PAUSED);
      });

      it('cannot transition to CHALLENGE_ROOM', () => {
        expect(sm.transition(GameState.CHALLENGE_ROOM)).toBe(false);
        expect(sm.getState()).toBe(GameState.PROBLEM_OVERLAY);
      });

      it('cannot transition to SHOP', () => {
        expect(sm.transition(GameState.SHOP)).toBe(false);
        expect(sm.getState()).toBe(GameState.PROBLEM_OVERLAY);
      });

      it('cannot transition to CUTSCENE', () => {
        expect(sm.transition(GameState.CUTSCENE)).toBe(false);
        expect(sm.getState()).toBe(GameState.PROBLEM_OVERLAY);
      });

      it('cannot transition to PROBLEM_OVERLAY (self-loop)', () => {
        expect(sm.transition(GameState.PROBLEM_OVERLAY)).toBe(false);
        expect(sm.getState()).toBe(GameState.PROBLEM_OVERLAY);
      });
    });

    // ---- From CHALLENGE_ROOM ----
    describe('from CHALLENGE_ROOM', () => {
      beforeEach(() => {
        sm.transition(GameState.CHALLENGE_ROOM);
      });

      it('can transition to EXPLORING', () => {
        expect(sm.transition(GameState.EXPLORING)).toBe(true);
        expect(sm.getState()).toBe(GameState.EXPLORING);
      });

      it('can transition to PAUSED', () => {
        expect(sm.transition(GameState.PAUSED)).toBe(true);
        expect(sm.getState()).toBe(GameState.PAUSED);
      });

      it('cannot transition to PROBLEM_OVERLAY', () => {
        expect(sm.transition(GameState.PROBLEM_OVERLAY)).toBe(false);
        expect(sm.getState()).toBe(GameState.CHALLENGE_ROOM);
      });

      it('cannot transition to SHOP', () => {
        expect(sm.transition(GameState.SHOP)).toBe(false);
        expect(sm.getState()).toBe(GameState.CHALLENGE_ROOM);
      });

      it('cannot transition to CUTSCENE', () => {
        expect(sm.transition(GameState.CUTSCENE)).toBe(false);
        expect(sm.getState()).toBe(GameState.CHALLENGE_ROOM);
      });

      it('cannot transition to CHALLENGE_ROOM (self-loop)', () => {
        expect(sm.transition(GameState.CHALLENGE_ROOM)).toBe(false);
        expect(sm.getState()).toBe(GameState.CHALLENGE_ROOM);
      });
    });

    // ---- From SHOP ----
    describe('from SHOP', () => {
      beforeEach(() => {
        sm.transition(GameState.SHOP);
      });

      it('can transition to EXPLORING', () => {
        expect(sm.transition(GameState.EXPLORING)).toBe(true);
        expect(sm.getState()).toBe(GameState.EXPLORING);
      });

      it('can transition to PAUSED', () => {
        expect(sm.transition(GameState.PAUSED)).toBe(true);
        expect(sm.getState()).toBe(GameState.PAUSED);
      });

      it('cannot transition to PROBLEM_OVERLAY', () => {
        expect(sm.transition(GameState.PROBLEM_OVERLAY)).toBe(false);
        expect(sm.getState()).toBe(GameState.SHOP);
      });

      it('cannot transition to CHALLENGE_ROOM', () => {
        expect(sm.transition(GameState.CHALLENGE_ROOM)).toBe(false);
        expect(sm.getState()).toBe(GameState.SHOP);
      });

      it('cannot transition to CUTSCENE', () => {
        expect(sm.transition(GameState.CUTSCENE)).toBe(false);
        expect(sm.getState()).toBe(GameState.SHOP);
      });

      it('cannot transition to SHOP (self-loop)', () => {
        expect(sm.transition(GameState.SHOP)).toBe(false);
        expect(sm.getState()).toBe(GameState.SHOP);
      });
    });

    // ---- From PAUSED ----
    describe('from PAUSED', () => {
      it('can only return to previous state (EXPLORING)', () => {
        sm.transition(GameState.PAUSED); // paused from EXPLORING
        expect(sm.transition(GameState.EXPLORING)).toBe(true);
        expect(sm.getState()).toBe(GameState.EXPLORING);
      });

      it('can only return to previous state (PROBLEM_OVERLAY)', () => {
        sm.transition(GameState.PROBLEM_OVERLAY);
        sm.transition(GameState.PAUSED);
        expect(sm.transition(GameState.PROBLEM_OVERLAY)).toBe(true);
        expect(sm.getState()).toBe(GameState.PROBLEM_OVERLAY);
      });

      it('can only return to previous state (CHALLENGE_ROOM)', () => {
        sm.transition(GameState.CHALLENGE_ROOM);
        sm.transition(GameState.PAUSED);
        expect(sm.transition(GameState.CHALLENGE_ROOM)).toBe(true);
        expect(sm.getState()).toBe(GameState.CHALLENGE_ROOM);
      });

      it('can only return to previous state (SHOP)', () => {
        sm.transition(GameState.SHOP);
        sm.transition(GameState.PAUSED);
        expect(sm.transition(GameState.SHOP)).toBe(true);
        expect(sm.getState()).toBe(GameState.SHOP);
      });

      it('can only return to previous state (CUTSCENE)', () => {
        sm.transition(GameState.CUTSCENE);
        sm.transition(GameState.PAUSED);
        expect(sm.transition(GameState.CUTSCENE)).toBe(true);
        expect(sm.getState()).toBe(GameState.CUTSCENE);
      });

      it('rejects transition to a state that is not the previous state', () => {
        sm.transition(GameState.SHOP);
        sm.transition(GameState.PAUSED);
        // Previous state is SHOP, so EXPLORING should be rejected
        expect(sm.transition(GameState.EXPLORING)).toBe(false);
        expect(sm.getState()).toBe(GameState.PAUSED);
      });

      it('allows transition to PAUSED while already PAUSED (re-pause is idempotent)', () => {
        sm.transition(GameState.PAUSED);
        // Re-pausing while already paused updates previousState but is allowed
        expect(sm.transition(GameState.PAUSED)).toBe(true);
        expect(sm.getState()).toBe(GameState.PAUSED);
      });
    });

    // ---- From CUTSCENE ----
    describe('from CUTSCENE', () => {
      beforeEach(() => {
        sm.transition(GameState.CUTSCENE);
      });

      it('can transition to EXPLORING', () => {
        expect(sm.transition(GameState.EXPLORING)).toBe(true);
        expect(sm.getState()).toBe(GameState.EXPLORING);
      });

      it('can transition to PAUSED', () => {
        expect(sm.transition(GameState.PAUSED)).toBe(true);
        expect(sm.getState()).toBe(GameState.PAUSED);
      });

      it('cannot transition to PROBLEM_OVERLAY', () => {
        expect(sm.transition(GameState.PROBLEM_OVERLAY)).toBe(false);
        expect(sm.getState()).toBe(GameState.CUTSCENE);
      });

      it('cannot transition to CHALLENGE_ROOM', () => {
        expect(sm.transition(GameState.CHALLENGE_ROOM)).toBe(false);
        expect(sm.getState()).toBe(GameState.CUTSCENE);
      });

      it('cannot transition to SHOP', () => {
        expect(sm.transition(GameState.SHOP)).toBe(false);
        expect(sm.getState()).toBe(GameState.CUTSCENE);
      });

      it('cannot transition to CUTSCENE (self-loop)', () => {
        expect(sm.transition(GameState.CUTSCENE)).toBe(false);
        expect(sm.getState()).toBe(GameState.CUTSCENE);
      });
    });
  });

  // -----------------------------------------------------------------------
  // PAUSED can be entered from any state
  // -----------------------------------------------------------------------
  describe('PAUSED can be entered from any non-PAUSED state', () => {
    const nonPausedStates = [
      GameState.EXPLORING,
      GameState.PROBLEM_OVERLAY,
      GameState.CHALLENGE_ROOM,
      GameState.SHOP,
      GameState.CUTSCENE,
    ];

    for (const state of nonPausedStates) {
      it(`can pause from ${state}`, () => {
        const fresh = new GameStateMachine();
        if (state !== GameState.EXPLORING) {
          fresh.transition(state);
        }
        expect(fresh.transition(GameState.PAUSED)).toBe(true);
        expect(fresh.getState()).toBe(GameState.PAUSED);
        expect(fresh.getPreviousState()).toBe(state);
      });
    }
  });

  // -----------------------------------------------------------------------
  // unpause returns to previous state
  // -----------------------------------------------------------------------
  describe('unpause', () => {
    it('returns to previous state after pause', () => {
      sm.transition(GameState.SHOP);
      sm.transition(GameState.PAUSED);
      expect(sm.unpause()).toBe(true);
      expect(sm.getState()).toBe(GameState.SHOP);
    });

    it('returns false if not paused', () => {
      expect(sm.unpause()).toBe(false);
    });

    it('clears previousState after unpause', () => {
      sm.transition(GameState.PAUSED);
      sm.unpause();
      expect(sm.getPreviousState()).toBeNull();
    });

    it('works correctly through multiple pause/unpause cycles', () => {
      sm.transition(GameState.CUTSCENE);
      sm.transition(GameState.PAUSED);
      sm.unpause();
      expect(sm.getState()).toBe(GameState.CUTSCENE);

      sm.transition(GameState.PAUSED);
      sm.unpause();
      expect(sm.getState()).toBe(GameState.CUTSCENE);
    });
  });

  // -----------------------------------------------------------------------
  // queueEvent: events queue during non-EXPLORING states, flush on return
  // -----------------------------------------------------------------------
  describe('queueEvent', () => {
    it('executes immediately when in EXPLORING state', () => {
      const fn = vi.fn();
      sm.queueEvent(fn);
      expect(fn).toHaveBeenCalledOnce();
    });

    it('queues events during non-EXPLORING state', () => {
      sm.transition(GameState.SHOP);
      const fn = vi.fn();
      sm.queueEvent(fn);
      expect(fn).not.toHaveBeenCalled();
    });

    it('flushes queued events on transition back to EXPLORING', () => {
      sm.transition(GameState.SHOP);
      const fn1 = vi.fn();
      const fn2 = vi.fn();
      sm.queueEvent(fn1);
      sm.queueEvent(fn2);

      sm.transition(GameState.EXPLORING);
      expect(fn1).toHaveBeenCalledOnce();
      expect(fn2).toHaveBeenCalledOnce();
    });

    it('flushes queued events when unpausing back to EXPLORING', () => {
      sm.transition(GameState.PAUSED);
      const fn = vi.fn();
      sm.queueEvent(fn);
      expect(fn).not.toHaveBeenCalled();

      sm.unpause(); // returns to EXPLORING
      expect(fn).toHaveBeenCalledOnce();
    });

    it('does not flush events when transitioning to non-EXPLORING state', () => {
      sm.transition(GameState.PROBLEM_OVERLAY);
      const fn = vi.fn();
      sm.queueEvent(fn);

      sm.transition(GameState.PAUSED);
      expect(fn).not.toHaveBeenCalled();
    });

    it('queued events are cleared after flush', () => {
      sm.transition(GameState.SHOP);
      const fn = vi.fn();
      sm.queueEvent(fn);

      sm.transition(GameState.EXPLORING);
      expect(fn).toHaveBeenCalledOnce();

      // Transition away and back: fn should not fire again
      sm.transition(GameState.SHOP);
      sm.transition(GameState.EXPLORING);
      expect(fn).toHaveBeenCalledOnce();
    });
  });

  // -----------------------------------------------------------------------
  // Transition callback fires correctly
  // -----------------------------------------------------------------------
  describe('transition callback', () => {
    it('fires on successful transition', () => {
      const cb = vi.fn();
      sm.setTransitionCallback(cb);
      sm.transition(GameState.SHOP);
      expect(cb).toHaveBeenCalledWith(GameState.EXPLORING, GameState.SHOP);
    });

    it('does not fire on failed transition', () => {
      const cb = vi.fn();
      sm.setTransitionCallback(cb);
      sm.transition(GameState.PROBLEM_OVERLAY);
      cb.mockClear();

      // Invalid: from PROBLEM_OVERLAY to SHOP
      sm.transition(GameState.SHOP);
      expect(cb).not.toHaveBeenCalled();
    });

    it('fires with correct states for pause', () => {
      const cb = vi.fn();
      sm.setTransitionCallback(cb);
      sm.transition(GameState.CUTSCENE);
      cb.mockClear();

      sm.transition(GameState.PAUSED);
      expect(cb).toHaveBeenCalledWith(GameState.CUTSCENE, GameState.PAUSED);
    });

    it('fires with correct states for unpause', () => {
      const cb = vi.fn();
      sm.setTransitionCallback(cb);
      sm.transition(GameState.CHALLENGE_ROOM);
      sm.transition(GameState.PAUSED);
      cb.mockClear();

      sm.unpause();
      expect(cb).toHaveBeenCalledWith(GameState.PAUSED, GameState.CHALLENGE_ROOM);
    });
  });

  // -----------------------------------------------------------------------
  // reset
  // -----------------------------------------------------------------------
  describe('reset', () => {
    it('returns to EXPLORING with null previousState', () => {
      sm.transition(GameState.SHOP);
      sm.transition(GameState.PAUSED);
      sm.reset();
      expect(sm.getState()).toBe(GameState.EXPLORING);
      expect(sm.getPreviousState()).toBeNull();
    });

    it('clears queued events', () => {
      sm.transition(GameState.SHOP);
      const fn = vi.fn();
      sm.queueEvent(fn);
      sm.reset();
      // Now in EXPLORING; queued events should have been cleared, not flushed
      expect(fn).not.toHaveBeenCalled();
    });
  });
});
