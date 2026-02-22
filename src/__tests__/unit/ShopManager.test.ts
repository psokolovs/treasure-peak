import { describe, it, expect, beforeEach } from 'vitest';
import { ShopManager } from '../../game/systems/ShopManager';
import type { CoinSet } from '../../game/systems/ResourceManager';

describe('ShopManager', () => {
  let shop: ShopManager;

  beforeEach(() => {
    shop = new ShopManager();
  });

  // -----------------------------------------------------------------------
  // getItems returns items with rank-scaled prices
  // -----------------------------------------------------------------------
  describe('getItems', () => {
    it('returns all 4 shop items', () => {
      const items = shop.getItems();
      expect(items).toHaveLength(4);
    });

    it('each item has an id, name, description, and priceCents', () => {
      const items = shop.getItems();
      for (const item of items) {
        expect(item.id).toBeTruthy();
        expect(item.name).toBeTruthy();
        expect(item.description).toBeTruthy();
        expect(typeof item.priceCents).toBe('number');
        expect(item.priceCents).toBeGreaterThan(0);
      }
    });

    it('returns base prices at rank 1 (multiplier = 1)', () => {
      shop.setRank(1);
      const items = shop.getItems();
      const nets = items.find((i) => i.id === 'nets')!;
      expect(nets.priceCents).toBe(15); // basePriceCents * 1
    });

    it('prices increase at higher ranks', () => {
      shop.setRank(1);
      const pricesRank1 = shop.getItems().map((i) => i.priceCents);

      shop.setRank(4);
      const pricesRank4 = shop.getItems().map((i) => i.priceCents);

      for (let i = 0; i < pricesRank1.length; i++) {
        expect(pricesRank4[i]).toBeGreaterThan(pricesRank1[i]);
      }
    });
  });

  // -----------------------------------------------------------------------
  // Price multiplier scales correctly by rank
  // -----------------------------------------------------------------------
  describe('price multiplier scaling', () => {
    // multipliers = [1, 1, 1.5, 2, 2.5, 3, 3]
    // For ranks:     1  2  3    4  5    6  7

    const netsBasePrice = 15;

    it('rank 1: multiplier 1', () => {
      shop.setRank(1);
      expect(shop.getItemPrice('nets')).toBe(Math.round(netsBasePrice * 1));
    });

    it('rank 2: multiplier 1', () => {
      shop.setRank(2);
      expect(shop.getItemPrice('nets')).toBe(Math.round(netsBasePrice * 1));
    });

    it('rank 3: multiplier 1.5', () => {
      shop.setRank(3);
      expect(shop.getItemPrice('nets')).toBe(Math.round(netsBasePrice * 1.5));
    });

    it('rank 4: multiplier 2', () => {
      shop.setRank(4);
      expect(shop.getItemPrice('nets')).toBe(Math.round(netsBasePrice * 2));
    });

    it('rank 5: multiplier 2.5', () => {
      shop.setRank(5);
      expect(shop.getItemPrice('nets')).toBe(Math.round(netsBasePrice * 2.5));
    });

    it('rank 6: multiplier 3', () => {
      shop.setRank(6);
      expect(shop.getItemPrice('nets')).toBe(Math.round(netsBasePrice * 3));
    });

    it('rank 7: multiplier 3', () => {
      shop.setRank(7);
      expect(shop.getItemPrice('nets')).toBe(Math.round(netsBasePrice * 3));
    });

    it('getItemPrice returns 0 for unknown item', () => {
      expect(shop.getItemPrice('nonexistent')).toBe(0);
    });
  });

  // -----------------------------------------------------------------------
  // validatePurchase: underpayment rejected, exact pay works, overpay returns change
  // -----------------------------------------------------------------------
  describe('validatePurchase', () => {
    beforeEach(() => {
      shop.setRank(1); // multiplier = 1, nets = 15 cents
    });

    it('rejects underpayment', () => {
      const coins: CoinSet = { pennies: 5, nickels: 0, dimes: 0, quarters: 0, dollars: 0 };
      const result = shop.validatePurchase('nets', coins);
      expect(result.valid).toBe(false);
      expect(result.changeDue).toBe(0);
      expect(result.priceCents).toBe(15);
    });

    it('accepts exact payment with no change', () => {
      const coins: CoinSet = { pennies: 0, nickels: 3, dimes: 0, quarters: 0, dollars: 0 };
      // 3 nickels = 15 cents
      const result = shop.validatePurchase('nets', coins);
      expect(result.valid).toBe(true);
      expect(result.changeDue).toBe(0);
      expect(result.priceCents).toBe(15);
    });

    it('accepts overpayment and returns correct change', () => {
      const coins: CoinSet = { pennies: 0, nickels: 0, dimes: 0, quarters: 1, dollars: 0 };
      // 1 quarter = 25 cents, price = 15 cents, change = 10
      const result = shop.validatePurchase('nets', coins);
      expect(result.valid).toBe(true);
      expect(result.changeDue).toBe(10);
    });

    it('returns invalid for unknown item ID', () => {
      const coins: CoinSet = { pennies: 0, nickels: 0, dimes: 0, quarters: 0, dollars: 1 };
      const result = shop.validatePurchase('does-not-exist', coins);
      expect(result.valid).toBe(false);
      expect(result.priceCents).toBe(0);
    });

    it('validates purchase for tool at rank 4 (multiplier 2)', () => {
      shop.setRank(4);
      // tool basePriceCents = 25, * 2 = 50 cents
      const coins: CoinSet = { pennies: 0, nickels: 0, dimes: 0, quarters: 2, dollars: 0 };
      const result = shop.validatePurchase('tool', coins);
      expect(result.valid).toBe(true);
      expect(result.changeDue).toBe(0);
      expect(result.priceCents).toBe(50);
    });

    it('rejects purchase for tool at rank 4 with insufficient coins', () => {
      shop.setRank(4);
      // tool basePriceCents = 25, * 2 = 50 cents
      const coins: CoinSet = { pennies: 0, nickels: 0, dimes: 4, quarters: 0, dollars: 0 };
      // 4 dimes = 40 cents < 50
      const result = shop.validatePurchase('tool', coins);
      expect(result.valid).toBe(false);
    });
  });

  // -----------------------------------------------------------------------
  // formatPrice handles cents and dollars
  // -----------------------------------------------------------------------
  describe('formatPrice', () => {
    it('formats prices under $1 as cents', () => {
      expect(shop.formatPrice(15)).toBe('15\u00A2');
    });

    it('formats prices under $1 correctly for single digit', () => {
      expect(shop.formatPrice(5)).toBe('5\u00A2');
    });

    it('formats exact dollar amounts', () => {
      expect(shop.formatPrice(100)).toBe('$1.00');
    });

    it('formats dollars with cents', () => {
      expect(shop.formatPrice(150)).toBe('$1.50');
    });

    it('formats larger dollar amounts', () => {
      expect(shop.formatPrice(225)).toBe('$2.25');
    });

    it('formats dollars with leading zero in cents', () => {
      expect(shop.formatPrice(105)).toBe('$1.05');
    });

    it('formats multi-dollar with no remainder', () => {
      expect(shop.formatPrice(300)).toBe('$3.00');
    });
  });

  // -----------------------------------------------------------------------
  // getItem and getAvailableDenominations
  // -----------------------------------------------------------------------
  describe('getItem', () => {
    it('returns item by ID', () => {
      const item = shop.getItem('nets');
      expect(item).toBeDefined();
      expect(item!.name).toBe('Net Pack');
    });

    it('returns undefined for unknown ID', () => {
      expect(shop.getItem('xyz')).toBeUndefined();
    });
  });

  describe('getAvailableDenominations', () => {
    it('returns 5 denomination types', () => {
      const denoms = ShopManager.getAvailableDenominations();
      expect(denoms).toHaveLength(5);
    });

    it('includes penny, nickel, dime, quarter, dollar', () => {
      const denoms = ShopManager.getAvailableDenominations();
      const names = denoms.map((d) => d.name);
      expect(names).toContain('Penny');
      expect(names).toContain('Nickel');
      expect(names).toContain('Dime');
      expect(names).toContain('Quarter');
      expect(names).toContain('Dollar');
    });

    it('has correct cent values', () => {
      const denoms = ShopManager.getAvailableDenominations();
      const penny = denoms.find((d) => d.name === 'Penny')!;
      const dollar = denoms.find((d) => d.name === 'Dollar')!;
      expect(penny.valueCents).toBe(1);
      expect(dollar.valueCents).toBe(100);
    });
  });
});
