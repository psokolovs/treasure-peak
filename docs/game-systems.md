# Game Systems Reference

Detailed documentation of every game system in Treasure Peak.

---

## EventBus

**File**: `src/game/systems/EventBus.ts`
**Pattern**: Singleton pub/sub

The EventBus is the communication backbone. All inter-system communication flows through typed events rather than direct method calls, keeping systems decoupled.

### API

```typescript
const bus = EventBus.getInstance();

// Subscribe (returns unsubscribe function)
const unsub = bus.on('COINS_CHANGED', (data) => { ... });

// Emit
bus.emit('COINS_CHANGED', { coins: 50, delta: 10 });

// Unsubscribe
unsub();
// or: bus.off('COINS_CHANGED', handler);

// Clear everything
bus.removeAll();

// Query
bus.listenerCount('COINS_CHANGED'); // number

// Reset singleton (for testing)
EventBus.resetInstance();
```

### Event Catalog

| Constant | Event Name | Payload | Description |
|----------|-----------|---------|-------------|
| `GameEvents.COINS_CHANGED` | `'CoinsChanged'` | `{ coins: number, delta: number }` | Coin balance changed |
| `GameEvents.NETS_CHANGED` | `'NetsChanged'` | `{ nets: number }` | Net count changed |
| `GameEvents.RANK_CHANGED` | `'RankChanged'` | `{ newRank: number, oldRank: number }` | Star rank increased |
| `GameEvents.THAW_MILESTONE` | `'ThawMilestone'` | `{ milestone: number, thawState: number }` | Mountain thaw milestone reached |
| `GameEvents.ACHIEVEMENT_UNLOCKED` | `'AchievementUnlocked'` | `{ achievement: Achievement }` | Achievement earned |
| `GameEvents.PROBLEM_ANSWERED` | `'ProblemAnswered'` | `{ correct: boolean, skill: string }` | Math problem answered |

### Error Handling

If a listener throws, the error is caught and logged via `console.error`. Other listeners for the same event still execute.

---

## GameStateMachine

**File**: `src/game/systems/GameStateMachine.ts`

Controls what the game is currently doing. Prevents impossible state combinations (e.g., being in SHOP and CHALLENGE_ROOM simultaneously).

### States

| State | Description | Entry Condition |
|-------|-------------|-----------------|
| `EXPLORING` | Normal gameplay, player can move | Default state, return from any |
| `PROBLEM_OVERLAY` | Math problem displayed | Catch an elf |
| `CHALLENGE_ROOM` | Inside Time Igloo / Gold Room / Crystal Cave | Enter a room door |
| `SHOP` | Making-change shop | Enter the shop |
| `PAUSED` | Game paused | Press Escape from any state |
| `CUTSCENE` | Non-interactive sequence | Treasure reveal, Yeti animation |

### Transition Table

| From → To | EXPLORING | PROBLEM | CHALLENGE | SHOP | PAUSED | CUTSCENE |
|-----------|-----------|---------|-----------|------|--------|----------|
| EXPLORING | - | Yes | Yes | Yes | Yes | Yes |
| PROBLEM | Yes | - | No | No | Yes | No |
| CHALLENGE | Yes | No | - | No | Yes | No |
| SHOP | Yes | No | No | - | Yes | No |
| PAUSED | Previous* | No | No | No | Yes | No |
| CUTSCENE | Yes | No | No | No | Yes | No |

*PAUSED returns to whatever state was active before pausing.

### Event Queueing

When in a non-EXPLORING state, events can be queued via `queueEvent(callback)`. They are automatically flushed (executed) when the state returns to EXPLORING.

---

## ResourceManager

**File**: `src/game/systems/ResourceManager.ts`

### Coins

```typescript
rm.addCoins(10);     // Add coins (ignores negative/zero)
rm.spendCoins(5);    // Returns false if insufficient
rm.getCoins();       // Current balance
```

Coins persist across ascents. They are the primary currency for the shop and are lost when hit by enemies.

### Nets

```typescript
rm.addNets(3);       // Add nets
rm.useNet();         // Returns false if none left
rm.getNets();        // Current count (starts at 10 per ascent)
```

### Climbing Tools

3 types, max 4 each. Earned by completing challenge rooms (1 tool per room completion, up to 4).

```typescript
rm.addClimbingTool('iceAxes');           // +1 ice axe
rm.addClimbingTool('springboardParts');  // +1 springboard part
rm.addClimbingTool('ladders');           // +1 ladder
rm.hasEnoughTools('iceAxes', 3);         // Do we have at least 3?
rm.getClimbingTools();                   // { iceAxes, springboardParts, ladders }
```

### Snowball Piles

```typescript
rm.initSnowballPiles([{ id, targetNumber, position }]);
rm.discoverPile('pile-1');              // undiscovered → discovered
rm.attemptPilePlacement('pile-1', 5);   // Returns true if count matches target
rm.getSnowballPileStates();             // Returns defensive copy
```

### CoinSet (Making Change)

```typescript
const set = { pennies: 3, nickels: 1, dimes: 2, quarters: 0, dollars: 0 };
rm.coinSetToValue(set);                  // Returns total in cents (28)
rm.validateCoinSet(set, 25);             // 'exact' | 'overpay' | 'underpay'
```

