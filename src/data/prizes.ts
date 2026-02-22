/**
 * Toy prize catalog and combo definitions for Treasure Peak.
 *
 * Prizes are earned at the end of successful ascents. Certain pairs of
 * prizes in the player's collection produce special combo interactions.
 */

export interface Prize {
  id: string;
  name: string;
  description: string;
  /** Description shown when the player interacts with the prize in their collection */
  interactiveDescription: string;
  /** Icon / sprite key used by the UI */
  icon: string;
}

export interface PrizeCombo {
  /** Ordered pair of prize ids */
  prizeIds: [string, string];
  /** Name of the special interaction */
  comboName: string;
  /** What happens when the combo triggers */
  description: string;
}

export const PRIZES: readonly Prize[] = [
  {
    id: 'flute',
    name: 'Enchanted Flute',
    description: 'A delicate wooden flute carved by mountain elves.',
    interactiveDescription:
      'You play a gentle melody. Snowflakes dance to the tune!',
    icon: 'flute',
  },
  {
    id: 'toyTrain',
    name: 'Toy Train',
    description: 'A tiny locomotive with painted red wheels.',
    interactiveDescription:
      'The train chugs around in a circle, tooting its whistle!',
    icon: 'train',
  },
  {
    id: 'spinningTop',
    name: 'Spinning Top',
    description: 'A brightly striped top that spins for ages.',
    interactiveDescription:
      'You give it a spin and it whirls with a satisfying hum!',
    icon: 'top',
  },
  {
    id: 'jackInTheBox',
    name: 'Jack-in-the-Box',
    description: 'A colorful box with a crank on the side.',
    interactiveDescription:
      'You turn the crank... POP! A cheerful jester springs out!',
    icon: 'jack_box',
  },
  {
    id: 'musicBox',
    name: 'Music Box',
    description: 'A carved wooden box that plays a twinkling tune.',
    interactiveDescription:
      'You open the lid and a tiny ballerina twirls to a lullaby.',
    icon: 'music_box',
  },
  {
    id: 'snowGlobe',
    name: 'Snow Globe',
    description: 'A glass globe with a miniature mountain inside.',
    interactiveDescription:
      'You shake it and glittering snow swirls around the tiny peak!',
    icon: 'snow_globe',
  },
  {
    id: 'teddyBear',
    name: 'Teddy Bear',
    description: 'A soft brown bear with a knitted scarf.',
    interactiveDescription:
      'You give teddy a squeeze. He feels warm and cuddly!',
    icon: 'teddy',
  },
  {
    id: 'windUpRobot',
    name: 'Wind-Up Robot',
    description: 'A shiny tin robot with a key on its back.',
    interactiveDescription:
      'You wind it up and it marches forward, blinking its eyes!',
    icon: 'robot',
  },
  {
    id: 'kaleidoscope',
    name: 'Kaleidoscope',
    description: 'A tube filled with colorful glass pieces.',
    interactiveDescription:
      'You peek through and see beautiful shifting patterns of color!',
    icon: 'kaleidoscope',
  },
  {
    id: 'yoyo',
    name: 'Yo-Yo',
    description: 'A sparkly blue yo-yo with a long string.',
    interactiveDescription:
      'You flick it down and it rolls right back up. Nice trick!',
    icon: 'yoyo',
  },
  {
    id: 'rubberDuck',
    name: 'Rubber Duck',
    description: 'A cheerful yellow duck that squeaks.',
    interactiveDescription: 'SQUEAK! The duck bobs happily in your hands!',
    icon: 'duck',
  },
  {
    id: 'toyDrum',
    name: 'Toy Drum',
    description: 'A small drum with two wooden sticks.',
    interactiveDescription:
      'You tap out a rhythm. Boom-ba-da-boom! The mountain echoes!',
    icon: 'drum',
  },
  {
    id: 'paperAirplane',
    name: 'Paper Airplane',
    description: 'A perfectly folded paper plane.',
    interactiveDescription:
      'You throw it and it soars in a graceful loop before landing!',
    icon: 'airplane',
  },
  {
    id: 'toySailboat',
    name: 'Toy Sailboat',
    description: 'A wooden boat with a tiny white sail.',
    interactiveDescription:
      'You set it on a puddle and it glides across like a real ship!',
    icon: 'sailboat',
  },
  {
    id: 'magnetSet',
    name: 'Magnet Set',
    description: 'A pair of horseshoe magnets that stick to everything.',
    interactiveDescription:
      'You bring them together -- CLICK! They snap and hold tight!',
    icon: 'magnet',
  },
] as const;

