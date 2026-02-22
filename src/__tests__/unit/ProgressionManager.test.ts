import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ProgressionManager } from '../../game/systems/ProgressionManager';
import { EventBus, GameEvents } from '../../game/systems/EventBus';

describe('ProgressionManager', () => {
  let pm: ProgressionManager;
  let bus: EventBus;

  beforeEach(() => {
    EventBus.resetInstance();
    bus = new EventBus();
    pm = new ProgressionManager(bus);
  });

  // Helper: deposit N treasures in one go
  function depositN(n: number): void {
    for (let i = 0; i < n; i++) {
      pm.addTreasureThisAscent(`t-${pm.getTotalTreasures() + i}`);
    }
    pm.depositTreasures();
  }

  // -----------------------------------------------------------------------
  // Rank calculation from treasure count at each threshold
  // -----------------------------------------------------------------------
  describe('rank calculation', () => {
    it('rank is 1 at 0 treasures', () => {
      expect(pm.getCurrentRank()).toBe(1);
    });

    it('rank is 1 with 14 treasures (below 15 threshold)', () => {
      depositN(14);
      expect(pm.getCurrentRank()).toBe(1);
    });

    it('rank is 2 at 15 treasures', () => {
      depositN(15);
      expect(pm.getCurrentRank()).toBe(2);
    });

    it('rank is 2 with 39 treasures (below 40 threshold)', () => {
      depositN(39);
      expect(pm.getCurrentRank()).toBe(2);
    });

    it('rank is 3 at 40 treasures', () => {
      depositN(40);
      expect(pm.getCurrentRank()).toBe(3);
    });

    it('rank is 3 with 79 treasures', () => {
      depositN(79);
      expect(pm.getCurrentRank()).toBe(3);
    });

    it('rank is 4 at 80 treasures', () => {
      depositN(80);
      expect(pm.getCurrentRank()).toBe(4);
    });

    it('rank is 4 with 139 treasures', () => {
      depositN(139);
      expect(pm.getCurrentRank()).toBe(4);
    });

    it('rank is 5 at 140 treasures', () => {
      depositN(140);
      expect(pm.getCurrentRank()).toBe(5);
    });

    it('rank is 5 with 224 treasures', () => {
      depositN(224);
      expect(pm.getCurrentRank()).toBe(5);
    });

    it('rank is 6 at 225 treasures', () => {
      depositN(225);
      expect(pm.getCurrentRank()).toBe(6);
    });

    it('rank is 6 with 349 treasures', () => {
      depositN(349);
      expect(pm.getCurrentRank()).toBe(6);
    });

    it('rank is 7 at 350 treasures', () => {
      depositN(350);
      expect(pm.getCurrentRank()).toBe(7);
    });

    it('rank is 7 well above 350', () => {
      depositN(500);
      expect(pm.getCurrentRank()).toBe(7);
    });
  });

  // -----------------------------------------------------------------------
  // Rank never decreases
  // -----------------------------------------------------------------------
  describe('rank monotonicity', () => {
    it('rank never decreases across multiple deposits', () => {
      let prevRank = pm.getCurrentRank();
      for (let batch = 0; batch < 20; batch++) {
        depositN(20);
        const newRank = pm.getCurrentRank();
        expect(newRank).toBeGreaterThanOrEqual(prevRank);
        prevRank = newRank;
      }
    });
  });

  // -----------------------------------------------------------------------
  // Thaw milestone detection and event emission
  // -----------------------------------------------------------------------
  describe('thaw milestones', () => {
    it('emits THAW_MILESTONE when crossing 75', () => {
      const cb = vi.fn();
      bus.on(GameEvents.THAW_MILESTONE, cb);

      depositN(75);
      expect(cb).toHaveBeenCalledWith(75);
    });

    it('emits THAW_MILESTONE when crossing 150', () => {
      depositN(75); // cross 75 first
      const cb = vi.fn();
      bus.on(GameEvents.THAW_MILESTONE, cb);

      depositN(75); // now at 150
      expect(cb).toHaveBeenCalledWith(150);
    });

    it('does not emit THAW_MILESTONE when not crossing a threshold', () => {
      const cb = vi.fn();
      bus.on(GameEvents.THAW_MILESTONE, cb);

      depositN(30);
      expect(cb).not.toHaveBeenCalled();
    });

    it('emits multiple milestones when jumping past several thresholds', () => {
      const cb = vi.fn();
      bus.on(GameEvents.THAW_MILESTONE, cb);

      depositN(160); // crosses 75 and 150
      expect(cb).toHaveBeenCalledTimes(2);
    });

    it('getThawState returns correct state for each milestone', () => {
      expect(pm.getThawState()).toBe('frozen');

      depositN(75);
      expect(pm.getThawState()).toBe('slight_thaw');

      depositN(75);
      expect(pm.getThawState()).toBe('spring_begins');

      depositN(75);
      expect(pm.getThawState()).toBe('halfway');

      depositN(75);
      expect(pm.getThawState()).toBe('almost_there');

      depositN(75);
      expect(pm.getThawState()).toBe('final_push');

      depositN(75);
      expect(pm.getThawState()).toBe('full_restoration');
    });

    it('getThawProgress returns 1 at 450', () => {
      depositN(450);
      expect(pm.getThawProgress()).toBe(1);
    });

    it('getThawProgress caps at 1 above 450', () => {
      depositN(600);
      expect(pm.getThawProgress()).toBe(1);
    });

    it('getThawProgress is 0 at start', () => {
      expect(pm.getThawProgress()).toBe(0);
    });
  });

  // -----------------------------------------------------------------------
  // RankChanged event emission when threshold crossed
  // -----------------------------------------------------------------------
  describe('RankChanged event', () => {
    it('emits RANK_CHANGED when rank increases', () => {
      const cb = vi.fn();
      bus.on(GameEvents.RANK_CHANGED, cb);

      depositN(15); // rank 1 -> 2
      expect(cb).toHaveBeenCalledWith(2, 1);
    });

    it('does not emit RANK_CHANGED if rank stays the same', () => {
      const cb = vi.fn();
      bus.on(GameEvents.RANK_CHANGED, cb);

      depositN(5);
      expect(cb).not.toHaveBeenCalled();
    });

    it('emits RANK_CHANGED with correct old and new rank values', () => {
      depositN(15); // rank 2
      const cb = vi.fn();
      bus.on(GameEvents.RANK_CHANGED, cb);

      depositN(25); // total 40, rank 3
      expect(cb).toHaveBeenCalledWith(3, 2);
    });
  });

  // -----------------------------------------------------------------------
  // depositTreasures updates total and clears ascent list
  // -----------------------------------------------------------------------
  describe('depositTreasures', () => {
    it('updates total treasure count', () => {
      pm.addTreasureThisAscent('a');
      pm.addTreasureThisAscent('b');
      pm.depositTreasures();
      expect(pm.getTotalTreasures()).toBe(2);
    });

    it('clears the ascent list after deposit', () => {
      pm.addTreasureThisAscent('a');
      pm.depositTreasures();
      expect(pm.getTreasuresThisAscent()).toHaveLength(0);
    });

    it('returns the count of deposited treasures', () => {
      pm.addTreasureThisAscent('a');
      pm.addTreasureThisAscent('b');
      pm.addTreasureThisAscent('c');
      expect(pm.depositTreasures()).toBe(3);
    });

    it('returns 0 when no treasures to deposit', () => {
      expect(pm.depositTreasures()).toBe(0);
    });

    it('accumulates across multiple deposits', () => {
      pm.addTreasureThisAscent('a');
      pm.depositTreasures();
      pm.addTreasureThisAscent('b');
      pm.addTreasureThisAscent('c');
      pm.depositTreasures();
      expect(pm.getTotalTreasures()).toBe(3);
    });
  });

  // -----------------------------------------------------------------------
  // getSnowballPilesPerLevel correct per rank
  // -----------------------------------------------------------------------
  describe('getSnowballPilesPerLevel', () => {
    it('returns 2 at rank 1', () => {
      expect(pm.getSnowballPilesPerLevel()).toBe(2);
    });

    it('returns 3 at rank 2', () => {
      depositN(15);
      expect(pm.getSnowballPilesPerLevel()).toBe(3);
    });

    it('returns 3 at rank 3', () => {
      depositN(40);
      expect(pm.getSnowballPilesPerLevel()).toBe(3);
    });

    it('returns 4 at rank 4', () => {
      depositN(80);
      expect(pm.getSnowballPilesPerLevel()).toBe(4);
    });

    it('returns 4 at rank 5', () => {
      depositN(140);
      expect(pm.getSnowballPilesPerLevel()).toBe(4);
    });

    it('returns 5 at rank 6', () => {
      depositN(225);
      expect(pm.getSnowballPilesPerLevel()).toBe(5);
    });

    it('returns 5 at rank 7', () => {
      depositN(350);
      expect(pm.getSnowballPilesPerLevel()).toBe(5);
    });
  });

  // -----------------------------------------------------------------------
  // Serialization round-trip
  // -----------------------------------------------------------------------
  describe('serialization', () => {
    it('round-trips all state correctly', () => {
      depositN(50);
      pm.addTreasureThisAscent('pending-1');
      pm.addTreasureThisAscent('pending-2');

      const data = pm.serialize();
      const pm2 = new ProgressionManager(bus);
      pm2.deserialize(data);

      expect(pm2.getTotalTreasures()).toBe(50);
      expect(pm2.getCurrentRank()).toBe(3);
      expect(pm2.getTreasuresThisAscent()).toEqual(['pending-1', 'pending-2']);
    });

    it('deserialize handles missing data gracefully', () => {
      pm.deserialize({});
      expect(pm.getTotalTreasures()).toBe(0);
      expect(pm.getCurrentRank()).toBe(1);
      expect(pm.getTreasuresThisAscent()).toHaveLength(0);
    });

    it('deserialize recalculates rank from totalTreasuresDeposited', () => {
      pm.deserialize({ totalTreasuresDeposited: 200, currentRank: 1, treasuresThisAscent: [] });
      // 200 >= 140 threshold means rank 5, even though stored rank was 1
      expect(pm.getCurrentRank()).toBe(5);
    });
  });

  // -----------------------------------------------------------------------
  // resetForNewAscent
  // -----------------------------------------------------------------------
  describe('resetForNewAscent', () => {
    it('clears the ascent treasure list', () => {
      pm.addTreasureThisAscent('x');
      pm.resetForNewAscent();
      expect(pm.getTreasuresThisAscent()).toHaveLength(0);
    });

    it('does not reset total treasures', () => {
      depositN(10);
      pm.resetForNewAscent();
      expect(pm.getTotalTreasures()).toBe(10);
    });

    it('does not reset rank', () => {
      depositN(15);
      expect(pm.getCurrentRank()).toBe(2);
      pm.resetForNewAscent();
      expect(pm.getCurrentRank()).toBe(2);
    });
  });
});
