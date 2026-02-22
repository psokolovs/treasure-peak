import { describe, it, expect, beforeEach } from 'vitest';
import { RoomManager } from '../../game/systems/RoomManager';
import type { RoomType } from '../../game/systems/RoomManager';

describe('RoomManager', () => {
  let rm: RoomManager;

  beforeEach(() => {
    rm = new RoomManager();
  });

  // -----------------------------------------------------------------------
  // Completion count increments
  // -----------------------------------------------------------------------
  describe('completion tracking', () => {
    it('starts with 0 completions for each room', () => {
      expect(rm.getRoomState('timeIgloo').completions).toBe(0);
      expect(rm.getRoomState('goldRoom').completions).toBe(0);
      expect(rm.getRoomState('crystalCave').completions).toBe(0);
    });

    it('increments completions on recordCompletion', () => {
      rm.recordCompletion('timeIgloo');
      expect(rm.getRoomState('timeIgloo').completions).toBe(1);

      rm.recordCompletion('timeIgloo');
      expect(rm.getRoomState('timeIgloo').completions).toBe(2);
    });

    it('tracks completions independently per room', () => {
      rm.recordCompletion('timeIgloo');
      rm.recordCompletion('goldRoom');
      rm.recordCompletion('goldRoom');

      expect(rm.getRoomState('timeIgloo').completions).toBe(1);
      expect(rm.getRoomState('goldRoom').completions).toBe(2);
      expect(rm.getRoomState('crystalCave').completions).toBe(0);
    });
  });

  // -----------------------------------------------------------------------
  // Tool awarded at exactly completions 1-4
  // -----------------------------------------------------------------------
  describe('tool awarding', () => {
    it('awards a tool on first completion', () => {
      const result = rm.recordCompletion('timeIgloo');
      expect(result.awardedTool).toBe(true);
      expect(result.bonusCoins).toBe(0);
    });

    it('awards tools for completions 1 through 4', () => {
      for (let i = 0; i < 4; i++) {
        const result = rm.recordCompletion('goldRoom');
        expect(result.awardedTool).toBe(true);
        expect(result.bonusCoins).toBe(0);
      }
      expect(rm.getToolsAwarded('goldRoom')).toBe(4);
    });

    it('needsMoreTools returns true when tools < 4', () => {
      rm.recordCompletion('crystalCave');
      rm.recordCompletion('crystalCave');
      expect(rm.needsMoreTools('crystalCave')).toBe(true);
    });

    it('needsMoreTools returns false when tools = 4', () => {
      for (let i = 0; i < 4; i++) rm.recordCompletion('crystalCave');
      expect(rm.needsMoreTools('crystalCave')).toBe(false);
    });
  });

  // -----------------------------------------------------------------------
  // Bonus coins for completions 5+
  // -----------------------------------------------------------------------
  describe('bonus coins', () => {
    it('awards bonus coins on 5th completion (no tool)', () => {
      for (let i = 0; i < 4; i++) rm.recordCompletion('timeIgloo');
      const result = rm.recordCompletion('timeIgloo');
      expect(result.awardedTool).toBe(false);
      expect(result.bonusCoins).toBe(5);
    });

    it('awards bonus coins on subsequent completions after 4', () => {
      for (let i = 0; i < 4; i++) rm.recordCompletion('goldRoom');
      for (let i = 0; i < 3; i++) {
        const result = rm.recordCompletion('goldRoom');
        expect(result.awardedTool).toBe(false);
        expect(result.bonusCoins).toBe(5);
      }
    });

    it('accumulates bonusCoinsEarned in room state', () => {
      for (let i = 0; i < 4; i++) rm.recordCompletion('timeIgloo');
      rm.recordCompletion('timeIgloo'); // 5th
      rm.recordCompletion('timeIgloo'); // 6th

      const state = rm.getRoomState('timeIgloo');
      expect(state.bonusCoinsEarned).toBe(10); // 5 + 5
    });

    it('does not award more than 4 tools even with many completions', () => {
      for (let i = 0; i < 10; i++) rm.recordCompletion('crystalCave');
      expect(rm.getToolsAwarded('crystalCave')).toBe(4);
    });
  });

  // -----------------------------------------------------------------------
  // getRoomForLevel maps correctly
  // -----------------------------------------------------------------------
  describe('getRoomForLevel', () => {
    it('level 1 maps to timeIgloo', () => {
      expect(rm.getRoomForLevel(1)).toBe('timeIgloo');
    });

    it('level 2 maps to goldRoom', () => {
      expect(rm.getRoomForLevel(2)).toBe('goldRoom');
    });

    it('level 3 maps to crystalCave', () => {
      expect(rm.getRoomForLevel(3)).toBe('crystalCave');
    });

    it('unknown level defaults to timeIgloo', () => {
      expect(rm.getRoomForLevel(99)).toBe('timeIgloo');
    });

    it('level 0 defaults to timeIgloo', () => {
      expect(rm.getRoomForLevel(0)).toBe('timeIgloo');
    });
  });

  // -----------------------------------------------------------------------
  // getToolTypeForLevel
  // -----------------------------------------------------------------------
  describe('getToolTypeForLevel', () => {
    it('level 1 maps to iceAxes', () => {
      expect(rm.getToolTypeForLevel(1)).toBe('iceAxes');
    });

    it('level 2 maps to springboardParts', () => {
      expect(rm.getToolTypeForLevel(2)).toBe('springboardParts');
    });

    it('level 3 maps to ladders', () => {
      expect(rm.getToolTypeForLevel(3)).toBe('ladders');
    });

    it('unknown level defaults to iceAxes', () => {
      expect(rm.getToolTypeForLevel(100)).toBe('iceAxes');
    });
  });

  // -----------------------------------------------------------------------
  // resetForNewAscent zeros everything
  // -----------------------------------------------------------------------
  describe('resetForNewAscent', () => {
    it('resets all rooms to zero state', () => {
      rm.recordCompletion('timeIgloo');
      rm.recordCompletion('goldRoom');
      rm.recordCompletion('crystalCave');

      rm.resetForNewAscent();

      const rooms: RoomType[] = ['timeIgloo', 'goldRoom', 'crystalCave'];
      for (const room of rooms) {
        const state = rm.getRoomState(room);
        expect(state.completions).toBe(0);
        expect(state.toolsAwarded).toBe(0);
        expect(state.bonusCoinsEarned).toBe(0);
      }
    });
  });

  // -----------------------------------------------------------------------
  // Serialization round-trip
  // -----------------------------------------------------------------------
  describe('serialization', () => {
    it('round-trips all room states', () => {
      rm.recordCompletion('timeIgloo');
      rm.recordCompletion('timeIgloo');
      for (let i = 0; i < 5; i++) rm.recordCompletion('goldRoom');
      rm.recordCompletion('crystalCave');

      const data = rm.serialize();
      const rm2 = new RoomManager();
      rm2.deserialize(data);

      expect(rm2.getRoomState('timeIgloo').completions).toBe(2);
      expect(rm2.getRoomState('timeIgloo').toolsAwarded).toBe(2);
      expect(rm2.getRoomState('goldRoom').completions).toBe(5);
      expect(rm2.getRoomState('goldRoom').toolsAwarded).toBe(4);
      expect(rm2.getRoomState('goldRoom').bonusCoinsEarned).toBe(5);
      expect(rm2.getRoomState('crystalCave').completions).toBe(1);
    });

    it('getRoomState returns a copy, not a reference', () => {
      rm.recordCompletion('timeIgloo');
      const state = rm.getRoomState('timeIgloo');
      state.completions = 999;
      expect(rm.getRoomState('timeIgloo').completions).toBe(1);
    });
  });

  // -----------------------------------------------------------------------
  // getDifficultyTier
  // -----------------------------------------------------------------------
  describe('getDifficultyTier', () => {
    it('rank 1 gives tier 1', () => {
      rm.setRank(1);
      expect(rm.getDifficultyTier('timeIgloo')).toBe(1);
    });

    it('rank 2 gives tier 2', () => {
      rm.setRank(2);
      expect(rm.getDifficultyTier('timeIgloo')).toBe(2);
    });

    it('rank 3 gives tier 3', () => {
      rm.setRank(3);
      expect(rm.getDifficultyTier('timeIgloo')).toBe(3);
    });

    it('rank 5 gives tier 4', () => {
      rm.setRank(5);
      expect(rm.getDifficultyTier('timeIgloo')).toBe(4);
    });

    it('rank 7 gives tier 5', () => {
      rm.setRank(7);
      expect(rm.getDifficultyTier('timeIgloo')).toBe(5);
    });
  });
});
