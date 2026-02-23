# CLAUDE.md - Treasure Peak Project Context

## Project Overview

Treasure Peak is a web-based educational math adventure game for children ages 6-10, inspired by Treasure MathStorm! by The Learning Company. Players climb a mountain, solve math problems, collect treasures, and restore spring to a frozen peak.

## Tech Stack

- **Runtime**: React 19 + TypeScript 5.7 + Phaser 3.87 (game engine)
- **State**: Zustand 5 (4-slice store pattern)
- **Styling**: Tailwind CSS 3.4
- **Audio**: Howler.js 2.2 + Web Speech API (TTS)
- **Persistence**: IndexedDB via `idb` 8.0 with localStorage fallback
- **Build**: Vite 6.1
- **Test**: Vitest 3.0 with jsdom environment
- **Target**: 800x600 canvas, Phaser.Scale.FIT, pixel art rendering

## Key Commands

```bash
npm run dev          # Start dev server (Vite)
npm run build        # TypeScript check + Vite production build
npm run preview      # Preview production build
npm test             # Run all tests (vitest run)
npm run test:watch   # Watch mode
npm run test:coverage # Coverage report
```

## Project Structure

```
src/
  main.tsx                    # React entry point
  App.tsx                     # Screen router + Phaser lifecycle + EventBus bridge
  index.css                   # Tailwind directives + game container styles
  game/
    config.ts                 # Phaser GameConfig (13 scenes, 800x600, arcade physics)
    scenes/                   # 13 Phaser scenes (all extend BaseScene)
      BaseScene.ts            # Lifecycle base: auto-cleanup of subs, timers, listeners
      BootScene.ts            # Generates all placeholder textures via Graphics
      LevelScene.ts           # Main side-scrolling exploration (2400px wide)
      TimeIglooScene.ts       # Challenge room: analog clock matching
      GoldRoomScene.ts        # Challenge room: balance scale weights
      CrystalCaveScene.ts     # Challenge room: crystal counting with place value
      ShopScene.ts            # Making-change shop with coin denominations
      YetiGateScene.ts        # Number pattern puzzle + numpad
      CastleMazeScene.ts      # Vertical ladder maze with villain
      TreasureRevealScene.ts  # Treasure deposit animation
      ParachuteScene.ts       # Sky descent to clubhouse
      ClubhouseScene.ts       # Home base with progress display
      PrizeRoomScene.ts       # Interactive toy prize shelf
      PauseScene.ts           # Pause overlay
    entities/                 # 7 Phaser game objects
      Player.ts               # States: idle/walking/speedSkating/climbing/throwing
      Elf.ts                  # plain/scroll/goldenScroll types with patrol
      Snowbully.ts            # Flying enemy, 5-coin damage
      MischiefElf.ts          # Patrol + dust projectiles, 1-coin damage
      SnowballPile.ts         # undiscovered/discovered/collected states
      Yeti.ts                 # Gate NPC with nose-honk and step-aside
      MasterOfMischief.ts     # Castle maze villain (patrol AI defined, poke attack not yet wired in scene)
    systems/                  # 15 game systems (plain TS classes)
      EventBus.ts             # Singleton pub/sub (GameEvents constants)
      GameStateMachine.ts     # 6-state FSM with validated transitions
      ProblemEngine.ts        # Procedural problem generation, 50-problem dedup
      ResourceManager.ts      # Coins, nets, climbing tools, snowball piles
      ProgressionManager.ts   # Star rank (1-7), thaw milestones, treasure deposits
      SaveManager.ts          # IndexedDB + localStorage, schema versioning, checksums
      ElfSpawner.ts           # Spawn distribution: plain 40%, scroll 35%, golden 25%
      EnemyManager.ts         # Snowbullies + mischief elves scaling with rank
      RoomManager.ts          # Challenge room completions, tool awards, bonus coins
      ShopManager.ts          # 4 items, prices scale with rank multiplier
      CastleManager.ts        # Yeti pattern puzzles + guaranteed-solvable maze generation
      PrizeManager.ts         # 15 toys, 10 combos, interactive behaviors
      ProgressTracker.ts      # Per-skill accuracy, 26 achievements
      AudioManager.ts         # Web Audio detection, TTS, volume controls
      KeyboardFocusManager.ts # Keyboard focus management for accessibility
  store/                      # Zustand state (4 slices)
    gameStore.ts              # Combined store
    resourceSlice.ts          # Coins, nets, tools, snowballs, piles
    progressionSlice.ts       # Star rank, treasures, thaw state
    sessionSlice.ts           # Game state FSM, level, scene, encounters
    profileSlice.ts           # Player info, prizes, achievements, accuracy
  data/                       # Static game data
    rank-config.ts            # 7 rank definitions with thresholds and parameters
    achievements.ts           # 26 achievement definitions
    shop-items.ts             # 4 shop items with base prices
    prizes.ts                 # 15 toy prizes + 10 combo definitions
    problems/                 # Math problem templates (72 total)
      types.ts                # Interfaces + utilities (uid, randInt, pick, shuffle)
      index.ts                # Central registry, templatesForRank(), generateProblem()
      counting.ts             # 8 templates (ranks 1-2)
      addition.ts             # 6 templates (ranks 1-4)
      subtraction.ts          # 6 templates (ranks 1-4)
      skip-counting.ts        # 5 templates (ranks 2-4)
      telling-time.ts         # 7 templates (ranks 1-5)
      money.ts                # 7 templates (ranks 2-5)
      place-value.ts          # 5 templates (ranks 3-5)
      balance.ts              # 4 templates (ranks 2-5)
      multiplication.ts       # 5 templates (ranks 4-7)
      division.ts             # 4 templates (ranks 4-7)
      fractions.ts            # 5 templates (ranks 5-7)
      word-problems.ts        # 10 templates (ranks 5-7)
  ui/                         # React components (overlaid on Phaser canvas)
    MainMenu.tsx              # 3 save slots, new/load game
    Settings.tsx              # Volume sliders, accessibility options
    ProblemOverlay.tsx        # Math problem display with visual rendering + input
    ParentDashboard.tsx       # PIN-protected, skill analytics, content toggles
  __tests__/
    unit/                     # 312 unit tests across 9 files
```

