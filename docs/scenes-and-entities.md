# Scenes and Entities Reference

Documentation of all Phaser scenes and game entities in Treasure Peak.

---

## Scene Lifecycle

All scenes extend `BaseScene`, which provides:

- **Auto-cleanup**: Store subscriptions, event listeners, and timers are automatically cleaned up when a scene shuts down
- **`addManagedTimer(config)`**: Creates timers that are auto-destroyed on shutdown
- **`addSubscription(unsubFn)`**: Tracks EventBus subscriptions for cleanup

### Scene Transition Flow

```
BootScene → ClubhouseScene → LevelScene (×3 levels) → YetiGateScene
→ CastleMazeScene → TreasureRevealScene → ParachuteScene → ClubhouseScene
```

Side transitions from LevelScene:
- Challenge rooms: TimeIglooScene, GoldRoomScene, CrystalCaveScene
- ShopScene (enter the shop)
- PauseScene (press Escape)
- ProblemOverlay (React, via EventBus)

---

## Scenes

### BootScene
**Key**: `'BootScene'`
**File**: `src/game/scenes/BootScene.ts`

Generates all placeholder textures using Phaser Graphics. No external image assets are loaded. Shows a progress bar during generation.

Generated textures include: player sprite (blue rectangle), elf variants (green/blue/gold), snowbully (red), mischief elf (dark red), snowball pile (grey mound), yeti (pale blue), villain (magenta + crown), coins, doors, UI elements.

### LevelScene
**Key**: `'LevelScene'`
**File**: `src/game/scenes/LevelScene.ts`

The main gameplay scene. A 2400px-wide side-scrolling level with:

- **Player movement**: Walk, speed skate (Shift), jump, net throwing, interact
- **Elf encounters**: Player overlaps elf → triggers capture → emits problem
- **Enemy collisions**: Snowbullies (5 coins), dust projectiles (1 coin)
- **Doors**: Challenge room, shop, net cave, level exit
- **Snowball piles**: Interactive discovery and collection
- **HUD**: Coins, nets, tools, rank display
- **Safety net**: Spawns free coins when nets=0 and coins<4
- **Camera**: Follows player, clamped to level bounds

Initializes all systems: ProblemEngine (with ALL_TEMPLATES), ResourceManager, ProgressionManager, ElfSpawner, EnemyManager, RoomManager.

### TimeIglooScene
**Key**: `'TimeIglooScene'`
**File**: `src/game/scenes/TimeIglooScene.ts`

Analog clock matching challenge. Player drags hour and minute hands to match a displayed digital time.

- 5 difficulty tiers controlling minute snapping (hour-only → any minute)
- Wizard NPC ("Wizard Chrono") with reaction animations
- Sparkle particles on correct answer
- Hands drawn with Phaser Graphics, redrawn on each pointer move

### GoldRoomScene
**Key**: `'GoldRoomScene'`
**File**: `src/game/scenes/GoldRoomScene.ts`

Balance scale with draggable weight blocks. Player places weights to match a target.

- Weight blocks: 1, 2, 3, 5, 10, 20 (colored rectangles)
- Scale tilts based on weight difference (animated)
- Tiers 4-5: Mystery bags with hidden values
- Backtracking solver generates valid weight combinations

### CrystalCaveScene
**Key**: `'CrystalCaveScene'`
**File**: `src/game/scenes/CrystalCaveScene.ts`

Crystal counting with place value. Count crystals of 3 sizes (1s, 10s, 100s).

- Small cyan = 1, medium purple = 10, large pink = 100
- Keyboard number input (Phaser-based, no DOM)
- Overlap avoidance for crystal placement
- Tier scales: 1-10 at tier 1 → 1-999 at tier 5

### ShopScene
**Key**: `'ShopScene'`
**File**: `src/game/scenes/ShopScene.ts`

Making-change shop with 4 items and coin denomination interface.

- Coin types: penny (1c), nickel (5c), dime (10c), quarter (25c), dollar (100c)
- Players drag coins to pay; validates exact/over/underpayment
- Prices scale with rank multiplier
- Uses `sceneData` (not `data`) to avoid Phaser DataManager conflict

### YetiGateScene
**Key**: `'YetiGateScene'`
**File**: `src/game/scenes/YetiGateScene.ts`

Number pattern puzzle with on-screen numpad.

- Yeti NPC with idle animation, nose honk, step-aside
- 3 attempts with progressive hints
- Pattern types scale with rank (simple counting → multiplication)
- Uses `sceneData` (not `data`) to avoid Phaser DataManager conflict

### CastleMazeScene
**Key**: `'CastleMazeScene'`
**File**: `src/game/scenes/CastleMazeScene.ts`

Vertical ladder maze. Player climbs from bottom to ★ EXIT ★ at top.

- Platforms drawn as static grey rectangles
- Ladders: correct path (reaches next platform) + fake dead-ends
- Climbing: disables gravity + platform collider when on ladder and pressing up
- Villain (Master of Mischief) patrols between waypoints
- Villain contact resets player to bottom with red flash
- Supports both arrow keys and WASD

### TreasureRevealScene
**Key**: `'TreasureRevealScene'`
**File**: `src/game/scenes/TreasureRevealScene.ts`

