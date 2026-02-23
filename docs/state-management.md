# State Management Reference

Documentation of the Zustand store architecture in Treasure Peak.

---

## Store Architecture

The game uses Zustand 5 with the **slice pattern** — 4 independent slices combined into a single store:

```typescript
// src/store/gameStore.ts
export type GameStore = ResourceSlice & ProgressionSlice & SessionSlice & ProfileSlice;

export const useGameStore = create<GameStore>()((...a) => ({
  ...createResourceSlice(...a),
  ...createProgressionSlice(...a),
  ...createSessionSlice(...a),
  ...createProfileSlice(...a),
}));
```

### Usage Patterns

```typescript
// Granular subscription (only re-renders when coins change)
const coins = useGameStore(state => state.resources.coins);

// Stable action reference (never causes re-render)
const addCoins = useGameStore(state => state.addCoins);

// Multiple values (use shallow compare)
const { coins, nets } = useGameStore(
  state => ({ coins: state.resources.coins, nets: state.resources.nets }),
  shallow
);
```

### Circular Dependency Resolution

Each slice file imports `GameStore` as a **type-only** import:
```typescript
import type { GameStore } from './gameStore';
```
This is erased at compile time. Runtime dependency flows one way: `gameStore.ts` imports the slice creators.

---

## Resource Slice

**File**: `src/store/resourceSlice.ts`
**Namespace**: `state.resources`

### State

```typescript
interface ResourceState {
  coins: number;              // Currency (persists across ascents)
  nets: number;               // Throwable nets (reset to 10 per ascent)
  climbingTools: {
    iceAxes: number;          // 0-4, from Time Igloo
    springboardParts: number; // 0-4, from Gold Room
    ladders: number;          // 0-4, from Crystal Cave
  };
  snowballs: number;          // Consumable snowballs
  snowballPiles: SnowballPile[];  // Per-level pile tracking
}

interface SnowballPile {
  id: string;
  targetNumber: number;
  discovered: boolean;
  collected: boolean;
  position: { x: number; y: number };
}
```

### Actions

| Action | Signature | Description |
|--------|-----------|-------------|
| `addCoins` | `(amount: number) => void` | Ignores non-positive amounts |
| `spendCoins` | `(amount: number) => boolean` | Returns false if insufficient |
| `addNets` | `(amount: number) => void` | Add nets |
| `useNet` | `() => boolean` | Returns false if none left |
| `addClimbingTool` | `(type: ToolType, amount?: number) => void` | Clamped to max 4 |
| `setSnowballPiles` | `(piles: SnowballPile[]) => void` | Initialize level piles |
| `discoverPile` | `(id: string) => void` | Mark as discovered |
| `collectPile` | `(id: string) => void` | Mark as collected |
| `addSnowballs` | `(amount: number) => void` | Add to inventory |
| `useSnowball` | `() => boolean` | Returns false if none left |
| `resetAscent` | `() => void` | Reset nets/tools/piles, keep coins |

---

## Progression Slice

**File**: `src/store/progressionSlice.ts`
**Namespace**: `state.progression`

### State

```typescript
interface ProgressionState {
  starRank: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  totalTreasuresDeposited: number;  // 0-450
  thawState: 0 | 75 | 150 | 225 | 300 | 375 | 450;
  treasuresThisAscent: string[];    // IDs collected this run
}
```

### Actions

| Action | Signature | Description |
|--------|-----------|-------------|
| `depositTreasures` | `() => number` | Move ascent treasures → total, recalc rank/thaw, return count |
| `addTreasureThisAscent` | `(id: string) => void` | Collect a treasure |
| `resetAscentTreasures` | `() => void` | Clear current ascent list |

### Exported Constants

```typescript
// Rank thresholds are defined in src/data/rank-config.ts (single source of truth).
// progressionSlice imports rankForTreasures() from rank-config to compute starRank.
// Thresholds: 0, 15, 45, 90, 150, 250, 375

const THAW_THRESHOLDS = [75, 150, 225, 300, 375, 450];

enum StarRankTitle {
  Beginner = 'Beginner',
  Explorer = 'Explorer',
  Adventurer = 'Adventurer',
  Mountaineer = 'Mountaineer',
  Trailblazer = 'Trailblazer',
  SummitSeeker = 'Summit Seeker',
  Champion = 'Champion',
}
```

