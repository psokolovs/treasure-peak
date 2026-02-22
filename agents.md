# agents.md - Treasure Peak System Architecture

This document describes how all the systems, entities, scenes, and data layers interconnect to form the Treasure Peak game.

---

## 1. System Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                     React Shell                          │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────────┐ │
│  │ MainMenu │ │ Settings │ │ Problem  │ │  Parent    │ │
│  │          │ │          │ │ Overlay  │ │ Dashboard  │ │
│  └──────────┘ └──────────┘ └────▲─────┘ └────────────┘ │
│                                  │ ShowProblem event    │
│  ┌───────────────────────────────┼──────────────────┐   │
│  │              EventBus (pub/sub singleton)         │   │
│  └──────┬───────────┬───────────┼──────────┬────────┘   │
│         │           │           │          │            │
│  ┌──────▼──────┐ ┌──▼────┐ ┌───▼───┐ ┌───▼─────┐     │
│  │ GameState   │ │Progre-│ │Resour-│ │  Save   │     │
│  │ Machine     │ │ssion  │ │ce Mgr │ │ Manager │     │
│  │ (6 states)  │ │Manager│ │       │ │(IndexDB)│     │
│  └──────┬──────┘ └───┬───┘ └───┬───┘ └─────────┘     │
│         │            │         │                       │
│  ┌──────▼────────────▼─────────▼──────────────────┐   │
│  │            Phaser 3 Game Engine                  │   │
│  │                                                  │   │
│  │  Scenes: Boot → Level ──┬── ChallengeRooms      │   │
│  │                         ├── Shop                 │   │
│  │                         ├── YetiGate             │   │
│  │                         ├── CastleMaze           │   │
│  │                         ├── TreasureReveal       │   │
│  │                         ├── Parachute            │   │
│  │                         └── Clubhouse ── Prize   │   │
│  └──────────────────────────────────────────────────┘   │
│                                                         │
│  ┌──────────────────────────────────────────────────┐   │
│  │            Zustand Store (4 slices)               │   │
│  │  resources │ progression │ session │ profile      │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

---

## 2. Core Systems

### 2.1 EventBus (`game/systems/EventBus.ts`)
**Role**: Decouples all inter-system communication.
**Pattern**: Singleton pub/sub with typed event constants.

Key events:
| Event | Payload | Emitter | Listeners |
|-------|---------|---------|-----------|
| `COINS_CHANGED` | `{ coins, delta }` | ResourceManager | LevelScene HUD, ShopScene |
| `NETS_CHANGED` | `{ nets }` | ResourceManager | LevelScene HUD |
| `RANK_CHANGED` | `{ newRank, oldRank }` | ProgressionManager | ElfSpawner, EnemyManager, ShopManager |
| `THAW_MILESTONE` | `{ milestone, thawState }` | ProgressionManager | ClubhouseScene, visual effects |
| `ACHIEVEMENT_UNLOCKED` | `{ achievement }` | ProgressTracker | ClubhouseScene, notification UI |
| `ShowProblem` | `{ problem, isGoldenScroll, onAnswer }` | LevelScene | App.tsx (React ProblemOverlay) |
| `ReturnToMenu` | none | Any scene | App.tsx (destroys Phaser, shows menu) |

### 2.2 GameStateMachine (`game/systems/GameStateMachine.ts`)
**Role**: Prevents invalid game state transitions.
**States**: EXPLORING, PROBLEM_OVERLAY, CHALLENGE_ROOM, SHOP, PAUSED, CUTSCENE

Transition rules:
- EXPLORING can go to any state
- PAUSED can be entered from any state; `unpause()` returns to previous state
- All other states can only transition to EXPLORING or PAUSED
- Events can be queued during non-EXPLORING states and are flushed on return to EXPLORING

### 2.3 ResourceManager (`game/systems/ResourceManager.ts`)
**Role**: Manages all collectible resources.

Resources:
- **Coins**: Currency (carries over between ascents), used in shop
- **Nets**: Throwable items to catch elves (reset to 10 per ascent)
- **Climbing Tools**: 3 types (ice axes, springboard parts, ladders), max 4 each
- **Snowball Piles**: Per-level discoverable treasure caches

Special mechanics:
- **Safety Net Rule**: When nets = 0 AND coins < 4, spawn free coins
- **CoinSet Validation**: For making-change in the shop (validates exact/over/underpayment)
- **Ascent Reset**: Nets/tools/piles reset; coins preserved

### 2.4 ProgressionManager (`game/systems/ProgressionManager.ts`)
**Role**: Drives the entire meta-progression loop.

- Tracks `totalTreasuresDeposited` (0-450)
- Computes `starRank` (1-7) from deposit thresholds: 0/15/40/80/140/225/350
- Computes `thawState` from milestones: 75/150/225/300/375/450
- Emits `RANK_CHANGED` and `THAW_MILESTONE` events to cascade difficulty scaling