Post-ascent treasure deposit animation.

- Chest opening animation
- Flying treasure particles
- Rank-up celebration if threshold reached
- 0-treasure encouragement message
- Transitions to ParachuteScene after 1.5s

### ParachuteScene
**Key**: `'ParachuteScene'`
**File**: `src/game/scenes/ParachuteScene.ts`

Sky descent after depositing treasures.

- Player with parachute swaying animation
- Clouds scrolling past
- Prize box pickup
- Landing at clubhouse entrance

### ClubhouseScene
**Key**: `'ClubhouseScene'`
**File**: `src/game/scenes/ClubhouseScene.ts`

Home base between ascents.

- Progress meter showing treasures/thaw
- Star rank display
- Session stats
- Doors to: Prize Room, start new ascent, return to menu

### PrizeRoomScene
**Key**: `'PrizeRoomScene'`
**File**: `src/game/scenes/PrizeRoomScene.ts`

Display shelf for collected toy prizes.

- Grid of prize slots
- Click a prize for interactive animation
- Combo display for paired prizes

### PauseScene
**Key**: `'PauseScene'`
**File**: `src/game/scenes/PauseScene.ts`

Overlay scene launched on top of current scene.

- Dim background overlay
- Resume, Settings, Quit buttons
- ESC to resume

---

## Entities

### Player
**File**: `src/game/entities/Player.ts`
**Extends**: `Phaser.Physics.Arcade.Sprite`

| State | Color | Description |
|-------|-------|-------------|
| idle | Blue | Standing still |
| walking | Blue | Moving left/right at 160px/s |
| speedSkating | Light blue | Shift+direction, 280px/s, shorter hitbox |
| climbing | Blue | On ladder, no gravity, 120px/s vertical |
| throwing | Blue flash | Net projectile launched |
| parachuting | Blue | Swaying descent |
| celebrating | Gold | Treasure deposit animation |

- `netProjectiles` group: Public, for scene-level collision detection
- `hitByEnemy(coinLoss, knockbackX)`: 1.5s invulnerability window
- `PlayerControls` interface: For future touch/gamepad support
- Uses `setPlayerState()` (not `setState()` which conflicts with Phaser base)

### Elf
**File**: `src/game/entities/Elf.ts`
**Extends**: `Phaser.Physics.Arcade.Sprite`

| Type | Color | Indicator | Reward |
|------|-------|-----------|--------|
| plain | Green | E | Coins only |
| scroll | Blue | S | Math problem (skill-based) |
| goldenScroll | Gold | G | Harder problem, double reward |

- `setPatrolPath(points)`: Back-and-forth patrol
- `capture()`: Fade-out tween, returns type
- Immovable, no-gravity physics body

### Snowbully
**File**: `src/game/entities/Snowbully.ts`
**Extends**: `Phaser.Physics.Arcade.Sprite`

- Horizontal flying patrol with sine-wave bobbing
- Wing flapping animation
- 5-coin damage on player collision
- `trap()`: Hides for 5 seconds, then respawns
- Placeholder: Red body + two lighter wings

### MischiefElf
**File**: `src/game/entities/MischiefElf.ts`
**Extends**: `Phaser.Physics.Arcade.Sprite`

- Reddish tint (0xcc4444), patrols back and forth
- Throws dust projectile every 3s when player within 250px
- `dustProjectiles` group: Public, for scene collision
- 1-coin damage from dust hit
- `capture()`: Returns 2-coin reward
- Appears at rank 2+

### SnowballPile
**File**: `src/game/entities/SnowballPile.ts`
**Extends**: `Phaser.GameObjects.Container`

States:
1. **Undiscovered**: Grey mound with floating "?" indicator
2. **Discovered**: Shows target number badge, "[E]" interact prompt when player nearby
3. **Collected**: Gold treasure icon, scatter animation

- `discover(targetNumber)`: Pop animation to discovered state
- `attemptPlacement(count)`: Returns true if count matches target; shake on wrong answer
- Static physics body for overlap detection

### Yeti
**File**: `src/game/entities/Yeti.ts`
**Extends**: `Phaser.GameObjects.Sprite` (no physics)

Stationary NPC at the mountain gate. Built from 7 graphic primitives.

- `startIdleAnimation()`: Breathing pulse + weight shifting + arm sway
- `honkNose()`: Squash-stretch nose, body jiggle, eye blink — on correct answer
- `stepAside(onComplete?)`: Waves arms, slides right with Back.easeInOut
- Placeholder: Pale blue-grey body, lighter belly, dark eyes, red nose

### MasterOfMischief
**File**: `src/game/entities/MasterOfMischief.ts`
**Extends**: `Phaser.Physics.Arcade.Sprite`

Castle maze villain.

- Patrols ladder waypoints (vertical + horizontal movement)
- `poke()`: Lunge animation + 180px knockback when player within 40px
- 2.5s poke cooldown with "!" indicator
- Speed configurable via `setSpeed()` (increases with rank)
- Placeholder: Dark magenta body + cloak + gold crown + red eyes
- Billowing cloak animation (subtle scaleX pulse)
