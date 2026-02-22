import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ResourceManager, CoinSet } from '../../game/systems/ResourceManager';
import { EventBus, GameEvents } from '../../game/systems/EventBus';

describe('ResourceManager', () => {
  let rm: ResourceManager;
  let bus: EventBus;

  beforeEach(() => {
    EventBus.resetInstance();
    bus = new EventBus();
    rm = new ResourceManager(bus);
  });

  // -----------------------------------------------------------------------
  // Coins: add / spend arithmetic, negative balance prevention
  // -----------------------------------------------------------------------
  describe('coins', () => {
    it('starts with 0 coins', () => {
      expect(rm.getCoins()).toBe(0);
    });

    it('addCoins increases balance', () => {
      rm.addCoins(10);
      expect(rm.getCoins()).toBe(10);
    });

    it('addCoins accumulates', () => {
      rm.addCoins(5);
      rm.addCoins(3);
      expect(rm.getCoins()).toBe(8);
    });

    it('addCoins ignores zero amount', () => {
      rm.addCoins(0);
      expect(rm.getCoins()).toBe(0);
    });

    it('addCoins ignores negative amount', () => {
      rm.addCoins(-5);
      expect(rm.getCoins()).toBe(0);
    });

    it('spendCoins decreases balance and returns true', () => {
      rm.addCoins(10);
      expect(rm.spendCoins(4)).toBe(true);
      expect(rm.getCoins()).toBe(6);
    });

    it('spendCoins rejects when insufficient balance', () => {
      rm.addCoins(3);
      expect(rm.spendCoins(5)).toBe(false);
      expect(rm.getCoins()).toBe(3);
    });

    it('spendCoins rejects zero amount', () => {
      rm.addCoins(5);
      expect(rm.spendCoins(0)).toBe(false);
      expect(rm.getCoins()).toBe(5);
    });

    it('spendCoins rejects negative amount', () => {
      rm.addCoins(5);
      expect(rm.spendCoins(-3)).toBe(false);
      expect(rm.getCoins()).toBe(5);
    });

    it('spendCoins allows exact balance spend', () => {
      rm.addCoins(7);
      expect(rm.spendCoins(7)).toBe(true);
      expect(rm.getCoins()).toBe(0);
    });

    it('emits COINS_CHANGED on addCoins', () => {
      const cb = vi.fn();
      bus.on(GameEvents.COINS_CHANGED, cb);
      rm.addCoins(5);
      expect(cb).toHaveBeenCalledWith(5);
    });

    it('emits COINS_CHANGED on spendCoins', () => {
      rm.addCoins(10);
      const cb = vi.fn();
      bus.on(GameEvents.COINS_CHANGED, cb);
      rm.spendCoins(3);
      expect(cb).toHaveBeenCalledWith(7);
    });
  });

  // -----------------------------------------------------------------------
  // Nets: use / add, can't use when 0
  // -----------------------------------------------------------------------
  describe('nets', () => {
    it('starts with 10 nets', () => {
      expect(rm.getNets()).toBe(10);
    });

    it('useNet decreases count and returns true', () => {
      expect(rm.useNet()).toBe(true);
      expect(rm.getNets()).toBe(9);
    });

    it('addNets increases count', () => {
      rm.addNets(5);
      expect(rm.getNets()).toBe(15);
    });

    it('addNets ignores zero', () => {
      rm.addNets(0);
      expect(rm.getNets()).toBe(10);
    });

    it('addNets ignores negative', () => {
      rm.addNets(-3);
      expect(rm.getNets()).toBe(10);
    });

    it('useNet returns false when nets are 0', () => {
      // Use all 10 nets
      for (let i = 0; i < 10; i++) {
        rm.useNet();
      }
      expect(rm.getNets()).toBe(0);
      expect(rm.useNet()).toBe(false);
      expect(rm.getNets()).toBe(0);
    });

    it('emits NETS_CHANGED on useNet', () => {
      const cb = vi.fn();
      bus.on(GameEvents.NETS_CHANGED, cb);
      rm.useNet();
      expect(cb).toHaveBeenCalledWith(9);
    });

    it('emits NETS_CHANGED on addNets', () => {
      const cb = vi.fn();
      bus.on(GameEvents.NETS_CHANGED, cb);
      rm.addNets(3);
      expect(cb).toHaveBeenCalledWith(13);
    });
  });

  // -----------------------------------------------------------------------
  // Safety net trigger (nets=0, coins<4)
  // -----------------------------------------------------------------------
  describe('needsSafetyNet', () => {
    it('returns true when nets=0 and coins<4', () => {
      for (let i = 0; i < 10; i++) rm.useNet();
      rm.addCoins(3);
      expect(rm.needsSafetyNet()).toBe(true);
    });

    it('returns false when nets>0', () => {
      expect(rm.needsSafetyNet()).toBe(false);
    });

    it('returns false when coins>=4 even if nets=0', () => {
      for (let i = 0; i < 10; i++) rm.useNet();
      rm.addCoins(4);
      expect(rm.needsSafetyNet()).toBe(false);
    });

    it('returns true when nets=0 and coins=0', () => {
      for (let i = 0; i < 10; i++) rm.useNet();
      expect(rm.needsSafetyNet()).toBe(true);
    });
  });

  // -----------------------------------------------------------------------
  // Climbing tool collection 0->4
  // -----------------------------------------------------------------------
  describe('climbing tools', () => {
    it('starts with 0 of each tool type', () => {
      const tools = rm.getClimbingTools();
      expect(tools.iceAxes).toBe(0);
      expect(tools.springboardParts).toBe(0);
      expect(tools.ladders).toBe(0);
    });

    it('addClimbingTool increments the correct type', () => {
      rm.addClimbingTool('iceAxes');
      expect(rm.getClimbingTools().iceAxes).toBe(1);
      expect(rm.getClimbingTools().springboardParts).toBe(0);
    });

    it('can collect tools from 0 to 4', () => {
      for (let i = 0; i < 4; i++) {
        expect(rm.addClimbingTool('ladders')).toBe(true);
      }
      expect(rm.getClimbingTools().ladders).toBe(4);
    });

    it('cannot exceed 4 tools of one type', () => {
      for (let i = 0; i < 4; i++) rm.addClimbingTool('iceAxes');
      expect(rm.addClimbingTool('iceAxes')).toBe(false);
      expect(rm.getClimbingTools().iceAxes).toBe(4);
    });

    it('hasEnoughTools returns true at 4', () => {
      for (let i = 0; i < 4; i++) rm.addClimbingTool('springboardParts');
      expect(rm.hasEnoughTools('springboardParts')).toBe(true);
    });

    it('hasEnoughTools returns false below 4', () => {
      rm.addClimbingTool('ladders');
      rm.addClimbingTool('ladders');
      expect(rm.hasEnoughTools('ladders')).toBe(false);
    });

    it('getClimbingTools returns a copy (not a reference)', () => {
      rm.addClimbingTool('iceAxes');
      const tools = rm.getClimbingTools();
      tools.iceAxes = 999;
      expect(rm.getClimbingTools().iceAxes).toBe(1);
    });
  });

  // -----------------------------------------------------------------------
  // Snowball piles: carry, place, activate
  // -----------------------------------------------------------------------
  describe('snowball piles', () => {
    beforeEach(() => {
      rm.setLevelTargetNumber(5);
      rm.setSnowballPiles([
        { id: 'pile-1', targetNumber: 5, currentSnowballs: 3, initialSnowballs: 3, activated: false, hintRevealed: false, position: { x: 10, y: 20 } },
        { id: 'pile-2', targetNumber: 5, currentSnowballs: 8, initialSnowballs: 8, activated: false, hintRevealed: false, position: { x: 30, y: 40 } },
      ]);
    });

    it('setSnowballPiles stores the piles', () => {
      expect(rm.getSnowballPiles()).toHaveLength(2);
    });

    it('getSnowballPiles returns a copy', () => {
      const piles = rm.getSnowballPiles();
      piles.length = 0;
      expect(rm.getSnowballPiles()).toHaveLength(2);
    });

    // --- Pick up / Place ---
    it('pickUpSnowball transfers from pile to carried', () => {
      expect(rm.pickUpSnowball('pile-1')).toBe(true);
      expect(rm.getCarriedSnowballs()).toBe(1);
      const pile = rm.getSnowballPiles().find(p => p.id === 'pile-1');
      expect(pile?.currentSnowballs).toBe(2);
    });

    it('pickUpSnowball fails on empty pile', () => {
      rm.setSnowballPiles([
        { id: 'pile-empty', targetNumber: 5, currentSnowballs: 0, initialSnowballs: 0, activated: false, hintRevealed: false, position: { x: 0, y: 0 } },
      ]);
      expect(rm.pickUpSnowball('pile-empty')).toBe(false);
      expect(rm.getCarriedSnowballs()).toBe(0);
    });

    it('pickUpSnowball fails on activated pile', () => {
      rm.setSnowballPiles([
        { id: 'pile-done', targetNumber: 5, currentSnowballs: 5, initialSnowballs: 5, activated: true, hintRevealed: false, position: { x: 0, y: 0 } },
      ]);
      expect(rm.pickUpSnowball('pile-done')).toBe(false);
    });

    it('pickUpSnowball fails on nonexistent pile', () => {
      expect(rm.pickUpSnowball('nope')).toBe(false);
    });

    it('placeSnowball transfers from carried to pile', () => {
      rm.setCarriedSnowballs(3);
      expect(rm.placeSnowball('pile-1')).toBe(true);
      expect(rm.getCarriedSnowballs()).toBe(2);
      const pile = rm.getSnowballPiles().find(p => p.id === 'pile-1');
      expect(pile?.currentSnowballs).toBe(4);
    });

    it('placeSnowball fails when carrying none', () => {
      expect(rm.placeSnowball('pile-1')).toBe(false);
    });

    it('placeSnowball fails on activated pile', () => {
      rm.setCarriedSnowballs(1);
      rm.setSnowballPiles([
        { id: 'pile-done', targetNumber: 5, currentSnowballs: 5, initialSnowballs: 5, activated: true, hintRevealed: false, position: { x: 0, y: 0 } },
      ]);
      expect(rm.placeSnowball('pile-done')).toBe(false);
    });

    // --- Activate ---
    it('activatePile succeeds when currentSnowballs matches target', () => {
      // pile-2 has 8 snowballs, target is 5 — take 3 out first
      rm.pickUpSnowball('pile-2'); // 7
      rm.pickUpSnowball('pile-2'); // 6
      rm.pickUpSnowball('pile-2'); // 5
      expect(rm.activatePile('pile-2')).toBe('success');
      const pile = rm.getSnowballPiles().find(p => p.id === 'pile-2');
      expect(pile?.activated).toBe(true);
    });

    it('activatePile returns wrong_low when too few', () => {
      expect(rm.activatePile('pile-1')).toBe('wrong_low'); // has 3, target 5
    });

    it('activatePile returns wrong_high when too many', () => {
      expect(rm.activatePile('pile-2')).toBe('wrong_high'); // has 8, target 5
    });

    it('activatePile returns already_activated on collected pile', () => {
      // Set pile to exactly target and activate
      rm.setSnowballPiles([
        { id: 'pile-x', targetNumber: 5, currentSnowballs: 5, initialSnowballs: 5, activated: false, hintRevealed: false, position: { x: 0, y: 0 } },
      ]);
      rm.setLevelTargetNumber(5);
      rm.activatePile('pile-x');
      expect(rm.activatePile('pile-x')).toBe('already_activated');
    });

    // --- Hint ---
    it('revealHint marks all piles as hintRevealed', () => {
      rm.revealHint();
      const piles = rm.getSnowballPiles();
      expect(piles.every(p => p.hintRevealed)).toBe(true);
    });

    // --- Level target ---
    it('setLevelTargetNumber / getLevelTargetNumber', () => {
      rm.setLevelTargetNumber(12);
      expect(rm.getLevelTargetNumber()).toBe(12);
    });

    // --- Carried snowballs ---
    it('setCarriedSnowballs / getCarriedSnowballs', () => {
      rm.setCarriedSnowballs(7);
      expect(rm.getCarriedSnowballs()).toBe(7);
    });

    it('setCarriedSnowballs clamps to 0', () => {
      rm.setCarriedSnowballs(-5);
      expect(rm.getCarriedSnowballs()).toBe(0);
    });

    // --- Reset ---
    it('resetForNewAscent resets carried snowballs and piles', () => {
      rm.setCarriedSnowballs(10);
      rm.setLevelTargetNumber(7);
      rm.resetForNewAscent();
      expect(rm.getCarriedSnowballs()).toBe(0);
      expect(rm.getLevelTargetNumber()).toBe(0);
      expect(rm.getSnowballPiles()).toHaveLength(0);
    });
  });

  // -----------------------------------------------------------------------
  // CoinSet validation and change calculation
  // -----------------------------------------------------------------------
  describe('CoinSet validation', () => {
    it('coinSetToValue calculates correct total in cents', () => {
      const coins: CoinSet = { pennies: 3, nickels: 2, dimes: 1, quarters: 1, dollars: 1 };
      // 3 + 10 + 10 + 25 + 100 = 148
      expect(ResourceManager.coinSetToValue(coins)).toBe(148);
    });

    it('coinSetToValue returns 0 for all-zero set', () => {
      const coins: CoinSet = { pennies: 0, nickels: 0, dimes: 0, quarters: 0, dollars: 0 };
      expect(ResourceManager.coinSetToValue(coins)).toBe(0);
    });

    it('validateCoinSet returns valid=true and correct change when overpaying', () => {
      const coins: CoinSet = { pennies: 0, nickels: 0, dimes: 0, quarters: 4, dollars: 0 };
      // 100 cents total, target 75
      const result = rm.validateCoinSet(coins, 75);
      expect(result.valid).toBe(true);
      expect(result.changeDue).toBe(25);
    });

    it('validateCoinSet returns valid=true and 0 change for exact payment', () => {
      const coins: CoinSet = { pennies: 0, nickels: 0, dimes: 0, quarters: 2, dollars: 0 };
      const result = rm.validateCoinSet(coins, 50);
      expect(result.valid).toBe(true);
      expect(result.changeDue).toBe(0);
    });

    it('validateCoinSet returns valid=false when underpaying', () => {
      const coins: CoinSet = { pennies: 1, nickels: 0, dimes: 0, quarters: 0, dollars: 0 };
      const result = rm.validateCoinSet(coins, 50);
      expect(result.valid).toBe(false);
      expect(result.changeDue).toBe(0);
    });
  });

  // -----------------------------------------------------------------------
  // resetForNewAscent resets correct fields, coins carry over
  // -----------------------------------------------------------------------
  describe('resetForNewAscent', () => {
    it('resets nets to 10', () => {
      for (let i = 0; i < 5; i++) rm.useNet();
      rm.resetForNewAscent();
      expect(rm.getNets()).toBe(10);
    });

    it('resets climbing tools to 0', () => {
      rm.addClimbingTool('iceAxes');
      rm.addClimbingTool('ladders');
      rm.resetForNewAscent();
      const tools = rm.getClimbingTools();
      expect(tools.iceAxes).toBe(0);
      expect(tools.springboardParts).toBe(0);
      expect(tools.ladders).toBe(0);
    });

    it('clears snowball piles', () => {
      rm.setSnowballPiles([
        { id: 'p', targetNumber: 1, currentSnowballs: 3, initialSnowballs: 3, activated: false, hintRevealed: false, position: { x: 0, y: 0 } },
      ]);
      rm.resetForNewAscent();
      expect(rm.getSnowballPiles()).toHaveLength(0);
    });

    it('coins carry over between ascents', () => {
      rm.addCoins(25);
      rm.resetForNewAscent();
      expect(rm.getCoins()).toBe(25);
    });
  });

  // -----------------------------------------------------------------------
  // Serialization round-trip
  // -----------------------------------------------------------------------
  describe('serialization', () => {
    it('round-trips all state correctly', () => {
      rm.addCoins(42);
      for (let i = 0; i < 3; i++) rm.useNet();
      rm.addClimbingTool('iceAxes');
      rm.addClimbingTool('iceAxes');
      rm.addClimbingTool('ladders');
      rm.setCarriedSnowballs(4);
      rm.setLevelTargetNumber(7);
      rm.setSnowballPiles([
        { id: 's1', targetNumber: 7, currentSnowballs: 3, initialSnowballs: 5, activated: false, hintRevealed: true, position: { x: 1, y: 2 } },
      ]);

      const data = rm.serialize();
      const rm2 = new ResourceManager(bus);
      rm2.deserialize(data);

      expect(rm2.getCoins()).toBe(42);
      expect(rm2.getNets()).toBe(7);
      expect(rm2.getClimbingTools().iceAxes).toBe(2);
      expect(rm2.getClimbingTools().ladders).toBe(1);
      expect(rm2.getClimbingTools().springboardParts).toBe(0);
      expect(rm2.getSnowballPiles()).toHaveLength(1);
      expect(rm2.getSnowballPiles()[0].hintRevealed).toBe(true);
      expect(rm2.getCarriedSnowballs()).toBe(4);
      expect(rm2.getLevelTargetNumber()).toBe(7);
    });

    it('deserialize handles missing data gracefully', () => {
      rm.deserialize({});
      expect(rm.getCoins()).toBe(0);
      expect(rm.getNets()).toBe(10);
      expect(rm.getClimbingTools().iceAxes).toBe(0);
      expect(rm.getSnowballPiles()).toHaveLength(0);
    });
  });
});