### Safety Net Rule

When `nets === 0 && coins < 4`, the system flags that the player needs a safety net (free coins spawned in the level). Check with `rm.needsSafetyNet()`.

### Ascent Reset

`rm.resetForNewAscent()` — Resets nets to 10, all climbing tools to 0, clears snowball piles. **Coins are preserved.**

---

## ProgressionManager

**File**: `src/game/systems/ProgressionManager.ts`

### Rank System

Rank thresholds are defined in `src/data/rank-config.ts` (single source of truth).

| Rank | Title | Threshold | Piles/Level | Price Mult |
|------|-------|-----------|-------------|------------|
| 1 | Beginner | 0 | 5 | 1.0x |
| 2 | Explorer | 15 | 5 | 1.0x |
| 3 | Adventurer | 45 | 4 | 1.5x |
| 4 | Mountaineer | 90 | 4 | 2.0x |
| 5 | Trailblazer | 150 | 3 | 2.5x |
| 6 | Summit Seeker | 250 | 3 | 3.0x |
| 7 | Champion | 375 | 3 | 3.0x |

### Thaw System

| Treasures | Thaw State | Visual Effect |
|-----------|-----------|---------------|
| 75 | 75 | First flowers |
| 150 | 150 | Streams flow |
| 225 | 225 | Trees green |
| 300 | 300 | Animals return |
| 375 | 375 | Waterfalls |
| 450 | 450 | Full spring |

### API

```typescript
pm.addTreasureThisAscent('treasure-123');
const deposited = pm.depositTreasures();  // Returns count; emits events
pm.getCurrentRank();                       // 1-7
pm.getTotalDeposited();                    // 0-450
pm.getThawProgress();                      // 0.0-1.0
pm.getSnowballPilesPerLevel();             // Based on current rank
```

### Events Emitted

- `RANK_CHANGED` with `{ newRank, oldRank }` — only when rank actually increases
- `THAW_MILESTONE` with `{ milestone, thawState }` — at each 75-treasure boundary

---

## ProblemEngine

**File**: `src/game/systems/ProblemEngine.ts`

### Usage

```typescript
import { ALL_TEMPLATES } from '@/data/problems';

const engine = new ProblemEngine([...ALL_TEMPLATES]);

// General problem for current rank
const problem = engine.generate(rank);

// Skill-specific
const timeProblem = engine.generate(rank, 'time');

// Room-specific (maps room type → skill)
const roomProblem = engine.generateForRoom(rank, 'timeIgloo');
```

### Deduplication

Maintains a set of 50 recently-seen problem keys (`templateId:question:answer`). If a generated problem matches a seen key, it retries up to 3 times. Oldest entries are evicted when the set exceeds 50.

### Fallback

If no templates match the rank/skill filter, returns a basic counting problem with emoji visual data.

---

## SaveManager

**File**: `src/game/systems/SaveManager.ts`

### Storage Strategy

1. **Primary**: IndexedDB via `idb` library
2. **Fallback**: localStorage (auto-detected if IndexedDB fails)

### Features

- **3 save slots** with independent data
- **Schema versioning**: Each save includes a version number for future migrations
- **CRC32 checksums**: Validates save integrity on load
- **3 rotating backups per slot**: Recoverable if primary save is corrupted
- **Auto-save**: Triggered on key events (ascent complete, room clear, rank up)

### API

```typescript
const sm = new SaveManager();
await sm.initialize();

await sm.save(slotId, gameState);
const data = await sm.load(slotId);
await sm.delete(slotId);
const slots = await sm.listSlots();  // Which slots have data
```

---

## ShopManager

**File**: `src/game/systems/ShopManager.ts`

### Items

| Item | Base Price | Uses | Effect |
|------|-----------|------|--------|
| Nets | 50c | 5 | +5 nets for catching elves |
| Climbing Tool | 120c | 1 | +1 tool of the current level's type |
| Snowball Bag | 60c | 5 | +5 snowballs |
| Hint Scroll | 80c | 1 | Reveals hint on next problem |

Prices are multiplied by the rank-based price multiplier (1x to 3x).

### Making Change

The shop uses a making-change mechanic. Players drag coin denominations (penny/nickel/dime/quarter/dollar) to pay the exact price. Overpayment returns change; underpayment is rejected.

---

## CastleManager

**File**: `src/game/systems/CastleManager.ts`

### Yeti Puzzles

5 pattern types, unlocked by rank:

| Pattern | Unlock | Example |
|---------|--------|---------|
| Count up by N | Rank 1 | 5, 10, 15, 20, ? (answer: 25) |
| Count down by N | Rank 1 | 40, 35, 30, 25, ? (answer: 20) |
| Doubling | Rank 3 | 3, 6, 12, 24, ? (answer: 48) |
| Alternating | Rank 4 | 2, 7, 3, 8, ? (answer: 4) |
| Multiply by N | Rank 4 | 2, 6, 18, 54, ? (answer: 162) |

### Maze Generation

- Platform rows increase with rank (3 at rank 1, up to 7 at rank 5+)
- Generates a correct path of ladders from ground floor to exit
- Adds fake/dead-end ladders as distractors
- Villain patrol speed: `60 + rank * 20` px/s
