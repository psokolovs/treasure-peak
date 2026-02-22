# Treasure Peak

An educational math adventure game for kids ages 6-10, built with React, TypeScript, and Phaser 3. Inspired by the classic *Treasure MathStorm!* by The Learning Company.

Players climb a frozen mountain, solve math problems, collect treasures, and gradually restore spring to the peak — all while dodging snowbullies, outsmarting mischief elves, and navigating a castle maze guarded by the Master of Mischief.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## How to Play

### Controls
| Action | Keys |
|--------|------|
| Move | Arrow keys or WASD |
| Jump | Space or Up/W |
| Speed Skate | Hold Shift + direction |
| Throw Net | F |
| Interact | E |
| Pause | Escape |

### Gameplay Loop
1. **Start** at the Clubhouse — your home base on the mountain
2. **Climb** through 3 side-scrolling mountain levels
3. **Catch elves** by throwing nets — they trigger math problems
4. **Solve problems** to earn coins and treasures
5. **Enter challenge rooms** (Time Igloo, Gold Room, Crystal Cave) to earn climbing tools
6. **Visit the shop** to buy supplies using exact change
7. **Find snowball piles** — discover and collect hidden treasures
8. **Face the Yeti** at the mountain gate — solve a number pattern to pass
9. **Navigate the Castle Maze** — climb ladders to the top while avoiding the villain
10. **Deposit treasures** to increase your Star Rank and thaw the mountain
11. **Parachute down** and claim a toy prize
12. **Repeat!** Each ascent gets progressively harder as your rank increases

### Star Ranks
| Rank | Title | Treasures Required |
|------|-------|--------------------|
| 1 | Beginner | 0 |
| 2 | Explorer | 15 |
| 3 | Adventurer | 40 |
| 4 | Mountaineer | 80 |
| 5 | Trailblazer | 140 |
| 6 | Summit Seeker | 225 |
| 7 | Champion | 350 |

### Mountain Thaw
As you deposit treasures, the frozen mountain gradually thaws:
- **75 treasures**: First flowers appear
- **150 treasures**: Streams begin to flow
- **225 treasures**: Trees turn green
- **300 treasures**: Animals return
- **375 treasures**: Waterfalls flow
- **450 treasures**: Full spring — the mountain is restored!

### Math Skills Covered
Counting, addition, subtraction, skip counting, telling time, money (making change), place value, balance/weight, multiplication, division, fractions, and word problems — 76 problem templates spanning difficulty levels appropriate for ages 6-10.

### Parent Dashboard
Access the Parent Dashboard from the main menu (PIN-protected) to:
- View per-skill accuracy breakdowns
- Adjust difficulty settings
- Toggle specific math content on/off
- Set time limits

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| [React 19](https://react.dev) | UI shell, overlays, menus |
| [TypeScript 5.7](https://www.typescriptlang.org) | Type safety throughout |
| [Phaser 3.87](https://phaser.io) | Game engine (rendering, physics, input) |
| [Zustand 5](https://zustand.docs.pmnd.rs) | State management (4-slice pattern) |
| [Tailwind CSS 3.4](https://tailwindcss.com) | UI styling |
| [Howler.js](https://howlerjs.com) | Audio playback |
| [idb](https://github.com/nicedoc/idb) | IndexedDB wrapper for save data |
| [Vite 6](https://vitejs.dev) | Build tool + dev server |
| [Vitest 3](https://vitest.dev) | Unit testing |

## Project Structure

```
treasure-peak/
├── src/
│   ├── main.tsx              # Entry point
│   ├── App.tsx               # React shell + Phaser lifecycle
│   ├── index.css             # Tailwind + global styles
│   ├── game/
│   │   ├── config.ts         # Phaser game configuration
│   │   ├── scenes/           # 13 Phaser scenes
│   │   ├── entities/         # 7 game entity classes
│   │   └── systems/          # 12 game systems
│   ├── store/                # Zustand store (4 slices)
│   ├── data/                 # Static game data + 76 problem templates
│   ├── ui/                   # React components (menus, overlays)
│   └── __tests__/            # 275 unit tests
├── CLAUDE.md                 # Project context for Claude Code
├── agents.md                 # System architecture documentation
├── treasure-peak-game-spec-v2.md  # Full game design spec
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

## Scripts

```bash
npm run dev          # Start development server
npm run build        # TypeScript check + production build
npm run preview      # Preview production build locally
npm test             # Run all 275 unit tests
npm run test:watch   # Run tests in watch mode
npm run test:coverage # Run tests with coverage report
```

## Architecture Overview

The game uses a **React shell wrapping a Phaser 3 canvas**:

- **React** handles the UI layer: main menu, settings, parent dashboard, and the math problem overlay
- **Phaser 3** handles all gameplay: side-scrolling exploration, physics, entity management, and scene transitions
- **EventBus** (singleton pub/sub) bridges React and Phaser — for example, catching an elf in Phaser emits a `ShowProblem` event that React's `ProblemOverlay` component listens for
- **Zustand** provides centralized state with 4 slices (resources, progression, session, profile), using selector-based subscriptions to minimize re-renders
- **12 game systems** handle core logic (resource management, progression, save/load, problem generation, etc.) as plain TypeScript classes decoupled from Phaser

All graphics are **placeholder rectangles and shapes** generated programmatically in `BootScene` — no external image assets are required to run the game.

For detailed architecture documentation, see [agents.md](./agents.md).

## Development

### Adding a New Math Problem Template

1. Create or edit a file in `src/data/problems/` (e.g., `geometry.ts`)
2. Define a `ProblemTemplate` with a `contract` (metadata) and `generate(rank)` function
3. Export and add it to the templates array in the file
4. Import and add the array to `ALL_TEMPLATES` in `src/data/problems/index.ts`
5. Add visual rendering support in `src/ui/ProblemOverlay.tsx` if the template uses `visualData`

### Adding a New Scene

1. Create a new scene class extending `BaseScene` in `src/game/scenes/`
2. Import and add it to the `scene` array in `src/game/config.ts`
3. Use `this.scene.start('YourSceneName', data)` from other scenes to navigate

### Testing

All core systems can be tested without Phaser by direct instantiation:

```typescript
import { ResourceManager } from '@/game/systems/ResourceManager';
import { EventBus } from '@/game/systems/EventBus';

const bus = EventBus.getInstance();
const rm = new ResourceManager(bus);
rm.addCoins(100);
expect(rm.getCoins()).toBe(100);
```

## Design Document

The complete game design specification (1129 lines) is available at [`treasure-peak-game-spec-v2.md`](./treasure-peak-game-spec-v2.md), covering:
- Full gameplay mechanics and loop design
- All math content specifications
- Difficulty scaling formulas
- UI/UX guidelines
- Accessibility requirements
- Save system design
- Testing requirements

## License

Private project. All rights reserved.