---

## Session Slice

**File**: `src/store/sessionSlice.ts`
**Namespace**: `state.session`

### State

```typescript
interface SessionState {
  currentGameState: GameState;
  previousGameState: GameState | null;  // For PAUSED return
  currentLevel: 1 | 2 | 3;
  currentScene: string;
  isPaused: boolean;
  ascentInProgress: boolean;
  elfEncounters: ElfEncounter[];
  enemyState: EnemyState;
  roomCompletions: {
    timeIgloo: number;
    goldRoom: number;
    crystalCave: number;
  };
}

enum GameState {
  EXPLORING = 'EXPLORING',
  PROBLEM_OVERLAY = 'PROBLEM_OVERLAY',
  CHALLENGE_ROOM = 'CHALLENGE_ROOM',
  SHOP = 'SHOP',
  PAUSED = 'PAUSED',
  CUTSCENE = 'CUTSCENE',
}
```

### Actions

| Action | Signature | Description |
|--------|-----------|-------------|
| `setGameState` | `(state: GameState) => boolean` | FSM-validated transition |
| `setLevel` | `(level: LevelNumber) => void` | Set current level |
| `setScene` | `(name: string) => void` | Set current scene |
| `setPaused` | `(paused: boolean) => void` | Convenience wrapper |
| `setAscentInProgress` | `(inProgress: boolean) => void` | Mark ascent active |
| `addElfEncounter` | `(encounter: ElfEncounter) => void` | Record encounter |
| `clearElfEncounters` | `() => void` | Reset encounters |
| `setEnemyState` | `(state: EnemyState) => void` | Replace enemy state |
| `addRoomCompletion` | `(room: RoomType) => void` | Increment completion |
| `resetSessionForAscent` | `() => void` | Reset level/encounters/enemies/rooms |

### GameState Transition Validation

`setGameState()` validates against a `VALID_TRANSITIONS` table matching the GameStateMachine. Returns `boolean` indicating success. PAUSED stores previous state and returns to it on unpause.

---

## Profile Slice

**File**: `src/store/profileSlice.ts`
**Namespace**: `state.profile`

### State

```typescript
interface ProfileState {
  playerName: string;
  avatarId: string;
  prizesClaimed: Prize[];
  achievementsUnlocked: Achievement[];
  perSkillAccuracy: Record<SkillCategory, { correct: number; total: number }>;
  sessionHistory: SessionRecord[];
}

// 12 skill categories
type SkillCategory =
  | 'counting' | 'addition' | 'subtraction' | 'skipCounting'
  | 'tellingTime' | 'money' | 'placeValue' | 'balance'
  | 'multiplication' | 'division' | 'fractions' | 'wordProblems';
```

### Actions

| Action | Signature | Description |
|--------|-----------|-------------|
| `setPlayerName` | `(name: string) => void` | Set display name |
| `setAvatar` | `(id: string) => void` | Set avatar |
| `addPrize` | `(prize: Prize) => void` | Add a toy prize |
| `unlockAchievement` | `(achievement: Achievement) => void` | Add achievement (deduped) |
| `hasAchievement` | `(id: string) => boolean` | Check if already earned |
| `updateSkillAccuracy` | `(skill: SkillCategory, correct: boolean) => void` | Track answer |
| `addSessionRecord` | `(record: SessionRecord) => void` | Start session tracking |
| `updateSessionRecord` | `(id: string, updates: Partial<SessionRecord>) => void` | Update session |

---

## Persistence

The Zustand store is **not** directly persisted. Instead:

1. The `SaveManager` serializes relevant store state into a save object
2. On save: reads from store slices, adds metadata (version, timestamp, checksum)
3. On load: deserializes save data, hydrates store slices via actions
4. Auto-save triggers on: ascent complete, room clear, rank up, manual save

This keeps the store as the single source of runtime truth while the SaveManager handles persistence concerns separately.