Downstream effects of rank change:
```
RANK_CHANGED → ElfSpawner (more golden scrolls at higher ranks)
             → EnemyManager (more snowbullies, mischief elves at rank 2+)
             → ShopManager (price multiplier increases)
             → RoomManager (difficulty tier increases)
             → CastleManager (more complex maze, faster villain)
```

### 2.5 ProblemEngine (`game/systems/ProblemEngine.ts`)
**Role**: Generates procedural math problems.

- Holds 76 templates across 12 math categories
- Filters templates by rank and optional skill
- 50-problem deduplication set (LRU eviction)
- Fallback counting problem if no templates match
- `generateForRoom()` maps room types to skills: timeIgloo→time, goldRoom→balance, crystalCave→count

### 2.6 SaveManager (`game/systems/SaveManager.ts`)
**Role**: Persistent storage with corruption resistance.

- Primary: IndexedDB via `idb` library
- Fallback: localStorage (if IndexedDB unavailable)
- Schema versioning with migration support
- CRC32 checksums on save data
- 3 rotating backups per slot (recoverable from corruption)
- 3 save slots total

### 2.7 Other Systems

| System | Role | Key Behaviors |
|--------|------|---------------|
| **ElfSpawner** | Populates levels with elves | 40% plain, 35% scroll, 25% golden; non-overlapping patrol paths |
| **EnemyManager** | Populates levels with enemies | Snowbullies (rank 1+), mischief elves (rank 2+), breakable bridges (rank 4+) |
| **RoomManager** | Tracks challenge room progress | Awards climbing tools for first 4 completions; 5 bonus coins per extra |
| **ShopManager** | Manages shop economy | 4 items, prices scale 1x→3x with rank; CoinSet validation for making-change |
| **CastleManager** | Generates castle content | Yeti pattern puzzles (5 types scaling with rank); maze layout with correct/fake paths |
| **PrizeManager** | Manages toy rewards | 30 prizes, 10 combos; random claiming after ascent |
| **ProgressTracker** | Analytics + achievements | Per-skill accuracy tracking; 25 achievements with multi-condition evaluation |
| **AudioManager** | Sound management | Web Audio detection; TTS via SpeechSynthesis; graceful degradation; independent volume controls |

---

## 3. Scene Flow

```
BootScene (load/generate assets)
    │
    ▼
ClubhouseScene (home base)
    │
    ├──→ PrizeRoomScene (view collected toys)
    │
    ▼
LevelScene (exploration, levels 1-3)
    │
    ├──→ ProblemOverlay (React, via EventBus)  ← catching an elf
    ├──→ TimeIglooScene / GoldRoomScene / CrystalCaveScene  ← entering a door
    ├──→ ShopScene  ← entering the shop
    ├──→ PauseScene  ← pressing Escape
    │
    ▼ (reaching the exit on level 3)
YetiGateScene (number pattern puzzle)
    │
    ▼
CastleMazeScene (climb ladders, avoid villain)
    │
    ▼
TreasureRevealScene (deposit treasures, rank up)
    │
    ▼
ParachuteScene (descend back to clubhouse)
    │
    ▼
ClubhouseScene (loop)
```

### Ascent Loop
1. Player starts at Clubhouse, enters mountain (Level 1)
2. Explores 3 side-scrolling levels, catching elves, solving problems, collecting coins/tools
3. Each level has: challenge room door, shop, net cave, snowball piles, enemies
4. After Level 3, faces the Yeti Gate (pattern puzzle)
5. Enters Castle Maze, climbs to the top avoiding the Master of Mischief
6. Deposits collected treasures → rank/thaw update
7. Parachutes down, claims a random toy prize
8. Returns to Clubhouse → repeat

---

## 4. Entity System

All entities extend Phaser game objects and use placeholder graphics (colored rectangles/circles).

### Player (`entities/Player.ts`)
- Extends `Phaser.Physics.Arcade.Sprite`
- 7 states: idle, walking, speedSkating, climbing, throwing, parachuting, celebrating
- Keyboard input (arrows + WASD) + `PlayerControls` interface for touch
- Speed skating (Shift+direction): faster movement, shorter hitbox to duck under Snowbullies
- Net throwing: creates white rectangle projectile in `netProjectiles` group
- Climbing: disables gravity, vertical movement at 120px/s
- Damage: `hitByEnemy(coinLoss, knockbackX)` with 1.5s invulnerability

### Friendly Elves (`entities/Elf.ts`)
- 3 types with different rewards:
  - **Plain** (green): coins only
  - **Scroll** (blue): triggers a math problem for that skill
  - **Golden Scroll** (gold): harder problem, double reward
- Patrol back-and-forth on assigned paths
- `capture()` plays fade-out tween, returns type

### Enemies
- **Snowbully** (`entities/Snowbully.ts`): Flies horizontally, bobbing sine wave, 5-coin damage, trappable for 5s
- **MischiefElf** (`entities/MischiefElf.ts`): Patrols + throws dust projectiles every 3s within 250px range, 1-coin damage, capturable for 2-coin reward
- **MasterOfMischief** (`entities/MasterOfMischief.ts`): Castle maze villain, patrols ladders, pokes player within 40px range with 180px knockback