export const PRIZE_COMBOS: readonly PrizeCombo[] = [
  {
    prizeIds: ['flute', 'musicBox'],
    comboName: 'Mountain Orchestra',
    description:
      'The flute and music box play together in perfect harmony, creating a magical duet that echoes across the peaks!',
  },
  {
    prizeIds: ['toyTrain', 'windUpRobot'],
    comboName: 'Mechanical Parade',
    description:
      'The robot hops aboard the train and they parade around in circles, waving to an invisible crowd!',
  },
  {
    prizeIds: ['snowGlobe', 'rubberDuck'],
    comboName: 'Snow Pond',
    description:
      'The duck dives into the snow globe and paddles through the swirling snowflakes!',
  },
  {
    prizeIds: ['toyDrum', 'jackInTheBox'],
    comboName: 'Surprise Rhythm',
    description:
      'Every drumbeat makes the jack-in-the-box pop! Boom -- POP! Boom -- POP!',
  },
  {
    prizeIds: ['paperAirplane', 'magnetSet'],
    comboName: 'Guided Flight',
    description:
      'The magnets steer the paper airplane through the air like a remote control!',
  },
  {
    prizeIds: ['kaleidoscope', 'spinningTop'],
    comboName: 'Color Spin',
    description:
      'Looking at the spinning top through the kaleidoscope creates an explosion of swirling rainbow patterns!',
  },
  {
    prizeIds: ['teddyBear', 'toySailboat'],
    comboName: 'Captain Bear',
    description:
      'Teddy climbs aboard the sailboat and sets off on a grand adventure across the puddle sea!',
  },
  {
    prizeIds: ['yoyo', 'magnetSet'],
    comboName: 'Magnetic Tricks',
    description:
      'The magnets make the yo-yo do impossible tricks, looping and hovering in mid-air!',
  },
  {
    prizeIds: ['flute', 'rubberDuck'],
    comboName: 'Duck Dance',
    description:
      'The duck bobs and wiggles to the flute melody, doing a silly little dance!',
  },
  {
    prizeIds: ['windUpRobot', 'toyDrum'],
    comboName: 'Robot Drummer',
    description:
      'The robot picks up the drumsticks and plays an incredible drum solo!',
  },
] as const;

/** Look up a prize by id. */
export function getPrize(id: string): Prize | undefined {
  return PRIZES.find((p) => p.id === id);
}

/**
 * Find all combos that involve a given prize id.
 * Useful when a player earns a new prize to check if they unlocked a combo.
 */
export function findCombosForPrize(prizeId: string): PrizeCombo[] {
  return PRIZE_COMBOS.filter((c) => c.prizeIds.includes(prizeId));
}

/**
 * Check whether the player's collection (a Set of prize ids) contains any
 * new combos that are not yet in `unlockedComboNames`.
 */
export function evaluateCombos(
  ownedPrizeIds: Set<string>,
  unlockedComboNames: Set<string>,
): PrizeCombo[] {
  const newly: PrizeCombo[] = [];
  for (const combo of PRIZE_COMBOS) {
    if (unlockedComboNames.has(combo.comboName)) continue;
    if (combo.prizeIds.every((id) => ownedPrizeIds.has(id))) {
      newly.push(combo);
    }
  }
  return newly;
}
