export interface Prize {
  id: string;
  name: string;
  description: string;
  interactiveDescription: string;
}

export interface PrizeCombo {
  prizeA: string;
  prizeB: string;
  description: string;
}

const PRIZE_CATALOG: Prize[] = [
  { id: 'flute', name: 'Flute', description: 'A shiny silver flute', interactiveDescription: 'Click to play a melody' },
  { id: 'toyTrain', name: 'Toy Train', description: 'A little red train', interactiveDescription: 'Click to chug around a track' },
  { id: 'spinningTop', name: 'Spinning Top', description: 'A colorful spinning top', interactiveDescription: 'Click to spin with physics' },
  { id: 'jackInTheBox', name: 'Jack-in-the-Box', description: 'A musical surprise box', interactiveDescription: 'Click to wind up and pop' },
  { id: 'musicBox', name: 'Music Box', description: 'A delicate music box', interactiveDescription: 'Click to play a tune' },
  { id: 'snowGlobe', name: 'Snow Globe', description: 'A magical snow globe', interactiveDescription: 'Click to shake and watch snow fall' },
  { id: 'teddyBear', name: 'Teddy Bear', description: 'A cuddly brown bear', interactiveDescription: 'Click to make it wave' },
  { id: 'windUpRobot', name: 'Wind-up Robot', description: 'A little metal robot', interactiveDescription: 'Click to walk across the shelf' },
  { id: 'kaleidoscope', name: 'Kaleidoscope', description: 'A magical viewer', interactiveDescription: 'Click to see shifting patterns' },
  { id: 'yoyo', name: 'Yo-yo', description: 'A red and blue yo-yo', interactiveDescription: 'Click to go up and down' },
  { id: 'rubberDuck', name: 'Rubber Duck', description: 'A squeaky yellow duck', interactiveDescription: 'Click to quack and bounce' },
  { id: 'toyDrum', name: 'Toy Drum', description: 'A small drum with sticks', interactiveDescription: 'Click to play a beat' },
  { id: 'paperAirplane', name: 'Paper Airplane', description: 'A perfectly folded plane', interactiveDescription: 'Click to fly across the room' },
  { id: 'toySailboat', name: 'Toy Sailboat', description: 'A little wooden sailboat', interactiveDescription: 'Click to rock on waves' },
  { id: 'magnetSet', name: 'Magnet Set', description: 'A horseshoe magnet with pieces', interactiveDescription: 'Click to see attract/repel' },
  { id: 'marbles', name: 'Marble Set', description: 'A bag of shiny marbles', interactiveDescription: 'Click to roll them around' },
  { id: 'kite', name: 'Kite', description: 'A diamond-shaped kite', interactiveDescription: 'Click to fly in the wind' },
  { id: 'telescope', name: 'Telescope', description: 'A small brass telescope', interactiveDescription: 'Click to look at stars' },
  { id: 'puppets', name: 'Finger Puppets', description: 'A set of animal puppets', interactiveDescription: 'Click to see a puppet show' },
  { id: 'harmonica', name: 'Harmonica', description: 'A pocket-sized harmonica', interactiveDescription: 'Click to play a tune' },
  { id: 'bubbles', name: 'Bubble Wand', description: 'A magic bubble wand', interactiveDescription: 'Click to blow bubbles' },
  { id: 'jumpRope', name: 'Jump Rope', description: 'A colorful jump rope', interactiveDescription: 'Click to skip and jump' },
  { id: 'xylophone', name: 'Xylophone', description: 'A rainbow xylophone', interactiveDescription: 'Click to play notes' },
  { id: 'pinwheel', name: 'Pinwheel', description: 'A sparkly pinwheel', interactiveDescription: 'Click to spin in the breeze' },
  { id: 'toyCamera', name: 'Toy Camera', description: 'A click-and-view camera', interactiveDescription: 'Click to take a picture' },
  { id: 'balancingBird', name: 'Balancing Bird', description: 'A bird that balances on your finger', interactiveDescription: 'Click to watch it balance' },
  { id: 'magicWand', name: 'Magic Wand', description: 'A sparkly wand with a star', interactiveDescription: 'Click to cast a spell' },
  { id: 'slinkly', name: 'Slinky', description: 'A rainbow spring toy', interactiveDescription: 'Click to walk down stairs' },
  { id: 'viewMaster', name: 'View-Master', description: 'A click-and-view stereoscope', interactiveDescription: 'Click to see scenes' },
  { id: 'etchASketch', name: 'Etch A Sketch', description: 'A classic drawing toy', interactiveDescription: 'Click to draw a picture' },
];

const PRIZE_COMBOS: PrizeCombo[] = [
  { prizeA: 'flute', prizeB: 'musicBox', description: 'Harmonized duet!' },
  { prizeA: 'toyTrain', prizeB: 'teddyBear', description: 'Bear rides the train!' },
  { prizeA: 'paperAirplane', prizeB: 'windUpRobot', description: 'Robot catches the airplane!' },
  { prizeA: 'toyDrum', prizeB: 'rubberDuck', description: 'Duck dances to the beat!' },
  { prizeA: 'flute', prizeB: 'harmonica', description: 'A musical duet!' },
  { prizeA: 'kite', prizeB: 'pinwheel', description: 'They spin in the wind together!' },
  { prizeA: 'telescope', prizeB: 'snowGlobe', description: 'Zoom into the snow globe!' },
  { prizeA: 'xylophone', prizeB: 'toyDrum', description: 'A percussion band!' },
  { prizeA: 'magicWand', prizeB: 'bubbles', description: 'Magic sparkle bubbles!' },
  { prizeA: 'magnetSet', prizeB: 'windUpRobot', description: 'Robot is magnetized!' },
];

export class PrizeManager {
  private claimedPrizeIds = new Set<string>();

  getAvailablePrizes(): Prize[] {
    return PRIZE_CATALOG.filter((p) => !this.claimedPrizeIds.has(p.id));
  }

  getClaimedPrizes(): Prize[] {
    return PRIZE_CATALOG.filter((p) => this.claimedPrizeIds.has(p.id));
  }

  claimRandomPrize(): Prize | null {
    const available = this.getAvailablePrizes();
    if (available.length === 0) {
      // All claimed — give a random duplicate
      return PRIZE_CATALOG[Math.floor(Math.random() * PRIZE_CATALOG.length)];
    }
    const prize = available[Math.floor(Math.random() * available.length)];
    this.claimedPrizeIds.add(prize.id);
    return prize;
  }

  getActiveCombos(): PrizeCombo[] {
    return PRIZE_COMBOS.filter(
      (c) => this.claimedPrizeIds.has(c.prizeA) && this.claimedPrizeIds.has(c.prizeB)
    );
  }

  getClaimedCount(): number {
    return this.claimedPrizeIds.size;
  }

  hasPrize(prizeId: string): boolean {
    return this.claimedPrizeIds.has(prizeId);
  }

  serialize(): string[] {
    return Array.from(this.claimedPrizeIds);
  }

  deserialize(data: string[]): void {
    this.claimedPrizeIds = new Set(data ?? []);
  }

  static getCatalog(): Prize[] {
    return [...PRIZE_CATALOG];
  }

  static getCombos(): PrizeCombo[] {
    return [...PRIZE_COMBOS];
  }
}
