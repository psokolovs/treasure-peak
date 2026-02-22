import { ResourceManager, CoinSet } from './ResourceManager';

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  basePriceCents: number;
  quantity: number;
  category: 'nets' | 'tool' | 'snowballs' | 'hint';
}

const SHOP_ITEMS: ShopItem[] = [
  { id: 'nets', name: 'Net Pack', description: '5 extra nets for catching elves', basePriceCents: 15, quantity: 5, category: 'nets' },
  { id: 'tool', name: 'Climbing Tool', description: '1 climbing tool for this level', basePriceCents: 25, quantity: 1, category: 'tool' },
  { id: 'snowballs', name: 'Snowball Bag', description: '5 extra snowballs', basePriceCents: 10, quantity: 5, category: 'snowballs' },
  { id: 'hint', name: 'Hint Scroll', description: 'Reveals one snowball pile number', basePriceCents: 20, quantity: 1, category: 'hint' },
];

export class ShopManager {
  private rank = 1;

  setRank(rank: number): void {
    this.rank = rank;
  }

  getItems(): Array<ShopItem & { priceCents: number }> {
    const multiplier = this.getPriceMultiplier();
    return SHOP_ITEMS.map((item) => ({
      ...item,
      priceCents: Math.round(item.basePriceCents * multiplier),
    }));
  }

  getItemPrice(itemId: string): number {
    const item = SHOP_ITEMS.find((i) => i.id === itemId);
    if (!item) return 0;
    return Math.round(item.basePriceCents * this.getPriceMultiplier());
  }

  getItem(itemId: string): ShopItem | undefined {
    return SHOP_ITEMS.find((i) => i.id === itemId);
  }

  validatePurchase(itemId: string, coins: CoinSet): { valid: boolean; changeDue: number; priceCents: number } {
    const priceCents = this.getItemPrice(itemId);
    if (priceCents === 0) return { valid: false, changeDue: 0, priceCents: 0 };

    const totalPaid = ResourceManager.coinSetToValue(coins);
    if (totalPaid < priceCents) {
      return { valid: false, changeDue: 0, priceCents };
    }
    return { valid: true, changeDue: totalPaid - priceCents, priceCents };
  }

  canAfford(itemId: string, playerCoins: number): boolean {
    // Convert coin count to cents (1 coin = 1 cent for affordability check)
    // In practice, the actual coin-counting UI handles making change
    const price = this.getItemPrice(itemId);
    return playerCoins >= Math.ceil(price / 5); // rough estimate
  }

  private getPriceMultiplier(): number {
    // Prices scale with rank
    const multipliers = [1, 1, 1.5, 2, 2.5, 3, 3];
    return multipliers[Math.min(this.rank - 1, 6)];
  }

  formatPrice(cents: number): string {
    if (cents >= 100) {
      const dollars = Math.floor(cents / 100);
      const remainder = cents % 100;
      return remainder > 0 ? `$${dollars}.${remainder.toString().padStart(2, '0')}` : `$${dollars}.00`;
    }
    return `${cents}¢`;
  }

  static getAvailableDenominations(): Array<{ name: string; valueCents: number; key: keyof CoinSet }> {
    return [
      { name: 'Penny', valueCents: 1, key: 'pennies' },
      { name: 'Nickel', valueCents: 5, key: 'nickels' },
      { name: 'Dime', valueCents: 10, key: 'dimes' },
      { name: 'Quarter', valueCents: 25, key: 'quarters' },
      { name: 'Dollar', valueCents: 100, key: 'dollars' },
    ];
  }
}