## Architecture Patterns

- **React shell wraps Phaser canvas**: React handles menus, overlays, settings. Phaser handles gameplay.
- **EventBus bridge**: `EventBus.getInstance()` connects Phaser scenes to React (e.g., `ShowProblem` event triggers `ProblemOverlay`).
- **Zustand selectors**: Use `useGameStore(state => state.resources.coins)` for granular re-renders. Actions are stable references.
- **BaseScene lifecycle**: All Phaser scenes extend `BaseScene` which auto-cleans subscriptions, timers, and event listeners on `shutdown()`.
- **Path alias**: `@/*` maps to `./src/*` (configured in tsconfig.json + vite.config.ts).
- **Placeholder graphics**: All sprites are colored rectangles/circles generated in `BootScene` — no external assets needed.

## Game State Machine

6 states: `EXPLORING`, `PROBLEM_OVERLAY`, `CHALLENGE_ROOM`, `SHOP`, `PAUSED`, `CUTSCENE`
- EXPLORING can transition to any state
- PAUSED can be entered from any state; returns to previous state on unpause
- PROBLEM_OVERLAY/CHALLENGE_ROOM/SHOP/CUTSCENE can only go to EXPLORING or PAUSED

## Star Rank System

7 ranks with treasure thresholds defined in `src/data/rank-config.ts` (single source of truth): 0 (Beginner), 15 (Explorer), 45 (Adventurer), 90 (Mountaineer), 150 (Trailblazer), 250 (Summit Seeker), 375 (Champion).

## Thaw Milestones

6 visual milestones at 75/150/225/300/375/450 total treasures deposited.

## Common Pitfalls

- `ProblemEngine` must be constructed with `ALL_TEMPLATES` from `@/data/problems` — without templates it falls back to a single counting problem.
- Phaser `Scene.data` is reserved (DataManager). Use `sceneData` for custom scene init data.
- Phaser `Sprite.setState()` is reserved. Player uses `setPlayerState()` instead.
- `Rectangle.setFlipX()` doesn't exist — use `setScale(-1, 1)` for horizontal mirroring.
- Entity constructors need `scene.add.existing(this as any)` due to Phaser type constraints.
- CastleMazeScene climbing requires disabling the platform collider (`platformCollider.active = false`) so the player can pass through platforms while on ladders. The collider must stay disabled both while actively climbing AND while hovering on a ladder (not pressing up/down) — re-enabling it mid-ladder wedges the player into platforms.
- `CastleManager.generateMazeLayout()` uses `ensurePlatformAt()` to guarantee every correct-path ladder lands on a platform. Ladder X positions are constrained to stay within the standing platform's bounds so the player can always walk between consecutive ladders. A final exit ladder connects the top platform to the exit zone.
- **Do not duplicate rank thresholds.** All rank thresholds, snowball pile counts, and price multipliers live in `src/data/rank-config.ts`. Both `progressionSlice.ts` and `ProgressionManager.ts` import from there — never add local threshold arrays.
- Money multiple-choice templates: `correctAnswer` must include the `¢` suffix to match the choice labels (e.g., `"19¢"` not `"19"`), since `ProblemOverlay` compares them as strings.

## Test Conventions

- Tests live in `src/__tests__/unit/`
- Each system has its own test file (e.g., `EventBus.test.ts`)
- Tests use vitest with jsdom environment
- Systems are tested by direct instantiation (no Phaser mocking needed for pure logic)
- Run a single test file: `npx vitest run src/__tests__/unit/EventBus.test.ts`

## Game Spec

The full game design document is at `treasure-peak-game-spec-v2.md` in the project root (1129 lines).
