/**
 * Shop item catalog for Treasure Peak.
 *
 * All prices are in cents (pennies). The base price is multiplied by the
 * rank's shopPriceMultiplier at purchase time.
 */

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  /** Base price in cents before rank multiplier */
  basePriceCents: number;
  /** How many uses the player gets per purchase */
  usesPerPurchase: number;
  /** Maximum number of this item the player can hold at once (0 = unlimited) */
  maxInventory: number;
  /** Icon key for the UI */
  icon: string;
}

export const SHOP_ITEMS: readonly ShopItem[] = [
  {
    id: 'nets',
    name: 'Nets',
    description:
      'Catch snowbullies before they steal your treasures! Each net catches one bully.',
    basePriceCents: 50,
    usesPerPurchase: 5,
    maxInventory: 15,
    icon: 'net',
  },
  {
    id: 'climbing_tool',
    name: 'Climbing Tool',
    description:
      'Reach a secret shortcut on the mountain to skip one level section.',
    basePriceCents: 120,
    usesPerPurchase: 1,
    maxInventory: 3,
    icon: 'pickaxe',
  },
  {
    id: 'snowball_bag',
    name: 'Snowball Bag',
    description:
      'A bag of pre-made snowballs. Use them to defend against enemies without finding a pile first.',
    basePriceCents: 60,
    usesPerPurchase: 5,
    maxInventory: 20,
    icon: 'snowball_bag',
  },
  {
    id: 'hint_scroll',
    name: 'Hint Scroll',
    description:
      'Reveals a helpful hint for the current math problem. Great for tricky questions!',
    basePriceCents: 80,
    usesPerPurchase: 1,
    maxInventory: 10,
    icon: 'scroll',
  },
] as const;

/**
 * Calculate the final price of a shop item for a given rank multiplier.
 * Result is rounded to the nearest cent.
 */
export function getPrice(item: ShopItem, shopPriceMultiplier: number): number {
  return Math.round(item.basePriceCents * shopPriceMultiplier);
}

/** Look up a shop item by id. */
export function getShopItem(id: string): ShopItem | undefined {
  return SHOP_ITEMS.find((i) => i.id === id);
}