### Interactive Objects
- **SnowballPile** (`entities/SnowballPile.ts`): 3 states (undiscovered→discovered→collected), shows target number, player must place correct count
- **Yeti** (`entities/Yeti.ts`): Gate NPC with idle breathing animation, nose honk on correct answer, step-aside animation to let player pass

---

## 5. Data Layer

### Problem Templates (`data/problems/`)
76 templates across 12 categories, each generating unique procedural problems:

| Category | Count | Rank Range | Skills |
|----------|-------|------------|--------|
| Counting | 8 | 1-2 | Count objects, number recognition, comparison, sequencing |
| Addition | 6 | 1-4 | Single/double digit, three addends, missing addend |
| Subtraction | 6 | 1-4 | Single/double digit, regrouping, missing subtrahend |
| Skip Counting | 5 | 2-4 | Count by 2s/5s/10s, missing in pattern |
| Telling Time | 7 | 1-5 | Hour to exact minute, elapsed time |
| Money | 6 | 2-5 | Count coins, make change, money word problems |
| Place Value | 5 | 3-5 | Identify digit, expanded form, rounding |
| Balance | 4 | 2-5 | Compare weights, balance equation, mystery bags |
| Multiplication | 5 | 4-7 | Basic facts, visual groups, two-digit |
| Division | 4 | 4-7 | Basic facts, sharing, remainders |
| Fractions | 5 | 5-7 | Identify, compare, equivalent, add, fraction of number |
| Word Problems | 10 | 5-7 | Multi-step, combined operations, context-based |

Each template's `generate(rank)` produces a `Problem` with: question text, correct answer, answer type, hint, explanation, optional visual data, and difficulty rating.

### Rank Configuration (`data/rank-config.ts`)
7 ranks controlling all difficulty scaling: snowball piles per level, max treasures per ascent, enemy speed, shop price multiplier, and more.

### Achievements (`data/achievements.ts`)
25 achievements across categories: treasure milestones, ascent milestones, accuracy streaks, skill specialists, speed records, combat, rank progression, and prize collection.

### Shop Items (`data/shop-items.ts`)
4 items: Nets (50c), Climbing Tool (120c), Snowball Bag (60c), Hint Scroll (80c). Prices multiplied by rank multiplier (1x at rank 1, up to 3x at rank 7).

### Prizes (`data/prizes.ts`)
15 interactive toy prizes (flute, toy train, spinning top, etc.) with 10 combo definitions that unlock when specific prize pairs are collected.

---

## 6. State Management

Zustand store with 4 slices, combined via the slice pattern:

```typescript
useGameStore(state => state.resources.coins)     // granular subscription
useGameStore(state => state.addCoins)             // stable action reference
```

| Slice | Namespace | Key State | Key Actions |
|-------|-----------|-----------|-------------|
| Resource | `resources` | coins, nets, climbingTools, snowballPiles | addCoins, spendCoins, useNet, resetAscent |
| Progression | `progression` | starRank, totalTreasuresDeposited, thawState | depositTreasures, addTreasureThisAscent |
| Session | `session` | currentGameState, currentLevel, roomCompletions | setGameState (FSM-validated), addRoomCompletion |
| Profile | `profile` | prizesClaimed, achievementsUnlocked, perSkillAccuracy | addPrize, unlockAchievement, updateSkillAccuracy |

---

## 7. React ↔ Phaser Integration

The React shell (`App.tsx`) and Phaser engine communicate through the EventBus:

**Phaser → React**:
- `EventBus.emit('ShowProblem', { problem, isGoldenScroll, onAnswer })` → React renders `ProblemOverlay`
- `EventBus.emit('ReturnToMenu')` → React destroys Phaser game, shows MainMenu

**React → Phaser**:
- `ProblemOverlay` calls `onAnswer(correct)` callback → Phaser scene resumes
- `MainMenu` calls `startGame()` → creates new `Phaser.Game` instance

The `ProblemOverlay` component renders visual data (emoji grids, groups, finger counting) when `problem.visualData` is present, providing a rich visual representation of math problems without requiring sprite assets.

---

## 8. Testing Strategy

275 unit tests across 8 test files covering all core systems:

| Test File | Tests | Coverage Focus |
|-----------|-------|---------------|
| EventBus | 21 | on/off/emit, error isolation, singleton behavior |
| GameStateMachine | 60 | Full 6x6 transition table, pause/unpause, event queueing |
| ResourceManager | 50 | All resource types, safety net, CoinSet, serialization |
| ProgressionManager | 44 | Rank thresholds, thaw milestones, event emission |
| ProblemEngine | 19 | Generation, dedup, fallback, room mapping |
| RoomManager | 28 | Completions, tool awards, bonus coins, difficulty tiers |
| ShopManager | 30 | Pricing, rank multipliers, purchase validation |
| CastleManager | 23 | Puzzle generation, maze layout, villain speed |

Systems are tested by direct instantiation with no Phaser mocking required.
